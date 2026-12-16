import assert from 'node:assert/strict'
import test from 'node:test'
import { bindBoardCameraGestures } from '../src/lib/boardCameraGestures.ts'

function setup() {
  const board = new EventTarget()
  const captured = new Set()
  board.setPointerCapture = id => captured.add(id)
  board.hasPointerCapture = id => captured.has(id)
  board.releasePointerCapture = id => captured.delete(id)
  const pans = [], zooms = [], taps = []
  const cleanup = bindBoardCameraGestures(board, {
    onPan: (x, y) => pans.push([x, y]),
    onZoom: factor => zooms.push(factor),
    onTap: (x, y) => taps.push([x, y]),
  })
  const dispatch = (type, values = {}) => {
    const event = new Event(type, { cancelable: true })
    Object.assign(event, {
      pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0,
      clientX: 100, clientY: 100, ...values,
    })
    board.dispatchEvent(event)
    return event
  }
  return { board, captured, pans, zooms, taps, cleanup, dispatch }
}

test('single pointer taps once, allows small jitter and suppresses compatibility clicks', () => {
  const { captured, pans, taps, dispatch } = setup()
  dispatch('pointerdown')
  assert.equal(captured.has(1), true)
  dispatch('pointermove', { clientX: 103, clientY: 102 })
  dispatch('pointerup', { clientX: 103, clientY: 102 })
  dispatch('pointerup')
  assert.deepEqual(taps, [[103, 102]])
  assert.deepEqual(pans, [])
  assert.equal(captured.size, 0)
  assert.equal(dispatch('click', { detail: 1 }).defaultPrevented, true)
  assert.equal(dispatch('click', { detail: 0 }).defaultPrevented, false)
})

test('drag starts at six pixels, pans incrementally and never taps even after returning', () => {
  const { pans, taps, dispatch } = setup()
  dispatch('pointerdown', { pointerType: 'mouse' })
  dispatch('pointermove', { clientX: 105 })
  assert.deepEqual(pans, [])
  dispatch('pointermove', { clientX: 106 })
  dispatch('pointermove', { clientX: 116, clientY: 95 })
  dispatch('pointerup')
  assert.deepEqual(pans, [[1, 0], [10, -5], [-16, 5]])
  assert.deepEqual(taps, [])
  assert.equal(dispatch('click', { detail: 1 }).defaultPrevented, true)
})

test('pointerup movement crossing the threshold cannot become a tap', () => {
  const { pans, taps, dispatch } = setup()
  dispatch('pointerdown')
  dispatch('pointerup', { clientY: 110 })
  assert.deepEqual(pans, [[0, 10]])
  assert.deepEqual(taps, [])
})

test('two fingers zoom by distance ratio and neither finger can tap', () => {
  const { pans, zooms, taps, dispatch } = setup()
  dispatch('pointerdown')
  dispatch('pointerdown', { pointerId: 2, clientX: 200 })
  dispatch('pointermove', { pointerId: 2, clientX: 250 })
  dispatch('pointermove', { clientX: 150 })
  dispatch('pointerup', { pointerId: 2, clientX: 250 })
  dispatch('pointerup', { clientX: 150 })
  assert.deepEqual(zooms, [1.5, 2 / 3])
  assert.deepEqual(pans, [])
  assert.deepEqual(taps, [])
  dispatch('pointerdown')
  dispatch('pointerup')
  assert.deepEqual(taps, [[100, 100]])
})

test('lifting one finger resets the drag origin without moving the camera', () => {
  const { pans, taps, dispatch } = setup()
  dispatch('pointerdown')
  dispatch('pointerdown', { pointerId: 2, clientX: 200 })
  dispatch('pointermove', { clientX: 130 })
  dispatch('pointerup', { pointerId: 2, clientX: 200 })
  dispatch('pointermove', { clientX: 134 })
  assert.deepEqual(pans, [])
  dispatch('pointermove', { clientX: 140 })
  dispatch('pointerup', { clientX: 140 })
  assert.deepEqual(pans, [[6, 0]])
  assert.deepEqual(taps, [])
})

test('cancellation and lost capture end gestures without taps and permit the next gesture', () => {
  const { captured, pans, taps, dispatch } = setup()
  for (const type of ['pointercancel', 'lostpointercapture']) {
    dispatch('pointerdown')
    dispatch(type)
    dispatch('pointermove', { clientX: 140 })
    dispatch('pointerup')
    assert.equal(captured.size, 0)
  }
  assert.deepEqual(pans, [])
  assert.deepEqual(taps, [])
  dispatch('pointerdown')
  dispatch('pointerup')
  assert.deepEqual(taps, [[100, 100]])
})

test('nonprimary and nonleft mouse presses are ignored', () => {
  const { captured, pans, taps, dispatch } = setup()
  for (const values of [{ button: 2 }, { isPrimary: false }]) {
    dispatch('pointerdown', { pointerType: 'mouse', ...values })
    dispatch('pointermove', { clientX: 140 })
    dispatch('pointerup')
  }
  assert.equal(captured.size, 0)
  assert.deepEqual(pans, [])
  assert.deepEqual(taps, [])
})

test('wheel zoom prevents scrolling and bounds each event to half or double scale', () => {
  const { zooms, dispatch } = setup()
  assert.equal(dispatch('wheel', { deltaY: -100 }).defaultPrevented, true)
  dispatch('wheel', { deltaY: 10000 })
  dispatch('wheel', { deltaY: -10000 })
  assert.deepEqual(zooms, [Math.exp(0.2), 0.5, 2])
})

test('cleanup releases capture and removes pointer, wheel and click listeners', () => {
  const { captured, pans, zooms, taps, cleanup, dispatch } = setup()
  dispatch('pointerdown')
  cleanup()
  dispatch('pointermove', { clientX: 140 })
  dispatch('pointerup')
  dispatch('pointerdown')
  dispatch('pointerup')
  assert.equal(dispatch('wheel', { deltaY: -100 }).defaultPrevented, false)
  assert.equal(dispatch('click', { detail: 1 }).defaultPrevented, false)
  assert.equal(captured.size, 0)
  assert.deepEqual(pans, [])
  assert.deepEqual(zooms, [])
  assert.deepEqual(taps, [])
})
