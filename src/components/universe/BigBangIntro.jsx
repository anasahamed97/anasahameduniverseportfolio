import React, { useEffect, useRef, useState } from 'react'
import { SkipForward, Volume2 } from 'lucide-react'

const TOTAL_DURATION = 7.4 // seconds
const BANG_TIME = 3.8

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export default function BigBangIntro({ reducedMotion, soundEnabled, onEnableSound, onComplete }) {
  const canvasRef = useRef(null)
  const startTimeRef = useRef(performance.now())
  const [phaseTextVisible, setPhaseTextVisible] = useState(false)
  const [overlayOpacity, setOverlayOpacity] = useState(1)
  const completedRef = useRef(false)

  const finish = () => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete()
  }

  // Keyboard skip (Escape / Space)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Reduced-motion calm reveal
  useEffect(() => {
    if (!reducedMotion) return
    setPhaseTextVisible(true)
    const fadeTimer = setTimeout(() => setOverlayOpacity(0), 1100)
    const doneTimer = setTimeout(() => finish(), 1700)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion])

  // Full 7.4s Big Bang canvas animation
  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    // Pre-generate 320 cosmic matter particles
    const particles = Array.from({ length: 320 }, (_, i) => {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const speed = 0.25 + Math.pow(Math.random(), 0.7) * 1.35
      const size = 0.9 + Math.random() * 2.1
      const palettePick = i % 10
      const color =
        palettePick < 5
          ? '253, 224, 138' // warm gold
          : palettePick < 8
          ? '226, 232, 240' // starlight white
          : '125, 211, 252' // subtle cyan accent
      return {
        dx: Math.sin(phi) * Math.cos(theta),
        dy: Math.sin(phi) * Math.sin(theta),
        dz: Math.cos(phi),
        speed,
        size,
        color,
      }
    })

    const startTime = performance.now()
    startTimeRef.current = startTime
    let rafId = 0
    let textShown = false

    const tick = (now) => {
      const t = (now - startTime) / 1000
      const cx = width * 0.5
      const cy = height * 0.5
      const maxDim = Math.max(width, height)

      // Smooth fade-out of the intro overlay from 5.6s to 7.4s
      if (t >= 5.6) {
        const fade = 1 - easeInOutCubic(clamp01((t - 5.6) / (TOTAL_DURATION - 5.6)))
        setOverlayOpacity(fade)
      }

      if (t >= 4.45 && !textShown) {
        textShown = true
        setPhaseTextVisible(true)
      }

      if (t >= TOTAL_DURATION) {
        finish()
        return
      }

      ctx.clearRect(0, 0, width, height)

      // 1. Deep void background
      ctx.fillStyle = '#020306'
      ctx.fillRect(0, 0, width, height)

      // 2. Singularity appearance (1.0s -> 3.8s)
      if (t >= 0.8 && t < BANG_TIME + 0.4) {
        const appear = clamp01((t - 0.8) / 1.4)
        const tension = clamp01((t - 2.6) / (BANG_TIME - 2.6))
        const pulse = 1 + Math.sin(t * (6 + tension * 14)) * (0.08 + tension * 0.14)
        const coreRadius = (2.5 + appear * 3.5 + tension * 5.0) * pulse
        const glowRadius = 28 + appear * 42 + tension * 95

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius)
        grad.addColorStop(0, `rgba(255, 248, 232, ${0.95 * appear})`)
        grad.addColorStop(0.22, `rgba(251, 191, 36, ${0.55 * appear + tension * 0.25})`)
        grad.addColorStop(0.58, `rgba(234, 88, 12, ${0.18 * appear + tension * 0.16})`)
        grad.addColorStop(1, 'rgba(2, 3, 6, 0)')

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `rgba(255, 250, 240, ${appear})`
        ctx.beginPath()
        ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      // 3. Big Bang expansion (3.8s -> 7.4s)
      if (t >= BANG_TIME) {
        const dt = t - BANG_TIME
        const expand = easeOutExpo(clamp01(dt / 2.6))

        // Soft warm shockwave ring (no harsh white flash)
        const ringRadius = expand * maxDim * 0.62
        const ringAlpha = (1 - clamp01(dt / 2.2)) * 0.42
        if (ringAlpha > 0.005) {
          const shockGrad = ctx.createRadialGradient(
            cx,
            cy,
            Math.max(0, ringRadius - 45),
            cx,
            cy,
            ringRadius + 35
          )
          shockGrad.addColorStop(0, 'rgba(251, 191, 36, 0)')
          shockGrad.addColorStop(0.55, `rgba(251, 191, 36, ${ringAlpha})`)
          shockGrad.addColorStop(0.82, `rgba(125, 211, 252, ${ringAlpha * 0.45})`)
          shockGrad.addColorStop(1, 'rgba(2, 3, 6, 0)')
          ctx.fillStyle = shockGrad
          ctx.beginPath()
          ctx.arc(cx, cy, ringRadius + 35, 0, Math.PI * 2)
          ctx.fill()
        }

        // Expanding 3D-projected cosmic matter particles
        const travel = dt * 340
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i]
          const dist = travel * p.speed * (0.45 + expand * 0.55)
          const px = p.dx * dist
          const py = p.dy * dist
          const pz = p.dz * dist + 420

          if (pz <= 20) continue
          const perspective = 420 / pz
          const sx = cx + px * perspective
          const sy = cy + py * perspective

          if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue

          const alpha = clamp01(dt * 2.2) * (1 - clamp01((dt - 1.8) / 2.0)) * 0.9
          if (alpha <= 0.01) continue

          const r = Math.max(0.6, p.size * perspective * (0.8 + expand * 0.5))
          ctx.fillStyle = `rgba(${p.color}, ${alpha})`
          ctx.beginPath()
          ctx.arc(sx, sy, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion])

  return (
    <div
      className="bigbang-overlay"
      style={{ opacity: overlayOpacity }}
      role="dialog"
      aria-label="Universe introduction"
    >
      <canvas ref={canvasRef} className="bigbang-canvas" aria-hidden="true" />

      <div className={`bigbang-title-wrap ${phaseTextVisible ? 'visible' : ''}`}>
        <p className="bigbang-kicker">AI &amp; MACHINE LEARNING ENGINEER</p>
        <h2 className="bigbang-title">WELCOME TO ANAS AHAMED&apos;S UNIVERSE</h2>
      </div>

      <div className="bigbang-controls">
        {!soundEnabled && onEnableSound && (
          <button
            type="button"
            className="bigbang-skip-btn"
            onClick={() => onEnableSound((performance.now() - startTimeRef.current) / 1000)}
            aria-label="Enable sound"
          >
            <Volume2 size={14} />
            <span>Enable Sound</span>
          </button>
        )}
        <button
          type="button"
          className="bigbang-skip-btn"
          onClick={finish}
          aria-label="Skip introduction"
        >
          <SkipForward size={14} />
          <span>Skip Intro</span>
        </button>
      </div>
    </div>
  )
}
