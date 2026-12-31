import type { ReactNode } from 'react'
import type { Kind } from '../profile/data.js'

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.5 }
const solid = { fill: 'currentColor' }

/** One quarter of each motif. The tile repeats it in four turns. */
const MOTIFS: Record<Kind, ReactNode> = {
  work: <path d="M20 20C13 15 13 9 20 3C27 9 27 15 20 20Z" {...solid} />,
  ai: (
    <>
      <path d="M20 5L27 12L20 19L13 12Z" {...line} />
      <circle cx="20" cy="12" r="2.6" {...solid} />
    </>
  ),
  project: <path d="M20 20V6H26A8 8 0 0 1 20 20Z" {...solid} />,
  skill: (
    <>
      <path d="M20 20L14 8H26Z" {...line} />
      <path d="M17 3H23L20 8Z" {...solid} />
    </>
  ),
  learning: (
    <>
      <path d="M20 20Q10 13 20 4" {...line} />
      <path d="M20 4Q30 9 24 16Q20 12 20 4Z" {...solid} />
    </>
  ),
  person: (
    <>
      <circle cx="20" cy="11" r="6" {...line} />
      <circle cx="20" cy="20" r="3" {...solid} />
    </>
  ),
}

/** Every tile has the same corner arcs, so four neighbours meet in a ring. */
export function Tile({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 20 20)`}>
          <path d="M0 9A9 9 0 0 0 9 0" {...line} />
          <path d="M0 4A4 4 0 0 0 4 0V0H0Z" {...solid} />
          {MOTIFS[kind]}
        </g>
      ))}
    </svg>
  )
}
