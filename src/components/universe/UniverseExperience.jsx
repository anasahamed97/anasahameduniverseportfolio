import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Briefcase,
  Compass,
  Menu,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import * as THREE from 'three'
import { getProjectsForSkill, NAV_ITEMS, PROFILE, PROJECTS } from '../../data/portfolioData'
import { useIsCompactViewport, usePrefersReducedMotion } from '../../utils/environment'
import { soundEngine } from '../../utils/soundEngine'
import UniverseCanvas from './UniverseCanvas'
import BigBangIntro from './BigBangIntro'
import UniverseMinimap from './UniverseMinimap'
import UniversePanels from '../panels/UniversePanels'
import AskUniversePanel from '../panels/AskUniversePanel'

const INTRO_SESSION_KEY = 'universe_intro_seen'

function getInitialIntroPhase() {
  try {
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(INTRO_SESSION_KEY) === '1') {
      return 'universe'
    }
  } catch {
    // Ignore storage errors
  }
  return 'playing'
}

export default function UniverseExperience({ onSwitchToRecruiter, onOpenCaseStudy }) {
  const isCompact = useIsCompactViewport()
  const reducedMotion = usePrefersReducedMotion()

  const [isReady, setIsReady] = useState(false)
  const [introPhase, setIntroPhase] = useState(getInitialIntroPhase)
  const [activePanel, setActivePanel] = useState(null)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [selectedSkill, setSelectedSkill] = useState(null)
  const [selectedMilestoneIndex, setSelectedMilestoneIndex] = useState(null)
  const [focusTarget, setFocusTarget] = useState('overview')
  const [resetNonce, setResetNonce] = useState(0)

  const [hoveredStar, setHoveredStar] = useState(null)
  const [hoveredBlackHole, setHoveredBlackHole] = useState(false)
  const tooltipRef = useRef(null)
  const initialHoverPosRef = useRef({ x: 0, y: 0 })

  const [qualityMode, setQualityMode] = useState('auto')
  const [qualityTier, setQualityTier] = useState(() => (isCompact ? 'medium' : 'high'))
  const [fps, setFps] = useState(null)
  const [isFlying, setIsFlying] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [audioPrefs, setAudioPrefs] = useState(() => soundEngine.getPrefs())
  const [audioMenuOpen, setAudioMenuOpen] = useState(false)
  const [askOpen, setAskOpen] = useState(false)

  const starPositionsRef = useRef({})
  const cameraPosRef = useRef(new THREE.Vector3(12, 8, 16))

  // Unlock Web Audio on the first user gesture if not muted
  useEffect(() => {
    const unlockOnFirstGesture = () => {
      if (!soundEngine.initialized && !soundEngine.getPrefs().muted) {
        soundEngine.init(false)
        setAudioPrefs(soundEngine.getPrefs())
      }
    }
    window.addEventListener('pointerdown', unlockOnFirstGesture, { once: true, capture: true })
    window.addEventListener('keydown', unlockOnFirstGesture, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', unlockOnFirstGesture, { capture: true })
      window.removeEventListener('keydown', unlockOnFirstGesture, { capture: true })
      soundEngine.dispose()
    }
  }, [])

  const showDebugFps = useMemo(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug'),
    []
  )

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) || null,
    [selectedProjectId]
  )

  const highlightedProjects = useMemo(
    () => getProjectsForSkill(selectedSkill),
    [selectedSkill]
  )

  const highlightedProjectIds = useMemo(
    () => highlightedProjects.map((p) => p.id),
    [highlightedProjects]
  )

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1')
    } catch {
      // Ignore
    }
    setIntroPhase('universe')
  }, [])

  const handleReplayIntro = useCallback(() => {
    setActivePanel(null)
    setSelectedProjectId(null)
    setFocusTarget('overview')
    setMobileMenuOpen(false)
    setIntroPhase('playing')
    if (!audioPrefs.muted) {
      if (!soundEngine.initialized) {
        soundEngine.init(false)
        setAudioPrefs(soundEngine.getPrefs())
      }
      soundEngine.playBigBang(0)
    }
  }, [audioPrefs.muted])

  const handleToggleMute = useCallback(() => {
    if (!soundEngine.initialized) {
      soundEngine.init(false)
      setAudioPrefs(soundEngine.getPrefs())
      return
    }
    const nextMuted = !audioPrefs.muted
    soundEngine.setMuted(nextMuted)
    setAudioPrefs(soundEngine.getPrefs())
  }, [audioPrefs.muted])

  const handleAmbientVolume = useCallback((e) => {
    const val = parseFloat(e.target.value)
    soundEngine.setAmbientVolume(val)
    setAudioPrefs(soundEngine.getPrefs())
  }, [])

  const handleSfxVolume = useCallback((e) => {
    const val = parseFloat(e.target.value)
    soundEngine.setSfxVolume(val)
    setAudioPrefs(soundEngine.getPrefs())
  }, [])

  const handleResetView = useCallback(() => {
    soundEngine.playNavTone()
    setActivePanel(null)
    setSelectedProjectId(null)
    setSelectedSkill(null)
    setSelectedMilestoneIndex(null)
    setFocusTarget('overview')
    setResetNonce((n) => n + 1)
  }, [])

  const handleSelectBlackHole = useCallback(() => {
    soundEngine.playBlackHole(true)
    setSelectedProjectId(null)
    setSelectedSkill(null)
    setSelectedMilestoneIndex(null)
    setActivePanel('blackhole')
    setFocusTarget('blackhole')
    setMobileMenuOpen(false)
  }, [])

  const handleSelectProject = useCallback((project) => {
    const idx = PROJECTS.findIndex((p) => p.id === project.id)
    soundEngine.playStarChime(idx >= 0 ? idx : 0, true)
    setAskOpen(false)
    setSelectedProjectId(project.id)
    setSelectedSkill(null)
    setActivePanel('project')
    setFocusTarget(project.id)
    setHoveredStar(null)
    setMobileMenuOpen(false)
  }, [])

  const handleSelectSkill = useCallback((skill) => {
    soundEngine.playSkillTone()
    setSelectedProjectId(null)
    setActivePanel('skills')
    setSelectedSkill((prev) => (prev === skill ? null : skill))
    setFocusTarget('skills')
    setMobileMenuOpen(false)
  }, [])

  const handleSelectMilestone = useCallback((idx) => {
    soundEngine.playNavTone()
    setSelectedProjectId(null)
    setSelectedSkill(null)
    setActivePanel('journey')
    setSelectedMilestoneIndex(idx)
    setFocusTarget('journey')
    setMobileMenuOpen(false)
  }, [])

  const handleNavClick = useCallback(
    (navId) => {
      setMobileMenuOpen(false)
      if (navId === 'about') {
        handleSelectBlackHole()
        return
      }
      soundEngine.playNavTone()
      setSelectedProjectId(null)
      if (navId === 'projects') {
        setSelectedSkill(null)
        setSelectedMilestoneIndex(null)
        setActivePanel('projects')
        setFocusTarget('overview')
        return
      }
      if (navId === 'skills') {
        setSelectedMilestoneIndex(null)
        setActivePanel('skills')
        setFocusTarget('skills')
        return
      }
      if (navId === 'journey') {
        setSelectedSkill(null)
        setActivePanel('journey')
        setFocusTarget('journey')
        return
      }
      if (navId === 'contact') {
        setSelectedSkill(null)
        setSelectedMilestoneIndex(null)
        setActivePanel('contact')
        setFocusTarget('contact')
        return
      }
      setActivePanel(navId)
    },
    [handleSelectBlackHole]
  )

  const handleHoverBlackHole = useCallback((hovered) => {
    setHoveredBlackHole(hovered)
    if (hovered) {
      soundEngine.playBlackHole(false)
    }
  }, [])

  const handleHoverStar = useCallback((project, pos) => {
    if (pos) {
      initialHoverPosRef.current = pos
    }
    if (project) {
      const idx = PROJECTS.findIndex((p) => p.id === project.id)
      soundEngine.playStarChime(idx >= 0 ? idx : 0, false)
    }
    setHoveredStar(project)
  }, [])

  const handleClosePanel = useCallback(() => {
    soundEngine.playNavTone()
    setActivePanel(null)
    setAskOpen(false)
    setSelectedProjectId(null)
    setSelectedSkill(null)
    setSelectedMilestoneIndex(null)
    setFocusTarget('overview')
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClosePanel()
        setMobileMenuOpen(false)
      } else if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = document.activeElement?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          handleResetView()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleClosePanel, handleResetView])

  const handleQualitySelect = (e) => {
    const val = e.target.value
    setQualityMode(val)
    if (val !== 'auto') {
      setQualityTier(val)
    }
  }

  return (
    <div className="universe-shell">
      {/* Top Navigation HUD */}
      <header className={`universe-topbar ${isFlying ? 'is-flying' : ''}`}>
        <button
          type="button"
          className="brand-button"
          onClick={handleResetView}
          aria-label="Anas Ahamed Universe — Reset to overview"
        >
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-text">
            <strong>{PROFILE.name}</strong>
            <span>Universe</span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Universe navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activePanel === item.id ||
              (item.id === 'about' && activePanel === 'blackhole') ||
              (item.id === 'projects' && activePanel === 'project')
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className={`nav-pill ${askOpen ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playNavTone()
              setActivePanel(null)
              setAskOpen((v) => !v)
            }}
            aria-label="Ask the Universe"
          >
            <MessageSquare size={14} />
            <span>Ask Universe</span>
          </button>

          <button
            type="button"
            className="recruiter-cta-btn"
            onClick={onSwitchToRecruiter}
          >
            <Briefcase size={15} />
            <span>Recruiter Mode</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={handleReplayIntro}
            title="Replay Big Bang intro"
            aria-label="Replay Big Bang intro"
          >
            <Sparkles size={15} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={handleResetView}
            title="Reset camera (R)"
            aria-label="Reset camera view"
          >
            <RotateCcw size={16} />
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer" role="navigation" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="mobile-nav-item"
              onClick={() => handleNavClick(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="mobile-nav-item"
            onClick={() => {
              setMobileMenuOpen(false)
              setActivePanel(null)
              setAskOpen(true)
            }}
          >
            Ask Universe
          </button>
          <button
            type="button"
            className="mobile-nav-item highlight"
            onClick={onSwitchToRecruiter}
          >
            Switch to Recruiter Mode
          </button>
        </div>
      )}

      {/* 3D WebGL Universe */}
      <div className="canvas-stage">
        <UniverseCanvas
          projects={PROJECTS}
          selectedId={activePanel === 'blackhole' ? 'blackhole' : selectedProjectId}
          activePanel={activePanel}
          selectedSkill={selectedSkill}
          highlightedProjectIds={highlightedProjectIds}
          selectedMilestoneIndex={selectedMilestoneIndex}
          hoveredStarId={hoveredStar?.id || null}
          hoveredBlackHole={hoveredBlackHole}
          focusTarget={focusTarget}
          resetNonce={resetNonce}
          hasOpenPanel={Boolean(activePanel)}
          qualityMode={qualityMode}
          qualityTier={qualityTier}
          isCompact={isCompact}
          reducedMotion={reducedMotion}
          onAutoTierChange={setQualityTier}
          onFpsSample={setFps}
          onHoverBlackHole={handleHoverBlackHole}
          onSelectBlackHole={handleSelectBlackHole}
          onHoverStar={handleHoverStar}
          hoverTooltipRef={tooltipRef}
          onSelectStar={handleSelectProject}
          onSelectSkill={handleSelectSkill}
          onSelectMilestone={handleSelectMilestone}
          onFlightChange={setIsFlying}
          starPositionsRef={starPositionsRef}
          cameraPosRef={cameraPosRef}
          onReady={() => setIsReady(true)}
          onWebGLFailure={() => onSwitchToRecruiter('webgl-fallback')}
        />
      </div>

      {/* Subtle cinematic vignette */}
      <div className="universe-vignette" aria-hidden="true" />

      {/* Hover Tooltip (Project Star or Black Hole) */}
      {!isCompact && hoveredStar && (
        <div
          ref={tooltipRef}
          className="universe-tooltip"
          style={{
            left: `${Math.min(Math.max(initialHoverPosRef.current.x, 120), window.innerWidth - 160)}px`,
            top: `${Math.max(initialHoverPosRef.current.y - 18, 84)}px`,
            borderColor: hoveredStar.visual.palette.primary,
          }}
          role="status"
        >
          <p className="tooltip-title">{hoveredStar.name}</p>
          <p className="tooltip-desc">{hoveredStar.shortDescription}</p>
          <p className="tooltip-hint">Click to inspect case study</p>
        </div>
      )}

      {!isCompact && hoveredBlackHole && !hoveredStar && (
        <div className="universe-tooltip center-hint" role="status">
          <p className="tooltip-title">{PROFILE.name} · Identity Hub</p>
          <p className="tooltip-desc">Click to open About, Education &amp; Resume</p>
        </div>
      )}

      {/* Bottom HUD Status & Controls */}
      <footer className={`universe-bottom-hud ${isFlying ? 'is-flying' : ''}`}>
        <div className="hud-location-pill">
          <Compass size={14} />
          <span>
            {activePanel === 'blackhole'
              ? 'Focused: Central Black Hole (Identity)'
              : selectedProject
              ? `Focused: ${selectedProject.name}`
              : 'Overview · Drag to orbit · Scroll/pinch to zoom · Click a star'}
          </span>
        </div>

        <div className="hud-quality-control">
          {soundEngine.isAvailable() && (
            <div className="hud-audio-wrap">
              <button
                type="button"
                className="hud-audio-btn"
                onClick={handleToggleMute}
                title={audioPrefs.muted ? 'Unmute audio' : 'Mute audio'}
                aria-label={audioPrefs.muted ? 'Unmute audio' : 'Mute audio'}
              >
                {audioPrefs.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              <button
                type="button"
                className="hud-audio-settings-btn"
                onClick={() => setAudioMenuOpen((v) => !v)}
                aria-label="Audio volume settings"
                aria-expanded={audioMenuOpen}
                title="Audio levels"
              >
                Audio
              </button>

              {audioMenuOpen && (
                <div className="audio-popover" role="dialog" aria-label="Audio volume controls">
                  <div className="audio-slider-row">
                    <label htmlFor="ambient-vol">Ambient</label>
                    <input
                      id="ambient-vol"
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={audioPrefs.ambientVolume}
                      onChange={handleAmbientVolume}
                    />
                  </div>
                  <div className="audio-slider-row">
                    <label htmlFor="sfx-vol">Effects</label>
                    <input
                      id="sfx-vol"
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={audioPrefs.sfxVolume}
                      onChange={handleSfxVolume}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <SlidersHorizontal size={13} aria-hidden="true" />
          <label htmlFor="quality-select" className="sr-only">
            Render Quality
          </label>
          <select
            id="quality-select"
            value={qualityMode}
            onChange={handleQualitySelect}
            aria-label="Graphics quality"
          >
            <option value="auto">Quality: Auto ({qualityTier})</option>
            <option value="high">Quality: High</option>
            <option value="medium">Quality: Medium</option>
            <option value="low">Quality: Low</option>
          </select>
          {showDebugFps && fps !== null && <span className="fps-readout">{fps} FPS</span>}
        </div>
      </footer>

      {/* Stage 4: Optional Radar Minimap */}
      {!isCompact && (
        <UniverseMinimap
          starPositionsRef={starPositionsRef}
          cameraPosRef={cameraPosRef}
          selectedProjectId={selectedProjectId}
          focusTarget={focusTarget}
          isFlying={isFlying}
        />
      )}

      {/* Active HTML Information Panel */}
      <UniversePanels
        activePanel={activePanel}
        selectedProject={selectedProject}
        selectedSkill={selectedSkill}
        highlightedProjects={highlightedProjects}
        selectedMilestoneIndex={selectedMilestoneIndex}
        onSelectSkill={handleSelectSkill}
        onSelectMilestone={handleSelectMilestone}
        onClose={handleClosePanel}
        onSelectProject={handleSelectProject}
        onOpenCaseStudy={onOpenCaseStudy}
      />

      {/* Stage 4: Ask the Universe Panel */}
      <AskUniversePanel
        isOpen={askOpen}
        onClose={() => {
          soundEngine.playNavTone()
          setAskOpen(false)
        }}
        onSelectProject={handleSelectProject}
      />

      {/* Stage 2: Big Bang Cinematic Introduction */}
      {isReady && introPhase === 'playing' && (
        <BigBangIntro
          reducedMotion={reducedMotion}
          soundEnabled={soundEngine.initialized && !audioPrefs.muted}
          onEnableSound={(elapsedSec = 0) => {
            soundEngine.init(false)
            setAudioPrefs(soundEngine.getPrefs())
            soundEngine.playBigBang(elapsedSec)
          }}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Initial Loading Overlay (never blocks Recruiter Mode) */}
      {!isReady && (
        <div className="universe-loading-overlay" role="status" aria-live="polite">
          <div className="loading-card">
            <div className="loading-ring" aria-hidden="true" />
            <h1>{PROFILE.name}</h1>
            <p className="loading-subtitle">{PROFILE.title}</p>
            <p className="loading-status">Initializing interactive 3D universe…</p>
            <button
              type="button"
              className="recruiter-cta-btn large"
              onClick={onSwitchToRecruiter}
            >
              <Briefcase size={16} />
              Enter Recruiter Mode (Instant View)
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
