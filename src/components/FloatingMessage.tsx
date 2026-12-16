import styled from 'styled-components'

const Toast = styled.p`
  position: fixed;
  bottom: max(24px, env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 90vw;
  color: var(--navy);
  background: var(--gold);
  padding: 12px 20px;
  border-radius: 8px;
  font-size: .92rem;
  font-weight: 700;
  box-shadow: 0 6px 20px #0107144d;
  pointer-events: none;
  z-index: 5;
`

export function FloatingMessage({ message }: { message: string | null }) {
  if (!message || /^Level \d+!$/.test(message)) return null
  return <Toast role="status">{message}</Toast>
}
