import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileText,
  Github,
  Globe,
  QrCode,
  Receipt,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { PROFILE, PROJECTS } from '../../data/portfolioData'

const ROLE_VIEWS = [
  {
    id: 'patient',
    label: 'Patient Portal',
    icon: Users,
    summary:
      'Hospitalized patients monitor live itemized charges, review billing history, raise billing queries, and acknowledge procedure estimates before billing.',
    capabilities: [
      'Live itemized bill breakdown & running summary',
      'Procedure estimate acknowledgment before costly interventions',
      'Direct billing query submission & status tracking',
      'QR link & email verification access',
    ],
  },
  {
    id: 'staff',
    label: 'Staff Dashboard',
    icon: Activity,
    summary:
      'Clinical and ward staff view assigned patients and record departmental charges accurately as care is delivered.',
    capabilities: [
      'Assigned patient roster & ward context',
      'Departmental charge recording synced in real time',
      'Procedure estimate initiation for patient review',
      'Immediate visibility into billing query context',
    ],
  },
  {
    id: 'billing',
    label: 'Billing Desk',
    icon: Receipt,
    summary:
      'Billing teams review active bills, manage deposits and refunds, issue linked corrections, and resolve patient queries.',
    capabilities: [
      'Bill review, deposits, and refund processing',
      'Append-only linked billing corrections (no silent edits)',
      'Dispute & query resolution workflow',
      'Duplicate transaction prevention checks',
    ],
  },
  {
    id: 'admin',
    label: 'Admin Dashboard',
    icon: ShieldCheck,
    summary:
      'Hospital administrators configure departments, maintain service pricing catalogs, manage staff accounts, and inspect audit history.',
    capabilities: [
      'Department & service pricing catalog management',
      'Role-based staff account administration',
      'Full financial & operational audit trail',
      'Automated integrity across billing workflows',
    ],
  },
]

const FEATURE_ICONS = [
  Receipt,
  Users,
  Activity,
  FileText,
  ShieldCheck,
  ClipboardCheck,
  QrCode,
  Database,
  Globe,
]

export default function BillLiveCaseStudy({
  webglAvailable,
  onBackToUniverse,
  onSwitchToRecruiter,
}) {
  const billlive = PROJECTS.find((p) => p.id === 'billlive')
  const [activeRole, setActiveRole] = useState('patient')

  if (!billlive) return null
  const currentRole = ROLE_VIEWS.find((r) => r.id === activeRole) || ROLE_VIEWS[0]

  return (
    <div className="case-study-page">
      {/* Top Sticky Bar */}
      <header className="case-study-header">
        <div className="recruiter-container case-study-header-inner">
          <div className="case-study-nav-left">
            {webglAvailable && (
              <button
                type="button"
                className="btn-secondary compact"
                onClick={onBackToUniverse}
              >
                <ArrowLeft size={15} />
                Back to 3D Universe
              </button>
            )}
            <button
              type="button"
              className="btn-secondary compact"
              onClick={onSwitchToRecruiter}
            >
              <Briefcase size={15} />
              Recruiter Mode
            </button>
          </div>

          <div className="case-study-nav-right">
            <a
              href={billlive.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary compact"
            >
              <Github size={15} />
              GitHub
            </a>
            <a
              href={billlive.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary compact billlive-btn"
            >
              Live Demo
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </header>

      <main className="recruiter-container case-study-main">
        {/* 1. Hero */}
        <motion.section
          className="case-hero"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="case-hero-copy">
            <p className="case-eyebrow">{billlive.category}</p>
            <h1>{billlive.name}</h1>
            <p className="case-tagline">{billlive.tagline}</p>
            <p className="case-overview">
              BillLive is a real-time hospital billing transparency and patient dispute resolution
              platform. It enables hospitalized patients to monitor itemized expenses, review
              charges, raise billing queries, and acknowledge estimates for expensive procedures.
            </p>
            <p className="case-overview-sub">
              The platform helps reduce unexpected bills at discharge and improves communication
              between patients, hospital staff, and billing teams.
            </p>

            <div className="recruiter-cta-row">
              <a
                href={billlive.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary billlive-btn"
              >
                Live Demo
                <ArrowUpRight size={15} />
              </a>
              <a
                href={billlive.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github size={16} />
                View on GitHub
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* Interactive Product Architecture / Dashboard Preview */}
          <div className="case-preview-card" aria-label="BillLive dashboard workflow preview">
            <div className="case-preview-topbar">
              <span className="case-preview-dot" />
              <span className="case-preview-dot" />
              <span className="case-preview-dot" />
              <span className="case-preview-url">billlive.vercel.app · Synchronized Workflows</span>
            </div>
            <div className="case-preview-body">
              <div className="case-preview-badge-row">
                <span className="billlive-pill">Supabase Realtime</span>
                <span className="billlive-pill">Integer-Paise Ledger</span>
                <span className="billlive-pill">QR Patient Access</span>
              </div>
              <div className="case-preview-lanes">
                {ROLE_VIEWS.map((role) => {
                  const Icon = role.icon
                  return (
                    <button
                      key={role.id}
                      type="button"
                      className={`case-preview-lane ${activeRole === role.id ? 'active' : ''}`}
                      onClick={() => setActiveRole(role.id)}
                    >
                      <Icon size={16} />
                      <div>
                        <strong>{role.label}</strong>
                        <span>{role.capabilities[0]}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 2. The Problem & 3. The Solution */}
        <section className="case-two-col">
          <article className="case-card">
            <p className="case-eyebrow">02 · The Problem</p>
            <h2>Opaque Discharge Bills &amp; Fragmented Communication</h2>
            <p>
              During hospitalization, patients and families often have little visibility into
              accumulating charges until discharge. Unexpected expenses, unclear line items, and
              disconnected communication between clinical staff, patients, and billing teams lead
              to disputes and mistrust.
            </p>
          </article>

          <article className="case-card accent">
            <p className="case-eyebrow">03 · The Solution</p>
            <h2>Real-Time Billing Visibility &amp; Coordinated Workflows</h2>
            <p>
              BillLive connects patients, ward staff, billing desks, and hospital administrators
              around a single synchronized financial ledger. Every charge, estimate approval,
              deposit, correction, and query is visible in real time as care progresses.
            </p>
          </article>
        </section>

        {/* 4. Key Features */}
        <section className="case-section">
          <div className="section-heading">
            <p className="case-eyebrow">04 · Capabilities</p>
            <h2>Key Features</h2>
          </div>

          <div className="case-features-grid">
            {billlive.implementedFeatures.map((feat, idx) => {
              const [title, desc] = feat.split(' — ')
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length]
              return (
                <article key={title} className="case-feature-card">
                  <div className="case-feature-icon">
                    <Icon size={18} />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              )
            })}
          </div>
        </section>

        {/* 5. Product Experience */}
        <section className="case-section">
          <div className="section-heading">
            <p className="case-eyebrow">05 · Product Experience</p>
            <h2>Dedicated Role Dashboards</h2>
          </div>

          <div className="case-role-tabs" role="tablist" aria-label="BillLive role dashboards">
            {ROLE_VIEWS.map((role) => {
              const Icon = role.icon
              const isSelected = activeRole === role.id
              return (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`case-role-tab ${isSelected ? 'active' : ''}`}
                  onClick={() => setActiveRole(role.id)}
                >
                  <Icon size={16} />
                  <span>{role.label}</span>
                </button>
              )
            })}
          </div>

          <div className="case-role-panel" role="tabpanel">
            <h3>{currentRole.label}</h3>
            <p>{currentRole.summary}</p>
            <ul className="case-checklist">
              {currentRole.capabilities.map((cap) => (
                <li key={cap}>
                  <CheckCircle2 size={16} />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6. Technology Stack */}
        <section className="case-section">
          <div className="section-heading">
            <p className="case-eyebrow">06 · Architecture</p>
            <h2>Technology Stack</h2>
          </div>
          <div className="chip-row">
            {billlive.technologies.map((tech) => (
              <span key={tech} className="chip case-tech-chip">
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* 7. Engineering Highlights */}
        <section className="case-section">
          <div className="section-heading">
            <p className="case-eyebrow">07 · Engineering Rigor</p>
            <h2>Engineering Highlights</h2>
          </div>
          <div className="case-highlights-grid">
            {billlive.engineeringHighlights.map((item) => (
              <div key={item} className="case-highlight-item">
                <CheckCircle2 size={17} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Project Links */}
        <section className="case-links-banner">
          <div>
            <p className="case-eyebrow">08 · Explore BillLive</p>
            <h2>Live Application &amp; Source Repository</h2>
            <p>
              Built by {PROFILE.name}. Inspect the live deployment on Vercel or explore the full
              source code and tests on GitHub.
            </p>
          </div>
          <div className="recruiter-cta-row">
            <a
              href={billlive.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary billlive-btn"
            >
              Live Demo
              <ArrowUpRight size={15} />
            </a>
            <a
              href={billlive.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <Github size={16} />
              GitHub Repository
              <ArrowUpRight size={14} />
            </a>
          </div>
        </section>
      </main>
    </div>
  )
}
