import { PROJECTS } from '../data/portfolioData.js'
import {
  buildKnowledgeCorpus,
  filterProjectsByTags,
  isListQuery,
} from '../data/knowledgeCorpus.js'

export const MODEL_ID = 'Xenova/all-MiniLM-L6-v2'
export const MODEL_DOWNLOAD_LABEL = '~23 MB (quantized q8 ONNX, cached in browser)'
export const SEMANTIC_CONFIDENCE_THRESHOLD = 0.36
export const KEYWORD_CONFIDENCE_THRESHOLD = 0.45
export const NO_ANSWER_TEXT =
  "I couldn't find verified information about that in Anas's portfolio."

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'what', 'which', 'who', 'where',
  'when', 'why', 'how', 'do', 'does', 'did', 'has', 'have', 'had', 'in', 'on',
  'at', 'to', 'for', 'of', 'with', 'by', 'from', 'about', 'me', 'tell', 'show',
  'anas', 'ahamed', 'his', 'my', 'your', 'portfolio', 'universe', 'can', 'you',
])

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+/-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
}

function cosineSimilarity(a, b) {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom > 0 ? dot / denom : 0
}

function keywordScore(queryTokens, passage) {
  if (queryTokens.length === 0) return 0
  const titleLower = passage.title.toLowerCase()
  const textLower = passage.text.toLowerCase()
  const tagStr = passage.tags.join(' ').toLowerCase()

  let hits = 0
  let weighted = 0
  for (const tok of queryTokens) {
    if (titleLower.includes(tok)) {
      hits += 1
      weighted += 1.4
    } else if (tagStr.includes(tok)) {
      hits += 1
      weighted += 1.15
    } else if (textLower.includes(tok)) {
      hits += 1
      weighted += 0.85
    }
  }

  if (hits === 0) return 0
  const coverage = hits / queryTokens.length
  if (queryTokens.length >= 2 && coverage < 0.6 && weighted < 1.1) {
    return coverage * 0.45
  }
  return Math.min(1, (weighted / queryTokens.length) * 0.55 + coverage * 0.35)
}

class AskUniverseEngine {
  constructor() {
    this.corpus = buildKnowledgeCorpus()
    this.extractor = null
    this.passageEmbeddings = null
    this.loadingPromise = null
    this.status = 'idle' // 'idle' | 'loading' | 'ready' | 'error'
    this.error = null
  }

  isBrowserSupported() {
    return typeof window !== 'undefined' && typeof WebAssembly === 'object'
  }

  getStatus() {
    return {
      status: this.status,
      error: this.error,
      supported: this.isBrowserSupported(),
    }
  }

  async loadModel(onProgress) {
    if (this.status === 'ready' && this.extractor && this.passageEmbeddings) {
      return true
    }
    if (this.loadingPromise) {
      return this.loadingPromise
    }
    if (!this.isBrowserSupported()) {
      this.status = 'error'
      this.error = 'WebAssembly is not supported in this browser. Keyword & tag retrieval remains available.'
      return false
    }

    this.status = 'loading'
    this.error = null

    this.loadingPromise = (async () => {
      try {
        const { pipeline } = await import('@huggingface/transformers')
        const extractor = await pipeline('feature-extraction', MODEL_ID, {
          dtype: 'q8',
          progress_callback: (info) => {
            if (onProgress) onProgress(info)
          },
        })

        // Precompute normalized 384-dim embeddings for all corpus passages
        const texts = this.corpus.map((p) => `${p.title}. ${p.text}`)
        const output = await extractor(texts, { pooling: 'mean', normalize: true })
        const dims = 384
        const embeddings = []
        for (let i = 0; i < this.corpus.length; i++) {
          embeddings.push(output.data.slice(i * dims, (i + 1) * dims))
        }

        this.extractor = extractor
        this.passageEmbeddings = embeddings
        this.status = 'ready'
        return true
      } catch (err) {
        this.status = 'error'
        this.error = err?.message || 'Failed to load semantic model. Using keyword & tag retrieval.'
        return false
      } finally {
        this.loadingPromise = null
      }
    })()

    return this.loadingPromise
  }

  async query(rawQuery, topK = 3) {
    const trimmed = (rawQuery || '').trim().slice(0, 240)
    if (!trimmed) {
      return {
        answer: 'Please enter a question about Anas Ahamed, his projects, or his skills.',
        confidence: 0,
        mode: 'none',
        passages: [],
        relatedProjects: [],
      }
    }

    // 1. Tag-filtered list query handling (Clarification 4)
    if (isListQuery(trimmed)) {
      const matchedProjects = filterProjectsByTags(trimmed)
      if (matchedProjects.length > 0) {
        const listLines = matchedProjects
          .map((p) => `• ${p.name} (${p.status}): ${p.shortDescription}`)
          .join('\n')
        return {
          answer: `Found ${matchedProjects.length} matching project${matchedProjects.length > 1 ? 's' : ''} from verified portfolio data:\n${listLines}`,
          confidence: 0.92,
          mode: 'tag-filter',
          passages: matchedProjects.map((p) => ({
            id: `project-${p.id}`,
            title: p.name,
            projectId: p.id,
            score: 0.92,
          })),
          relatedProjects: matchedProjects,
        }
      }
    }

    // 2. Semantic retrieval via Xenova/all-MiniLM-L6-v2 when loaded
    if (this.status === 'ready' && this.extractor && this.passageEmbeddings) {
      const qOut = await this.extractor(trimmed, { pooling: 'mean', normalize: true })
      const qVec = qOut.data
      const scored = this.corpus
        .map((p, i) => ({
          ...p,
          score: cosineSimilarity(qVec, this.passageEmbeddings[i]),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, topK)

      const best = scored[0]
      if (!best || best.score < SEMANTIC_CONFIDENCE_THRESHOLD) {
        return {
          answer: NO_ANSWER_TEXT,
          confidence: best ? best.score : 0,
          mode: 'semantic',
          passages: [],
          relatedProjects: [],
        }
      }

      const relevant = scored.filter((s) => s.score >= SEMANTIC_CONFIDENCE_THRESHOLD)
      const relatedIds = [...new Set(relevant.map((r) => r.projectId).filter(Boolean))]
      const relatedProjects = PROJECTS.filter((p) => relatedIds.includes(p.id))

      const answer = relevant
        .slice(0, 2)
        .map((r) => `${r.title}: ${r.text}`)
        .join('\n\n')

      return {
        answer,
        confidence: best.score,
        mode: 'semantic',
        passages: relevant,
        relatedProjects,
      }
    }

    // 3. Keyword + tag fallback (zero-download, always available)
    let tokens = tokenize(trimmed)
    // Handle "Who is Anas?" / "Tell me about Anas" directly
    if (tokens.length === 0 && /\b(anas|who|about|yourself)\b/i.test(trimmed)) {
      tokens = ['about']
    }
    const scored = this.corpus
      .map((p) => ({
        ...p,
        score: keywordScore(tokens, p),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)

    const best = scored[0]
    if (!best || best.score < KEYWORD_CONFIDENCE_THRESHOLD) {
      return {
        answer: NO_ANSWER_TEXT,
        confidence: best ? best.score : 0,
        mode: 'keyword-fallback',
        passages: [],
        relatedProjects: [],
      }
    }

    const relevant = scored.filter((s) => s.score >= KEYWORD_CONFIDENCE_THRESHOLD)
    const relatedIds = [...new Set(relevant.map((r) => r.projectId).filter(Boolean))]
    const relatedProjects = PROJECTS.filter((p) => relatedIds.includes(p.id))

    const answer = relevant
      .slice(0, 2)
      .map((r) => `${r.title}: ${r.text}`)
      .join('\n\n')

    return {
      answer,
      confidence: best.score,
      mode: 'keyword-fallback',
      passages: relevant,
      relatedProjects,
    }
  }
}

export const askUniverseEngine = new AskUniverseEngine()
