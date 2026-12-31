import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { GET, POST } from '../api/mcp'

const url = new URL('http://localhost/api/mcp')

describe('MCP server', () => {
  let client: Client

  beforeEach(async () => {
    client = new Client({ name: 'test', version: '1.0.0' })
    await client.connect(
      new StreamableHTTPClientTransport(url, {
        fetch: (input, init) => {
          const request = new Request(input, init)
          return request.method === 'POST' ? POST(request) : GET(request)
        },
      }),
    )
  })
  afterEach(() => client.close())

  const call = async (name: string, args = {}) => {
    const result = await client.callTool({ name, arguments: args })
    const [first] = result.content as { text: string }[]
    return { isError: result.isError, text: first!.text }
  }

  it('lists read-only tools', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((tool) => tool.name)).toEqual(['search_profile', 'get_note', 'list_notes', 'get_contact'])
    expect(tools.every((tool) => tool.annotations?.readOnlyHint)).toBe(true)
  })

  it('searches with the default limit', async () => {
    const hits = JSON.parse((await call('search_profile', { query: 'ai agents' })).text)
    expect(hits).toHaveLength(4)
    expect(hits[0]).toMatchObject({ score: 1, source: expect.any(String) })
  })

  it('returns an empty list instead of guessing', async () => {
    expect(JSON.parse((await call('search_profile', { query: 'kubernetes' })).text)).toEqual([])
  })

  it('reads and lists notes', async () => {
    expect(JSON.parse((await call('get_note', { id: 'pilgrim' })).text).title).toBe('Pilgrim')
    expect((await call('get_note', { id: 'nope' })).isError).toBe(true)
    expect(JSON.parse((await call('list_notes', { kind: 'project' })).text)).toHaveLength(6)
  })

  it('rejects invalid input', async () => {
    expect((await call('search_profile', { query: 'x'.repeat(201) })).isError).toBe(true)
  })

  it.each([
    [
      400,
      JSON.stringify([
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_contact', arguments: {} } },
        { jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 1 } },
      ]),
    ],
    [400, '{'],
    [413, JSON.stringify({ padding: 'x'.repeat(20_000) })],
  ])('refuses a bad body with %i', async (status, body) => {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }
    expect((await POST(new Request(url, { method: 'POST', headers, body }))).status).toBe(status)
  })

  it('answers other methods with 405', async () => {
    expect((await GET(new Request(url))).status).toBe(405)
  })
})
