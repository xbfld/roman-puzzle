import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { GridCell } from './GridCell'
import { Icon } from './Icon'
import { fitBoard, panBoard } from '../lib/boardView'
import { bindBoardCameraGestures } from '../lib/boardCameraGestures'
import { getValidMoves, isAdjacent } from '../lib/game'
import type { Direction, GameState, Position } from '../lib/types'
import { theme } from '../styles/theme'

const Container = styled.section`
  width: 100%;
  align-self: center;
  user-select: none;
  grid-area: board;
`

const Frame = styled.div`
  position: relative;
  padding: clamp(11px, 1.1vw, 17px);
  border-radius: 15px;
  background: #0a162b;
  box-shadow: inset 0 0 0 1px #d7b777, inset 0 0 0 5px #102039, inset 0 0 0 6px #947949, 0 14px 38px #01081777;
  @media (max-width: ${theme.breakpoints.stacked}) {
    padding: 9px;
    border-radius: 11px;
    box-shadow: inset 0 0 0 1px #c5a66b, inset 0 0 0 4px #102039, inset 0 0 0 5px #766443, 0 8px 20px #01081766;
  }
`
const Corner = styled.svg`
  position: absolute;
  width: 7%;
  height: 7%;
  pointer-events: none;
  z-index: 3;
  color: #fada99;
`
const Board = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 5px;
  background: #0d1e34;
  touch-action: none;
  cursor: grab;
  container-type: inline-size;
  &:active { cursor: grabbing; }
`
const ripple = keyframes`
  from { transform: scale(.28); opacity: 0; }
  20% { opacity: .9; }
  to { transform: scale(1); opacity: 0; }
`
const glint = keyframes`
  from { transform: translateY(-42px) scale(.3); opacity: 0; }
  28% { opacity: 1; }
  to { transform: translateY(-135px) scale(1.15); opacity: 0; }
`
const Reward = styled.svg`
  position: absolute;
  z-index: 3;
  overflow: visible;
  pointer-events: none;
  color: #ffe2a1;
  circle { animation: ${ripple} 550ms ease-out both; }
  path { animation: ${glint} 680ms cubic-bezier(.23, .8, .33, 1) both; }
  @media (prefers-reduced-motion: reduce) { display: none; }
`
const Tools = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: space-between;
  width: fit-content;
  max-width: 100%;
  margin: 14px auto 0;
  padding-inline: 4px;
  border-radius: 9px;
  background: #0a192efa;
  box-shadow: inset 0 0 0 1px #93abcd4f;
  font-size: .83rem;
  color: var(--mist);
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    min-width: 44px;
    gap: 7px;
    padding: 0 12px;
    color: inherit;
    font: inherit;
    border-radius: 7px;
  }
  output { text-align: center; min-width: 4ch; }
  button:hover:not(:disabled) { background: #203655; color: var(--ivory); }
  button:disabled { color: #788aa3; }
  button[aria-pressed=true] { color: var(--gold); }
  i { height: 15px; width: 1px; background: #40516c; }
  @media (max-width: ${theme.breakpoints.stacked}) {
    margin-top: 5px;
    @media (max-height: 600px) { margin-top: 0; }
    gap: 2px;
    box-shadow: none;
    background: #07162dde;
    button { padding: 0 8px; gap: 5px; }
  }
  @media ${theme.media.landscape} { margin-top: 4px; gap: 0; button { padding: 0 7px; } }
  @media (max-width: 360px), ${theme.media.landscape} and (max-height: 375px), ${theme.media.landscape} and (max-width: 620px) {
    button { padding: 0 4px; font-size: .75rem; }
    button:nth-last-child(3) svg { display: none; }
    button { gap: 3px; }
  }
`

export function BoardExplorer({ state, onMove, disabled = false, leveledUp = false }: {
  state: GameState
  onMove: (direction: Direction) => void
  disabled?: boolean
  leveledUp?: boolean
}) {
  const [camera, setCamera] = useState<Position | null>(null)
  const [size, setSize] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const center = camera ?? state.playerPosition
  const [columns, setColumns] = useState(9)
  useLayoutEffect(() => {
    const board = ref.current
    if (!board) return
    const observer = new ResizeObserver(([entry]) => setColumns(entry.contentRect.width < 382 ? 7 : 9))
    observer.observe(board)
    return () => observer.disconnect()
  }, [])
  const defaultSize = Math.min(state.viewportSize, columns)
  const visibleSize = size ?? defaultSize
  const fit = fitBoard(state)
  const maxSize = Math.max(101, fit.size)
  const zoom = (factor: number) => setSize(current =>
    Math.max(5, Math.min(maxSize, (current ?? defaultSize) / factor)))
  const latest = useRef({ center, visibleSize, state, onMove, zoom })
  latest.current = { center, visibleSize, state, onMove, zoom }

  useEffect(() => {
    const board = ref.current
    if (!board || disabled) return
    return bindBoardCameraGestures(board, {
      onPan: (dx, dy) => {
        const view = latest.current
        setCamera(current => panBoard(current ?? view.state.playerPosition, dx, dy, board.getBoundingClientRect().width, view.visibleSize))
      },
      onZoom: factor => latest.current.zoom(factor),
      onTap: (clientX, clientY) => {
        const { center, visibleSize, state, onMove } = latest.current
        const rect = board.getBoundingClientRect()
        const x = Math.floor((clientX - rect.left) / rect.width * visibleSize + center.x - visibleSize / 2 + 0.5)
        const y = Math.floor((clientY - rect.top) / rect.height * visibleSize + center.y - visibleSize / 2 + 0.5)
        if (!getValidMoves(state).some(pos => pos.x === x && pos.y === y)) return
        onMove(x < state.playerPosition.x ? 'left' : x > state.playerPosition.x ? 'right' : y < state.playerPosition.y ? 'up' : 'down')
      },
    })
  }, [disabled])

  const surface = useRef<HTMLDivElement>(null)
  const previous = useRef(state.playerPosition)
  useLayoutEffect(() => {
    const from = previous.current
    const to = state.playerPosition
    previous.current = to
    if (camera || !surface.current || !isAdjacent(from, to) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Slide the board under the player. Gestures stay on the stationary viewport.
    const step = 100 / visibleSize
    const motion = surface.current.animate([
      { transform: `translate(${(to.x - from.x) * step}%, ${(to.y - from.y) * step}%)` },
      { transform: 'translate(0, 0)' },
    ], { duration: 190, easing: 'cubic-bezier(.16,1,.3,1)' })
    return () => motion.cancel()
  }, [state.playerPosition, camera, visibleSize])

  const positions = new Map<string, Position>()
  // At overview scale skip empty cells. At playing scale only visit visible coordinates.
  const overview = visibleSize > 31
  if (overview) {
    for (const key of state.tiles.keys()) {
      const [x, y] = key.split(',').map(Number)
      positions.set(key, { x, y })
    }
  } else {
    for (let y = Math.floor(center.y - visibleSize / 2); y <= Math.ceil(center.y + visibleSize / 2); y++) {
      for (let x = Math.floor(center.x - visibleSize / 2); x <= Math.ceil(center.x + visibleSize / 2); x++) {
        positions.set(`${x},${y}`, { x, y })
      }
    }
  }
  const validMoves = getValidMoves(state)
  const player = state.playerPosition
  for (const pos of [...validMoves, player]) positions.set(`${pos.x},${pos.y}`, pos)
  const validKeys = new Set(validMoves.map(pos => `${pos.x},${pos.y}`))
  const cellSize = 100 / visibleSize

  return (
    <Container aria-label="보드 탐색">
      <Frame>
        {[0, 1, 2, 3].map(i => (
          <Corner key={i} viewBox="0 0 40 40" aria-hidden="true"
            style={{ top: i < 2 ? -1 : 'auto', bottom: i >= 2 ? -1 : 'auto', left: i === 0 || i === 3 ? -1 : 'auto',
              right: i === 1 || i === 2 ? -1 : 'auto', transform: `rotate(${90 * i}deg)` }}>
            <path d="M1 39V12L12 1H39M1 22 22 1" stroke="currentColor" fill="none" strokeWidth="1.2" />
            <path d="M9 0 18 9 9 18 0 9Z" stroke="currentColor" fill="#11203a"/>
            <path d="M9 2 11 7 16 9 11 11 9 16 7 11 2 9 7 7Z" fill="currentColor"/>
          </Corner>
        ))}
        <Board ref={ref} tabIndex={0} role="group" aria-label="게임 보드. 드래그로 화면 이동, 휠이나 두 손가락으로 확대·축소" onKeyDown={event => {
          if (!event.shiftKey || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return
          event.preventDefault()
          event.stopPropagation()
          setCamera(current => ({
            x: (current ?? center).x + (event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0),
            y: (current ?? center).y + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0),
          }))
        }}>
          <div ref={surface} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
            {[...positions].map(([key, pos]) => {
              const left = 50 + (pos.x - center.x - 0.5) * cellSize
              const top = 50 + (pos.y - center.y - 0.5) * cellSize
              if (overview && (left + cellSize < 0 || top + cellSize < 0 || left > 100 || top > 100)) return null
              const isValidMove = validKeys.has(key)
              const direction = pos.x < player.x ? 'left' : pos.x > player.x ? 'right' : pos.y > player.y ? 'down' : 'up'
              return <div key={key} style={{ position: 'absolute', left: `${left}%`, top: `${top}%`,
                width: `${cellSize}%`, padding: overview ? 0 : visibleSize > 15 ? .5 : 'min(.27cqw, 1.7px)' }}>
                <GridCell tile={state.tiles.get(key) ?? null} isPlayer={pos.x === player.x && pos.y === player.y}
                  isValidMove={isValidMove} direction={isValidMove ? direction : undefined} isDark={(pos.x + pos.y) % 2 !== 0}
                  currentLevel={state.level} compact={overview} />
              </div>
            })}
            {leveledUp && !overview && (
              <Reward key={state.level} viewBox="-50 -50 100 100" aria-hidden="true"
                style={{ width: `${cellSize}%`, left: `${50 + (player.x - center.x - .5) * cellSize}%`,
                  top: `${50 + (player.y - center.y - .5) * cellSize}%` }}>
                <circle r="112" stroke="currentColor" strokeWidth="2" fill="none" />
                {Array.from({ length: 12 }, (_, i) => (
                  <g key={i} transform={`rotate(${i * 30 + 15}) scale(${i % 3 === 0 ? 1.36 : 1})`}>
                    <path d="M0-14Q1-2 9 0Q1 2 0 14Q-1 2-9 0Q-1-2 0-14Z" fill="currentColor"
                      style={{ animationDelay: `${i % 3 * 60}ms` }} />
                  </g>
                ))}
              </Reward>
            )}
          </div>
        </Board>
      </Frame>
      <Tools role="group" aria-label="보드 화면 조절">
        <button aria-label="보드 축소" title="축소" disabled={visibleSize >= maxSize} onClick={() => zoom(1 / 1.3)}><Icon name="zoomOut" /></button>
        <output aria-label="보드 배율">{Math.round(defaultSize / visibleSize * 100)}%</output>
        <button aria-label="보드 확대" title="확대" disabled={visibleSize <= 5} onClick={() => zoom(1.3)}><Icon name="zoomIn" /></button>
        <i />
        <button onClick={() => { setCamera(fit.center); setSize(fit.size) }}><Icon name="fit" size={17} />전체 보기</button>
        <i />
        <button aria-pressed={!camera} onClick={() => { setCamera(null); setSize(null) }}><Icon name="center" size={17} />내 위치</button>
      </Tools>
    </Container>
  )
}
