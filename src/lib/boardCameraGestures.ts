type CameraGestureCallbacks = {
  onPan: (dxPixels: number, dyPixels: number) => void
  onZoom: (factor: number) => void
  onTap: (clientX: number, clientY: number) => void
}

type PointerPosition = {
  x: number
  y: number
  startX: number
  startY: number
  dragged: boolean
  canTap: boolean
}

export function bindBoardCameraGestures(element: HTMLElement, callbacks: CameraGestureCallbacks) {
  const pointers = new Map<number, PointerPosition>()
  let suppressClick = false

  const distance = () => {
    const [first, second] = [...pointers.values()]
    return Math.hypot(second.x - first.x, second.y - first.y)
  }

  const down = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && (event.button !== 0 || !event.isPrimary)) return
    suppressClick = true
    pointers.set(event.pointerId, {
      x: event.clientX, y: event.clientY,
      startX: event.clientX, startY: event.clientY,
      dragged: false, canTap: pointers.size === 0,
    })
    if (pointers.size > 1) {
      for (const pointer of pointers.values()) pointer.canTap = false
    }
    element.setPointerCapture(event.pointerId)
  }

  const move = (event: PointerEvent) => {
    const pointer = pointers.get(event.pointerId)
    if (!pointer) return
    const previousDistance = pointers.size === 2 ? distance() : 0
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (dx === 0 && dy === 0) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (pointers.size === 2) {
      const nextDistance = distance()
      if (previousDistance > 0 && nextDistance > 0) callbacks.onZoom(nextDistance / previousDistance)
    } else if (pointers.size === 1) {
      if (!pointer.dragged && Math.hypot(pointer.x - pointer.startX, pointer.y - pointer.startY) >= 6) {
        pointer.dragged = true
        pointer.canTap = false
      }
      if (pointer.dragged) callbacks.onPan(dx, dy)
    }
  }

  const remove = (id: number) => {
    pointers.delete(id)
    // Reset the remaining finger's origin so lifting one finger never jumps the camera.
    for (const pointer of pointers.values()) {
      pointer.startX = pointer.x
      pointer.startY = pointer.y
      pointer.dragged = false
    }
  }

  const up = (event: PointerEvent) => {
    if (!pointers.has(event.pointerId)) return
    move(event)
    const pointer = pointers.get(event.pointerId)!
    const tap = pointer.canTap && !pointer.dragged && pointers.size === 1
    remove(event.pointerId)
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
    if (tap) callbacks.onTap(event.clientX, event.clientY)
  }

  const cancel = (event: PointerEvent) => {
    if (!pointers.has(event.pointerId)) return
    remove(event.pointerId)
    for (const pointer of pointers.values()) pointer.canTap = false
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
  }

  const click = (event: MouseEvent) => {
    // Pointer taps are handled above; retain keyboard-generated activation.
    if (suppressClick && event.detail !== 0) {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
  }

  const wheel = (event: WheelEvent) => {
    event.preventDefault()
    callbacks.onZoom(Math.min(2, Math.max(0.5, Math.exp(-event.deltaY * 0.002))))
  }

  element.addEventListener('pointerdown', down)
  element.addEventListener('pointermove', move)
  element.addEventListener('pointerup', up)
  element.addEventListener('pointercancel', cancel)
  element.addEventListener('lostpointercapture', cancel)
  element.addEventListener('click', click, { capture: true })
  element.addEventListener('wheel', wheel, { passive: false })
  return () => {
    element.removeEventListener('pointerdown', down)
    element.removeEventListener('pointermove', move)
    element.removeEventListener('pointerup', up)
    element.removeEventListener('pointercancel', cancel)
    element.removeEventListener('lostpointercapture', cancel)
    element.removeEventListener('click', click, { capture: true })
    element.removeEventListener('wheel', wheel)
    for (const id of pointers.keys()) {
      if (element.hasPointerCapture(id)) element.releasePointerCapture(id)
    }
    pointers.clear()
  }
}
