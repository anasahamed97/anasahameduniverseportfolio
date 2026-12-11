import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { JOURNEY_MILESTONES } from '../../data/portfolioData'

export default function JourneyPathway({
  isJourneyActive,
  selectedMilestoneIndex,
  reducedMotion,
  onSelectMilestone,
}) {
  const pointerDownRef = useRef(null)

  const { curve, tubeGeo, tubeMat, nodePositions, nodeGeo, ringGeo } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-14.5, -3.6, 10.5),
      new THREE.Vector3(-5.8, -5.2, 15.2),
      new THREE.Vector3(5.6, -4.6, 14.8),
      new THREE.Vector3(14.8, -2.8, 9.2),
    ]
    const c = new THREE.CatmullRomCurve3(pts)
    const tGeo = new THREE.TubeGeometry(c, 72, 0.045, 8, false)
    const tMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const nPos = JOURNEY_MILESTONES.map((_, idx) => {
      const t = JOURNEY_MILESTONES.length === 1 ? 0.5 : idx / (JOURNEY_MILESTONES.length - 1)
      return c.getPoint(t)
    })

    return {
      curve: c,
      tubeGeo: tGeo,
      tubeMat: tMat,
      nodePositions: nPos,
      nodeGeo: new THREE.SphereGeometry(0.28, 20, 20),
      ringGeo: new THREE.TorusGeometry(0.46, 0.025, 10, 32),
    }
  }, [])

  useEffect(() => {
    return () => {
      tubeGeo.dispose()
      tubeMat.dispose()
      nodeGeo.dispose()
      ringGeo.dispose()
    }
  }, [tubeGeo, tubeMat, nodeGeo, ringGeo])

  useFrame((_, delta) => {
    const targetOpacity = isJourneyActive ? 0.52 : 0.14
    tubeMat.opacity = THREE.MathUtils.lerp(tubeMat.opacity, targetOpacity, Math.min(1, delta * 5))
  })

  const handlePointerDown = (e) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e, idx) => {
    if (!pointerDownRef.current) return
    const dx = e.clientX - pointerDownRef.current.x
    const dy = e.clientY - pointerDownRef.current.y
    pointerDownRef.current = null
    if (Math.hypot(dx, dy) <= 6) {
      e.stopPropagation()
      onSelectMilestone(idx)
    }
  }

  return (
    <group>
      <mesh geometry={tubeGeo} material={tubeMat} />
      {nodePositions.map((pos, idx) => {
        const isSelected = selectedMilestoneIndex === idx
        const col = isSelected ? '#fbbf24' : idx === JOURNEY_MILESTONES.length - 1 ? '#34d399' : '#7dd3fc'
        return (
          <group key={JOURNEY_MILESTONES[idx].event} position={pos}>
            <mesh
              geometry={nodeGeo}
              onPointerOver={(e) => {
                e.stopPropagation()
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto'
              }}
              onPointerDown={handlePointerDown}
              onPointerUp={(e) => handlePointerUp(e, idx)}
            >
              <meshBasicMaterial
                color={col}
                transparent
                opacity={isJourneyActive || isSelected ? 0.96 : 0.45}
              />
            </mesh>
            <mesh geometry={ringGeo} rotation={[Math.PI / 2, 0, 0]}>
              <meshBasicMaterial
                color={col}
                transparent
                opacity={isSelected ? 0.85 : isJourneyActive ? 0.45 : 0.18}
                depthWrite={false}
              />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
