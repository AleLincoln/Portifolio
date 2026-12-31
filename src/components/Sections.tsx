import type { CSSProperties } from 'react'
import { JOBS, PRACTICES, STEPS } from '../content.js'
import { CONTACT, NOTES, type Kind } from '../profile/data.js'

const byKind = (kind: Kind) => NOTES.filter((note) => note.kind === kind)

export function AgentsSection() {
  return (
    <section className="band in" id="agents">
      <h2>Agents do the typing, I make the calls</h2>
      <p className="lead">
        This is how a ticket becomes a pull request when I work with coding agents. Nothing moves to the next step until
        I approve it.
      </p>
      <ol className="lanes">
        {STEPS.map(({ who, title, text }, index) => (
          <li key={title} className={who === 'Me' ? 'me' : undefined} style={{ '--step': index + 1 } as CSSProperties}>
            <small>{who}</small>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <div className="facts">
        {PRACTICES.map((note) => (
          <div key={note.id}>
            <h3>{note.title}</h3>
            <p>{note.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function WorkSection() {
  return (
    <section className="band in" id="work">
      <h2>Where I have worked</h2>
      <ol className="jobs">
        {JOBS.map((job) => (
          <li key={job.company}>
            <div>
              <h3>{job.company}</h3>
              <span>{job.role}</span>
              <span>{job.dates}</span>
            </div>
            <ul>
              {job.notes.map((note) => (
                <li key={note.id}>{note.text}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function ProjectsSection() {
  return (
    <section className="band in follows" id="projects">
      <h2>Side projects</h2>
      <ul className="work">
        {byKind('project').map((note) => (
          <li key={note.id}>
            <img
              src={`/img/${note.id}.webp`}
              alt={`Screenshot of ${note.title}`}
              width="800"
              height="480"
              loading="lazy"
            />
            <div>
              <h3>{note.url ? <a href={note.url}>{note.title}</a> : note.title}</h3>
              <p>{note.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function NoteList({ title, kind }: { title: string; kind: Kind }) {
  return (
    <div>
      <h2>{title}</h2>
      <dl>
        {byKind(kind).map((note) => (
          <div key={note.id}>
            <dt>{note.title}</dt>
            <dd>{note.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function SkillsSection() {
  return (
    <section className="band in know follows">
      <NoteList title="What I use" kind="skill" />
      <NoteList title="What I studied" kind="learning" />
    </section>
  )
}

export function ContactFooter() {
  return (
    <footer className="blue" id="contact">
      <div className="in band end">
        <img src="/img/lincoln.webp" alt="Lincoln smiling, in a dark T-shirt" width="150" height="150" loading="lazy" />
        <div>
          <h2>Building something with agents? Write to me.</h2>
          <div className="links">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={CONTACT.linkedin}>LinkedIn</a>
            <a href={CONTACT.github}>GitHub</a>
            <a href={CONTACT.instagram}>Instagram</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
