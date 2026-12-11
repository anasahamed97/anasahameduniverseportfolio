import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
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

const CORONA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const CORONA_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = exp(-d * d * 4.2) * 0.65 + exp(-d * 3.0) * 0.25;
    float alpha = clamp(glow * uIntensity, 0.0, 0.85) * smoothstep(1.0, 0.68, d);
    gl_FragColor = vec4(uColor, alpha);
  }
`

export default function ProjectStar({
  project,
  index,
  qualityTier,
  reducedMotion,
  isSelected,
  isHovered,
  starPositionsRef,
  hoverTooltipRef,
  onHover,
  onSelect,
}) {
  const { camera, size } = useThree()
  const starGroupRef = useRef()
  const coronaRef = useRef()
  const coreMeshRef = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()
  const satellitesRef = useRef()
  const pointerDownRef = useRef(null)
  const angleRef = useRef(project.visual.orbitPhase)
  const tempVec = useMemo(() => new THREE.Vector3(), [])

  const {
    orbitRadius,
    orbitSpeed,
    orbitInclination,
    size: starSize,
    palette,
    geometryType,
  } = project.visual

  const particleCount = qualityTier === 'high' ? 42 : qualityTier === 'medium' ? 24 : 12

  const {
    coreGeo,
    coreMat,
    accentGeo,
    accentMat,
    ringGeo1,
    ringGeo2,
    orbitLineGeo,
    orbitLineMat,
    haloGeo,
    haloMat,
    coronaGeo,
    coronaMat,
    hitGeo,
    hitMat,
  } = useMemo(() => {
    const primaryCol = new THREE.Color(palette.primary)
    const secondaryCol = new THREE.Color(palette.secondary)

    let cGeo
    let aGeo = null
    switch (geometryType) {
      case 'autoassist':
        cGeo = new THREE.IcosahedronGeometry(starSize, 1)
        aGeo = new THREE.IcosahedronGeometry(starSize * 1.18, 0)
        break
      case 'agriconnect':
        cGeo = new THREE.OctahedronGeometry(starSize * 1.05, 1)
        break
      case 'truthguard':
        cGeo = new THREE.OctahedronGeometry(starSize * 1.08, 0)
        break
      case 'rural-health':
        cGeo = new THREE.SphereGeometry(starSize * 0.95, 24, 24)
        aGeo = new THREE.IcosahedronGeometry(starSize * 1.24, 1)
        break
      case 'fithub':
        cGeo = new THREE.TorusKnotGeometry(starSize * 0.56, starSize * 0.19, 64, 10)
        break
      case 'noticeflow':
        cGeo = new THREE.DodecahedronGeometry(starSize, 0)
        break
      case 'cyber-quiz':
      default:
        cGeo = new THREE.IcosahedronGeometry(starSize * 0.92, 0)
        aGeo = new THREE.BoxGeometry(starSize * 1.42, starSize * 1.42, starSize * 1.42)
        break
    }

    const cMat = new THREE.MeshStandardMaterial({
      color: primaryCol,
      emissive: primaryCol,
      emissiveIntensity: project.isFlagship ? 0.72 : 0.58,
      metalness: geometryType === 'autoassist' ? 0.85 : 0.45,
      roughness: geometryType === 'autoassist' ? 0.2 : 0.35,
      flatShading: geometryType !== 'rural-health' && geometryType !== 'fithub',
    })

    const aMat = aGeo
      ? new THREE.MeshBasicMaterial({
          color: secondaryCol,
          wireframe: true,
          transparent: true,
          opacity: 0.34,
        })
      : null

    const rGeo1 = new THREE.TorusGeometry(starSize * 1.55, 0.018, 8, 56)
    const rGeo2 = new THREE.TorusGeometry(starSize * 1.92, 0.013, 8, 56)

    // Faint elliptical orbit track
    const orbitPts = []
    const segments = 96
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      const x = Math.cos(theta) * orbitRadius
      const z = Math.sin(theta) * orbitRadius * 0.92
      const y = Math.sin(theta) * Math.sin(orbitInclination) * orbitRadius * 0.4
      orbitPts.push(new THREE.Vector3(x, y, z))
    }
    const oGeo = new THREE.BufferGeometry().setFromPoints(orbitPts)
    const oMat = new THREE.LineBasicMaterial({
      color: primaryCol,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })

    // Local star particle halo
    const rand = mulberry32(101 + index * 37)
    const hPos = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const r = starSize * (1.5 + rand() * 1.2)
      const t = rand() * Math.PI * 2
      const p = Math.acos(2 * rand() - 1)
      hPos[i * 3] = r * Math.sin(p) * Math.cos(t)
      hPos[i * 3 + 1] = r * Math.cos(p) * 0.65
      hPos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t)
    }
    const hGeo = new THREE.BufferGeometry()
    hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3))
    const hMat = new THREE.PointsMaterial({
      color: secondaryCol,
      size: 0.055,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const cPlaneGeo = new THREE.PlaneGeometry(starSize * 5.2, starSize * 5.2)
    const cPlaneMat = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERT,
      fragmentShader: CORONA_FRAG,
      uniforms: {
        uColor: { value: primaryCol },
        uIntensity: { value: project.isFlagship ? 0.95 : 0.72 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    // Generous invisible hit sphere for comfortable touch & mouse selection
    const htGeo = new THREE.SphereGeometry(starSize * 2.15, 16, 16)
    const htMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })

    return {
      coreGeo: cGeo,
      coreMat: cMat,
      accentGeo: aGeo,
      accentMat: aMat,
      ringGeo1: rGeo1,
      ringGeo2: rGeo2,
      orbitLineGeo: oGeo,
      orbitLineMat: oMat,
      haloGeo: hGeo,
      haloMat: hMat,
      coronaGeo: cPlaneGeo,
      coronaMat: cPlaneMat,
      hitGeo: htGeo,
      hitMat: htMat,
    }
  }, [geometryType, index, orbitInclination, orbitRadius, palette.primary, palette.secondary, particleCount, project.isFlagship, starSize])

  useEffect(() => {
    return () => {
      coreGeo.dispose()
      coreMat.dispose()
      if (accentGeo) accentGeo.dispose()
      if (accentMat) accentMat.dispose()
      ringGeo1.dispose()
      ringGeo2.dispose()
      orbitLineGeo.dispose()
      orbitLineMat.dispose()
      haloGeo.dispose()
      haloMat.dispose()
      coronaGeo.dispose()
      coronaMat.dispose()
      hitGeo.dispose()
      hitMat.dispose()
    }
  }, [
    coreGeo,
    coreMat,
    accentGeo,
    accentMat,
    ringGeo1,
    ringGeo2,
    orbitLineGeo,
    orbitLineMat,
    haloGeo,
    haloMat,
    coronaGeo,
    coronaMat,
    hitGeo,
    hitMat,
  ])

  useFrame((_, delta) => {
    const speedFactor = reducedMotion ? 0 : isSelected ? 0.12 : isHovered ? 0.25 : 1
    angleRef.current += delta * orbitSpeed * speedFactor

    const theta = angleRef.current
    const x = Math.cos(theta) * orbitRadius
    const z = Math.sin(theta) * orbitRadius * 0.92
    const y = Math.sin(theta) * Math.sin(orbitInclination) * orbitRadius * 0.4

    if (starGroupRef.current) {
      starGroupRef.current.position.set(x, y, z)
      const targetScale = isSelected ? 1.24 : isHovered ? 1.15 : 1
      const s = THREE.MathUtils.lerp(starGroupRef.current.scale.x, targetScale, Math.min(1, delta * 9))
      starGroupRef.current.scale.setScalar(s)

      if (!starPositionsRef.current[project.id]) {
        starPositionsRef.current[project.id] = new THREE.Vector3()
      }
      starPositionsRef.current[project.id].set(x, y, z)

      if (isHovered && hoverTooltipRef?.current) {
        tempVec.set(x, y + starSize * 1.6, z).project(camera)
        const sx = (tempVec.x * 0.5 + 0.5) * size.width
        const sy = (-tempVec.y * 0.5 + 0.5) * size.height
        const clampedX = Math.min(Math.max(sx, 120), window.innerWidth - 160)
        const clampedY = Math.max(sy - 18, 84)
        hoverTooltipRef.current.style.left = `${clampedX}px`
        hoverTooltipRef.current.style.top = `${clampedY}px`
      }
    }

    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion)
      const targetIntensity = isSelected ? 1.25 : isHovered ? 1.1 : project.isFlagship ? 0.95 : 0.72
      coronaMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        coronaMat.uniforms.uIntensity.value,
        targetIntensity,
        Math.min(1, delta * 8)
      )
    }

    orbitLineMat.opacity = THREE.MathUtils.lerp(
      orbitLineMat.opacity,
      isSelected ? 0.42 : isHovered ? 0.3 : 0.14,
      Math.min(1, delta * 8)
    )

    if (!reducedMotion) {
      if (coreMeshRef.current) {
        coreMeshRef.current.rotation.y += delta * (project.isFlagship ? 0.55 : 0.35)
        coreMeshRef.current.rotation.x += delta * 0.18
      }
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z += delta * 0.5
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.z -= delta * 0.38
      }
      if (satellitesRef.current) {
        satellitesRef.current.rotation.y -= delta * 0.65
      }
    }
  })

  const handlePointerDown = (e) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e) => {
    if (!pointerDownRef.current) return
    const dx = e.clientX - pointerDownRef.current.x
    const dy = e.clientY - pointerDownRef.current.y
    pointerDownRef.current = null
    if (Math.hypot(dx, dy) <= 6) {
      e.stopPropagation()
      onSelect(project)
    }
  }

  return (
    <group>
      {/* Orbit path around black hole */}
      <line geometry={orbitLineGeo} material={orbitLineMat} />

      {/* Project star assembly */}
      <group ref={starGroupRef}>
        {/* Invisible comfortable hit target */}
        <mesh
          geometry={hitGeo}
          material={hitMat}
          onPointerOver={(e) => {
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
            onHover(project, { x: e.clientX, y: e.clientY })
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto'
            onHover(null, null)
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        />

        {/* Luminous star corona */}
        <mesh ref={coronaRef} geometry={coronaGeo} material={coronaMat} />

        {/* Core star geometry */}
        <mesh ref={coreMeshRef} geometry={coreGeo} material={coreMat} />

        {/* Secondary wireframe / geometric cage */}
        {accentGeo && accentMat && (
          <mesh geometry={accentGeo} material={accentMat} />
        )}

        {/* Primary orbital ring */}
        <mesh ref={ring1Ref} geometry={ringGeo1} rotation={[Math.PI / 2.4, 0.3, 0]}>
          <meshBasicMaterial
            color={palette.secondary}
            transparent
            opacity={isSelected || isHovered ? 0.72 : 0.42}
          />
        </mesh>

        {/* Secondary counter-ring for flagship / multi-ring stars */}
        {(project.isFlagship || geometryType === 'truthguard' || geometryType === 'noticeflow') && (
          <mesh ref={ring2Ref} geometry={ringGeo2} rotation={[-Math.PI / 3, 0.5, 0]}>
            <meshBasicMaterial
              color={palette.primary}
              transparent
              opacity={isSelected || isHovered ? 0.55 : 0.28}
            />
          </mesh>
        )}

        {/* Satellite nodes for AutoAssist AI & CYBER-QUIZ */}
        {(project.isFlagship || geometryType === 'cyber-quiz') && (
          <group ref={satellitesRef}>
            {[0, 1, 2].map((idx) => {
              const a = (idx / 3) * Math.PI * 2
              const r = starSize * 1.75
              return (
                <mesh key={idx} position={[Math.cos(a) * r, (idx - 1) * 0.14, Math.sin(a) * r]}>
                  <sphereGeometry args={[0.065, 10, 10]} />
                  <meshBasicMaterial color={palette.secondary} />
                </mesh>
              )
            })}
          </group>
        )}

        {/* Particle halo */}
        <points geometry={haloGeo} material={haloMat} />

        {/* Subtle local star light */}
        <pointLight
          color={palette.primary}
          intensity={isSelected ? 1.8 : project.isFlagship ? 1.2 : 0.85}
          distance={6}
          decay={2}
        />
      </group>
    </group>
  )
}
