import styled from 'styled-components'
import { Icon } from './Icon'

const Group = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
  button {
    min-height: 44px;
    flex: 1 1 auto;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    padding-inline: 10px;
    border-radius: 8px;
    color: var(--gold);
    background: #1b304a;
    font-size: .86rem;
    font-weight: 600;
  }
  button:hover { background: #324965; }
  button:first-child { color: var(--navy); background: var(--gold); }
  button:first-child:hover { background: #ffe8b3; }
`

export function ControlsPanel({ onReset, onCopyToClipboard, onPasteFromClipboard }: {
  onReset: () => void
  onCopyToClipboard: () => void
  onPasteFromClipboard: () => void
}) {
  return (
    <Group role="group" aria-label="전략과 이동 기록">
      <button onClick={onReset}><Icon name="zoomIn" size={17} />새 전략</button>
      <button onClick={onCopyToClipboard} title="클립보드로 복사"><Icon name="copy" size={17} />기록 복사</button>
      <button onClick={onPasteFromClipboard} title="클립보드에서 불러오기"><Icon name="paste" size={17} />불러오기</button>
    </Group>
  )
}
