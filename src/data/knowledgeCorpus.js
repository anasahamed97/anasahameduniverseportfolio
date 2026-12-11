import { JOURNEY_MILESTONES, PROFILE, PROJECTS, SKILL_CATEGORIES } from './portfolioData.js'

const TAG_SYNONYMS = {
  'computer vision': ['computer vision', 'crop leaf', 'leaf diagnosis', 'image classification', 'cnn'],
  rag: ['rag', 'retrieval-augmented generation', 'retrieval augmented', 'pgvector', 'hnsw', 'vector', 'embeddings'],
  backend: ['backend', 'fastapi', 'express', 'node.js', 'rest api', 'pydantic', 'serverless', 'jwt'],
  databases: ['database', 'databases', 'postgresql', 'postgres', 'supabase', 'pgvector', 'mysql', 'rls'],
  'generative ai': ['generative ai', 'genai', 'llm', 'gemini', 'rag', 'prompt', 'multimodal'],
  ai: ['artificial intelligence', 'machine learning', 'ml', 'nlp', 'onnx', 'minilm'],
  python: ['python', 'fastapi', 'pydantic', 'pytest', 'onnx'],
  react: ['react', 'vite', 'next.js', 'frontend'],
  healthcare: ['healthcare', 'rural', 'asha', 'medical', 'facility'],
  agriculture: ['agriculture', 'agri', 'crop', 'farmer', 'mandi', 'weather'],
  cybersecurity: ['cyber', 'quiz', 'security'],
  fitness: ['fitness', 'workout', 'fithub', 'gym'],
}

export function buildKnowledgeCorpus() {
  const passages = []

  // Profile & Education
  passages.push({
    id: 'profile-about',
    type: 'profile',
    title: `About ${PROFILE.name}`,
    projectId: null,
    tags: [
      'about',
      'who',
      'yourself',
      'anas',
      'ahamed',
      'bio',
      'background',
      'introduction',
      'engineer',
      'education',
      'college',
      'degree',
      'bhatkal',
      'anjuman',
      'internship',
    ],
    text: `${PROFILE.name} is an ${PROFILE.title} (${PROFILE.subtitle}). ${PROFILE.headline} ${PROFILE.about} Education: ${PROFILE.education.degree} at ${PROFILE.education.institution} (${PROFILE.education.period} · ${PROFILE.education.status}). ${PROFILE.education.details}`,
  })

  passages.push({
    id: 'profile-contact',
    type: 'contact',
    title: 'Contact, GitHub, LinkedIn & Resume',
    projectId: null,
    tags: ['contact', 'email', 'github', 'linkedin', 'resume', 'hire', 'internship'],
    text: `Contact Anas Ahamed via email at ${PROFILE.links.email}, LinkedIn (${PROFILE.links.linkedin}), or GitHub (${PROFILE.links.github}). Resume PDF is available at ${PROFILE.links.resume}.`,
  })

  // Projects
  PROJECTS.forEach((p) => {
    const combinedText = [
      `${p.name} (${p.status}, ${p.category}).`,
      p.shortDescription,
      `Problem: ${p.problem}`,
      `Role: ${p.role}. What was built: ${p.whatIBuilt}`,
      `Technologies: ${p.technologies.join(', ')}.`,
      p.implementedFeatures.length ? `Implemented features: ${p.implementedFeatures.join('; ')}.` : '',
      p.experimentalFeatures.length ? `Experimental features: ${p.experimentalFeatures.join('; ')}.` : '',
      p.plannedFeatures.length ? `Planned features: ${p.plannedFeatures.join('; ')}.` : '',
    ]
      .filter(Boolean)
      .join(' ')

    const lower = combinedText.toLowerCase()
    const tags = new Set([p.id, p.name.toLowerCase(), p.category.toLowerCase()])
    Object.entries(TAG_SYNONYMS).forEach(([tag, terms]) => {
      if (terms.some((t) => lower.includes(t))) {
        tags.add(tag)
      }
    })

    passages.push({
      id: `project-${p.id}`,
      type: 'project',
      title: p.name,
      projectId: p.id,
      tags: Array.from(tags),
      text: combinedText,
    })
  })

  // Skills
  SKILL_CATEGORIES.forEach((cat) => {
    passages.push({
      id: `skill-${cat.id}`,
      type: 'skill',
      title: `Skills — ${cat.name}`,
      projectId: null,
      tags: ['skills', cat.name.toLowerCase(), ...cat.items.map((i) => i.toLowerCase())],
      text: `${cat.name}: ${cat.items.join(', ')}.`,
    })
  })

  // Journey
  JOURNEY_MILESTONES.forEach((m, idx) => {
    passages.push({
      id: `journey-${idx}`,
      type: 'journey',
      title: m.event,
      projectId: m.relatedProject || null,
      tags: ['journey', 'timeline', 'milestone', m.event.toLowerCase()],
      text: `${m.date}: ${m.event}. ${m.explanation}`,
    })
  })

  return passages
}

export function isListQuery(query) {
  const q = query.toLowerCase()
  return /\b(which|what|list|show me all|all)\b.*\b(projects|project|apps|systems|built)\b|\bprojects\s+(use|using|involve|with|demonstrate)\b/.test(
    q
  )
}

export function filterProjectsByTags(query) {
  const q = query.toLowerCase()
  const matchedTags = []

  Object.entries(TAG_SYNONYMS).forEach(([tag, terms]) => {
    if (terms.some((t) => q.includes(t))) {
      matchedTags.push(tag)
    }
  })

  // Also check direct technology names from projects
  const directTerms = q
    .replace(/[^a-z0-9.+/\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['which', 'what', 'projects', 'project', 'involve', 'using', 'with', 'anas', 'built', 'does', 'have', 'used', 'show', 'the', 'are', 'that'].includes(w))

  const matched = PROJECTS.filter((p) => {
    const haystack = [
      p.name,
      p.category,
      p.shortDescription,
      p.whatIBuilt,
      ...p.technologies,
      ...p.implementedFeatures,
      ...p.experimentalFeatures,
    ]
      .join(' ')
      .toLowerCase()

    if (matchedTags.length > 0) {
      return matchedTags.some((tag) => TAG_SYNONYMS[tag].some((term) => haystack.includes(term)))
    }
    if (directTerms.length > 0) {
      return directTerms.some((term) => haystack.includes(term))
    }
    return false
  })

  return matched
}
