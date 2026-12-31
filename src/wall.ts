import { NOTES } from './profile/data.js'

/** The wall is 7 by 6, and the chameleon covers a 2 by 2 block of it. */
const COLUMNS = 7
const ROWS = 6
const isLogo = (row: number, column: number) => (row === 2 || row === 3) && (column === 3 || column === 4)

const CELLS = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({
  row: Math.floor(i / COLUMNS),
  column: i % COLUMNS,
})).filter(({ row, column }) => !isLogo(row, column))

export const TILE_COUNT = CELLS.length

/** Notes are grouped by kind in the data, so take every 7th to mix the motifs. */
export const TILES = NOTES.map((_, i) => NOTES[(i * 7) % NOTES.length]!)

const STEPS: Record<string, [row: number, column: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
}

/** Index of the tile an arrow key leads to, jumping over the chameleon. Undefined for other keys. */
export function nextTile(index: number, key: string): number | undefined {
  const step = STEPS[key]
  const from = CELLS[index]
  if (!step || !from) return undefined
  let { row, column } = from
  do {
    row += step[0]
    column += step[1]
  } while (isLogo(row, column))
  const next = CELLS.findIndex((cell) => cell.row === row && cell.column === column)
  return next === -1 ? index : next
}
