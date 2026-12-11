import React, { Component, useMemo, useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildNetwork(count, seed) {
  const rand = mulberry32(seed)
  const pts = []
  for (let i = 0; i < count; i++) {
    const radius = 1.0 + rand() * 1.15
    const theta = rand() * Math.PI * 2
    const phi = Math.acos(2 * rand() - 1)
    pts.push(
      new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      )
    )
  }
  const edges = new Set()
  const violetPositions = []
  const cyanPositions = []
  let edgeIndex = 0
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: p.distanceTo(q) }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .forEach(({ j, d }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`
        if (d < 1.05 && !edges.has(key)) {
          edges.add(key)
          const target = edgeIndex % 4 === 0 ? cyanPositions : violetPositions
          target.push(p.x, p.y, p.z, pts[j].x, pts[j].y, pts[j].z)
          edgeIndex++
        }
      })
  })
  return {
    pts,
    violetEdges: new Float32Array(violetPositions),
    cyanEdges: new Float32Array(cyanPositions),
  }
}

function usePointer() {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
  return pointer
}

function Network({ reducedMotion, isCompact }) {
  const group = useRef()
  const dust = useRef()
  const core = useRef()
  const halo = useRef()
  const nodesRef = useRef()
  const pointer = usePointer()
  const nodeCount = isCompact ? 42 : 68
  const dustCount = isCompact ? 80 : 150

  const { pts, violetGeo, cyanGeo, dustGeo, nodeGeo, nodeMat } = useMemo(() => {
    const { pts, violetEdges, cyanEdges } = buildNetwork(nodeCount, 7)
    const rand = mulberry32(42)
    const dustArr = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      const r = 1.65 + rand() * 1.35
      const t = rand() * Math.PI * 2
      const p = 2 * rand() - 1
      const s = Math.sqrt(1 - p * p)
      dustArr[i * 3] = r * s * Math.cos(t)
      dustArr[i * 3 + 1] = r * s * Math.sin(t)
      dustArr[i * 3 + 2] = r * p
    }

    const vGeo = new THREE.BufferGeometry()
    vGeo.setAttribute('position', new THREE.BufferAttribute(violetEdges, 3))

    const cGeo = new THREE.BufferGeometry()
    cGeo.setAttribute('position', new THREE.BufferAttribute(cyanEdges, 3))

    const dGeo = new THREE.BufferGeometry()
    dGeo.setAttribute('position', new THREE.BufferAttribute(dustArr, 3))

    const nGeo = new THREE.SphereGeometry(isCompact ? 0.022 : 0.028, 10, 10)
    const nMat = new THREE.MeshBasicMaterial()

    return { pts, violetGeo: vGeo, cyanGeo: cGeo, dustGeo: dGeo, nodeGeo: nGeo, nodeMat: nMat }
  }, [nodeCount, dustCount, isCompact])

  useEffect(() => {
    if (!nodesRef.current) return
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    pts.forEach((p, i) => {
      dummy.position.copy(p)
      dummy.updateMatrix()
      nodesRef.current.setMatrixAt(i, dummy.matrix)
      color.set(i % 5 === 0 ? '#38bdf8' : i % 3 === 0 ? '#ddd6fe' : '#a78bfa')
      nodesRef.current.setColorAt(i, color)
    })
    nodesRef.current.instanceMatrix.needsUpdate = true
    if (nodesRef.current.instanceColor) nodesRef.current.instanceColor.needsUpdate = true
  }, [pts])

  useEffect(() => {
    return () => {
      violetGeo.dispose()
      cyanGeo.dispose()
      dustGeo.dispose()
      nodeGeo.dispose()
      nodeMat.dispose()
    }
  }, [violetGeo, cyanGeo, dustGeo, nodeGeo, nodeMat])

  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return
    const t = state.clock.elapsedTime
    const px = pointer.current.x
    const py = pointer.current.y
    const damp = 1 - Math.exp(-delta * 4)

    group.current.rotation.y += delta * 0.075
    const targetX = py * 0.16 + Math.sin(t * 0.2) * 0.06
    const targetZ = -px * 0.12 + Math.sin(t * 0.14) * 0.04
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, damp)
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, targetZ, damp)

    if (core.current) {
      const pulse = 1 + Math.sin(t * 1.25) * 0.04
      core.current.scale.setScalar(pulse)
    }
    if (halo.current) {
      halo.current.material.opacity = 0.065 + Math.sin(t * 1.25) * 0.025
    }
    if (dust.current) dust.current.rotation.y -= delta * 0.018
  })

  return (
    <>
      <group ref={group}>
        <lineSegments geometry={violetGeo}>
          <lineBasicMaterial color="#8b5cf6" transparent opacity={0.25} />
        </lineSegments>
        <lineSegments geometry={cyanGeo}>
          <lineBasicMaterial color="#38bdf8" transparent opacity={0.23} />
        </lineSegments>
        <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, pts.length]} />
        <mesh ref={core}>
          <icosahedronGeometry args={[0.22, 2]} />
          <meshStandardMaterial
            color="#a78bfa"
            emissive="#6d28d9"
            emissiveIntensity={1.15}
            roughness={0.32}
            metalness={0.25}
          />
        </mesh>
        <mesh ref={halo}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.07} depthWrite={false} />
        </mesh>
      </group>
      <points ref={dust} geometry={dustGeo}>
        <pointsMaterial color="#a78bfa" size={0.015} sizeAttenuation transparent opacity={0.42} depthWrite={false} />
      </points>
    </>
  )
}

function NeuralFallback() {
  return (
    <div className="neural-fallback" aria-label="Neural network illustration">
      <div className="neural-fallback-ring neural-fallback-ring-1" />
      <div className="neural-fallback-ring neural-fallback-ring-2" />
      <div className="neural-fallback-core" />
    </div>
  )
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return <NeuralFallback />
    return this.props.children
  }
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')))
  } catch {
    return false
  }
}

export default function NeuralScene({ reducedMotion = false }) {
  const containerRef = useRef(null)
  const [dpr] = useState(() => [1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.75)])
  const [webglSupported] = useState(() => (typeof window !== 'undefined' ? detectWebGL() : true))
  const [isVisible, setIsVisible] = useState(true)
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  if (!webglSupported) {
    return (
      <div className="neural-canvas" role="img" aria-label="Decorative neural network visualization">
        <NeuralFallback />
      </div>
    )
  }

  return (
    <div ref={containerRef} className="neural-canvas" role="img" aria-label="Interactive 3D neural network visualization">
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 4.45], fov: 42 }}
          dpr={dpr}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          frameloop={reducedMotion || !isVisible ? 'demand' : 'always'}
        >
          <ambientLight intensity={0.65} />
          <pointLight position={[3, 2, 3]} intensity={2.4} color="#a78bfa" />
          <pointLight position={[-3, -2, 1]} intensity={1.4} color="#38bdf8" />
          <Network reducedMotion={reducedMotion} isCompact={isCompact} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  )
}
