import assert from 'node:assert/strict'
import test from 'node:test'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { buildSync } = createRequire(import.meta.resolve('vite'))('esbuild')
const { outputFiles } = buildSync({
  stdin: {
    resolveDir: fileURLToPath(new URL('../src/', import.meta.url)),
    loader: 'tsx',
    contents: `
      import { renderToStaticMarkup } from 'react-dom/server.browser'
      import { StatusBar } from './components/StatusBar'
      import { MoveControls } from './components/MoveControls'
      import { createInitialState, move } from './lib/game'
      export function play(moves) {
        const state = moves.reduce((current, direction) => move(current, direction).state, createInitialState())
        return renderToStaticMarkup(<><StatusBar state={state} /><MoveControls state={state}
          canUndo={!!moves.length} canRedo={false} /></>)
      }
    `,
  },
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  format: 'esm', bundle: true, write: false, platform: 'browser',
})
const { play } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`)

test('first move, return to shelter and tile reuse show distinct guidance', () => {
  const start = play([])
  assert.match(start, /aria-current="step">I</)
  assert.match(start, /화살표 칸/)
  const returning = play(['right'])
  assert.match(returning, /빈칸으로/)
  assert.doesNotMatch(returning, /aria-current="step"/)
  const reuse = play(['right', 'right'])
  assert.match(reuse, /목표 II, 2글자 중 0개 완료/)
  assert.match(reuse, /I 타일을 다시/)
})

test('the direction pad disables occupied squares when the player needs a shelter', () => {
  const returning = play(['right', 'right', 'left', 'right'])
  assert.match(returning, /aria-label="왼쪽으로 이동"[^>]*disabled/)
  assert.doesNotMatch(returning, /aria-label="위로 이동"[^>]*disabled/)
})

test('a dead end directs the player to undo and keeps that action available', () => {
  const blocked = play(['right', 'right', 'right'])
  assert.match(blocked, /길이 막혔어요/)
  assert.equal((blocked.match(/aria-label="[^"]+ 이동"[^>]*disabled/g) ?? []).length, 4)
  assert.doesNotMatch(blocked, /disabled[^>]*aria-keyshortcuts="z"/)
})
