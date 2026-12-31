import { CONTACT, KINDS, NOTES, SITE, type Kind } from './data.js'

/** Plain-text version of the site for language models, see https://llmstxt.org */
export function renderLlmsTxt(): string {
  const sections = (Object.keys(KINDS) as Kind[]).map((kind) => {
    const notes = NOTES.filter((note) => note.kind === kind).map(
      (note) => `- ${note.url ? `[${note.title}](${note.url})` : note.title}: ${note.text} (${note.source})`,
    )
    return `## ${KINDS[kind]}\n\n${notes.join('\n')}`
  })
  return [
    `# ${CONTACT.name}`,
    `> ${CONTACT.role} in ${CONTACT.location}. Vue, React and TypeScript for web, mobile and TV, and interfaces for AI agents.`,
    `An MCP server with the same notes is available at ${SITE}/api/mcp (Streamable HTTP, read-only, no key).`,
    ...sections,
    '',
  ].join('\n\n')
}
