import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PROJECTS, SKILL_CATEGORIES } from '../../data/portfolioData'

const CATEGORY_COLORS = {
  languages: '#7dd3fc',
  'ai-ml': '#fbbf24',
  genai: '#f59e0b',
  backend: '#38bdf8',
  databases: '#34d399',
  cv: '#2dd4bf',
  tools: '#a78bfa',
}

export default function SkillConstellations({
  isSkillsActive,
  selectedSkill,
  highlightedProjectIds,
  starPositionsRef,
  reducedMotion,
  onSelectSkill,
}) {
  const groupRef = useRef()
  const beamGroupRef = useRef()
  const pointerDownRef = useRef(null)

  const constellations = useMemo(() => {
    const totalCats = SKILL_CATEGORIES.length
    return SKILL_CATEGORIES.map((cat, catIdx) => {
      // Spread constellations along an upper cosmic arc
      const arcAngle = ((catIdx - (totalCats - 1) / 2) / totalCats) * Math.PI * 1.15 - Math.PI * 0.25
      const centerR = 20.5 + (catIdx % 2) * 2.2
      const centerY = 5.2 + Math.sin(catIdx * 1.3) * 1.6
      const cx = Math.cos(arcAngle) * centerR
      const cz = Math.sin(arcAngle) * centerR

      const nodes = cat.items.map((skill, i) => {
        const localAngle = (i / Math.max(cat.items.length, 1)) * Math.PI * 1.6 + catIdx * 0.7
        const localR = 1.1 + (i % 3) * 0.72
        const nx = cx + Math.cos(localAngle) * localR
        const ny = centerY + Math.sin(localAngle * 1.5) * 0.95
        const nz = cz + Math.sin(localAngle) * localR
        return {
          skill,
          position: new THREE.Vector3(nx, ny, nz),
        }
      })

      const linePts = []
      for (let i = 0; i < nodes.length - 1; i++) {
        linePts.push(nodes[i].position, nodes[i + 1].position)
      }
      if (nodes.length > 2) {
        linePts.push(nodes[nodes.length - 1].position, nodes[0].position)
      }

      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts)
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(CATEGORY_COLORS[cat.id] || '#7dd3fc'),
        transparent: true,
        opacity: isSkillsActive ? 0.38 : 0.12,
        depthWrite: false,
      })

      return {
        id: cat.id,
        color: CATEGORY_COLORS[cat.id] || '#7dd3fc',
        nodes,
        lineGeo,
        lineMat,
      }
    })
  }, [isSkillsActive])

  const nodeGeo = useMemo(() => new THREE.SphereGeometry(0.18, 16, 16), [])
  const selectedNodeGeo = useMemo(() => new THREE.SphereGeometry(0.28, 20, 20), [])

  // Dynamic connection lines from selected skill to matching project stars
  const beamGeos = useMemo(() => {
    return Array.from({ length: PROJECTS.length }, () => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3))
      const mat = new THREE.LineBasicMaterial({
        color: '#fbbf24',
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      return { geo, mat }
    })
  }, [])

  useEffect(() => {
    return () => {
      constellations.forEach((c) => {
        c.lineGeo.dispose()
        c.lineMat.dispose()
      })
      nodeGeo.dispose()
      selectedNodeGeo.dispose()
      beamGeos.forEach((b) => {
        b.geo.dispose()
        b.mat.dispose()
      })
    }
  }, [constellations, nodeGeo, selectedNodeGeo, beamGeos])

  const selectedNodePos = useMemo(() => {
    if (!selectedSkill) return null
    for (const c of constellations) {
      const found = c.nodes.find((n) => n.skill === selectedSkill)
      if (found) return found.position
    }
    return null
  }, [selectedSkill, constellations])

  useFrame((state, delta) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime
    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y = Math.sin(t * 0.35) * 0.14
    }

    constellations.forEach((c) => {
      const targetOpacity = isSkillsActive ? 0.42 : 0.1
      c.lineMat.opacity = THREE.MathUtils.lerp(c.lineMat.opacity, targetOpacity, Math.min(1, delta * 5))
    })

    // Update skill-to-project beams
    if (beamGroupRef.current) {
      const children = beamGroupRef.current.children
      const activeIds = highlightedProjectIds || []
      for (let i = 0; i < children.length; i++) {
        const lineObj = children[i]
        const pid = activeIds[i]
        if (selectedNodePos && pid && starPositionsRef.current[pid]) {
          const starPos = starPositionsRef.current[pid]
          const attr = beamGeos[i].geo.attributes.position
          attr.setXYZ(0, selectedNodePos.x, selectedNodePos.y + (groupRef.current?.position.y || 0), selectedNodePos.z)
          attr.setXYZ(1, starPos.x, starPos.y, starPos.z)
          attr.needsUpdate = true
          lineObj.visible = true
        } else {
          lineObj.visible = false
        }
      }
    }
  })

  const handlePointerDown = (e) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e, skill) => {
    if (!pointerDownRef.current) return
    const dx = e.clientX - pointerDownRef.current.x
    const dy = e.clientY - pointerDownRef.current.y
    pointerDownRef.current = null
    if (Math.hypot(dx, dy) <= 6) {
      e.stopPropagation()
      onSelectSkill(skill)
    }
  }

  return (
    <group>
      <group ref={groupRef}>
        {constellations.map((c) => (
          <group key={c.id}>
            <lineSegments geometry={c.lineGeo} material={c.lineMat} />
            {c.nodes.map((node) => {
              const isSelected = selectedSkill === node.skill
              return (
                <mesh
                  key={node.skill}
                  position={node.position}
                  geometry={isSelected ? selectedNodeGeo : nodeGeo}
                  onPointerOver={(e) => {
                    e.stopPropagation()
                    document.body.style.cursor = 'pointer'
                  }}
                  onPointerOut={() => {
                    document.body.style.cursor = 'auto'
                  }}
                  onPointerDown={handlePointerDown}
                  onPointerUp={(e) => handlePointerUp(e, node.skill)}
                >
                  <meshBasicMaterial
                    color={isSelected ? '#fef08a' : c.color}
                    transparent
                    opacity={isSelected ? 1.0 : isSkillsActive ? 0.88 : 0.42}
                  />
                </mesh>
              )
            })}
          </group>
        ))}
      </group>

      {/* Connection beams from selected skill to matching project stars */}
      <group ref={beamGroupRef}>
        {beamGeos.map((b, idx) => (
          <line key={idx} geometry={b.geo} material={b.mat} visible={false} />
        ))}
      </group>
    </group>
  )
}
