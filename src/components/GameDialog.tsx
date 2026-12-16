import { useEffect, useRef, type ReactNode } from 'react'
import styled from 'styled-components'
import { Icon } from './Icon'

const Dialog = styled.dialog`
  margin: auto;
  width: min(540px, 100% - 24px);
  max-width: none;
  max-height: min(88svh, 840px);
  background: #101f36;
  color: var(--ivory);
  border: none;
  border-radius: 14px;
  box-shadow: 0 24px 100px #020811bb;
  overscroll-behavior: contain;
  padding: 0 clamp(16px, 4vw, 26px) 24px;
  &::backdrop { background: #020b1bcc; }
  > header {
    display: flex;
    position: sticky;
    top: 0;
    z-index: 1;
    align-items: center;
    justify-content: space-between;
    background: #101f36;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
    margin-bottom: 20px;
  }
  h2 { font-size: 1.2rem; }
  > header button { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 8px; }
  > header button:hover { background: #283c56; }
`
interface Props {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function GameDialog({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !open) return
    dialog.showModal()
    dialog.scrollTop = 0
    return () => dialog.close()
  }, [open])

  return (
    <Dialog ref={ref} aria-label={title} onCancel={onClose} onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect()
      if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) onClose()
    }}>
      <header>
        <h2>{title}</h2>
        <button aria-label="닫기" onClick={onClose}><Icon name="close" /></button>
      </header>
      {children}
    </Dialog>
  )
}
