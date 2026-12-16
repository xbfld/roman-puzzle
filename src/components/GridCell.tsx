import { memo } from 'react'
import styled, { keyframes } from 'styled-components'
import { theme } from '../styles/theme'
import type { Direction, PlacedTile } from '../lib/types'
import { Icon, rotations } from './Icon'

interface GridCellProps {
  tile: PlacedTile | null
  isPlayer: boolean
  isValidMove: boolean
  isDark: boolean
  currentLevel: number
  onClick?: () => void
  direction?: Direction
  compact?: boolean
}

const land = keyframes`
  from { transform: scale(.78); filter: brightness(1.48); }
  to { transform: scale(1); filter: brightness(1); }
`

const Cell = styled.div`
  width: 100%;
  aspect-ratio: 1;
  position: relative;
  display: grid;
  place-items: center;
  container-type: inline-size;
  border-radius: 9%;
  background: linear-gradient(145deg, #263c5b, #1d304c);
  box-shadow: inset 0 1px #c6e6ff13, inset 0 -2px 2px #0b17334d;
  &.dark { background: linear-gradient(145deg, #203553, #192b46); }
  &.letter {
    background: linear-gradient(145deg, #455b79, #2b415d);
    box-shadow: inset 0 0 0 1px #b8ccec80, inset 0 -2px 3px #0a183c54;
  }
  &.old { background: #2b3e59; }
  &.valid {
    z-index: 1;
    cursor: pointer;
    background: linear-gradient(145deg, #275360, #173d4d);
    box-shadow: inset 0 0 0 1.5px #78dece, inset 0 0 12px #66f6cd27;
    color: #a0f9de;
  }
  &.valid:hover { background: #316e73; }
  &.valid:active { background: #417f7d; }
  &.player {
    z-index: 2;
    border-radius: 15%;
    background: linear-gradient(150deg, #fff0ae, #f3bf66 68%, #ca823e);
    box-shadow: inset 0 0 0 1px #ffebae, inset 0 -3px 1px #8a481e80, 0 3px 16px #ffc3664a;
    animation: ${land} 240ms var(--ease);
  }
  .gem { width: 79%; height: 79%; filter: drop-shadow(0 1px #ffffddd1); }
  .step { width: 58%; height: 58%; display: grid; place-items: center; }
  .step svg { width: 100%; height: 100%; stroke-width: 2.1; }
  strong { font: bold 55cqw/1 var(--serif); }
  &.player strong { color: #543011; }
  small {
    position: absolute;
    top: 2%;
    right: 6%;
    font: 600 min(10px, 20cqw)/1.1 sans-serif;
    color: #c6d6ec;
  }
  &.compact {
    border-radius: 0;
    box-shadow: none;
    animation: none;
  }
  &.compact.valid { background: #399d96; }
`

export const GridCell = memo(function GridCell({
  tile, isPlayer, isValidMove, isDark, currentLevel, onClick, direction, compact = false,
}: GridCellProps) {
  const old = tile && tile.level < currentLevel
  const classes = [isDark && 'dark', tile && 'letter', old && 'old', isValidMove && 'valid',
    isPlayer && 'player', compact && 'compact'].filter(Boolean).join(' ')

  return (
    <Cell className={classes} data-step={direction} onClick={isValidMove ? onClick : undefined}
      style={tile && !isPlayer ? { color: theme.colors[`roman${tile.char}`] } : undefined}>
      {tile ? (
        <>
          <strong>{tile.char}</strong>
          {old && !isPlayer && !compact && <small>{tile.level}</small>}
        </>
      ) : isPlayer ? (
        <svg className="gem" viewBox="0 0 48 48" fill="#55351c" aria-hidden="true">
          <path d="M24 2 43 24 24 46 5 24Z" stroke="#71441f" fill="none" strokeWidth="2"/>
          <path d="M24 5 28 19 40 24 28 29 24 43 20 29 8 24 20 19Z"/>
          <path d="M24 18 29 24 24 30 19 24Z" fill="#ffdf92"/>
        </svg>
      ) : isValidMove && (
        <span className="step"><Icon name="chevron" rotate={direction && rotations[direction]} /></span>
      )}
    </Cell>
  )
})
