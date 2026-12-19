import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react'
import {
  JOURNEY_MILESTONES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../../data/portfolioData'
import { usePrefersReducedMotion } from '../../utils/environment'

const FILTER_TABS = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'live', label: 'Live Demos' },
]

function matchesFilter(project, filterId) {
  if (filterId === 'all') return true
  if (filterId === 'live') return Boolean(project.demoUrl)
  const hay = `${project.category} ${project.technologies.join(' ')}`.toLowerCase()
  if (filterId === 'ai') {
    return /ai|ml|rag|llm|gemini|nlp|onnx|vision/.test(hay)
  }
  if (filterId === 'fullstack') {
    return /full-stack|next\.js|react|fastapi|express|supabase|mysql|postgresql/.test(hay)
  }
  return true
}

export default function RecruiterMode({
  webglAvailable,
  fallbackReason,
  onSwitchToUniverse,
  onOpenCaseStudy,
}) {
  const reducedMotion = usePrefersReducedMotion()
  const [projectFilter, setProjectFilter] = useState('all')

  const filteredProjects = useMemo(
    () => PROJECTS.filter((p) => matchesFilter(p, projectFilter)),
    [projectFilter]
  )

  const liveCount = useMemo(() => PROJECTS.filter((p) => Boolean(p.demoUrl)).length, [])

  const fadeUp = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
        }

  const inViewProps = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
          transition: { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] },
        }

  return (
    <div className="recruiter-page">
      <header className="recruiter-header">
        <div className="recruiter-container recruiter-header-inner">
          <div className="recruiter-brand">
            <span className="brand-dot" aria-hidden="true" />
            <div>
              <strong>{PROFILE.name}</strong>
              <span>{PROFILE.title}</span>
            </div>
          </div>

          <nav className="recruiter-nav" aria-label="Recruiter page navigation">
            <a href="#recruiter-about">Overview</a>
            <a href="#recruiter-projects">Projects</a>
            <a href="#recruiter-skills">Skills</a>
            <a href="#recruiter-journey">Journey</a>
            <a href="#recruiter-contact">Contact</a>
          </nav>

          <div className="recruiter-header-actions">
            <a
              href={PROFILE.links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary compact"
            >
              <Download size={15} />
              Resume
            </a>
            {webglAvailable && (
              <button
                type="button"
                className="btn-secondary compact"
                onClick={onSwitchToUniverse}
              >
                <Globe size={15} />
                3D Universe
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="recruiter-container recruiter-main">
        {fallbackReason === 'webgl-fallback' && (
          <div className="recruiter-notice" role="status">
            WebGL is unavailable or failed to initialize on this device. Showing fast Recruiter Mode.
          </div>
        )}

        {/* Asymmetric 2-Column Hero */}
        <section className="recruiter-hero-grid" id="recruiter-about">
          <motion.div className="recruiter-hero-primary" {...fadeUp(0)}>
            <span className="recruiter-availability-pill">
              <span className="pulse-dot" aria-hidden="true" />
              Recruiter Mode · Open to AI / ML &amp; Full-Stack Internships
            </span>
            <h1>{PROFILE.name}</h1>
            <p className="recruiter-role">{PROFILE.title}</p>
            <p className="recruiter-lead">{PROFILE.headline}</p>
            <p className="recruiter-about-copy">{PROFILE.about}</p>

            <div className="recruiter-cta-row">
              <a
                href={PROFILE.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <Download size={16} />
                Download Resume (PDF)
              </a>
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github size={16} />
                GitHub
              </a>
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Linkedin size={16} />
                LinkedIn
              </a>
              <a href={`mailto:${PROFILE.links.email}`} className="btn-secondary">
                <Mail size={16} />
                Email
              </a>
            </div>
          </motion.div>

          {/* Right Column: Recruiter Snapshot Card */}
          <motion.aside
            className="recruiter-snapshot-card"
            aria-label="Candidate snapshot"
            {...fadeUp(0.1)}
          >
            <p className="panel-eyebrow">Candidate Snapshot</p>

            <div className="snapshot-metrics">
              <div className="snapshot-metric">
                <strong>{PROJECTS.length}</strong>
                <span>Verified Builds</span>
              </div>
              <div className="snapshot-metric">
                <strong>{liveCount}</strong>
                <span>Live on Vercel</span>
              </div>
              <div className="snapshot-metric">
                <strong>{SKILL_CATEGORIES.length}</strong>
                <span>Tech Domains</span>
              </div>
            </div>

            <div className="snapshot-edu">
              <GraduationCap size={19} aria-hidden="true" />
              <div>
                <strong>{PROFILE.education.degree}</strong>
                <p>{PROFILE.education.institution}</p>
                <span className="snapshot-period">
                  <MapPin size={12} aria-hidden="true" />
                  Bhatkal · {PROFILE.education.period}
                </span>
              </div>
            </div>

            <div className="snapshot-highlights">
              <div className="snapshot-highlight-row">
                <Cpu size={15} />
                <span>Local ONNX RAG, Gemini Multimodal &amp; ML Pipelines</span>
              </div>
              <div className="snapshot-highlight-row">
                <Code2 size={15} />
                <span>FastAPI, Next.js 15, React, TypeScript &amp; PostgreSQL</span>
              </div>
              <div className="snapshot-highlight-row">
                <Layers size={15} />
                <span>Supabase, pgvector (HNSW) &amp; Realtime Ledgers</span>
              </div>
            </div>
          </motion.aside>
        </section>

        {/* Projects with Filter Tabs & Layout Animation */}
        <section className="recruiter-section" id="recruiter-projects">
          <motion.div className="recruiter-section-bar" {...inViewProps(0)}>
            <div className="section-heading">
              <p className="panel-eyebrow">Selected Work</p>
              <h2>Projects ({filteredProjects.length})</h2>
            </div>

            <div className="recruiter-filter-row" role="tablist" aria-label="Filter projects">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={projectFilter === tab.id}
                  className={`recruiter-filter-btn ${projectFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setProjectFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div layout className="recruiter-projects-grid">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.2) }}
                  whileHover={reducedMotion ? undefined : { y: -4 }}
                  className={`recruiter-project-card ${project.isFlagship ? 'flagship' : ''}`}
                  style={{ '--card-accent': project.visual.palette.primary }}
                >
                  <div className="project-card-top">
                    <div className="project-meta-row">
                      <span
                        className="star-swatch"
                        style={{ background: project.visual.palette.primary }}
                        aria-hidden="true"
                      />
                      <span className="status-pill">{project.status}</span>
                      {project.isFlagship && (
                        <span className="flagship-pill">
                          <Sparkles size={12} /> Flagship
                        </span>
                      )}
                    </div>
                    <h3>{project.name}</h3>
                    {project.subtitle && (
                      <p className="recruiter-project-subtitle">{project.subtitle}</p>
                    )}
                    <p className="recruiter-project-desc">{project.shortDescription}</p>
                  </div>

                  <div className="recruiter-project-details">
                    <p>
                      <strong>Problem:</strong> {project.problem}
                    </p>
                    <p>
                      <strong>Built:</strong> {project.whatIBuilt}
                    </p>
                  </div>

                  <div className="chip-row">
                    {(project.cardTags || project.technologies).map((tech) => (
                      <span key={tech} className="chip">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="recruiter-project-links">
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-ext-link"
                      >
                        <ExternalLink size={14} />
                        Live Demo
                      </a>
                    )}
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-ext-link"
                      >
                        <Github size={15} />
                        GitHub
                        <ArrowUpRight size={14} />
                      </a>
                    ) : (
                      <span className="panel-muted">
                        {project.pendingNote || 'Repository pending'}
                      </span>
                    )}
                    {project.hasCaseStudyPage && onOpenCaseStudy && (
                      <button
                        type="button"
                        className="inline-ext-link case-study-link-btn"
                        onClick={() => onOpenCaseStudy(project.id)}
                      >
                        Explore Project
                        <ArrowUpRight size={14} />
                      </button>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* Skills Bento Grid */}
        <section className="recruiter-section" id="recruiter-skills">
          <motion.div className="section-heading" {...inViewProps(0)}>
            <p className="panel-eyebrow">Capabilities</p>
            <h2>Technical Skills</h2>
          </motion.div>

          <div className="recruiter-skills-grid bento">
            {SKILL_CATEGORIES.map((category, idx) => (
              <motion.div
                key={category.id}
                className="recruiter-skill-card"
                {...inViewProps(Math.min(idx * 0.05, 0.25))}
                whileHover={reducedMotion ? undefined : { y: -3 }}
              >
                <h3>{category.name}</h3>
                <div className="chip-row">
                  {category.items.map((item) => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Vertical Timeline Journey */}
        <section className="recruiter-section" id="recruiter-journey">
          <motion.div className="section-heading" {...inViewProps(0)}>
            <p className="panel-eyebrow">Timeline</p>
            <h2>Education &amp; Journey</h2>
          </motion.div>

          <div className="recruiter-timeline">
            {JOURNEY_MILESTONES.map((m, idx) => (
              <motion.div
                key={m.event}
                className="recruiter-timeline-item"
                {...inViewProps(Math.min(idx * 0.06, 0.24))}
              >
                <div className="timeline-marker" aria-hidden="true" />
                <div className="recruiter-journey-item">
                  <span className="panel-eyebrow">{m.date}</span>
                  <h3>{m.event}</h3>
                  <p>{m.explanation}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Contact Banner */}
        <motion.section
          className="recruiter-section recruiter-contact-box"
          id="recruiter-contact"
          {...inViewProps(0)}
        >
          <div className="recruiter-contact-inner">
            <div>
              <p className="panel-eyebrow">Opportunities</p>
              <h2>An idea worth building? Let&apos;s connect.</h2>
              <p>
                Seeking AI Engineer, Machine Learning, and Full-Stack internship roles.
              </p>
            </div>
            <div className="recruiter-cta-row">
              <a href={`mailto:${PROFILE.links.email}`} className="btn-primary">
                <Mail size={16} />
                {PROFILE.links.email}
              </a>
              <a
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Linkedin size={16} />
                LinkedIn
              </a>
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github size={16} />
                GitHub
              </a>
              <a
                href={PROFILE.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Download size={16} />
                Resume (PDF)
              </a>
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  )
}
