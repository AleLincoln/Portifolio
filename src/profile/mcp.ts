import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import { CONTACT, KINDS, NOTES, type Kind } from './data.js'
import { getNote, searchNotes } from './search.js'

const kinds = Object.keys(KINDS) as [Kind, ...Kind[]]
const readOnly = { readOnlyHint: true, openWorldHint: false }

const json = (value: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }],
})

function createServer(): McpServer {
  const server = new McpServer(
    { name: 'lincoln-alexandrino', version: '2.0.0' },
    {
      instructions:
        'Notes about the work of Lincoln Alexandrino, a senior frontend engineer. Cite the source of each note, and say so when no note covers a question.',
    },
  )

  server.registerTool(
    'search_profile',
    {
      title: 'Search the profile',
      description:
        'Search notes about experience, AI work, projects, skills and training. Returns nothing when no note matches.',
      inputSchema: {
        query: z.string().min(1).max(200),
        limit: z.number().int().min(1).max(10).default(4),
      },
      annotations: readOnly,
    },
    ({ query, limit }) =>
      json(searchNotes(query, limit).map(({ note, score }) => ({ ...note, score: Number(score.toFixed(2)) }))),
  )

  server.registerTool(
    'get_note',
    {
      title: 'Read one note',
      description: 'Read a note by its id.',
      inputSchema: { id: z.string().max(60) },
      annotations: readOnly,
    },
    ({ id }) => {
      const note = getNote(id)
      return note ? json(note) : { ...json({ error: 'No note with this id' }), isError: true }
    },
  )

  server.registerTool(
    'list_notes',
    {
      title: 'List notes',
      description: 'List every note, or only one kind.',
      inputSchema: { kind: z.enum(kinds).optional() },
      annotations: readOnly,
    },
    ({ kind }) =>
      json(NOTES.filter((note) => !kind || note.kind === kind).map(({ id, kind, title }) => ({ id, kind, title }))),
  )

  server.registerTool(
    'get_contact',
    {
      title: 'Contact details',
      description: 'Public contact details.',
      annotations: readOnly,
    },
    () => json(CONTACT),
  )

  return server
}

const MAX_BODY_LENGTH = 16_384

const reject = (status: number, code: number, message: string) =>
  Response.json({ jsonrpc: '2.0', error: { code, message }, id: null }, { status })

/** Stateless: each request gets its own server, so nothing is kept between calls. */
export async function handleMcpRequest(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('This is an MCP endpoint. Connect with an MCP client over Streamable HTTP.\n', {
      status: 405,
      headers: { Allow: 'POST', 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  const text = await request.text()
  if (text.length > MAX_BODY_LENGTH) return reject(413, -32600, 'Request too large')
  let parsedBody: unknown
  try {
    parsedBody = JSON.parse(text)
  } catch {
    return reject(400, -32700, 'Invalid JSON')
  }
  // A batch can cancel its own calls, which then never answer and keep the function open.
  if (Array.isArray(parsedBody)) return reject(400, -32600, 'Batches are not supported')

  const server = createServer()
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true })
  await server.connect(transport)
  try {
    return await transport.handleRequest(request, { parsedBody })
  } finally {
    await server.close()
  }
}
