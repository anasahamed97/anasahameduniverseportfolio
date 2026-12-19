import React, { Component, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import BlackHole from './BlackHole'
import ProjectStar from './ProjectStar'
import CameraRig from './CameraRig'
import PostProcessing from './PostProcessing'
import SkillConstellations from './SkillConstellations'
import JourneyPathway from './JourneyPathway'
import ContactHorizon from './ContactHorizon'

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error, info) {
    console.error('UniverseCanvas error:', error, info)
    if (this.props.onWebGLFailure) this.props.onWebGLFailure()
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

const NEBULA_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const NEBULA_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    float n1 = fbm(d * 2.6 + vec3(uTime * 0.004, 0.0, 0.0));
    float n2 = fbm(d * 5.2 - vec3(0.0, uTime * 0.003, 0.0));

    // Near-black cosmic void
    vec3 nearBlack = vec3(0.002, 0.0025, 0.005);

    // Two localized faint nebula regions instead of an even navy haze
    vec3 dir1 = normalize(vec3(0.68, 0.25, -0.69));
    vec3 dir2 = normalize(vec3(-0.74, -0.18, 0.65));

    float region1 = pow(max(0.0, dot(d, dir1)), 4.5);
    float region2 = pow(max(0.0, dot(d, dir2)), 5.5);

    float wisp1 = smoothstep(0.32, 0.85, n1) * smoothstep(0.25, 0.82, n2);
    float wisp2 = smoothstep(0.36, 0.88, n2) * smoothstep(0.28, 0.80, n1);

    vec3 nebula1 = vec3(0.018, 0.032, 0.072); // faint deep slate-indigo
    vec3 nebula2 = vec3(0.042, 0.022, 0.035); // faint warm dust

    vec3 col = nearBlack;
    col += nebula1 * region1 * wisp1 * 1.15;
    col += nebula2 * region2 * wisp2 * 0.95;

    gl_FragColor = vec4(col, 1.0);
  }
`

function NebulaDome({ reducedMotion }) {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.SphereGeometry(95, 32, 24)
    const m = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERT,
      fragmentShader: NEBULA_FRAG,
      uniforms: { uTime: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
    })
    return { geo: g, mat: m }
  }, [])

  useEffect(() => {
    return () => {
      geo.dispose()
      mat.dispose()
    }
  }, [geo, mat])

  useFrame((state) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return <mesh geometry={geo} material={mat} />
}

const STARFIELD_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aBrightness;
  varying vec3 vColor;
  varying float vFade;

  void main() {
    vColor = color;
    vec3 toStar = position - cameraPosition;
    float starDist = length(toStar);
    vec3 rayDir = toStar / max(starDist, 0.0001);

    // Closest approach of the camera-to-star ray to the black hole at (0,0,0)
    float tClosest = dot(-cameraPosition, rayDir);
    vec3 warpedPos = position;
    vFade = aBrightness;

    if (tClosest > 0.0 && tClosest < starDist) {
      vec3 closestPt = cameraPosition + rayDir * tClosest;
      float b = length(closestPt);
      float bE = 1.85;
      if (b < 9.5 && b > 0.001) {
        float bPrime = 0.5 * (b + sqrt(b * b + 4.0 * bE * bE));
        float falloff = smoothstep(9.5, 1.5, b);
        float shift = (bPrime - b) * (starDist / max(tClosest, 0.1)) * falloff;
        warpedPos += (closestPt / b) * shift;
        vFade *= 1.0 + 0.55 * exp(-pow((b - 1.6) * 0.9, 2.0));
      }
    }

    vec4 mvPosition = modelViewMatrix * vec4(warpedPos, 1.0);
    gl_PointSize = clamp(aSize * (290.0 / max(-mvPosition.z, 1.0)), 1.2, 14.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const STARFIELD_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vFade;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * 7.5);
    float halo = exp(-d * d * 2.4) * 0.28;
    float alpha = (core + halo) * smoothstep(1.0, 0.72, d);
    gl_FragColor = vec4(vColor * vFade, clamp(alpha, 0.0, 1.0));
  }
`

function BackgroundStarfield({ qualityTier, isCompact }) {
  const count = useMemo(() => {
    const base = qualityTier === 'high' ? 1200 : qualityTier === 'medium' ? 720 : 360
    return isCompact ? Math.round(base * 0.65) : base
  }, [qualityTier, isCompact])

  const { geo, mat } = useMemo(() => {
    const rand = mulberry32(2026)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const brightnesses = new Float32Array(count)

    const cWhite = new THREE.Color('#f1f5f9')
    const cWarm = new THREE.Color('#fde68a')
    const cCool = new THREE.Color('#bae6fd')

    // 3 depth layers: Far (50%), Mid (35%), Near (15%)
    const farEnd = Math.floor(count * 0.5)
    const midEnd = Math.floor(count * 0.85)

    for (let i = 0; i < count; i++) {
      let r, size, bright
      if (i < farEnd) {
        // Layer 1: Far deep-field pinpoint stars
        r = 62 + rand() * 26
        size = 0.55 + rand() * 0.5
        bright = 0.24 + rand() * 0.34
      } else if (i < midEnd) {
        // Layer 2: Mid-depth stars
        r = 38 + rand() * 24
        size = 0.85 + rand() * 0.75
        bright = 0.45 + rand() * 0.42
      } else {
        // Layer 3: Nearer hero stars
        r = 24 + rand() * 14
        size = 1.35 + rand() * 1.15
        bright = 0.72 + rand() * 0.45
      }

      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)

      const p = rand()
      const col = p < 0.7 ? cWhite : p < 0.86 ? cCool : cWarm
      colors[i * 3] = col.r
      colors[i * 3 + 1] = col.g
      colors[i * 3 + 2] = col.b
      sizes[i] = size
      brightnesses[i] = bright
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    g.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERT,
      fragmentShader: STARFIELD_FRAG,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geo: g, mat: m }
  }, [count])

  useEffect(() => {
    return () => {
      geo.dispose()
      mat.dispose()
    }
  }, [geo, mat])

  return <points geometry={geo} material={mat} />
}

function AdaptivePerformanceSampler({ qualityMode, qualityTier, onAutoTierChange, onFpsSample }) {
  const framesRef = useRef(0)
  const elapsedRef = useRef(0)
  const lowStreakRef = useRef(0)
  const highStreakRef = useRef(0)

  useFrame((_, delta) => {
    framesRef.current += 1
    elapsedRef.current += delta

    if (elapsedRef.current >= 2.0) {
      const fps = Math.round(framesRef.current / elapsedRef.current)
      framesRef.current = 0
      elapsedRef.current = 0
      if (onFpsSample) onFpsSample(fps)

      if (qualityMode === 'auto') {
        if (fps < 32) {
          lowStreakRef.current += 1
          highStreakRef.current = 0
          if (lowStreakRef.current >= 2) {
            lowStreakRef.current = 0
            if (qualityTier === 'high') onAutoTierChange('medium')
            else if (qualityTier === 'medium') onAutoTierChange('low')
          }
        } else if (fps >= 54) {
          highStreakRef.current += 1
          lowStreakRef.current = 0
          if (highStreakRef.current >= 3) {
            highStreakRef.current = 0
            if (qualityTier === 'low') onAutoTierChange('medium')
            else if (qualityTier === 'medium') onAutoTierChange('high')
          }
        } else {
          lowStreakRef.current = 0
          highStreakRef.current = 0
        }
      }
    }
  })

  return null
}

export default function UniverseCanvas({
  projects,
  selectedId,
  activePanel,
  selectedSkill,
  highlightedProjectIds,
  selectedMilestoneIndex,
  hoveredStarId,
  hoveredBlackHole,
  focusTarget,
  resetNonce,
  hasOpenPanel,
  qualityMode,
  qualityTier,
  isCompact,
  reducedMotion,
  onAutoTierChange,
  onFpsSample,
  onHoverBlackHole,
  onSelectBlackHole,
  onHoverStar,
  hoverTooltipRef,
  onSelectStar,
  onSelectSkill,
  onSelectMilestone,
  onFlightChange,
  starPositionsRef: externalStarPositionsRef,
  cameraPosRef: externalCameraPosRef,
  onReady,
  onWebGLFailure,
}) {
  const internalStarPositionsRef = useRef({})
  const internalCameraPosRef = useRef(new THREE.Vector3(12, 8, 16))
  const starPositionsRef = externalStarPositionsRef || internalStarPositionsRef
  const cameraPosRef = externalCameraPosRef || internalCameraPosRef
  const dpr = qualityTier === 'high' ? [1, 2] : qualityTier === 'medium' ? [1, 1.5] : [1, 1]

  return (
    <CanvasErrorBoundary onWebGLFailure={onWebGLFailure}>
      <Canvas
        dpr={dpr}
        camera={{ fov: isCompact ? 54 : 46, near: 0.1, far: 160, position: [12, 8, 16] }}
        gl={{
          antialias: qualityTier !== 'low',
          powerPreference: 'high-performance',
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#020306', 1)
          const canvas = gl.domElement
          canvas.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault()
              if (onWebGLFailure) onWebGLFailure()
            },
            false
          )
          if (onReady) onReady()
        }}
      >
        <fog attach="fog" args={['#020306', 36, 98]} />
        <ambientLight intensity={0.22} color="#94a3b8" />
        <directionalLight position={[12, 16, 10]} intensity={0.62} color="#e0f2fe" />

        <NebulaDome reducedMotion={reducedMotion} />
        <BackgroundStarfield qualityTier={qualityTier} isCompact={isCompact} />

        <BlackHole
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
          isSelected={selectedId === 'blackhole'}
          isHovered={hoveredBlackHole}
          onHover={onHoverBlackHole}
          onSelect={onSelectBlackHole}
        />

        {projects.map((project, index) => (
          <ProjectStar
            key={project.id}
            project={project}
            index={index}
            qualityTier={qualityTier}
            reducedMotion={reducedMotion}
            isSelected={selectedId === project.id}
            isHovered={hoveredStarId === project.id}
            isSkillHighlighted={Boolean(highlightedProjectIds?.includes(project.id))}
            hasActiveSkillFilter={Boolean(selectedSkill)}
            starPositionsRef={starPositionsRef}
            hoverTooltipRef={hoverTooltipRef}
            onHover={onHoverStar}
            onSelect={onSelectStar}
          />
        ))}

        <SkillConstellations
          isSkillsActive={activePanel === 'skills'}
          selectedSkill={selectedSkill}
          highlightedProjectIds={highlightedProjectIds}
          starPositionsRef={starPositionsRef}
          reducedMotion={reducedMotion}
          onSelectSkill={onSelectSkill}
        />

        <JourneyPathway
          isJourneyActive={activePanel === 'journey'}
          selectedMilestoneIndex={selectedMilestoneIndex}
          reducedMotion={reducedMotion}
          onSelectMilestone={onSelectMilestone}
        />

        <ContactHorizon
          isContactActive={activePanel === 'contact'}
          reducedMotion={reducedMotion}
        />

        <CameraRig
          focusTarget={focusTarget}
          resetNonce={resetNonce}
          hasOpenPanel={hasOpenPanel}
          isCompact={isCompact}
          reducedMotion={reducedMotion}
          starPositionsRef={starPositionsRef}
          cameraPosRef={cameraPosRef}
          onFlightChange={onFlightChange}
        />

        <AdaptivePerformanceSampler
          qualityMode={qualityMode}
          qualityTier={qualityTier}
          onAutoTierChange={onAutoTierChange}
          onFpsSample={onFpsSample}
        />

        <PostProcessing qualityTier={qualityTier} reducedMotion={reducedMotion} />
      </Canvas>
    </CanvasErrorBoundary>
  )
}
