import { NOTES, type Note } from './data.js'

export interface Hit {
  note: Note
  /** Relative to the best hit, from 0 to 1. */
  score: number
}

const K1 = 1.2
const B = 0.6
const MAX_QUERY_LENGTH = 200

const STOP_WORDS = new Set(
  (
    'a about all am an and any are as at be been by can could did do does ever for from had has have he her him his how i ' +
    'in into is it its know lincoln me more much my of on or our she so some tell than that the their them they this ' +
    'to use used using was we were what when where which why will with work worked working would you your ' +
    'build built make made thing things show see list give please want interested mostra mostre quero ver ' +
    'com como da de do dos e ele em essa esse isso já ja na nas no nos o os para por qual quais que quem se sobre sua ' +
    'te tem tens um uma voce você fez faz sabe'
  ).split(' '),
)

/** Common ways to ask for the same thing, in English and Portuguese. */
const ALIASES = new Map(
  Object.entries({
    acessibilidade: 'accessibility',
    agente: 'agent',
    agentes: 'agent',
    a11y: 'accessibility',
    autenticacao: 'auth',
    authentication: 'auth',
    llms: 'llm',
    celular: 'mobile',
    contato: 'contact',
    contacto: 'contact',
    cursos: 'course',
    curso: 'course',
    experiencia: 'experience',
    formacao: 'education',
    ia: 'ai',
    login: 'auth',
    migracao: 'migration',
    movel: 'mobile',
    nextjs: 'next.js',
    phone: 'mobile',
    projeto: 'project',
    projetos: 'project',
    reactjs: 'react',
    televisao: 'tv',
    televisions: 'tv',
    teste: 'test',
    testes: 'test',
    ts: 'typescript',
    vuejs: 'vue',
  }),
)

/** Words that fit almost any question, so they should not outrank a specific term. */
const GENERIC = new Set(['app', 'course', 'developer', 'engineer', 'experienc', 'project', 'senior', 'skill', 'team'])

function stem(word: string): string {
  if (word.length <= 4 && !word.endsWith('s')) return word
  return word
    .replace(/(?:ations?|ating|ated)$/, 'at')
    .replace(/(?:ing|ed)$/, '')
    .replace(/([^s])s$/, '$1')
    .replace(/e$/, '')
}

export function tokenize(text: string): string[] {
  const words =
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/\b(front|back)[- ]end\b/g, '$1end')
      .replace(/\b(vue|react|node)(?:\.?js|\s?\d+)\b/g, '$1')
      .match(/[a-z0-9]+(?:\.[a-z]+)?/g) ?? []
  return words
    .filter((word) => !STOP_WORDS.has(word))
    .map((word) => stem(ALIASES.get(word) ?? word))
    .filter(Boolean)
}

const DOCS = NOTES.map((note) => {
  // Title and tags count more than the body, which tends to mention things in passing.
  const terms = [
    ...tokenize(note.title),
    ...tokenize(note.title),
    ...tokenize(note.tags.join(' ')),
    ...tokenize(note.tags.join(' ')),
    ...tokenize(note.text),
    ...tokenize(note.source),
    ...tokenize(note.kind),
  ]
  const counts = new Map<string, number>()
  for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1)
  return { note, counts, length: terms.length }
})

const AVERAGE_LENGTH = DOCS.reduce((sum, doc) => sum + doc.length, 0) / DOCS.length

function idf(term: string): number {
  const matches = DOCS.filter((doc) => doc.counts.has(term)).length
  return Math.log(1 + (DOCS.length - matches + 0.5) / (matches + 0.5))
}

/** BM25 over the notes. Returns an empty list when nothing matches. */
export function searchNotes(query: string, limit = 4): Hit[] {
  const terms = [...new Set(tokenize(query.slice(0, MAX_QUERY_LENGTH)))].map((term) => ({
    term,
    weight: idf(term) * (GENERIC.has(term) ? 0.3 : 1),
  }))

  // "Any Angular projects?" is about Angular. If no note mentions it, "projects" alone is not an answer.
  const specific = terms.filter(({ term }) => !GENERIC.has(term))
  if (specific.length > 0 && !specific.some(({ term }) => DOCS.some((doc) => doc.counts.has(term)))) return []

  const ranked = DOCS.map(({ note, counts, length }) => {
    let score = 0
    for (const { term, weight } of terms) {
      const count = counts.get(term) ?? 0
      const norm = K1 * (1 - B + (B * length) / AVERAGE_LENGTH)
      score += (weight * count * (K1 + 1)) / (count + norm)
    }
    // Work I have done is a better answer than a course on the same subject.
    return { note, score: note.kind === 'learning' ? score * 0.6 : score }
  })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)

  const best = ranked[0]?.score ?? 1
  return ranked.map((hit) => ({ ...hit, score: hit.score / best })).filter((hit) => hit.score > 0.25)
}

export function getNote(id: string): Note | undefined {
  return NOTES.find((note) => note.id === id)
}
