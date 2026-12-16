import { useEffect, useRef, useState } from 'react'

function chime(context: AudioContext, notes: number[]) {
  notes.forEach((frequency, index) => {
    const start = context.currentTime + index * .08
    const tone = context.createOscillator()
    const volume = context.createGain()
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(.055, start + .007)
    volume.gain.exponentialRampToValueAtTime(.0001, start + .36)
    tone.connect(volume).connect(context.destination)
    tone.start(start)
    tone.stop(start + .37)
  })
}

export function useGameSound() {
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  useEffect(() => () => { void audio.current?.close() }, [])

  function toggle() {
    if (!enabled) {
      audio.current ??= new AudioContext()
      void audio.current.resume()
      chime(audio.current, [523, 784])
    }
    setEnabled(!enabled)
  }

  function play(leveledUp: boolean, reused: boolean) {
    if (enabled && audio.current) chime(audio.current, leveledUp ? [523, 659, 784, 1047] : [reused ? 659 : 440])
  }

  return { enabled, toggle, play }
}
