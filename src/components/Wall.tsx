import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Hit } from '../profile/search.js'
import { nextTile, TILES } from '../wall.js'
import { Tile } from './Tile.js'

interface Props {
  hits: Hit[]
  onSelect: (id: string) => void
}

export function Wall({ hits, onSelect }: Props) {
  const wall = useRef<HTMLDivElement>(null)
  // Only one tile is in the tab order; the arrow keys move between them.
  const [current, setCurrent] = useState(0)

  function onKeyDown(event: KeyboardEvent, index: number) {
    // Leave browser shortcuts such as Alt+Left alone.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const next = nextTile(index, event.key)
    if (next === undefined) return
    event.preventDefault()
    wall.current?.querySelectorAll('button')[next]?.focus()
  }

  return (
    <div className="wall" ref={wall} role="group" aria-label="Notes, one per tile. Use the arrow keys to move.">
      {TILES.map((note, index) => {
        const rank = hits.findIndex((hit) => hit.note.id === note.id)
        return (
          <button
            key={note.id}
            type="button"
            className={rank === -1 ? undefined : rank === 0 ? 'on top' : 'on'}
            style={{ '--n': Math.max(rank, 0) } as CSSProperties}
            tabIndex={index === current ? 0 : -1}
            aria-label={note.title}
            title={note.title}
            onFocus={() => setCurrent(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            onClick={() => onSelect(note.id)}
          >
            <Tile kind={note.kind} />
          </button>
        )
      })}
      <div className="cham-tile">
        <div className="cham" />
      </div>
    </div>
  )
}
