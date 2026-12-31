import { describe, expect, it } from 'vitest'
import { NOTES } from '../src/profile/data'
import { renderLlmsTxt } from '../src/profile/llms'
import { renderPage } from '../src/server'
import { nextTile, TILE_COUNT, TILES } from '../src/wall'

describe('wall', () => {
  it('has one tile for each note', () => {
    expect(NOTES).toHaveLength(TILE_COUNT)
    expect(new Set(TILES).size).toBe(TILE_COUNT)
  })

  it('moves with the arrow keys, around the chameleon and never off the edge', () => {
    expect(nextTile(0, 'ArrowRight')).toBe(1)
    expect(nextTile(0, 'ArrowLeft')).toBe(0)
    expect(nextTile(0, 'ArrowUp')).toBe(0)
    expect(nextTile(16, 'ArrowRight')).toBe(17) // row 3, column 3 to column 6
    expect(nextTile(10, 'ArrowDown')).toBe(27) // row 2 to row 5, same column
    expect(nextTile(37, 'ArrowDown')).toBe(37)
    expect(nextTile(0, 'Enter')).toBeUndefined()
  })
})

describe('prerendered HTML', () => {
  it('has the first answer and every section', () => {
    const html = renderPage('/index.html')
    expect(html).toContain('returned 4 of 38 notes')
    for (const id of ['agents', 'work', 'projects', 'contact']) expect(html).toContain(`id="${id}"`)
  })

  it('renders the card on its own', () => {
    expect(renderPage('/card/index.html')).toContain('class="card"')
  })
})

it('lists every note in llms.txt', () => {
  const text = renderLlmsTxt()
  for (const note of NOTES) expect(text).toContain(note.text)
})
