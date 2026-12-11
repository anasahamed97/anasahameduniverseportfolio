import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import RecruiterMode from './components/recruiter/RecruiterMode'
import { isWebGLAvailable } from './utils/environment'
import './universe.css'

const UniverseExperience = lazy(() => import('./components/universe/UniverseExperience'))

function getInitialMode(webglSupported) {
  if (typeof window === 'undefined') return 'recruiter'
  if (!webglSupported) return 'recruiter'
  const params = new URLSearchParams(window.location.search)
  const path = window.location.pathname.toLowerCase()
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
      url.searchParams.set('mode', 'recruiter')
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
      if (url.pathname.toLowerCase() === '/recruiter') {
        url.pathname = '/'
      }
      window.history.pushState({ mode: 'universe' }, '', url.toString())
    }
  }, [webglAvailable])

  useEffect(() => {
    const onPopState = () => {
      setMode(getInitialMode(webglAvailable))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [webglAvailable])

  if (mode === 'recruiter') {
    return (
      <RecruiterMode
        webglAvailable={webglAvailable}
        fallbackReason={fallbackReason}
        onSwitchToUniverse={switchToUniverse}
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
      <UniverseExperience onSwitchToRecruiter={switchToRecruiter} />
    </Suspense>
  )
}
