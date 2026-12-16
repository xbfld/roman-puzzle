import assert from 'node:assert/strict'
import test from 'node:test'
import { fitBoard, panBoard } from '../src/lib/boardView.ts'

test('fit includes negative coordinates, distant tiles and player with one cell of padding', () => {
  const state = { tiles: new Map([['-30,10', {}], ['20,-40', {}]]), playerPosition: { x: 100, y: 0 } }
  const before = [...state.tiles]
  const view = fitBoard(state)
  assert.deepEqual(view, { center: { x: 35, y: -15 }, size: 133 })
  for (const [x, y] of [[-30, 10], [20, -40], [100, 0]]) {
    assert.ok(Math.abs(x - view.center.x) <= (view.size - 3) / 2)
    assert.ok(Math.abs(y - view.center.y) <= (view.size - 3) / 2)
  }
  assert.deepEqual([...state.tiles], before)
})

test('empty board fits player and has a useful minimum zoom', () => {
  assert.deepEqual(fitBoard({ tiles: new Map(), playerPosition: { x: -4, y: 6 } }), { center: { x: -4, y: 6 }, size: 5 })
})

test('drag follows the pointer at the current zoom without mutating the player', () => {
  const center = { x: 5, y: -3 }
  assert.deepEqual(panBoard(center, 100, -50, 500, 10), { x: 3, y: -2 })
  assert.deepEqual(panBoard(center, 100, -50, 500, 20), { x: 1, y: -1 })
  assert.deepEqual(center, { x: 5, y: -3 })
})
