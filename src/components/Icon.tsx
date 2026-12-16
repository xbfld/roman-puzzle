export const rotations = { up: 0, right: 90, down: 180, left: 270 }

const paths = {
  arrow: 'M12 20V4 M4.5 11.5 12 4l7.5 7.5',
  chevron: 'M5 15l7-7 7 7',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5.3 1.92C13 12.3 12 12 12 14M12 17h.01',
  close: 'M5 5l14 14M19 5 5 19',
  zoomIn: 'M5 12h14M12 5v14',
  zoomOut: 'M5 12h14',
  fit: 'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',
  center: 'M12 1v4M12 19v4M1 12h4M19 12h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  undo: 'M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2',
  redo: 'M15 4l6 6-6 6M21 10H10a7 7 0 0 0-7 7v2',
  branch: 'M9 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 8v8M18 8c0 7-12 3-12 8',
  history: 'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v6l3.5 2',
  tiles: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  hint: 'M10 3c-1 7-2 8-8 9 6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9ZM19 2v6M16 5h6M19 17v4M17 19h4',
  copy: 'M9 9h12v12H9zM15 5V3H3v12h2',
  paste: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM9 12h6M9 16h4',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5',
  crown: 'M3 6l5 5 4-8 4 8 5-5-2 11H5ZM6 21h12',
  play: 'M8 4l12 8-12 8Z',
}

export function Icon({ name, size = 20, rotate = 0 }: {
  name: keyof typeof paths
  size?: number
  rotate?: number
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} transform={`rotate(${rotate} 12 12)`} />
    </svg>
  )
}
