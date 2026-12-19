import React from 'react'
import {
  ArrowUpRight,
  Download,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  Sparkles,
} from 'lucide-react'
import {
  JOURNEY_MILESTONES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../../data/portfolioData'

export default function RecruiterMode({
  webglAvailable,
  fallbackReason,
  onSwitchToUniverse,
  onOpenCaseStudy,
}) {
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
            <a href="#recruiter-about">About</a>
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

        {/* Hero / Intro */}
        <section className="recruiter-hero" id="recruiter-about">
          <p className="panel-eyebrow">Recruiter Mode · Fast & Accessible</p>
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
              {PROFILE.links.email}
            </a>
          </div>

          <div className="recruiter-education-card">
            <GraduationCap size={20} aria-hidden="true" />
            <div>
              <strong>{PROFILE.education.degree}</strong>
              <p>
                {PROFILE.education.institution} · {PROFILE.education.period}
              </p>
              <p className="panel-muted">{PROFILE.education.details}</p>
            </div>
          </div>
        </section>

        {/* Projects */}
        <section className="recruiter-section" id="recruiter-projects">
          <div className="section-heading">
            <p className="panel-eyebrow">Selected Work</p>
            <h2>Projects ({PROJECTS.length})</h2>
          </div>

          <div className="recruiter-projects-grid">
            {PROJECTS.map((project) => (
              <article key={project.id} className="recruiter-project-card">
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
                      Live Demo
                      <ArrowUpRight size={14} />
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
              </article>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="recruiter-section" id="recruiter-skills">
          <div className="section-heading">
            <p className="panel-eyebrow">Capabilities</p>
            <h2>Technical Skills</h2>
          </div>

          <div className="recruiter-skills-grid">
            {SKILL_CATEGORIES.map((category) => (
              <div key={category.id} className="recruiter-skill-card">
                <h3>{category.name}</h3>
                <div className="chip-row">
                  {category.items.map((item) => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Journey */}
        <section className="recruiter-section" id="recruiter-journey">
          <div className="section-heading">
            <p className="panel-eyebrow">Timeline</p>
            <h2>Education & Journey</h2>
          </div>

          <div className="recruiter-journey-list">
            {JOURNEY_MILESTONES.map((m) => (
              <div key={m.event} className="recruiter-journey-item">
                <span className="panel-eyebrow">{m.date}</span>
                <h3>{m.event}</h3>
                <p>{m.explanation}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="recruiter-section recruiter-contact-box" id="recruiter-contact">
          <p className="panel-eyebrow">Opportunities</p>
          <h2>An idea worth building? Let&apos;s connect.</h2>
          <p>
            Seeking AI Engineer, Machine Learning, and Generative AI internship roles.
          </p>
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
        </section>
      </main>
    </div>
  )
}
