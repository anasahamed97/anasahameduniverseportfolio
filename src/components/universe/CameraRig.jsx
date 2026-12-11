import React, { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function CameraRig({
  focusTarget,
  resetNonce,
  hasOpenPanel,
  isCompact,
  reducedMotion,
  starPositionsRef,
}) {
  const { camera, gl } = useThree()

  const defaultRadius = isCompact ? 26 : 20.5
  const sphericalRef = useRef(new THREE.Spherical(defaultRadius, 1.06, 0.45))
  const desiredSphericalRef = useRef(new THREE.Spherical(defaultRadius, 1.06, 0.45))
  const targetRef = useRef(new THREE.Vector3(0, 0, 0))
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0, 0))
  const isTransitioningRef = useRef(false)

  const dragStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    pinchDist: null,
  })

  // Apply focus target changes
  useEffect(() => {
    if (!focusTarget || focusTarget === 'overview') {
      desiredTargetRef.current.set(0, 0, 0)
      desiredSphericalRef.current.radius = isCompact ? 26 : 20.5
      desiredSphericalRef.current.phi = 1.06
      isTransitioningRef.current = true
      return
    }

    if (focusTarget === 'blackhole') {
      desiredTargetRef.current.set(0, 0, 0)
      desiredSphericalRef.current.radius = isCompact ? 7.2 : 5.8
      desiredSphericalRef.current.phi = 1.12
      isTransitioningRef.current = true
      return
    }

    // Focusing a specific project star
    desiredSphericalRef.current.radius = isCompact ? 5.2 : 4.2
    desiredSphericalRef.current.phi = 1.15
    isTransitioningRef.current = true
  }, [focusTarget, isCompact])

  // Explicit reset
  useEffect(() => {
    if (resetNonce === 0) return
    desiredTargetRef.current.set(0, 0, 0)
    desiredSphericalRef.current.set(isCompact ? 26 : 20.5, 1.06, 0.45)
    isTransitioningRef.current = true
  }, [resetNonce, isCompact])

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
        isTransitioningRef.current = false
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
      isTransitioningRef.current = false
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
        isTransitioningRef.current = false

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
        isTransitioningRef.current = false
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
  }, [gl])

  useFrame((_, delta) => {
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
      desiredSphericalRef.current.theta += delta * 0.024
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

    const offset = new THREE.Vector3().setFromSpherical(sphericalRef.current)
    camera.position.copy(targetRef.current).add(offset)

    // On desktop with an open right-side panel, frame the subject slightly left of center
    if (hasOpenPanel && !isCompact) {
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
      const shift = sphericalRef.current.radius * 0.16
      camera.lookAt(targetRef.current.clone().addScaledVector(right, shift))
    } else {
      camera.lookAt(targetRef.current)
    }
  })

  return null
}
