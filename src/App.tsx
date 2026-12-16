import { useEffect, useState, useCallback } from 'react'
import styled, { css } from 'styled-components'
import { GameHeader } from './components/GameHeader'
import { BoardExplorer } from './components/BoardExplorer'
import { TimelineSlider } from './components/TimelineSlider'
import { SaveSlots } from './components/SaveSlots'
import { StrategyPanel } from './components/StrategyPanel'
import { StrategyComparison } from './components/StrategyComparison'
import { SolverPanel } from './components/SolverPanel'
import { useStrategyStore } from './stores/strategyStore'
import { ControlsPanel } from './components/ControlsPanel'
import { MoveControls } from './components/MoveControls'
import { HelpModal } from './components/HelpModal'
import { FloatingMessage } from './components/FloatingMessage'
import { useGameStore } from './stores/gameStore'
import { useSaveStore, parseSlotToTimeline } from './stores/saveStore'
import { useKeyboard } from './hooks/useKeyboard'
import { theme } from './styles/theme'
import type { Direction, SaveSlot, SaveSlotType } from './lib/types'
import { createTimeline } from './lib/game'
import { StatusBar } from './components/StatusBar'
import { GameDialog } from './components/GameDialog'
import { Icon } from './components/Icon'
import { useGameSound } from './hooks/useGameSound'

const Container = styled.main`
  --board: clamp(380px, calc(100svh - 242px), 574px);
  --rail: clamp(290px, 25vw, 338px);
  --gap: clamp(20px, 3vw, 48px);
  width: min(100%, var(--board) + var(--gap) + var(--rail));
  @media (max-width: ${theme.breakpoints.stacked}) {
    width: min(100%, 500px, max(280px, 100svh - 336px));
  }
  @media ${theme.media.landscape} {
    --rail: clamp(268px, 41vw, 358px);
    --gap: clamp(8px, 2vw, 24px);
    --board: min(520px, 100svh - 58px);
    width: min(100%, var(--board) + var(--gap) + var(--rail));
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--rail);
    grid-template-rows: auto minmax(min-content, 1fr);
    grid-template-areas: "board header" "board rail";
    column-gap: var(--gap);
    align-items: center;
    > [role="alert"] { grid-column: 1 / -1; }
  }
`
const Stage = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--rail);
  grid-template-areas: "board rail";
  @media (hover: hover) {
    ${(['up', 'down', 'left', 'right'] as const).map(direction => css`
      &:has([data-key="${direction}"]:hover) [data-step="${direction}"],
      &:has([data-step="${direction}"]:hover) [data-key="${direction}"] {
        background: #316e73;
        color: #cefff3;
        outline: 2px solid #9bf6df;
        outline-offset: -2px;
      }
    `)}
  }
  gap: var(--gap);
  @media (max-width: ${theme.breakpoints.stacked}) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "status" "board" "actions";
    gap: 0;
  }
  @media ${theme.media.landscape} { display: contents; }
`
const Rail = styled.div`
  grid-area: rail;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  gap: clamp(12px, 2.6svh, 24px);
  align-self: center;
  padding: clamp(20px, 3.5svh, 32px) clamp(16px, 2vw, 28px) 12px;
  background: linear-gradient(155deg, #132944fa, #0a1930fa 75%);
  border-radius: 16px;
  box-shadow: inset 0 0 0 1px #92adcc55, 0 14px 36px #010a1e66;
  @media (max-width: ${theme.breakpoints.stacked}) { display: contents; }
  @media ${theme.media.landscape} {
    display: flex;
    align-self: center;
    padding: clamp(0px, 4svh - 14px, 12px) clamp(4px, 3vw - 14px, 16px);
    min-height: min(100%, 392px);
    gap: 0;
    justify-content: space-evenly;
  }
`
const Actions = styled.div`
  grid-area: actions;
  display: grid;
  gap: clamp(12px, 2.6svh, 24px);
  min-width: 0;
  @media ${theme.media.compact} { gap: 0; }
`
const Tools = styled.div`
  display: flex;
  border-top: 1px solid #a0b6d038;
  padding-top: 8px;
  button {
    flex: 1;
    display: flex;
    gap: 7px;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    color: var(--mist);
    border-radius: 8px;
    font-size: .86rem;
    font-weight: 600;
  }
  svg { color: var(--gold); }
  button:hover, button[aria-expanded=true] { background: #233c59; color: var(--gold); }
  @media ${theme.media.compact} { padding-top: 3px; }
  @media ${theme.media.landscape} { padding-top: 0; }
`
const Recommendation = styled.div`
  font-size: .84rem;
  text-align: center;
  color: var(--mint);
  button {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    background: #154048;
    border-radius: 8px;
    color: var(--mint);
    font-weight: 600;
  }
  button:hover { background: #235258; }
`
const LegacySaves = styled.details`
  border-top: 1px solid var(--line);
  color: var(--mist);
  font-size: .86rem;
  summary { padding: 12px 0; min-height: 44px; }
  p { margin-bottom: 12px; }
`
const Footer = styled.footer`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  color: #cedbee;
  margin-top: clamp(14px, 3svh, 38px);
  font-size: .78rem;
  text-shadow: 0 1px 4px #000c;
  a { color: inherit; display: inline-flex; align-items: center; gap: 6px; min-height: 44px; }
  @media (max-width: ${theme.breakpoints.stacked}) { margin-top: 5px; }
  @media ${theme.media.landscape} { display: none; }
`
const ErrorNotice = styled.p`
  background: #3b2635;
  padding: 10px 14px;
  font-size: .85rem;
  margin-bottom: 10px;
  color: ${theme.colors.danger};
`
const Comparison = styled.main`
  width: min(100%, 1080px);
`
const directions = { up: '위', down: '아래', left: '왼쪽', right: '오른쪽' }

function calculateViewportSize(): number {
  const screenWidth = window.innerWidth
  if (screenWidth <= 400) return 7
  if (screenWidth <= 500) return 9
  return 11
}

export default function App() {
  const [dialog, setDialog] = useState<'help' | 'strategy' | 'solver' | null>(null)
  const [browsing, setBrowsing] = useState(false)
  const sound = useGameSound()
  const close = () => setDialog(null)
  const [comparison, setComparison] = useState<[string, string] | 'choose' | null>(null)
  const strategyStore = useStrategyStore()
  const active = strategyStore.strategies.find(strategy => strategy.id === strategyStore.activeId)

  // Game store
  const {
    timeline,
    state,
    message,
    handleMove,
    handleUndo,
    handleRedo,
    handleStrongUndo,
    handleStrongRedo,
    handleSeek,
    handleReset,
    restoreTimeline,
    switchStrategy,
    updateViewportSize,
  } = useGameStore()

  // Save store
  const {
    autoSlots,
    manualSlots,
    currentAutoSlot,
    loadFromStorage,
    saveToSlot,
    deleteSlot,
  } = useSaveStore()

  useEffect(() => {
    const viewportSize = calculateViewportSize()
    loadFromStorage()
    const saves = useSaveStore.getState()
    const slots = [saves.currentAutoSlot, ...saves.autoSlots, ...saves.manualSlots].filter((slot): slot is SaveSlot => slot !== null)
    const strategies = useStrategyStore.getState()
    strategies.hydrate(slots, createTimeline(viewportSize))
    const loaded = useStrategyStore.getState()
    const active = loaded.strategies.find(strategy => strategy.id === loaded.activeId)
    if (active) restoreTimeline(active.timeline)
    else {
      const timeline = createTimeline(viewportSize)
      loaded.addStrategy(timeline, '첫 전략')
      restoreTimeline(timeline)
    }
  }, [loadFromStorage, restoreTimeline])

  // Viewport resize
  useEffect(() => {
    const handleResize = () => {
      const newSize = calculateViewportSize()
      if (newSize !== state.viewportSize) {
        updateViewportSize(newSize)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [state.viewportSize, updateViewportSize])

  // Save slot handlers
  const handleSaveSlot = useCallback((slotId: number, type: SaveSlotType) => {
    saveToSlot(slotId, type, timeline, state.level)
  }, [saveToSlot, timeline, state.level])

  const handleLoadSlot = useCallback((slotId: number, type: SaveSlotType) => {
    const { getSlotData } = useSaveStore.getState()
    const slot = getSlotData(slotId, type)

    if (!slot) return

    try {
      if (useGameStore.getState().importTimeline(parseSlotToTimeline(slot), '기존 저장에서 불러온 전략')) {
        setDialog(null)
        setBrowsing(false)
      }
    } catch {
      useGameStore.getState().setMessage('이 저장 기록은 불러올 수 없습니다. 원본 저장은 유지됩니다.')
    }
  }, [])

  const handleDeleteSlot = useCallback((slotId: number, type: SaveSlotType) => {
    deleteSlot(slotId, type)
  }, [deleteSlot])

  // Clipboard handlers
  const handleCopyToClipboard = useCallback(async () => {
    const dirMap: Record<string, string> = {
      up: 'U', down: 'D', left: 'L', right: 'R',
    }
    const moves = timeline.moves.map(d => dirMap[d]).join('')
    const data = {
      version: 2,
      viewportSize: timeline.viewportSize,
      moves,
      currentIndex: timeline.currentIndex,
      level: state.level,
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(data))
      useGameStore.setState({ message: '클립보드에 복사됨' })
      setTimeout(() => useGameStore.setState({ message: null }), 1500)
    } catch {
      useGameStore.setState({ message: '복사 실패' })
      setTimeout(() => useGameStore.setState({ message: null }), 1500)
    }
  }, [timeline, state.level])

  const handlePasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText()
      const data = JSON.parse(text)

      // 유효성 검사
      if (data.version !== 2) throw new Error('Invalid version')
      if (typeof data.moves !== 'string') throw new Error('Invalid moves')
      if (!/^[UDLR]*$/.test(data.moves)) throw new Error('Invalid move characters')
      if (!Number.isInteger(data.viewportSize) || data.viewportSize < 5) throw new Error('Invalid viewportSize')
      if (!Number.isInteger(data.currentIndex) || data.currentIndex < 0) throw new Error('Invalid currentIndex')
      if (data.currentIndex > data.moves.length) throw new Error('currentIndex out of range')

      const slot = {
        id: -1,
        type: 'auto' as const,
        viewportSize: data.viewportSize,
        moves: data.moves,
        currentIndex: data.currentIndex,
        level: data.level || 1,
        updatedAt: Date.now(),
      }
      const newTimeline = parseSlotToTimeline(slot)

      if (!useGameStore.getState().importTimeline(newTimeline, '클립보드에서 불러온 전략')) return
      setDialog(null)
      setBrowsing(false)
      useGameStore.getState().setMessage('클립보드에서 불러옴')
      setTimeout(() => useGameStore.setState({ message: null }), 1500)
    } catch {
      useGameStore.setState({ message: '불러오기 실패: 잘못된 형식' })
      setTimeout(() => useGameStore.setState({ message: null }), 2000)
    }
  }, [])

  const leveledUp = message === `Level ${state.level}!` && !state.isOnQuest && !browsing

  const play = (direction: Direction) => {
    handleMove(direction)
    const next = useGameStore.getState().state
    if (next !== state) {
      setBrowsing(false)
      sound.play(next.level > state.level, next.tileItems === state.tileItems)
    }
  }

  useKeyboard({
    enabled: !comparison && !dialog,
    onMove: play,
    onUndo: handleUndo,
    onRedo: handleRedo,
    onStrongUndo: handleStrongUndo,
    onStrongRedo: handleStrongRedo,
    onSaveSlot: handleSaveSlot,
    onLoadSlot: handleLoadSlot,
  })

  const openStrategy = (id: string) => {
    switchStrategy(id)
    setBrowsing(false)
    setComparison(null)
    close()
  }
  const compare = (pair: [string, string] | null) => {
    close()
    setComparison(pair ?? 'choose')
  }

  if (comparison) return (
    <Comparison>
      <StrategyComparison
        strategies={strategyStore.strategies}
        initialAId={comparison === 'choose' ? strategyStore.activeId : comparison[0]}
        initialBId={comparison === 'choose' ? undefined : comparison[1]}
        viewportSize={state.viewportSize}
        onClose={() => setComparison(null)}
        onContinue={openStrategy}
      />
    </Comparison>
  )

  return (
    <Container>
      <GameHeader strategy={active?.name ?? '전략 관리'} sound={sound.enabled} onSound={sound.toggle}
        onHelp={() => setDialog('help')} onStrategy={() => setDialog('strategy')} />
      {strategyStore.error && <ErrorNotice role="alert">{strategyStore.error}</ErrorNotice>}
      <Stage>
        <BoardExplorer key={strategyStore.activeId} state={state} onMove={play} disabled={!!dialog} leveledUp={leveledUp} />
        <Rail>
          <StatusBar state={state} leveledUp={leveledUp} />
          <Actions>
            {active?.source === 'algorithm' && !browsing && (
              <Recommendation aria-label="추천 방향 안내">
                {timeline.currentIndex < timeline.moves.length ? (
                  <button onClick={handleRedo}>
                    <Icon name="play" size={16} />추천 한 수 따라가기 · {directions[timeline.moves[timeline.currentIndex]]}
                  </button>
                ) : '추천 경로의 마지막 위치입니다.'}
              </Recommendation>
            )}
            {browsing ? <TimelineSlider timeline={timeline} onSeek={handleSeek} /> : (
              <MoveControls state={state} onMove={play}
                canUndo={timeline.currentIndex > 0} canRedo={timeline.currentIndex < timeline.moves.length}
                onUndo={handleUndo} onRedo={handleRedo} />
            )}
            <Tools>
              <button aria-expanded={browsing} onClick={() => setBrowsing(!browsing)}>
                <Icon name={browsing ? 'close' : 'history'} size={19} />{browsing ? '탐색 닫기' : '타임라인'}
              </button>
              <button onClick={() => setDialog('solver')} aria-haspopup="dialog"><Icon name="hint" size={20} />경로 추천</button>
            </Tools>
          </Actions>
        </Rail>
      </Stage>
      <Footer>
        <a href="./docs/index.html"><Icon name="book" size={16} />문서 · 탐색 방법</a>
        <a href="https://github.com/xbfld" target="_blank" rel="noopener noreferrer">Made by @xbfld</a>
      </Footer>
      <HelpModal isOpen={dialog === 'help'} onClose={close} />
      <GameDialog open={dialog === 'solver'} title="경로 추천" onClose={close}>
        <SolverPanel state={state} timeline={timeline} activeId={strategyStore.activeId}
          onOpen={openStrategy} onCompare={(parent, candidate) => compare([parent, candidate])} />
        {strategyStore.error && <ErrorNotice role="alert">{strategyStore.error}</ErrorNotice>}
      </GameDialog>
      <GameDialog open={dialog === 'strategy'} title="전략 관리" onClose={close}>
        <ControlsPanel
          onReset={() => { handleReset(); setBrowsing(false); close() }}
          onCopyToClipboard={handleCopyToClipboard}
          onPasteFromClipboard={handlePasteFromClipboard}
        />
        {dialog === 'strategy' && <StrategyPanel
          strategies={strategyStore.strategies}
          activeId={strategyStore.activeId}
          error={strategyStore.error}
          onSelect={openStrategy}
          onRename={strategyStore.renameStrategy}
          onTogglePin={strategyStore.togglePin}
          onToggleCollapse={strategyStore.toggleCollapse}
          onCompare={() => compare(null)}
        />}
        <LegacySaves>
          <summary>기존 세이브 슬롯</summary>
          <p>불러오면 원본을 유지하고 새 전략으로 엽니다.</p>
          <SaveSlots autoSlots={autoSlots} manualSlots={manualSlots} currentAutoSlot={currentAutoSlot}
            onSave={handleSaveSlot} onLoad={handleLoadSlot} onDelete={handleDeleteSlot} />
        </LegacySaves>
        {dialog === 'strategy' && <FloatingMessage message={message} />}
      </GameDialog>
      {!dialog && <FloatingMessage message={message} />}
    </Container>
  )
}
