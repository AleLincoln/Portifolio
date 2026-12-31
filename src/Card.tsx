import { Tile } from './components/Tile.js'
import { CONTACT, KINDS, type Kind } from './profile/data.js'

/** The /card page, a digital business card. It is rendered at build time and ships no script. */
export function Card() {
  return (
    <main className="card">
      <img src="/img/lincoln.webp" alt="Lincoln smiling, in a dark T-shirt" width="150" height="150" />
      <div>
        <h1>{CONTACT.name}</h1>
        <p>
          {CONTACT.role}, {CONTACT.location}
        </p>
      </div>
      <div className="card-tiles">
        {(Object.keys(KINDS) as Kind[]).map((kind) => (
          <Tile key={kind} kind={kind} />
        ))}
      </div>
      <ul>
        <li>
          <a href="/">Portfolio</a>
        </li>
        <li>
          <a href={CONTACT.linkedin}>LinkedIn</a>
        </li>
        <li>
          <a href={CONTACT.github}>GitHub</a>
        </li>
        <li>
          <a href={CONTACT.instagram}>Instagram</a>
        </li>
        <li>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </li>
      </ul>
    </main>
  )
}
