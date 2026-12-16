import styled, { keyframes } from 'styled-components'
import { theme } from '../styles/theme'
import { getGameStatus, getValidMoves, getTileAt } from '../lib/game'
import type { GameState } from '../lib/types'
import { Icon } from './Icon'

const Status = styled.section`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-area: status;
  align-items: center;
  row-gap: clamp(14px, 2svh, 24px);
  padding-bottom: clamp(12px, 2.5svh, 27px);
  border-bottom: 1px solid #a0b6d038;
  @media ${theme.media.compact} {
    grid-template-columns: 1fr minmax(0, auto) 1fr;
    row-gap: 4px;
    padding: 7px 10px 9px;
    margin-bottom: 8px;
    background: #09192ef2;
    border: none;
    border-radius: 10px;
  }
  @media ${theme.media.landscape} {
    margin: 0;
    padding: 4px 0;
    row-gap: 0;
    background: transparent;
    @media (min-height: 450px) { row-gap: 12px; }
  }
`
const reward = keyframes`
  from { transform: translateY(5px); opacity: 1; }
  70% { opacity: 1; }
  to { transform: translateY(-14px); opacity: 0; }
`
const Stat = styled.p`
  position: relative;
  em {
    position: absolute;
    top: 90%;
    color: var(--mint);
    background: #0a1d31;
    font: 700 .85rem/1.4 sans-serif;
    padding: 0 5px;
    border-radius: 4px;
    pointer-events: none;
    animation: ${reward} 1200ms var(--ease) forwards;
  }
  @media ${theme.media.compact} {
    em { top: auto; bottom: 60%; right: 0; font-size: .74rem; }
  }
  @media (prefers-reduced-motion: reduce) { em { display: none; } }
  display: flex;
  gap: 7px;
  justify-content: center;
  align-items: center;
  font-size: .875rem;
  font-weight: 600;
  color: var(--mist);
  svg { color: var(--gold); }
  strong {
    font: 600 1.65rem/1 var(--serif);
    color: var(--ivory);
    margin-left: 2px;
    font-variant-numeric: lining-nums tabular-nums;
  }
  & + & { border-left: 1px solid #546681; }
  @media ${theme.media.compact} {
    gap: 4px;
    font-size: .78rem;
    strong { font-size: 1.2rem; }
    & + & { border: none; }
    span { display: none; }
    svg { width: 16px; }
  }
  @media (max-width: 360px) { svg { display: none; } }
`
const Quest = styled.div`
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14px;
  min-height: clamp(68px, 10svh, 106px);
  &::before, &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, #b99b68);
  }
  &::after { transform: rotate(180deg); }
  @media ${theme.media.compact} {
    grid-column: 2;
    grid-row: 1;
    min-height: 38px;
    gap: 0;
    max-width: min(38vw, 148px);
    &::before, &::after { display: none; }
  }
`
const Letters = styled.div<{ $count: number }>`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  min-width: 0;
  gap: 4px;
  font: bold ${p => p.$count > 8 ? '1.2rem' : p.$count > 5 ? '1.75rem' : '2.25rem'}/1 var(--serif);
  span {
    display: grid;
    place-items: center;
    min-width: 1.32em;
    height: 1.64em;
    border-radius: .14em;
    background: #192d49;
    color: var(--muted);
    box-shadow: inset 0 0 0 1px #415575;
  }
  [aria-current] {
    color: #513215;
    background: linear-gradient(145deg, #fff2bd, #ecb866);
    box-shadow: inset 0 0 0 2px #f8da96, inset 0 0 0 3px #986c39, 0 4px 16px #030c21a1;
  }
  [data-done=true] {
    background: #173e46;
    color: var(--mint);
    box-shadow: inset 0 0 0 1px #569589;
  }
  @media ${theme.media.compact} {
    font-size: ${p => p.$count > 6 ? '.86rem' : p.$count > 3 ? '1rem' : '1.35rem'};
    gap: 2px;
  }
  @media ${theme.media.landscape} and (min-height: 450px) {
    font-size: ${p => p.$count > 3 ? '.94rem' : '1.72rem'};
  }
`
const Hint = styled.p`
  grid-column: 1 / -1;
  text-align: center;
  color: var(--mist);
  line-height: 1.65;
  font-size: .93rem;
  min-height: 3.3em;
  display: grid;
  align-content: center;
  strong { color: var(--gold); font-weight: 700; }
  @media ${theme.media.compact} {
    display: block;
    font-size: clamp(.75rem, 3.4vw, .84rem);
    min-height: 0;
  }
  @media ${theme.media.landscape} { font-size: .77rem; }
`

function guidance(state: GameState) {
  const { isGameOver, isComplete, requiredChar } = getGameStatus(state)
  if (isGameOver) return <><strong>길이 막혔어요.</strong> 한 수 되돌려 보세요.</>
  if (isComplete) return <><strong>빈칸으로 돌아가세요.</strong> 레벨과 타일이 늘어요.</>
  const reuse = getValidMoves(state).some(pos => getTileAt(state, pos) === requiredChar)
  if (reuse) return <><strong>{requiredChar} 타일을 다시 밟아 보세요.</strong> 타일을 아껴요.</>
  return <><strong>화살표 칸을 눌러 보세요.</strong> {requiredChar} 타일이 놓여요.</>
}

export function StatusBar({ state, leveledUp = false }: { state: GameState; leveledUp?: boolean }) {
  const { level, tileItems, currentQuest, questProgress } = state
  return (
    <Status aria-label="게임 진행" aria-live="polite" aria-atomic="true">
      <Stat><Icon name="crown" />레벨 <strong>{level}</strong></Stat>
      <Stat><Icon name="tiles" /><span>남은</span> 타일 <strong>{tileItems}</strong>{leveledUp && <em key={level}>+1</em>}</Stat>
      <Quest role="group" aria-label={`목표 ${currentQuest}, ${currentQuest.length}글자 중 ${questProgress}개 완료`}>
        <Letters $count={currentQuest.length}>
          {[...currentQuest].map((char, i) => (
            <span key={i} data-done={i < questProgress} aria-current={i === questProgress ? 'step' : undefined}>{char}</span>
          ))}
        </Letters>
      </Quest>
      <Hint>{guidance(state)}</Hint>
    </Status>
  )
}
