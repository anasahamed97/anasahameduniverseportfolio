import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const VignetteGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainIntensity: { value: 0.022 },
    uVignetteOffset: { value: 0.92 },
    uVignetteDarkness: { value: 1.15 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrainIntensity;
    uniform float uVignetteOffset;
    uniform float uVignetteDarkness;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);

      // Subtle cinematic vignette
      vec2 uv = (vUv - 0.5) * 2.0;
      float dist = dot(uv, uv);
      float vignette = smoothstep(uVignetteOffset, uVignetteOffset - 0.65, dist * (uVignetteDarkness * 0.48));
      texel.rgb *= mix(0.62, 1.0, vignette);

      // Very light film grain
      float grain = hash12(vUv * 1200.0 + fract(uTime * 17.3) * 100.0) - 0.5;
      texel.rgb += grain * uGrainIntensity;

      gl_FragColor = texel;
    }
  `,
}

export default function PostProcessing({ qualityTier, reducedMotion }) {
  const { gl, scene, camera, size } = useThree()

  const { composer, bloomPass, gradePass } = useMemo(() => {
    const useMsaa = gl.capabilities.isWebGL2 && qualityTier === 'high'
    const rt = new THREE.WebGLRenderTarget(size.width, size.height, {
      type: THREE.HalfFloatType,
      samples: useMsaa ? 4 : 0,
    })

    const comp = new EffectComposer(gl, rt)
    comp.setPixelRatio(gl.getPixelRatio())
    comp.setSize(size.width, size.height)

    const renderPass = new RenderPass(scene, camera)
    comp.addPass(renderPass)

    // Restrained bloom: high threshold so only disk inner core, photon ring, and star cores bloom
    const bPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      qualityTier === 'high' ? 0.36 : 0.28,
      0.42,
      0.92
    )
    bPass.enabled = qualityTier !== 'low'
    comp.addPass(bPass)

    const gPass = new ShaderPass(VignetteGrainShader)
    gPass.uniforms.uGrainIntensity.value = qualityTier === 'low' ? 0.014 : 0.022
    comp.addPass(gPass)

    const outputPass = new OutputPass()
    comp.addPass(outputPass)

    return { composer: comp, bloomPass: bPass, gradePass: gPass }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, qualityTier])

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio())
    composer.setSize(size.width, size.height)
    bloomPass.resolution.set(size.width, size.height)
  }, [composer, bloomPass, gl, size.width, size.height])

  useEffect(() => {
    return () => {
      composer.dispose()
    }
  }, [composer])

  useFrame((state) => {
    gradePass.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime
    composer.render()
  }, 1)

  return null
}
