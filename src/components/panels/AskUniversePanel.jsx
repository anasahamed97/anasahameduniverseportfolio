import React, { useState } from 'react'
import { ArrowUpRight, Search, Sparkles, X } from 'lucide-react'
import { askUniverseEngine } from '../../utils/askUniverseEngine'

const SAMPLE_QUESTIONS = [
  'Tell me about Anas Ahamed.',
  'What is AutoAssist AI?',
  'Tell me about my RAG implementation.',
  'Which projects involve computer vision?',
  'Which project demonstrates my backend development skills?',
  'Where is Anas studying?',
]

export default function AskUniversePanel({ isOpen, onClose, onSelectProject }) {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [isQuerying, setIsQuerying] = useState(false)

  if (!isOpen) return null

  const runQuery = async (text) => {
    const q = (text ?? query).trim().slice(0, 240)
    if (!q) return
    setQuery(q)
    setIsQuerying(true)
    try {
      const res = await askUniverseEngine.query(q)
      setResult(res)
    } finally {
      setIsQuerying(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    runQuery(query)
  }

  return (
    <aside className="universe-panel ask-panel" aria-label="Ask the Universe">
      <div className="panel-header">
        <div>
          <p className="panel-eyebrow">VERIFIED PORTFOLIO ASSISTANT</p>
          <h2>Ask the Universe</h2>
        </div>
        <button
          type="button"
          className="panel-close-btn"
          onClick={onClose}
          aria-label="Close Ask the Universe"
        >
          <X size={18} />
        </button>
      </div>

      <div className="panel-body">
        <div className="panel-stack">
          <p className="panel-muted">
            Ask about Anas Ahamed&apos;s background, education, AI/ML projects, RAG architecture, or technical skills. Answers are grounded strictly in verified portfolio data.
          </p>

          {/* Search Form */}
          <form className="ask-form" onSubmit={handleSubmit}>
            <label htmlFor="ask-universe-input" className="sr-only">
              Ask a question about Anas Ahamed&apos;s portfolio
            </label>
            <input
              id="ask-universe-input"
              type="text"
              className="ask-input"
              value={query}
              maxLength={240}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about Anas, AutoAssist AI, RAG, CV…"
            />
            <button
              type="submit"
              className="btn-primary ask-submit-btn"
              disabled={isQuerying || !query.trim()}
            >
              <Search size={15} />
              <span>Ask</span>
            </button>
          </form>

          {/* Sample Questions */}
          <div className="ask-samples">
            {SAMPLE_QUESTIONS.map((sample) => (
              <button
                key={sample}
                type="button"
                className="chip chip-btn"
                onClick={() => runQuery(sample)}
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Grounded Answer */}
          {result && (
            <section className="panel-card highlighted">
              <div className="ask-result-meta">
                <span className="panel-eyebrow">
                  <Sparkles size={12} /> Grounded Answer
                </span>
                <span className="ask-score">
                  Confidence: {Math.round(result.confidence * 100)}%
                </span>
              </div>
              <p className="ask-answer-text">{result.answer}</p>

              {result.relatedProjects.length > 0 && (
                <div className="ask-project-links">
                  <p className="panel-eyebrow">FLY TO PROJECT STAR</p>
                  <div className="project-selector-list">
                    {result.relatedProjects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        className="project-selector-item"
                        onClick={() => onSelectProject(project)}
                      >
                        <span
                          className="star-swatch"
                          style={{ background: project.visual.palette.primary }}
                          aria-hidden="true"
                        />
                        <span className="project-selector-text">
                          <strong>{project.name}</strong>
                          <span>{project.status} · {project.category}</span>
                        </span>
                        <ArrowUpRight size={16} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </aside>
  )
}
