import { useState, type FormEvent } from 'react'
import { note, QUESTIONS } from '../content.js'
import { searchNotes, type Hit } from '../profile/search.js'
import { Answer } from './Answer.js'
import { Wall } from './Wall.js'

interface Result {
  call: string
  hits: Hit[]
}

const search = (query: string): Result => ({
  call: `search_profile({ query: ${JSON.stringify(query)} })`,
  hits: searchNotes(query),
})
const read = (id: string): Result => ({
  call: `get_note({ id: ${JSON.stringify(id)} })`,
  hits: [{ note: note(id), score: 1 }],
})

export function Hero() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(() => search(QUESTIONS[0]))

  function ask(question: string) {
    setQuery(question)
    setResult(search(question))
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (query.trim()) setResult(search(query.trim()))
  }

  return (
    <>
      <div className="hero">
        <div>
          <h1>Senior frontend engineer, now building for AI agents</h1>
          <p className="lead">
            I make web, mobile and TV interfaces with Vue and React, in Porto. Each tile is a note about my work. Ask
            something and the matching ones light up.
          </p>
          <form onSubmit={onSubmit}>
            <input
              name="q"
              aria-label="Ask about my work"
              placeholder="Ask about my work"
              maxLength={200}
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button>Ask</button>
          </form>
          <div className="try">
            {QUESTIONS.map((question) => (
              <button key={question} type="button" onClick={() => ask(question)}>
                {question}
              </button>
            ))}
          </div>
        </div>
        <Wall
          hits={result.hits}
          onSelect={(id) => {
            setQuery('')
            setResult(read(id))
          }}
        />
      </div>
      <Answer {...result} />
    </>
  )
}
