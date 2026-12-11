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

const ACCRETION_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  void main() {
    vUv = uv;
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ACCRETION_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHovered;
  uniform float uSelected;
  varying vec2 vUv;
  varying vec3 vLocalPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float r = length(centered) * 2.0;
    if (r < 0.30 || r > 1.0) discard;

    float angle = atan(centered.y, centered.x);
    float swirl = angle + (1.85 / (r + 0.08)) - uTime * 0.48;

    float filaments = fbm(vec2(r * 9.0, swirl * 2.4));
    float fine = noise(vec2(r * 26.0 - uTime * 0.35, swirl * 5.2));
    float bands = filaments * 0.68 + fine * 0.32;

    // Subtle relativistic Doppler beaming (approaching side slightly brighter)
    float doppler = 0.84 + 0.24 * cos(angle - 0.7);

    float photonRing = exp(-pow((r - 0.335) * 22.0, 2.0)) * 1.15;
    float innerMask = smoothstep(0.30, 0.38, r);
    float outerMask = 1.0 - smoothstep(0.62, 1.0, r);
    float alpha = (innerMask * outerMask * (0.36 + bands * 0.64) + photonRing * 0.65) * doppler;

    vec3 cyan = vec3(0.24, 0.78, 0.99);
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 gold = vec3(0.98, 0.78, 0.34);
    vec3 graphite = vec3(0.11, 0.13, 0.20);

    float heat = 1.0 - smoothstep(0.32, 0.82, r);
    vec3 col = mix(graphite, violet, smoothstep(0.18, 0.72, bands));
    col = mix(col, cyan, heat * 0.82);
    col += gold * (pow(heat, 2.4) * (0.38 + bands * 0.45) + photonRing * 0.55);
    col *= (1.0 + uHovered * 0.24 + uSelected * 0.3) * doppler;

    gl_FragColor = vec4(col, clamp(alpha * 0.86, 0.0, 1.0));
  }
`

const LENSING_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const LENSING_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHovered;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(vNormal, vViewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 3.2);
    float thinRing = exp(-pow((ndotv - 0.16) * 11.0, 2.0));
    float shimmer = 0.88 + 0.12 * sin(uTime * 1.5 + vNormal.x * 5.0 + vNormal.y * 4.0);

    vec3 cyan = vec3(0.28, 0.80, 0.99);
    vec3 violet = vec3(0.56, 0.40, 0.98);
    vec3 gold = vec3(0.98, 0.82, 0.46);

    vec3 rimCol = mix(violet, cyan, fresnel);
    rimCol = mix(rimCol, gold, thinRing * 0.55);

    float alpha = (fresnel * 0.55 + thinRing * 0.48) * (0.72 + uHovered * 0.25) * shimmer;
    gl_FragColor = vec4(rimCol, clamp(alpha, 0.0, 0.95));
  }
`

const EINSTEIN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const EINSTEIN_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHovered;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    // Bent light halo wrapping around the event horizon
    float arc = exp(-pow((r - 0.54) * 14.0, 2.0));
    float outerGlow = exp(-pow((r - 0.58) * 5.5, 2.0)) * 0.35;
    float angle = atan(p.y, p.x);
    float wave = 0.86 + 0.14 * sin(angle * 3.0 - uTime * 0.9);

    vec3 cyan = vec3(0.30, 0.82, 0.99);
    vec3 gold = vec3(0.96, 0.78, 0.38);
    vec3 col = mix(cyan, gold, 0.32 + 0.25 * sin(angle + uTime * 0.4));

    float alpha = (arc * 0.62 + outerGlow) * wave * (0.75 + uHovered * 0.25);
    if (r < 0.44 || r > 0.98) alpha *= 0.0;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
  }
`

export default function BlackHole({
  qualityTier,
  reducedMotion,
  isSelected,
  isHovered,
  onHover,
  onSelect,
}) {
  const { camera } = useThree()
  const groupRef = useRef()
  const einsteinRef = useRef()
  const outerDiskRef = useRef()
  const particlesRef = useRef()
  const pointerDownRef = useRef(null)

  const particleCount = qualityTier === 'high' ? 540 : qualityTier === 'medium' ? 280 : 120

  const {
    accretionMat,
    lensingMat,
    einsteinMat,
    particleGeo,
    particleMat,
    coreGeo,
    coreMat,
    diskGeo,
    outerDiskGeo,
    lensingGeo,
    einsteinGeo,
    jetGeo,
    jetMat,
  } = useMemo(() => {
    const aMat = new THREE.ShaderMaterial({
      vertexShader: ACCRETION_VERT,
      fragmentShader: ACCRETION_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uHovered: { value: 0 },
        uSelected: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })

    const lMat = new THREE.ShaderMaterial({
      vertexShader: LENSING_VERT,
      fragmentShader: LENSING_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uHovered: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const eMat = new THREE.ShaderMaterial({
      vertexShader: EINSTEIN_VERT,
      fragmentShader: EINSTEIN_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uHovered: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })

    const rand = mulberry32(97)
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const c1 = new THREE.Color('#38bdf8')
    const c2 = new THREE.Color('#a78bfa')
    const c3 = new THREE.Color('#fbbf24')

    for (let i = 0; i < particleCount; i++) {
      const r = 1.6 + Math.pow(rand(), 1.45) * 3.5
      const theta = rand() * Math.PI * 2
      const y = (rand() - 0.5) * 0.28 * (1 - (r - 1.6) / 3.9)
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(theta) * r

      const pick = rand()
      const col = pick < 0.48 ? c1 : pick < 0.84 ? c2 : c3
      colors[i * 3] = col.r
      colors[i * 3 + 1] = col.g
      colors[i * 3 + 2] = col.b
    }

    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const pMat = new THREE.PointsMaterial({
      size: qualityTier === 'low' ? 0.048 : 0.038,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const jGeo = new THREE.ConeGeometry(0.95, 4.6, 24, 1, true)
    const jMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    return {
      accretionMat: aMat,
      lensingMat: lMat,
      einsteinMat: eMat,
      particleGeo: pGeo,
      particleMat: pMat,
      coreGeo: new THREE.SphereGeometry(1.18, 48, 48),
      coreMat: new THREE.MeshBasicMaterial({ color: '#010206' }),
      diskGeo: new THREE.PlaneGeometry(8.6, 8.6),
      outerDiskGeo: new THREE.RingGeometry(1.42, 4.35, 72),
      lensingGeo: new THREE.SphereGeometry(1.42, 48, 48),
      einsteinGeo: new THREE.PlaneGeometry(5.2, 5.2),
      jetGeo: jGeo,
      jetMat: jMat,
    }
  }, [particleCount, qualityTier])

  useEffect(() => {
    return () => {
      accretionMat.dispose()
      lensingMat.dispose()
      einsteinMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      diskGeo.dispose()
      outerDiskGeo.dispose()
      lensingGeo.dispose()
      einsteinGeo.dispose()
      jetGeo.dispose()
      jetMat.dispose()
    }
  }, [
    accretionMat,
    lensingMat,
    einsteinMat,
    particleGeo,
    particleMat,
    coreGeo,
    coreMat,
    diskGeo,
    outerDiskGeo,
    lensingGeo,
    einsteinGeo,
    jetGeo,
    jetMat,
  ])

  useFrame((state, delta) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime
    const hoveredVal = THREE.MathUtils.lerp(
      accretionMat.uniforms.uHovered.value,
      isHovered ? 1 : 0,
      Math.min(1, delta * 8)
    )
    accretionMat.uniforms.uTime.value = t
    accretionMat.uniforms.uHovered.value = hoveredVal
    accretionMat.uniforms.uSelected.value = THREE.MathUtils.lerp(
      accretionMat.uniforms.uSelected.value,
      isSelected ? 1 : 0,
      Math.min(1, delta * 8)
    )

    lensingMat.uniforms.uTime.value = t
    lensingMat.uniforms.uHovered.value = hoveredVal

    einsteinMat.uniforms.uTime.value = t
    einsteinMat.uniforms.uHovered.value = hoveredVal

    // Billboard Einstein lensing ring toward camera
    if (einsteinRef.current) {
      einsteinRef.current.quaternion.copy(camera.quaternion)
    }

    if (!reducedMotion) {
      if (particlesRef.current) {
        particlesRef.current.rotation.y += delta * 0.16
      }
      if (outerDiskRef.current) {
        outerDiskRef.current.rotation.z -= delta * 0.07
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
      onSelect()
    }
  }

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Event horizon core */}
      <mesh
        geometry={coreGeo}
        material={coreMat}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          onHover(true)
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
          onHover(false)
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      />

      {/* Gravitational lensing / photon rim */}
      <mesh geometry={lensingGeo} material={lensingMat} />

      {/* Camera-facing Einstein lensing halo */}
      <mesh ref={einsteinRef} geometry={einsteinGeo} material={einsteinMat} />

      {/* Main shader accretion disk */}
      <mesh
        geometry={diskGeo}
        material={accretionMat}
        rotation={[-Math.PI / 2 + 0.18, 0.08, 0]}
      />

      {/* Secondary tilted atmospheric ring for depth */}
      <mesh
        ref={outerDiskRef}
        geometry={outerDiskGeo}
        rotation={[-Math.PI / 2 - 0.12, -0.06, 0]}
      >
        <meshBasicMaterial
          color="#6366f1"
          transparent
          opacity={0.085}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Subtle polar relativistic jets */}
      <mesh geometry={jetGeo} material={jetMat} position={[0, 2.8, 0]} rotation={[Math.PI, 0, 0]} />
      <mesh geometry={jetGeo} material={jetMat} position={[0, -2.8, 0]} />

      {/* Accretion matter particles */}
      <points ref={particlesRef} geometry={particleGeo} material={particleMat} />

      {/* Subtle volumetric center lighting */}
      <pointLight color="#38bdf8" intensity={2.6} distance={22} decay={2} />
      <pointLight color="#8b5cf6" position={[0, 1.8, 0]} intensity={1.3} distance={16} decay={2} />
    </group>
  )
}
