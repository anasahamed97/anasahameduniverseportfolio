import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const BH_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const BH_SHARED_NOISE = /* glsl */ `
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
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }
`

function buildRaymarchedFragment(maxSteps, stepScale, minStep) {
  return /* glsl */ `
    uniform float uTime;
    uniform float uHovered;
    uniform float uSelected;
    varying vec3 vWorldPos;

    ${BH_SHARED_NOISE}

    vec3 sampleDisk(vec3 hitPos, vec3 rayDir, vec3 diskNormal, vec3 diskRight, vec3 diskForward) {
      float r = length(hitPos);
      float rInner = 1.52;
      float rOuter = 4.65;
      if (r < rInner || r > rOuter) return vec3(0.0);

      float u = dot(hitPos, diskRight);
      float v = dot(hitPos, diskForward);
      float angle = atan(v, u);
      float omega = 1.65 / (pow(r, 1.35) + 0.22);
      float swirl = angle + omega * (uTime * 0.42 + 3.2);

      float bands = fbm(vec2(r * 3.6, swirl * 2.0)) * 0.68 + noise(vec2(r * 11.5 - uTime * 0.25, swirl * 4.5)) * 0.32;
      float radialHeat = 1.0 - smoothstep(rInner, rOuter * 0.88, r);

      vec3 deepOrange = vec3(0.86, 0.23, 0.03);
      vec3 gold = vec3(1.0, 0.74, 0.22);
      vec3 whiteHot = vec3(1.0, 0.97, 0.90);

      vec3 col = mix(deepOrange, gold, smoothstep(0.08, 0.58, radialHeat + bands * 0.16));
      col = mix(col, whiteHot, pow(clamp(radialHeat + bands * 0.12, 0.0, 1.0), 2.8));

      // Relativistic Doppler beaming: approaching side clearly brighter
      vec3 tangent = normalize(cross(diskNormal, hitPos));
      float dopplerDot = dot(tangent, -rayDir);
      float doppler = clamp(1.0 + 0.62 * dopplerDot, 0.28, 1.95);
      float beam = pow(doppler, 2.0);
      col *= beam;
      col = mix(col, whiteHot * beam, clamp(dopplerDot * 0.25, 0.0, 0.25));

      return col;
    }

    float sampleDiskAlpha(vec3 hitPos, vec3 diskRight, vec3 diskForward) {
      float r = length(hitPos);
      float rInner = 1.52;
      float rOuter = 4.65;
      if (r < rInner || r > rOuter) return 0.0;

      float u = dot(hitPos, diskRight);
      float v = dot(hitPos, diskForward);
      float angle = atan(v, u);
      float omega = 1.65 / (pow(r, 1.35) + 0.22);
      float swirl = angle + omega * (uTime * 0.42 + 3.2);

      float bands = fbm(vec2(r * 3.6, swirl * 2.0)) * 0.68 + noise(vec2(r * 11.5 - uTime * 0.25, swirl * 4.5)) * 0.32;
      float innerFade = smoothstep(rInner, rInner + 0.22, r);
      float outerFade = 1.0 - smoothstep(rOuter - 1.45, rOuter, r);
      return clamp(innerFade * outerFade * (0.46 + bands * 0.62), 0.0, 0.96);
    }

    void main() {
      float rBound = 6.2;
      float rs = 0.52;

      vec3 ro = cameraPosition;
      vec3 rd = normalize(vWorldPos - cameraPosition);

      // Advance ray to entry point of bounding sphere if camera is outside
      float b = dot(ro, rd);
      float c = dot(ro, ro) - rBound * rBound;
      float disc = b * b - c;
      if (disc < 0.0) discard;

      float tStart = max(0.0, -b - sqrt(disc));
      vec3 pos = ro + rd * tStart;
      vec3 vel = rd;

      vec3 diskNormal = normalize(vec3(0.08, 1.0, -0.16));
      vec3 diskRight = normalize(cross(vec3(0.0, 0.0, 1.0), diskNormal));
      vec3 diskForward = normalize(cross(diskNormal, diskRight));

      vec3 accumColor = vec3(0.0);
      float transmittance = 1.0;
      bool hitHorizon = false;
      float minR = length(pos);

      for (int i = 0; i < ${maxSteps}; i++) {
        float r = length(pos);
        minR = min(minR, r);

        if (r < rs) {
          hitHorizon = true;
          break;
        }
        if (r > rBound + 0.25 && dot(pos, vel) > 0.0) {
          break;
        }

        float dt = clamp(r * ${stepScale}, ${minStep}, 0.36);

        // Exact Schwarzschild photon geodesic bending
        vec3 h = cross(pos, vel);
        float h2 = dot(h, h);
        float r2 = r * r;
        vec3 accel = -1.5 * rs * h2 * pos / (r2 * r2 * r);

        vec3 prevPos = pos;
        vel = normalize(vel + accel * dt);
        pos += vel * dt;

        // Check equatorial accretion disk plane crossing
        float prevSide = dot(prevPos, diskNormal);
        float currSide = dot(pos, diskNormal);
        if (prevSide * currSide <= 0.0) {
          float denom = max(abs(prevSide - currSide), 1e-5);
          float frac = abs(prevSide) / denom;
          vec3 hitPos = mix(prevPos, pos, frac);

          float dAlpha = sampleDiskAlpha(hitPos, diskRight, diskForward);
          if (dAlpha > 0.001) {
            vec3 dCol = sampleDisk(hitPos, vel, diskNormal, diskRight, diskForward);
            float boost = 1.32 + uHovered * 0.22 + uSelected * 0.28;
            accumColor += transmittance * dCol * dAlpha * boost;
            transmittance *= (1.0 - dAlpha * 0.88);
            if (transmittance < 0.02) break;
          }
        }
      }

      // Thin bright photon ring around the shadow boundary
      float photonRing = 0.0;
      if (!hitHorizon) {
        photonRing = exp(-pow((minR - 0.81) * 14.5, 2.0)) * 1.55;
      }
      vec3 ringCol = vec3(1.0, 0.89, 0.64) * photonRing * (1.0 + uHovered * 0.25 + uSelected * 0.3);
      accumColor += transmittance * ringCol;

      float alpha = hitHorizon ? 1.0 : clamp(1.0 - transmittance + photonRing * 0.85, 0.0, 1.0);
      if (alpha < 0.004) discard;

      gl_FragColor = vec4(accumColor, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
}

const BH_LOW_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHovered;
  uniform float uSelected;
  varying vec3 vWorldPos;

  ${BH_SHARED_NOISE}

  void main() {
    vec3 ro = cameraPosition;
    vec3 rd = normalize(vWorldPos - cameraPosition);

    // Closest approach to origin (impact parameter b)
    float tClosest = dot(-ro, rd);
    vec3 closestPt = ro + rd * tClosest;
    float b = length(closestPt);

    float shadowR = 1.35;
    vec3 diskNormal = normalize(vec3(0.08, 1.0, -0.16));
    vec3 diskRight = normalize(cross(vec3(0.0, 0.0, 1.0), diskNormal));
    vec3 diskForward = normalize(cross(diskNormal, diskRight));

    // Analytical disk intersection
    float denom = dot(rd, diskNormal);
    vec3 accumColor = vec3(0.0);
    float alpha = 0.0;

    if (abs(denom) > 0.001) {
      float tDisk = -dot(ro, diskNormal) / denom;
      if (tDisk > 0.0) {
        vec3 hitPos = ro + rd * tDisk;
        float r = length(hitPos);
        if (r > 1.5 && r < 4.5 && (tDisk < tClosest || b > shadowR)) {
          float angle = atan(dot(hitPos, diskForward), dot(hitPos, diskRight));
          float swirl = angle + (1.6 / (r + 0.2)) * (uTime * 0.4 + 2.0);
          float bands = noise(vec2(r * 3.8, swirl * 2.2));
          float heat = 1.0 - smoothstep(1.5, 4.2, r);
          vec3 col = mix(vec3(0.86, 0.23, 0.03), vec3(1.0, 0.74, 0.22), heat + bands * 0.15);
          col = mix(col, vec3(1.0, 0.97, 0.90), pow(heat, 2.6));

          vec3 tangent = normalize(cross(diskNormal, hitPos));
          float doppler = clamp(1.0 + 0.55 * dot(tangent, -rd), 0.35, 1.8);
          col *= pow(doppler, 1.8) * (1.2 + uHovered * 0.2);

          float mask = smoothstep(1.5, 1.72, r) * (1.0 - smoothstep(3.2, 4.5, r));
          alpha = clamp(mask * (0.55 + bands * 0.45), 0.0, 0.95);
          accumColor = col * alpha;
        }
      }
    }

    // Photon ring + shadow
    if (b < shadowR) {
      if (alpha < 0.5) {
        accumColor = mix(accumColor, vec3(0.0), 1.0 - alpha);
      }
      alpha = 1.0;
    } else {
      float ring = exp(-pow((b - shadowR * 1.03) * 11.0, 2.0)) * 1.3;
      accumColor += vec3(1.0, 0.88, 0.62) * ring * (1.0 - alpha * 0.6);
      alpha = clamp(alpha + ring * 0.8, 0.0, 1.0);
    }

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(accumColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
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
  const pointerDownRef = useRef(null)

  const { bhGeo, bhMat, hitGeo, hitMat } = useMemo(() => {
    let fragShader
    if (qualityTier === 'high') {
      fragShader = buildRaymarchedFragment(80, '0.125', '0.04')
    } else if (qualityTier === 'medium') {
      fragShader = buildRaymarchedFragment(46, '0.19', '0.065')
    } else {
      fragShader = BH_LOW_FRAG
    }

    const mat = new THREE.ShaderMaterial({
      vertexShader: BH_VERT,
      fragmentShader: fragShader,
      uniforms: {
        uTime: { value: 0 },
        uHovered: { value: 0 },
        uSelected: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
    })

    return {
      bhGeo: new THREE.SphereGeometry(6.2, 48, 32),
      bhMat: mat,
      hitGeo: new THREE.SphereGeometry(2.1, 24, 24),
      hitMat: new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    }
  }, [qualityTier])

  useEffect(() => {
    return () => {
      bhGeo.dispose()
      bhMat.dispose()
      hitGeo.dispose()
      hitMat.dispose()
    }
  }, [bhGeo, bhMat, hitGeo, hitMat])

  useFrame((state, delta) => {
    bhMat.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime
    bhMat.uniforms.uHovered.value = THREE.MathUtils.lerp(
      bhMat.uniforms.uHovered.value,
      isHovered ? 1 : 0,
      Math.min(1, delta * 8)
    )
    bhMat.uniforms.uSelected.value = THREE.MathUtils.lerp(
      bhMat.uniforms.uSelected.value,
      isSelected ? 1 : 0,
      Math.min(1, delta * 8)
    )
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
    <group position={[0, 0, 0]}>
      {/* Invisible click/hover hit target */}
      <mesh
        geometry={hitGeo}
        material={hitMat}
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

      {/* Single ray-marched black hole volume */}
      <mesh geometry={bhGeo} material={bhMat} renderOrder={2} />

      {/* Warm accretion center lighting */}
      <pointLight color="#fbbf24" intensity={1.8} distance={20} decay={2} />
    </group>
  )
}
