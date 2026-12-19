import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import RecruiterMode from './components/recruiter/RecruiterMode'
import BillLiveCaseStudy from './components/projects/BillLiveCaseStudy'
import { isWebGLAvailable } from './utils/environment'
import './universe.css'

const UniverseExperience = lazy(() => import('./components/universe/UniverseExperience'))

function getInitialMode(webglSupported) {
  if (typeof window === 'undefined') return 'recruiter'
  const params = new URLSearchParams(window.location.search)
  const path = window.location.pathname.toLowerCase()
  if (path === '/projects/billlive' || params.get('project') === 'billlive') {
    return 'billlive'
  }
  if (!webglSupported) return 'recruiter'
  if (path === '/recruiter' || params.get('mode') === 'recruiter') {
    return 'recruiter'
  }
  return 'universe'
}

export default function App() {
  const [webglAvailable] = useState(() => isWebGLAvailable())
  const [mode, setMode] = useState(() => getInitialMode(isWebGLAvailable()))
  const [fallbackReason, setFallbackReason] = useState(() =>
    isWebGLAvailable() ? null : 'webgl-fallback'
  )

  const switchToRecruiter = useCallback((reason = null) => {
    setFallbackReason(reason)
    setMode('recruiter')
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.delete('project')
      url.searchParams.set('mode', 'recruiter')
      if (url.pathname.toLowerCase() === '/projects/billlive') {
        url.pathname = '/'
      }
      window.history.pushState({ mode: 'recruiter' }, '', url.toString())
    }
  }, [])

  const switchToUniverse = useCallback(() => {
    if (!webglAvailable) return
    setFallbackReason(null)
    setMode('universe')
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.delete('mode')
      url.searchParams.delete('project')
      if (
        url.pathname.toLowerCase() === '/recruiter' ||
        url.pathname.toLowerCase() === '/projects/billlive'
      ) {
        url.pathname = '/'
      }
      window.history.pushState({ mode: 'universe' }, '', url.toString())
    }
  }, [webglAvailable])

  const openCaseStudy = useCallback((projectId) => {
    if (projectId !== 'billlive') return
    setMode('billlive')
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.delete('mode')
      url.searchParams.set('project', 'billlive')
      window.history.pushState({ mode: 'billlive' }, '', url.toString())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [])

  useEffect(() => {
    const onPopState = () => {
      setMode(getInitialMode(webglAvailable))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [webglAvailable])

  if (mode === 'billlive') {
    return (
      <BillLiveCaseStudy
        webglAvailable={webglAvailable}
        onBackToUniverse={switchToUniverse}
        onSwitchToRecruiter={() => switchToRecruiter(null)}
      />
    )
  }

  if (mode === 'recruiter') {
    return (
      <RecruiterMode
        webglAvailable={webglAvailable}
        fallbackReason={fallbackReason}
        onSwitchToUniverse={switchToUniverse}
        onOpenCaseStudy={openCaseStudy}
      />
    )
  }

  return (
    <Suspense
      fallback={
        <div className="universe-loading-overlay" role="status" aria-live="polite">
          <div className="loading-card">
            <div className="loading-ring" aria-hidden="true" />
            <h1>Anas Ahamed</h1>
            <p className="loading-subtitle">AI &amp; Machine Learning Engineer</p>
            <p className="loading-status">Loading 3D universe…</p>
            <button
              type="button"
              className="recruiter-cta-btn large"
              onClick={() => switchToRecruiter(null)}
            >
              Enter Recruiter Mode (Instant View)
            </button>
          </div>
        </div>
      }
    >
      <UniverseExperience
        onSwitchToRecruiter={switchToRecruiter}
        onOpenCaseStudy={openCaseStudy}
      />
    </Suspense>
  )
}
