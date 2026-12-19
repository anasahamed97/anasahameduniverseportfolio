import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const STAR_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    vLocalPos = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const STAR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uNoiseScale;
  uniform float uTurbulence;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = vLocalPos * uNoiseScale;
    float t = uTime * uTurbulence;
    float n1 = fbm(p + vec3(t * 0.35, -t * 0.22, t * 0.18));
    float n2 = fbm(p * 1.9 - vec3(t * 0.28, t * 0.31, -t * 0.15) + n1 * 0.8);
    float plasma = clamp(n1 * 0.55 + n2 * 0.45, 0.0, 1.0);

    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float limb = pow(ndotv, 0.55);
    float fresnel = pow(1.0 - ndotv, 2.5);

    vec3 hotCore = mix(uPrimaryColor, vec3(1.0, 0.98, 0.94), 0.55);
    vec3 col = mix(uSecondaryColor * 0.65, uPrimaryColor, smoothstep(0.22, 0.68, plasma));
    col = mix(col, hotCore, smoothstep(0.58, 0.92, plasma) * limb);

    // Limb darkening + bright rim glow
    col *= (0.55 + 0.72 * limb) * uIntensity;
    col += uPrimaryColor * fresnel * 0.65 * uIntensity;

    gl_FragColor = vec4(col, 1.0);
  }
`

const CORONA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const CORONA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uSecondaryColor;
  uniform float uIntensity;
  uniform float uSpikes;
  uniform float uSpikeSharpness;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;

    float angle = atan(p.y, p.x);

    // Soft radial corona
    float coreGlow = exp(-d * d * 9.5) * 0.85;
    float outerCorona = exp(-d * 3.4) * 0.34;

    // Slight diffraction / stellar flare spikes
    float flareWave = abs(cos(angle * uSpikes * 0.5 + uTime * 0.08));
    float flare = pow(flareWave, uSpikeSharpness) * exp(-d * 3.8) * 0.42;

    // Subtle secondary cross-flare
    float crossFlare = pow(abs(cos(angle * 2.0 - 0.35)), 18.0) * exp(-d * 3.1) * 0.22;

    float alpha = (coreGlow + outerCorona + flare + crossFlare) * uIntensity * smoothstep(1.0, 0.62, d);
    vec3 col = mix(uColor, uSecondaryColor, clamp(d * 0.8, 0.0, 0.6));
    col = mix(col, vec3(1.0, 0.98, 0.95), coreGlow * 0.45);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`

const PULSAR_BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const PULSAR_BEAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // Soft volumetric falloff at cone edges
    float edgeSoftness = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.65);

    // Bright near the magnetic pole (vUv.y = 0) and fading smoothly outward (vUv.y = 1)
    float axialFade = pow(1.0 - vUv.y, 1.5) * smoothstep(0.0, 0.07, vUv.y);

    // Outward relativistic energy pulse
    float pulse = 0.8 + 0.2 * sin(vUv.y * 16.0 - uTime * 7.2);

    vec3 coreWhite = vec3(0.94, 0.98, 1.0);
    vec3 col = mix(uColor, coreWhite, pow(1.0 - vUv.y, 2.4) * 0.72);

    float alpha = edgeSoftness * axialFade * pulse * uIntensity;
    gl_FragColor = vec4(col * 1.35, clamp(alpha, 0.0, 0.92));
  }
`

const STAR_PROFILES = {
  autoassist: { noiseScale: 4.4, turbulence: 0.55, spikes: 4.0, spikeSharpness: 14.0, baseIntensity: 1.38 },
  agriconnect: { noiseScale: 3.6, turbulence: 0.38, spikes: 6.0, spikeSharpness: 10.0, baseIntensity: 1.18 },
  truthguard: { noiseScale: 5.2, turbulence: 0.48, spikes: 4.0, spikeSharpness: 18.0, baseIntensity: 1.24 },
  'rural-health': { noiseScale: 3.1, turbulence: 0.32, spikes: 5.0, spikeSharpness: 8.0, baseIntensity: 1.16 },
  fithub: { noiseScale: 6.4, turbulence: 0.78, spikes: 6.0, spikeSharpness: 12.0, baseIntensity: 1.26 },
  noticeflow: { noiseScale: 4.8, turbulence: 0.44, spikes: 3.0, spikeSharpness: 9.0, baseIntensity: 1.2 },
  'cyber-quiz': { noiseScale: 7.2, turbulence: 0.85, spikes: 4.0, spikeSharpness: 20.0, baseIntensity: 1.28 },
  billlive: { noiseScale: 4.1, turbulence: 0.42, spikes: 4.0, spikeSharpness: 12.0, baseIntensity: 1.24 },
}

export default function ProjectStar({
  project,
  qualityTier,
  reducedMotion,
  isSelected,
  isHovered,
  isSkillHighlighted,
  hasActiveSkillFilter,
  starPositionsRef,
  hoverTooltipRef,
  onHover,
  onSelect,
}) {
  const { camera, size } = useThree()
  const starGroupRef = useRef()
  const coronaRef = useRef()
  const coreMeshRef = useRef()
  const pulsarSpinRef = useRef()
  const orbitLineRef = useRef()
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

  const profile = STAR_PROFILES[geometryType] || STAR_PROFILES.autoassist

  const isPulsar = geometryType === 'autoassist'
  const beamLength = starSize * 6.8

  const {
    coreGeo,
    coreMat,
    orbitLineGeo,
    orbitLineMat,
    coronaGeo,
    coronaMat,
    beamGeo,
    beamMat,
    hitGeo,
    hitMat,
  } = useMemo(() => {
    const primaryCol = new THREE.Color(palette.primary)
    const secondaryCol = new THREE.Color(palette.secondary)
    const segs = qualityTier === 'low' ? 24 : 40

    const cGeo = new THREE.SphereGeometry(starSize, segs, segs)
    const cMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPrimaryColor: { value: primaryCol },
        uSecondaryColor: { value: secondaryCol },
        uNoiseScale: { value: profile.noiseScale },
        uTurbulence: { value: profile.turbulence },
        uIntensity: { value: profile.baseIntensity },
      },
    })

    // Faint elliptical orbit track (hidden unless hovered or selected)
    const orbitPts = []
    const orbitSegs = 96
    for (let i = 0; i <= orbitSegs; i++) {
      const theta = (i / orbitSegs) * Math.PI * 2
      const x = Math.cos(theta) * orbitRadius
      const z = Math.sin(theta) * orbitRadius * 0.92
      const y = Math.sin(theta) * Math.sin(orbitInclination) * orbitRadius * 0.4
      orbitPts.push(new THREE.Vector3(x, y, z))
    }
    const oGeo = new THREE.BufferGeometry().setFromPoints(orbitPts)
    const oMat = new THREE.LineBasicMaterial({
      color: primaryCol,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })

    const corGeo = new THREE.PlaneGeometry(starSize * 5.8, starSize * 5.8)
    const corMat = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERT,
      fragmentShader: CORONA_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: primaryCol },
        uSecondaryColor: { value: secondaryCol },
        uIntensity: { value: project.isFlagship ? 0.95 : 0.78 },
        uSpikes: { value: profile.spikes },
        uSpikeSharpness: { value: profile.spikeSharpness },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const bGeo = isPulsar
      ? new THREE.CylinderGeometry(starSize * 0.76, starSize * 0.08, beamLength, 24, 1, true)
      : null
    const bMat = isPulsar
      ? new THREE.ShaderMaterial({
          vertexShader: PULSAR_BEAM_VERT,
          fragmentShader: PULSAR_BEAM_FRAG,
          uniforms: {
            uTime: { value: 0 },
            uColor: { value: primaryCol },
            uIntensity: { value: 0.85 },
          },
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
      : null

    const hGeo = new THREE.SphereGeometry(starSize * 2.15, 16, 16)
    const hMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })

    return {
      coreGeo: cGeo,
      coreMat: cMat,
      orbitLineGeo: oGeo,
      orbitLineMat: oMat,
      coronaGeo: corGeo,
      coronaMat: corMat,
      beamGeo: bGeo,
      beamMat: bMat,
      hitGeo: hGeo,
      hitMat: hMat,
    }
  }, [
    orbitRadius,
    orbitInclination,
    starSize,
    isPulsar,
    beamLength,
    palette.primary,
    palette.secondary,
    profile.noiseScale,
    profile.turbulence,
    profile.baseIntensity,
    profile.spikes,
    profile.spikeSharpness,
    qualityTier,
    project.isFlagship,
  ])

  useEffect(() => {
    return () => {
      coreGeo.dispose()
      coreMat.dispose()
      orbitLineGeo.dispose()
      orbitLineMat.dispose()
      coronaGeo.dispose()
      coronaMat.dispose()
      if (beamGeo) beamGeo.dispose()
      if (beamMat) beamMat.dispose()
      hitGeo.dispose()
      hitMat.dispose()
    }
  }, [coreGeo, coreMat, orbitLineGeo, orbitLineMat, coronaGeo, coronaMat, beamGeo, beamMat, hitGeo, hitMat])

  useFrame((state, delta) => {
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

    const t = reducedMotion ? 0 : state.clock.elapsedTime
    coreMat.uniforms.uTime.value = t
    const skillMult = hasActiveSkillFilter ? (isSkillHighlighted ? 1.45 : 0.42) : 1.0
    const targetCoreIntensity =
      (isSelected
        ? profile.baseIntensity * 1.28
        : isHovered
        ? profile.baseIntensity * 1.15
        : profile.baseIntensity) * skillMult
    coreMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      coreMat.uniforms.uIntensity.value,
      targetCoreIntensity,
      Math.min(1, delta * 8)
    )

    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion)
      coronaMat.uniforms.uTime.value = t
      const baseCorona = isSelected ? 1.22 : isHovered ? 1.08 : project.isFlagship ? 0.92 : 0.74
      const targetIntensity = baseCorona * (hasActiveSkillFilter ? (isSkillHighlighted ? 1.4 : 0.35) : 1.0)
      coronaMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        coronaMat.uniforms.uIntensity.value,
        targetIntensity,
        Math.min(1, delta * 8)
      )
    }

    // Orbit line visible only when hovered or selected
    const targetOrbitOpacity = isSelected ? 0.28 : isHovered ? 0.18 : 0.0
    orbitLineMat.opacity = THREE.MathUtils.lerp(
      orbitLineMat.opacity,
      targetOrbitOpacity,
      Math.min(1, delta * 8)
    )
    if (orbitLineRef.current) {
      orbitLineRef.current.visible = orbitLineMat.opacity > 0.004
    }

    if (!reducedMotion && coreMeshRef.current) {
      coreMeshRef.current.rotation.y += delta * (isPulsar ? 1.85 : 0.18)
    }

    if (isPulsar && beamMat) {
      beamMat.uniforms.uTime.value = t
      const targetBeam =
        (isSelected ? 1.15 : isHovered ? 1.0 : 0.85) *
        (hasActiveSkillFilter ? (isSkillHighlighted ? 1.35 : 0.3) : 1.0)
      beamMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        beamMat.uniforms.uIntensity.value,
        targetBeam,
        Math.min(1, delta * 8)
      )
      if (!reducedMotion && pulsarSpinRef.current) {
        pulsarSpinRef.current.rotation.y += delta * 1.85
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
      {/* Faint orbit path — shown only for hovered or selected star */}
      <line ref={orbitLineRef} geometry={orbitLineGeo} material={orbitLineMat} visible={false} />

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

        {/* Soft corona & slight flare */}
        <mesh ref={coronaRef} geometry={coronaGeo} material={coronaMat} />

        {/* Animated noise star sphere */}
        <mesh ref={coreMeshRef} geometry={coreGeo} material={coreMat} />

        {/* Twin relativistic pulsar beams on both poles (AutoAssist AI) */}
        {isPulsar && beamGeo && beamMat && (
          <group ref={pulsarSpinRef}>
            <group rotation={[0.42, 0, 0.32]}>
              <mesh
                geometry={beamGeo}
                material={beamMat}
                position={[0, beamLength * 0.5 + starSize * 0.65, 0]}
              />
              <mesh
                geometry={beamGeo}
                material={beamMat}
                position={[0, -(beamLength * 0.5 + starSize * 0.65), 0]}
                rotation={[Math.PI, 0, 0]}
              />
            </group>
          </group>
        )}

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
