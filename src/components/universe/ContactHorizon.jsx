import React, { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const HORIZON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const HORIZON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uActive;
  varying vec2 vUv;

  void main() {
    float x = (vUv.x - 0.5) * 2.0;
    float y = (vUv.y - 0.5) * 2.0;
    float r = length(vec2(x, y));
    if (r < 0.72 || r > 1.0) discard;

    float band = exp(-pow((r - 0.84) * 18.0, 2.0));
    float shimmer = 0.85 + 0.15 * sin(atan(y, x) * 6.0 - uTime * 0.45);
    vec3 gold = vec3(1.0, 0.76, 0.28);
    vec3 cyan = vec3(0.35, 0.82, 0.98);
    vec3 col = mix(gold, cyan, 0.3 + 0.25 * sin(atan(y, x) * 2.0 + uTime * 0.2));

    float alpha = band * shimmer * mix(0.18, 0.62, uActive);
    gl_FragColor = vec4(col, alpha);
  }
`

export default function ContactHorizon({ isContactActive, reducedMotion }) {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.RingGeometry(23.5, 31.5, 96)
    const m = new THREE.ShaderMaterial({
      vertexShader: HORIZON_VERT,
      fragmentShader: HORIZON_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uActive: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
    return { geo: g, mat: m }
  }, [])

  useEffect(() => {
    return () => {
      geo.dispose()
      mat.dispose()
    }
  }, [geo, mat])

  useFrame((state, delta) => {
    mat.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime
    mat.uniforms.uActive.value = THREE.MathUtils.lerp(
      mat.uniforms.uActive.value,
      isContactActive ? 1 : 0,
      Math.min(1, delta * 4)
    )
  })

  return (
    <mesh
      geometry={geo}
      material={mat}
      position={[0, -5.2, 0]}
      rotation={[-Math.PI / 2 + 0.08, 0, 0]}
    />
  )
}
