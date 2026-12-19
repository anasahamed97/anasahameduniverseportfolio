import React, { useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  Download,
  Github,
  Linkedin,
  Mail,
  Sparkles,
  X,
} from 'lucide-react'
import AutoAssistArchitecture from './AutoAssistArchitecture'
import {
  JOURNEY_MILESTONES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../../data/portfolioData'

export default function UniversePanels({
  activePanel,
  selectedProject,
  selectedSkill,
  highlightedProjects,
  selectedMilestoneIndex,
  onSelectSkill,
  onSelectMilestone,
  onClose,
  onSelectProject,
  onOpenCaseStudy,
}) {
  const closeBtnRef = useRef(null)

  useEffect(() => {
    if (activePanel && closeBtnRef.current) {
      closeBtnRef.current.focus()
    }
  }, [activePanel, selectedProject?.id])

  if (!activePanel) return null

  const getTitle = () => {
    if (activePanel === 'blackhole') return 'Central Identity Hub'
    if (activePanel === 'project' && selectedProject) return selectedProject.name
    if (activePanel === 'projects') return `Project Stars (${PROJECTS.length})`
    if (activePanel === 'skills') return 'Technical Skills'
    if (activePanel === 'journey') return 'Engineering Journey'
    if (activePanel === 'contact') return 'Contact & Opportunities'
    return 'Universe Details'
  }

  return (
    <aside
      className="universe-panel"
      role="dialog"
      aria-modal="false"
      aria-label={getTitle()}
    >
      <div className="panel-header">
        <div>
          <p className="panel-eyebrow">
            {activePanel === 'blackhole'
              ? 'Anas Ahamed · Identity'
              : activePanel === 'project' && selectedProject
              ? selectedProject.visual.label
              : 'Anas Ahamed · Universe'}
          </p>
          <h2 className="panel-title">{getTitle()}</h2>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          className="panel-close-btn"
          onClick={onClose}
          aria-label="Close panel"
        >
          <X size={18} />
        </button>
      </div>

      <div className="panel-body">
        {activePanel === 'blackhole' && (
          <div className="panel-stack">
            <section className="panel-card">
              <h3>About</h3>
              <p>{PROFILE.about}</p>
            </section>

            <section className="panel-card">
              <h3>Education</h3>
              <p className="panel-strong">{PROFILE.education.degree}</p>
              <p>{PROFILE.education.institution}</p>
              <p className="panel-muted">{PROFILE.education.period}</p>
              <p className="panel-subtext">{PROFILE.education.details}</p>
            </section>

            <section className="panel-card">
              <h3>Core Focus Areas</h3>
              <div className="chip-row">
                {SKILL_CATEGORIES.slice(0, 5).map((cat) => (
                  <span key={cat.id} className="chip">
                    {cat.name}
                  </span>
                ))}
              </div>
            </section>

            <section className="panel-actions">
              <a
                href={PROFILE.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <Download size={16} />
                Resume (PDF)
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
            </section>
          </div>
        )}

        {activePanel === 'project' && selectedProject && (
          <div className="panel-stack">
            <div className="project-meta-row">
              <span className="status-pill">{selectedProject.status}</span>
              <span className="category-pill">{selectedProject.category}</span>
              {selectedProject.isFlagship && (
                <span className="flagship-pill">
                  <Sparkles size={13} /> Flagship
                </span>
              )}
            </div>

            <section className="panel-card">
              <h3>Overview</h3>
              <p>{selectedProject.shortDescription}</p>
            </section>

            <section className="panel-card">
              <h3>Problem Statement</h3>
              <p>{selectedProject.problem}</p>
            </section>

            <section className="panel-card">
              <h3>What I Built & Role</h3>
              <p className="panel-strong">{selectedProject.role}</p>
              <p>{selectedProject.whatIBuilt}</p>
            </section>

            <section className="panel-card">
              <h3>Technologies</h3>
              <div className="chip-row">
                {selectedProject.technologies.map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>
            </section>

            {selectedProject.implementedFeatures.length > 0 && (
              <section className="panel-card">
                <h3>Implemented Features</h3>
                <ul className="feature-list">
                  {selectedProject.implementedFeatures.map((item) => (
                    <li key={item}>
                      <span className="dot implemented" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {selectedProject.experimentalFeatures.length > 0 && (
              <section className="panel-card">
                <h3>Experimental / In-Progress Features</h3>
                <ul className="feature-list">
                  {selectedProject.experimentalFeatures.map((item) => (
                    <li key={item}>
                      <span className="dot experimental" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {selectedProject.plannedFeatures.length > 0 && (
              <section className="panel-card">
                <h3>Planned</h3>
                <ul className="feature-list">
                  {selectedProject.plannedFeatures.map((item) => (
                    <li key={item}>
                      <span className="dot planned" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {selectedProject.architectureDiagram && (
              <AutoAssistArchitecture diagram={selectedProject.architectureDiagram} />
            )}

            <section className="panel-actions">
              {selectedProject.githubUrl ? (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <Github size={16} />
                  View Repository
                  <ArrowUpRight size={14} />
                </a>
              ) : (
                <span className="btn-disabled">
                  {selectedProject.pendingNote || 'Repository link unavailable'}
                </span>
              )}

              {selectedProject.demoUrl && (
                <a
                  href={selectedProject.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Live Demo
                  <ArrowUpRight size={14} />
                </a>
              )}

              {selectedProject.hasCaseStudyPage && onOpenCaseStudy && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onOpenCaseStudy(selectedProject.id)}
                >
                  Explore Project Case Study
                  <ArrowUpRight size={14} />
                </button>
              )}
            </section>
          </div>
        )}

        {activePanel === 'projects' && (
          <div className="panel-stack">
            <p className="panel-muted">
              Select a star below or click directly in the 3D universe to focus and inspect its case study.
            </p>
            <div className="project-selector-list">
              {PROJECTS.map((project) => (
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

        {activePanel === 'skills' && (
          <div className="panel-stack">
            <p className="panel-muted">
              Select any skill below or click a constellation star in 3D to illuminate the projects that use it.
            </p>
            {selectedSkill && (
              <section className="panel-card highlighted">
                <p className="panel-eyebrow">SELECTED SKILL</p>
                <h3>{selectedSkill}</h3>
                {highlightedProjects && highlightedProjects.length > 0 ? (
                  <div className="project-selector-list">
                    {highlightedProjects.map((project) => (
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
                ) : (
                  <p className="panel-muted">
                    Core engineering skill applied across coursework and development workflows.
                  </p>
                )}
              </section>
            )}
            {SKILL_CATEGORIES.map((category) => (
              <section key={category.id} className="panel-card">
                <h3>{category.name}</h3>
                <div className="chip-row">
                  {category.items.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className={`chip chip-btn ${selectedSkill === skill ? 'active' : ''}`}
                      onClick={() => onSelectSkill && onSelectSkill(skill)}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {activePanel === 'journey' && (
          <div className="panel-stack">
            <p className="panel-muted">
              Academic and engineering milestones along the cosmic pathway. Click a milestone or 3D node to focus it.
            </p>
            {JOURNEY_MILESTONES.map((milestone, idx) => (
              <section
                key={milestone.event}
                className={`panel-card ${selectedMilestoneIndex === idx ? 'highlighted' : ''}`}
                onClick={() => onSelectMilestone && onSelectMilestone(idx)}
                style={{ cursor: 'pointer' }}
              >
                <p className="panel-eyebrow">{milestone.date}</p>
                <h3>{milestone.event}</h3>
                <p>{milestone.explanation}</p>
                {milestone.relatedProject && (
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      const target = PROJECTS.find((p) => p.id === milestone.relatedProject)
                      if (target) onSelectProject(target)
                    }}
                  >
                    Inspect related project star →
                  </button>
                )}
              </section>
            ))}
          </div>
        )}

        {activePanel === 'contact' && (
          <div className="panel-stack">
            <section className="panel-card highlighted">
              <p className="panel-eyebrow">COSMIC HORIZON</p>
              <h3>AN IDEA WORTH BUILDING? LET&apos;S CONNECT.</h3>
              <p>
                Open to AI Engineer, Machine Learning, and Generative AI internship opportunities as well as collaborative engineering projects.
              </p>
            </section>
            <section className="panel-actions">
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
            </section>
          </div>
        )}
      </div>
    </aside>
  )
}
