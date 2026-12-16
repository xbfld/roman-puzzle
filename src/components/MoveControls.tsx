import styled from 'styled-components'
import { canMoveTo, getNewPosition, getCurrentRequiredChar, getTileAt } from '../lib/game'
import type { Direction, GameState } from '../lib/types'
import { theme } from '../styles/theme'
import { Icon, rotations } from './Icon'

const Controls = styled.section`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: clamp(14px, 2.6svh, 28px) 10px;
  align-items: center;
  button { min-height: 44px; border-radius: 9px; }
  button:not(:disabled):active { transform: translateY(2px); }
  @media ${theme.media.compact} {
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    gap: 6px;
    margin: 6px 0 10px;
  }
  @media ${theme.media.landscape} { margin: clamp(3px, 2svh - 4px, 12px) 0; gap: 1px; }
`
const Pad = styled.div`
  --key: clamp(48px, 7svh, 64px);
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(3, var(--key));
  grid-auto-rows: calc(var(--key) * .92);
  margin: auto;
  gap: 8px;
  button {
    display: grid;
    place-items: center;
    color: #ffe1a7;
    background: linear-gradient(#344e6f, #223b5b);
    box-shadow: inset 0 0 0 1px #8498b680, inset 0 2px #a0c4ee36, inset 0 -3px #122543, 0 4px 6px #02091880;
  }
  button:first-child { grid-column: 2; }
  button:not(:first-child) { grid-row: 2; }
  button:not(:disabled):hover { background: #416388; }
  button:not(:disabled):active { background: #253c5b; box-shadow: inset 0 2px #08193580; }
  button:disabled { background: #18283e; color: #576c85; box-shadow: inset 0 0 0 1px #334763; }
  @media ${theme.media.compact} {
    --key: clamp(47px, 13.5vw, 58px);
    gap: 5px;
    grid-column: 2;
    grid-row: 1;
  }
  @media ${theme.media.landscape} { --key: clamp(44px, 13svh, min(7.2vw, 62px)); grid-auto-rows: var(--key); }
`
const Action = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  color: var(--ivory);
  border: 1px solid #4b617f;
  background: #1c304d;
  font-size: .86rem;
  font-weight: 600;
  &:hover:not(:disabled) { background: #2d4969; }
  &:disabled { background: #12233b; border-color: #293b55; color: #8496ae; }
  @media ${theme.media.compact} {
    flex-direction: column;
    border: 0;
    padding: 10px 0;
    font-size: .75rem;
    &:not(:hover), &:disabled { background: transparent; }
  }
`

const directions = [
  { direction: 'up', label: '위로' },
  { direction: 'left', label: '왼쪽으로' },
  { direction: 'down', label: '아래로' },
  { direction: 'right', label: '오른쪽으로' },
] as const

interface Props {
  state: GameState
  onMove: (direction: Direction) => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
}

export function MoveControls({ state, onMove, canUndo, canRedo, onUndo, onRedo }: Props) {
  return (
    <Controls aria-label="이동 조작">
      <Pad role="group" aria-label="방향 버튼">
        {directions.map(({ direction, label }) => {
          const target = getNewPosition(state.playerPosition, direction)
          const available = canMoveTo(state, target)
          const tile = getTileAt(state, target)
          const required = getCurrentRequiredChar(state)
          const effect = tile ? `${tile} 재사용` : required ? `${required} 배치 · 타일 1개 사용` : '쉼터 도착 · 레벨 상승'
          return (
            <button key={direction} data-key={direction} aria-label={`${label} 이동`}
              title={available ? effect : '이동할 수 없는 칸'} disabled={!available}
              onClick={() => onMove(direction)}>
              <Icon name="arrow" rotate={rotations[direction]} size={26} />
            </button>
          )
        })}
      </Pad>
      <Action onClick={onUndo} disabled={!canUndo} title="한 수 되돌리기 (Z)" aria-keyshortcuts="z">
        <Icon name="undo" size={19} />되돌리기
      </Action>
      <Action onClick={onRedo} disabled={!canRedo} title="한 수 다시 실행 (Y)" aria-keyshortcuts="y">
        <Icon name="redo" size={19} />다시 실행
      </Action>
    </Controls>
  )
}
