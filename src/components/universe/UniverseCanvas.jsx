import React, { Component, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import BlackHole from './BlackHole'
import ProjectStar from './ProjectStar'
import CameraRig from './CameraRig'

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
  componentDidCatch() {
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
    float band = exp(-abs(d.y) * 3.2);
    float n1 = fbm(d * 2.4 + vec3(uTime * 0.008, 0.0, 0.0));
    float n2 = fbm(d * 4.8 - vec3(0.0, uTime * 0.005, 0.0));

    vec3 deep = vec3(0.016, 0.024, 0.048);
    vec3 navy = vec3(0.035, 0.062, 0.125);
    vec3 violet = vec3(0.11, 0.06, 0.20);
    vec3 cyan = vec3(0.04, 0.16, 0.24);

    vec3 col = mix(deep, navy, smoothstep(0.32, 0.72, n1) * (0.45 + 0.55 * band));
    col = mix(col, violet, smoothstep(0.45, 0.85, n2) * band * 0.42);
    col += cyan * pow(smoothstep(0.55, 0.92, n1 * n2 * 1.8), 2.0) * band * 0.35;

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
    vFade = 1.0;

    if (tClosest > 0.0 && tClosest < starDist) {
      vec3 closestPt = cameraPosition + rayDir * tClosest;
      float b = length(closestPt);
      float bE = 1.85;
      if (b < 9.5 && b > 0.001) {
        float bPrime = 0.5 * (b + sqrt(b * b + 4.0 * bE * bE));
        float falloff = smoothstep(9.5, 1.5, b);
        float shift = (bPrime - b) * (starDist / max(tClosest, 0.1)) * falloff;
        warpedPos += (closestPt / b) * shift;
        // Subtle magnification near Einstein ring
        vFade = 1.0 + 0.55 * exp(-pow((b - 1.6) * 0.9, 2.0));
      }
    }

    vec4 mvPosition = modelViewMatrix * vec4(warpedPos, 1.0);
    gl_PointSize = aSize * (280.0 / max(-mvPosition.z, 1.0));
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
    float core = exp(-d * d * 5.5);
    gl_FragColor = vec4(vColor * vFade, core * 0.85);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

function BackgroundStarfield({ qualityTier, isCompact }) {
  const count = useMemo(() => {
    const base = qualityTier === 'high' ? 950 : qualityTier === 'medium' ? 550 : 280
    return isCompact ? Math.round(base * 0.65) : base
  }, [qualityTier, isCompact])

  const { geo, mat } = useMemo(() => {
    const rand = mulberry32(2026)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const cWhite = new THREE.Color('#e2e8f0')
    const cWarm = new THREE.Color('#fde68a')
    const cCool = new THREE.Color('#bae6fd')

    for (let i = 0; i < count; i++) {
      const r = 26 + rand() * 52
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
      sizes[i] = 0.7 + rand() * 1.4
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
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
  onReady,
  onWebGLFailure,
}) {
  const starPositionsRef = useRef({})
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
          gl.setClearColor('#05070d', 1)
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
        <fog attach="fog" args={['#05070d', 30, 92]} />
        <ambientLight intensity={0.3} color="#94a3b8" />
        <directionalLight position={[12, 16, 10]} intensity={0.68} color="#e0f2fe" />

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
            starPositionsRef={starPositionsRef}
            hoverTooltipRef={hoverTooltipRef}
            onHover={onHoverStar}
            onSelect={onSelectStar}
          />
        ))}

        <CameraRig
          focusTarget={focusTarget}
          resetNonce={resetNonce}
          hasOpenPanel={hasOpenPanel}
          isCompact={isCompact}
          reducedMotion={reducedMotion}
          starPositionsRef={starPositionsRef}
        />

        <AdaptivePerformanceSampler
          qualityMode={qualityMode}
          qualityTier={qualityTier}
          onAutoTierChange={onAutoTierChange}
          onFpsSample={onFpsSample}
        />
      </Canvas>
    </CanvasErrorBoundary>
  )
}
