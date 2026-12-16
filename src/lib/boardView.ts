import type { GameState, Position } from './types'

export function fitBoard(state: Pick<GameState, 'tiles' | 'playerPosition'>) {
  const { x, y } = state.playerPosition
  let minX = x, maxX = x, minY = y, maxY = y
  for (const key of state.tiles.keys()) {
    const [tileX, tileY] = key.split(',').map(Number)
    minX = Math.min(minX, tileX)
    maxX = Math.max(maxX, tileX)
    minY = Math.min(minY, tileY)
    maxY = Math.max(maxY, tileY)
  }
  return {
    center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    size: Math.max(5, maxX - minX + 3, maxY - minY + 3),
  }
}

export function panBoard(center: Position, dx: number, dy: number, pixels: number, size: number): Position {
  return { x: center.x - dx / pixels * size, y: center.y - dy / pixels * size }
}
