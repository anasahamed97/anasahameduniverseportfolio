import React, { useEffect, useRef } from 'react'
import { PROJECTS } from '../../data/portfolioData'

export default function UniverseMinimap({
  starPositionsRef,
  cameraPosRef,
  selectedProjectId,
  focusTarget,
  isFlying,
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 116
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = size / 2
    const cy = size / 2
    const scale = 2.6 // maps ~21 world units to ~55px radius

    let rafId = 0
    const draw = () => {
      ctx.clearRect(0, 0, size, size)

      // Subtle radar rings
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)'
      ctx.lineWidth = 1
      ;[18, 34, 50].forEach((r) => {
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
      })

      // Central Black Hole
      ctx.fillStyle = '#020306'
      ctx.strokeStyle = focusTarget === 'blackhole' ? '#fbbf24' : 'rgba(251, 191, 36, 0.72)'
      ctx.lineWidth = focusTarget === 'blackhole' ? 2 : 1.2
      ctx.beginPath()
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // 7 Project Stars
      const positions = starPositionsRef?.current || {}
      PROJECTS.forEach((p) => {
        const pos = positions[p.id]
        if (!pos) return
        const sx = cx + pos.x * scale
        const sy = cy + pos.z * scale
        const isSel = selectedProjectId === p.id

        if (isSel) {
          ctx.strokeStyle = '#fbbf24'
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.arc(sx, sy, 5.5, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.fillStyle = p.visual.palette.primary
        ctx.beginPath()
        ctx.arc(sx, sy, isSel ? 3.2 : 2.3, 0, Math.PI * 2)
        ctx.fill()
      })

      // Current Camera Position
      const camPos = cameraPosRef?.current
      if (camPos) {
        const mx = Math.max(6, Math.min(size - 6, cx + camPos.x * scale))
        const my = Math.max(6, Math.min(size - 6, cy + camPos.z * scale))

        ctx.fillStyle = '#38bdf8'
        ctx.beginPath()
        ctx.arc(mx, my, 2.8, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafId)
  }, [starPositionsRef, cameraPosRef, selectedProjectId, focusTarget])

  return (
    <div
      className={`universe-minimap ${isFlying ? 'is-flying' : ''}`}
      aria-label="Universe spatial minimap"
    >
      <canvas ref={canvasRef} className="minimap-canvas" />
      <span className="minimap-label">RADAR</span>
    </div>
  )
}
