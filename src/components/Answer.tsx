import { NOTES, type Note } from '../profile/data.js'
import type { Hit } from '../profile/search.js'

function Source({ note }: { note: Note }) {
  return (
    <cite>
      {note.source}
      {note.url && (
        <>
          , <a href={note.url}>open</a>
        </>
      )}
    </cite>
  )
}

export function Answer({ call, hits }: { call: string; hits: Hit[] }) {
  const [best, ...rest] = hits
  return (
    <section className="answer" aria-live="polite">
      <p className="call">{`${call} returned ${hits.length} of ${NOTES.length} notes`}</p>
      <div className="hits">
        {best ? (
          <div className="best">
            <h2>{best.note.title}</h2>
            <p>{best.note.text}</p>
            <Source note={best.note} />
          </div>
        ) : (
          <div className="best">
            <h2>No note covers that</h2>
            <p>
              I would rather say so than guess. Try other words, or <a href="#contact">ask me directly</a>.
            </p>
          </div>
        )}
        {rest.length > 0 && (
          <div className="rest">
            {rest.map(({ note, score }) => (
              <div key={note.id}>
                <div className="bar">
                  <i style={{ width: `${Math.round(score * 100)}%` }} />
                </div>
                <h3>{note.title}</h3>
                <p>{note.text}</p>
                <Source note={note} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
