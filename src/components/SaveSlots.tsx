import { useState } from 'react'
import styled from 'styled-components'
import { theme } from '../styles/theme'
import { SaveSlot, SaveSlotType } from '../lib/types'

interface SaveSlotsProps {
  autoSlots: (SaveSlot | null)[]
  manualSlots: (SaveSlot | null)[]
  currentAutoSlot: SaveSlot | null
  onSave: (slotId: number, type: SaveSlotType) => void
  onLoad: (slotId: number, type: SaveSlotType) => void
  onDelete: (slotId: number, type: SaveSlotType) => void
}

const Container = styled.div`
  display: grid;
  gap: 16px;
  font-variant-numeric: tabular-nums;
  h3 { font-size: 0.875rem; margin-bottom: 6px; color: ${theme.colors.textLight}; }
`

const Slots = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
`

const SlotTrigger = styled.button`
  min-height: 52px;
  padding: 6px;
  background: ${theme.colors.backgroundAlt};
  color: ${theme.colors.text};
  border: 1px solid ${theme.colors.shelterDark};
  border-radius: 8px;
  font-size: 0.85rem;
  word-break: keep-all;
  overflow-wrap: anywhere;
  strong { display: block; font-size: 0.8rem; color: ${theme.colors.textLight}; }
  &:hover:not(:disabled), &[aria-expanded="true"] {
    border-color: ${theme.colors.primary};
    color: ${theme.colors.primary};
  }
  &:disabled {
    cursor: default;
    background: transparent;
    color: ${theme.colors.textMuted};
    border-style: dashed;
  }
  &[data-current] {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 12px;
  }
`

const SlotActions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 8px;
  flex-wrap: wrap;
  button {
    min-height: 44px;
    padding: 8px 12px;
    border-radius: 8px;
    background: ${theme.colors.primary};
    color: ${theme.colors.background};
    font-weight: 600;
    font-size: 0.875rem;
    flex: 1 0 auto;
    &:hover { background: ${theme.colors.primaryLight}; }
  }
  button + button {
    flex-grow: 0;
    color: ${theme.colors.danger};
    background: transparent;
    &:hover { background: ${theme.colors.dangerLight}; }
  }
`

export function SaveSlots({
  autoSlots,
  manualSlots,
  currentAutoSlot,
  onSave,
  onLoad,
  onDelete,
}: SaveSlotsProps) {
  const [active, setActive] = useState<{ id: number; type: SaveSlotType } | null>(null)

  const renderSlot = (slot: SaveSlot | null, id: number, type: SaveSlotType) => {
    const selected = active?.id === id && active.type === type
    const label = id === -1 ? '최근 자동 저장' : `${id + 1}번`
    const info = slot ? `레벨 ${slot.level}` : type === 'manual' ? '저장하기' : '비어 있음'
    return (
      <SlotTrigger
        key={id}
        type="button"
        data-current={id === -1 || undefined}
        disabled={!slot && type === 'auto'}
        aria-expanded={slot ? selected : undefined}
        onClick={() => {
          setActive(slot && !selected ? { id, type } : null)
          if (!slot && type === 'manual') onSave(id, type)
        }}
      >
        <strong>{label}</strong>{info}
      </SlotTrigger>
    )
  }

  const renderActions = (type: SaveSlotType) => {
    if (!active || active.type !== type) return null
    const { id } = active
    return (
      <SlotActions>
        <button type="button" onClick={() => { setActive(null); onLoad(id, type) }}>
          {id === -1 ? '최근 기록' : `${id + 1}번`} 불러오기
        </button>
        {id !== -1 && (
          <button type="button" onClick={() => { setActive(null); onDelete(id, type) }}>
            {id + 1}번 삭제
          </button>
        )}
      </SlotActions>
    )
  }

  return (
    <Container>
      <section aria-label="자동 저장">
        <h3>자동 저장</h3>
        <Slots>
          {renderSlot(currentAutoSlot, -1, 'auto')}
          {autoSlots.map((slot, i) => renderSlot(slot, i, 'auto'))}
        </Slots>
        {renderActions('auto')}
      </section>
      <section aria-label="수동 저장">
        <h3>수동 저장</h3>
        <Slots>
          {manualSlots.map((slot, i) => renderSlot(slot, i, 'manual'))}
        </Slots>
        {renderActions('manual')}
      </section>
    </Container>
  )
}
