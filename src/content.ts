import { getNote } from './profile/search.js'
import { SITE } from './profile/data.js'

/** Fails the build when a section points at a note that no longer exists. */
export function note(id: string) {
  const found = getNote(id)
  if (!found) throw new Error(`Unknown note: ${id}`)
  return found
}

export const QUESTIONS = [
  'What have you built for AI agents?',
  'Do you know RAG?',
  'Have you led a migration?',
  'Any TV apps?',
] as const

export const STEPS = [
  { who: 'Agent', title: 'Writes the spec', text: 'Reads the ticket, finds gaps and lists testable criteria.' },
  { who: 'Me', title: 'Approve the spec', text: 'I fix what is wrong before any code exists.' },
  { who: 'Agent', title: 'Proposes a plan', text: 'Lists the changes and the decisions it cannot make alone.' },
  { who: 'Me', title: 'Decide', text: 'I settle each open decision and log it. Then coding starts.' },
  { who: 'Agent', title: 'Builds and reviews', text: 'One agent codes. Separate ones test it and review the diff.' },
  { who: 'Me', title: 'Check and commit', text: 'I rerun the checks and read the diff. Only then is it committed.' },
] as const

export const PRACTICES = ['agent-console', 'agent-skills', 'spec-first'].map(note)

export const MCP_COMMAND = `claude mcp add --transport http lincoln ${SITE}/api/mcp`

export const JOBS = [
  {
    company: 'Infios',
    role: 'Senior Frontend Engineer, AI proof-of-concepts',
    dates: 'December 2026 to now',
    notes: ['agent-console', 'agent-bff', 'local-stack'],
  },
  {
    company: 'Vaibe',
    role: 'Senior Frontend Engineer',
    dates: 'October 2022 to December 2026',
    notes: ['tv-realtime', 'component-library', 'vite-migration', 'shared-testing', 'auth-sso', 'hiring'],
  },
  {
    company: 'Grandes Planos',
    role: 'Front-end Developer',
    dates: 'April 2021 to September 2022',
    notes: ['insurance-react'],
  },
  {
    company: 'Cláudio Silva Consultores',
    role: 'Freelance Front-end Developer',
    dates: 'December 2020 to March 2021',
    notes: ['freelance-wordpress'],
  },
].map((job) => ({ ...job, notes: job.notes.map(note) }))
