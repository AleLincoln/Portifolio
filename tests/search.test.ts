import { describe, expect, it } from 'vitest'
import { NOTES } from '../src/profile/data'
import { searchNotes } from '../src/profile/search'

const ids = (query: string, limit?: number) => searchNotes(query, limit).map((hit) => hit.note.id)

describe('searchNotes', () => {
  it.each([
    ['What have you built with AI agents?', 'agent-console'],
    ['Do you know RAG?', 'course-llm'],
    ['Have you led a migration?', 'vite-migration'],
    ['Any TV apps?', 'tv-realtime'],
    ['MCP', 'mcp-server'],
    ['single sign-on', 'auth-sso'],
    ['testes', 'skill-quality'],
    ['Tem experiência com agentes de IA?', 'agent-console'],
    ['How can I contact you?', 'contact'],
    ['Do you know Vue.js?', 'skill-vue'],
    ['Vue3', 'skill-vue'],
    ['React.js', 'skill-react'],
    ['Are you a front-end developer?', 'skill-react'],
    ['Next.js', 'moveit'],
    ['Show me your projects', 'pilgrim'],
    ['Galao', 'galao'],
    ['stream deck', 'stream-deck'],
  ])('finds the right note for "%s"', (query, id) => {
    expect(ids(query)).toContain(id)
  })

  it.each([
    '',
    '   ',
    '???',
    'kubernetes',
    'what is the',
    'Do you have Kubernetes experience?',
    'Any Angular projects?',
    'Svelte apps?',
    'constructor',
  ])('returns nothing for "%s"', (query) => {
    expect(searchNotes(query)).toEqual([])
  })

  it('ranks from best to worst and respects the limit', () => {
    const hits = searchNotes('react typescript', 3)
    expect(hits).toHaveLength(3)
    expect(hits[0]!.score).toBe(1)
    expect(hits.map((hit) => hit.score)).toEqual(hits.map((hit) => hit.score).toSorted((a, b) => b - a))
  })

  it('can find every note by its own title', () => {
    for (const note of NOTES) expect(ids(note.title, 5), note.id).toContain(note.id)
  })
})

describe('notes', () => {
  it('have unique ids', () => {
    expect(new Set(NOTES.map((note) => note.id)).size).toBe(NOTES.length)
  })
})
