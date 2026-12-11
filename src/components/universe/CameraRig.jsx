import { useCallback, useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const FLIGHT_DURATION = 2.25

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export default function CameraRig({
  focusTarget,
  resetNonce,
  hasOpenPanel,
  isCompact,
  reducedMotion,
  starPositionsRef,
  cameraPosRef,
  onFlightChange,
}) {
  const { camera, gl } = useThree()

  const baseFov = isCompact ? 54 : 46
  const defaultRadius = isCompact ? 26 : 20.5
  const sphericalRef = useRef(new THREE.Spherical(defaultRadius, 1.06, 0.45))
  const desiredSphericalRef = useRef(new THREE.Spherical(defaultRadius, 1.06, 0.45))
  const targetRef = useRef(new THREE.Vector3(0, 0, 0))
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0, 0))
  const desiredFovRef = useRef(baseFov)

  const flightRef = useRef({
    active: false,
    elapsed: 0,
    duration: FLIGHT_DURATION,
    startPos: new THREE.Vector3(),
    ctrlPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    startFov: baseFov,
    endFov: baseFov,
    endSpherical: new THREE.Spherical(defaultRadius, 1.06, 0.45),
    targetStarId: null,
  })

  const dragStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    pinchDist: null,
  })

  const cancelFlight = useCallback(() => {
    if (!flightRef.current.active) return
    flightRef.current.active = false
    const rel = camera.position.clone().sub(targetRef.current)
    sphericalRef.current.setFromVector3(rel)
    desiredSphericalRef.current.copy(sphericalRef.current)
    desiredTargetRef.current.copy(targetRef.current)
    desiredFovRef.current = baseFov
    if (onFlightChange) onFlightChange(false)
  }, [camera, baseFov, onFlightChange])

  const startFlight = useCallback(
    (endTargetVec, endRadius, endPhi, endTheta, endFov, targetStarId = null) => {
      const endSph = new THREE.Spherical(endRadius, endPhi, endTheta)
      const endOffset = new THREE.Vector3().setFromSpherical(endSph)
      const endPos = endTargetVec.clone().add(endOffset)

      if (reducedMotion) {
        flightRef.current.active = false
        targetRef.current.copy(endTargetVec)
        desiredTargetRef.current.copy(endTargetVec)
        sphericalRef.current.copy(endSph)
        desiredSphericalRef.current.copy(endSph)
        desiredFovRef.current = endFov
        camera.position.copy(endPos)
        camera.fov = endFov
        camera.updateProjectionMatrix()
        camera.lookAt(endTargetVec)
        if (onFlightChange) onFlightChange(false)
        return
      }

      const startPos = camera.position.clone()
      const dir = endPos.clone().sub(startPos)
      const dist = dir.length()

      // Curved Bezier control point sweeping gracefully around the origin
      const mid = startPos.clone().lerp(endPos, 0.5)
      const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0))
      if (side.lengthSq() < 0.001) {
        side.set(1, 0, 0)
      } else {
        side.normalize()
      }
      const ctrlPos = mid
        .addScaledVector(side, Math.max(dist * 0.2, 1.4))
        .add(new THREE.Vector3(0, Math.max(dist * 0.12, 0.8), 0))

      // Keep curved path safely outside the black hole event horizon
      if (ctrlPos.length() < 5.6) {
        ctrlPos.normalize().multiplyScalar(5.6)
      }

      flightRef.current = {
        active: true,
        elapsed: 0,
        duration: FLIGHT_DURATION,
        startPos,
        ctrlPos,
        endPos,
        startTarget: targetRef.current.clone(),
        endTarget: endTargetVec.clone(),
        startFov: camera.fov,
        endFov,
        endSpherical: endSph,
        targetStarId,
      }

      desiredTargetRef.current.copy(endTargetVec)
      desiredSphericalRef.current.copy(endSph)
      desiredFovRef.current = endFov

      if (onFlightChange) onFlightChange(true)
    },
    [camera, reducedMotion, onFlightChange]
  )

  // Apply focus target changes
  const isFirstMountRef = useRef(true)
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false
      return
    }

    if (!focusTarget || focusTarget === 'overview') {
      startFlight(
        new THREE.Vector3(0, 0, 0),
        isCompact ? 26 : 20.5,
        1.06,
        desiredSphericalRef.current.theta,
        baseFov
      )
      return
    }

    if (focusTarget === 'blackhole') {
      // Frame the black hole low and close (~8 degrees above the disk), filling much of the screen
      startFlight(
        new THREE.Vector3(0, 0.48, 0),
        isCompact ? 5.8 : 4.5,
        Math.PI / 2 - 0.14,
        desiredSphericalRef.current.theta,
        baseFov - 3.0
      )
      return
    }

    if (focusTarget === 'skills') {
      startFlight(
        new THREE.Vector3(0, 3.8, 0),
        isCompact ? 28 : 23,
        0.92,
        -0.45,
        baseFov + 2.0
      )
      return
    }

    if (focusTarget === 'journey') {
      startFlight(
        new THREE.Vector3(0, -3.6, 12.5),
        isCompact ? 17 : 13.5,
        1.22,
        0.18,
        baseFov
      )
      return
    }

    if (focusTarget === 'contact') {
      startFlight(
        new THREE.Vector3(0, -3.5, 0),
        isCompact ? 29 : 24,
        1.32,
        0.85,
        baseFov + 2.5
      )
      return
    }

    // Focusing a specific project star
    const starPos = starPositionsRef.current[focusTarget]
      ? starPositionsRef.current[focusTarget].clone()
      : new THREE.Vector3(0, 0, 0)
    startFlight(
      starPos,
      isCompact ? 4.8 : 3.8,
      1.24,
      desiredSphericalRef.current.theta,
      baseFov - 2.5,
      focusTarget
    )
  }, [focusTarget, isCompact, baseFov, startFlight, starPositionsRef])

  // Explicit reset
  useEffect(() => {
    if (resetNonce === 0) return
    startFlight(
      new THREE.Vector3(0, 0, 0),
      isCompact ? 26 : 20.5,
      1.06,
      0.45,
      baseFov
    )
  }, [resetNonce, isCompact, baseFov, startFlight])

  // Pointer & touch listeners on canvas domElement
  useEffect(() => {
    const dom = gl.domElement
    dom.style.touchAction = 'none'

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch') return
      dragStateRef.current.active = true
      dragStateRef.current.lastX = e.clientX
      dragStateRef.current.lastY = e.clientY
    }

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch' || !dragStateRef.current.active) return
      const dx = e.clientX - dragStateRef.current.lastX
      const dy = e.clientY - dragStateRef.current.lastY
      dragStateRef.current.lastX = e.clientX
      dragStateRef.current.lastY = e.clientY

      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        cancelFlight()
      }

      desiredSphericalRef.current.theta -= dx * 0.0055
      desiredSphericalRef.current.phi = THREE.MathUtils.clamp(
        desiredSphericalRef.current.phi - dy * 0.0048,
        0.28,
        Math.PI - 0.28
      )
    }

    const onPointerUp = () => {
      dragStateRef.current.active = false
    }

    const onWheel = (e) => {
      e.preventDefault()
      cancelFlight()
      desiredSphericalRef.current.radius = THREE.MathUtils.clamp(
        desiredSphericalRef.current.radius + e.deltaY * 0.012,
        3.2,
        34
      )
    }

    const getTouchDist = (t1, t2) =>
      Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)

    const onTouchStart = (e) => {
      if (e.touches.length === 1) {
        dragStateRef.current.active = true
        dragStateRef.current.lastX = e.touches[0].clientX
        dragStateRef.current.lastY = e.touches[0].clientY
        dragStateRef.current.pinchDist = null
      } else if (e.touches.length === 2) {
        dragStateRef.current.active = false
        dragStateRef.current.pinchDist = getTouchDist(e.touches[0], e.touches[1])
      }
    }

    const onTouchMove = (e) => {
      if (e.touches.length === 1 && dragStateRef.current.active) {
        const dx = e.touches[0].clientX - dragStateRef.current.lastX
        const dy = e.touches[0].clientY - dragStateRef.current.lastY
        dragStateRef.current.lastX = e.touches[0].clientX
        dragStateRef.current.lastY = e.touches[0].clientY
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          cancelFlight()
        }

        desiredSphericalRef.current.theta -= dx * 0.0065
        desiredSphericalRef.current.phi = THREE.MathUtils.clamp(
          desiredSphericalRef.current.phi - dy * 0.0055,
          0.28,
          Math.PI - 0.28
        )
      } else if (e.touches.length === 2 && dragStateRef.current.pinchDist !== null) {
        const nextDist = getTouchDist(e.touches[0], e.touches[1])
        const delta = dragStateRef.current.pinchDist - nextDist
        dragStateRef.current.pinchDist = nextDist
        cancelFlight()
        desiredSphericalRef.current.radius = THREE.MathUtils.clamp(
          desiredSphericalRef.current.radius + delta * 0.045,
          3.2,
          34
        )
      }
    }

    const onTouchEnd = () => {
      dragStateRef.current.active = false
      dragStateRef.current.pinchDist = null
    }

    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })
    dom.addEventListener('touchstart', onTouchStart, { passive: true })
    dom.addEventListener('touchmove', onTouchMove, { passive: true })
    dom.addEventListener('touchend', onTouchEnd)

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
      dom.removeEventListener('touchstart', onTouchStart)
      dom.removeEventListener('touchmove', onTouchMove)
      dom.removeEventListener('touchend', onTouchEnd)
    }
  }, [gl, cancelFlight])

  useFrame((_, delta) => {
    if (cameraPosRef) {
      cameraPosRef.current.copy(camera.position)
    }
    const flight = flightRef.current

    if (flight.active) {
      flight.elapsed += delta
      const rawT = Math.min(1, flight.elapsed / flight.duration)
      const t = easeInOutCubic(rawT)

      // Update moving star destination if flying to a star
      if (flight.targetStarId && starPositionsRef.current[flight.targetStarId]) {
        flight.endTarget.copy(starPositionsRef.current[flight.targetStarId])
        const endOffset = new THREE.Vector3().setFromSpherical(flight.endSpherical)
        flight.endPos.copy(flight.endTarget).add(endOffset)
      }

      // Quadratic Bezier interpolation along curved path
      const invT = 1 - t
      camera.position
        .set(0, 0, 0)
        .addScaledVector(flight.startPos, invT * invT)
        .addScaledVector(flight.ctrlPos, 2 * invT * t)
        .addScaledVector(flight.endPos, t * t)

      targetRef.current.lerpVectors(flight.startTarget, flight.endTarget, t)
      desiredTargetRef.current.copy(flight.endTarget)

      // Slight FOV breathe during flight
      const nextFov = THREE.MathUtils.lerp(flight.startFov, flight.endFov, t) + Math.sin(Math.PI * t) * 4.2
      if (Math.abs(camera.fov - nextFov) > 0.01) {
        camera.fov = nextFov
        camera.updateProjectionMatrix()
      }

      if (hasOpenPanel && !isCompact) {
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
        const dist = camera.position.distanceTo(targetRef.current)
        camera.lookAt(targetRef.current.clone().addScaledVector(right, dist * 0.15 * t))
      } else {
        camera.lookAt(targetRef.current)
      }

      if (rawT >= 1) {
        flight.active = false
        sphericalRef.current.copy(flight.endSpherical)
        desiredSphericalRef.current.copy(flight.endSpherical)
        if (onFlightChange) onFlightChange(false)
      }
      return
    }

    // Track moving star if one is focused
    if (
      focusTarget &&
      focusTarget !== 'overview' &&
      focusTarget !== 'blackhole' &&
      starPositionsRef.current[focusTarget]
    ) {
      desiredTargetRef.current.copy(starPositionsRef.current[focusTarget])
    } else if (
      (!focusTarget || focusTarget === 'overview') &&
      !dragStateRef.current.active &&
      !reducedMotion
    ) {
      // Subtle, calm orbital drift in overview mode
      desiredSphericalRef.current.theta += delta * 0.02
    }

    const damp = reducedMotion ? 1 : Math.min(1, delta * 5.2)

    targetRef.current.lerp(desiredTargetRef.current, damp)
    sphericalRef.current.radius = THREE.MathUtils.lerp(
      sphericalRef.current.radius,
      desiredSphericalRef.current.radius,
      damp
    )
    sphericalRef.current.phi = THREE.MathUtils.lerp(
      sphericalRef.current.phi,
      desiredSphericalRef.current.phi,
      damp
    )
    sphericalRef.current.theta = THREE.MathUtils.lerp(
      sphericalRef.current.theta,
      desiredSphericalRef.current.theta,
      damp
    )

    if (Math.abs(camera.fov - desiredFovRef.current) > 0.02) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFovRef.current, damp)
      camera.updateProjectionMatrix()
    }

    const offset = new THREE.Vector3().setFromSpherical(sphericalRef.current)
    camera.position.copy(targetRef.current).add(offset)

    // On desktop with an open right-side panel, frame the subject slightly left of center
    if (hasOpenPanel && !isCompact) {
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
      const shift = sphericalRef.current.radius * 0.15
      camera.lookAt(targetRef.current.clone().addScaledVector(right, shift))
    } else {
      camera.lookAt(targetRef.current)
    }
  })

  return null
}
