import { useEffect, useCallback } from 'react'
import { Direction, SaveSlotType } from '../lib/types'

interface UseKeyboardProps {
  enabled?: boolean
  onMove: (direction: Direction) => void
  onUndo: () => void
  onRedo: () => void
  onStrongUndo: () => void
  onStrongRedo: () => void
  onSaveSlot: (slotId: number, type: SaveSlotType) => void
  onLoadSlot: (slotId: number, type: SaveSlotType) => void
}

export function useKeyboard({
  enabled = true,
  onMove,
  onUndo,
  onRedo,
  onStrongUndo,
  onStrongRedo,
  onSaveSlot,
  onLoadSlot,
}: UseKeyboardProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!enabled || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    // 입력 필드에서는 무시
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement
      || e.target instanceof HTMLSelectElement || e.target instanceof HTMLElement && e.target.isContentEditable) {
      return
    }

    // Undo: Z
    if (e.key === 'z' || e.key === 'Z') {
      e.preventDefault()
      if (e.shiftKey) {
        onStrongUndo()
      } else {
        onUndo()
      }
      return
    }

    // Redo: Y
    if (e.key === 'y' || e.key === 'Y') {
      e.preventDefault()
      if (e.shiftKey) {
        onStrongRedo()
      } else {
        onRedo()
      }
      return
    }

    // 슬롯 1-3
    const digit = /^Digit[1-3]$/.test(e.code) ? e.code.slice(-1) : e.key
    if (/^[1-3]$/.test(digit)) {
      e.preventDefault()
      const slotId = Number(digit) - 1
      if (e.shiftKey) {
        onSaveSlot(slotId, 'manual')
      } else {
        onLoadSlot(slotId, 'manual')
      }
      return
    }

    // 이동
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        e.preventDefault()
        onMove('up')
        break
      case 'ArrowDown':
      case 's':
      case 'S':
        e.preventDefault()
        onMove('down')
        break
      case 'ArrowLeft':
      case 'a':
      case 'A':
        e.preventDefault()
        onMove('left')
        break
      case 'ArrowRight':
      case 'd':
      case 'D':
        e.preventDefault()
        onMove('right')
        break
    }
  }, [enabled, onMove, onUndo, onRedo, onStrongUndo, onStrongRedo, onSaveSlot, onLoadSlot])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
