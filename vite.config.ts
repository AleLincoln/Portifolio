import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { runnerImport, type Connect, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const loadServer = async () => (await runnerImport<typeof import('./src/server.js')>('./src/server.tsx')).module

/** Serves /api/mcp and /llms.txt locally. In production Vercel runs api/mcp.ts and llms.txt is a file. */
async function serveLocal(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  if (pathname === '/llms.txt') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end((await loadServer()).renderLlmsTxt())
    return true
  }
  if (pathname !== '/api/mcp') return false

  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  const headers = Object.entries(req.headers).map(([name, value]): [string, string] => [name, String(value)])
  const response = await (
    await loadServer()
  ).handleMcpRequest(
    new Request(`http://localhost${pathname}`, {
      method: req.method,
      headers,
      body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
    }),
  )
  res.writeHead(response.status, Object.fromEntries(response.headers))
  res.end(await response.text())
  return true
}

const middleware: Connect.NextHandleFunction = (req, res, next) => {
  serveLocal(req, res).then((handled) => {
    if (!handled) next()
  }, next)
}

function site(): Plugin {
  return {
    name: 'site',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
    // The HTML arrives complete, so the page reads well before any script runs, or without it.
    transformIndexHtml: async (html, { path }) => {
      const markup = (await loadServer()).renderPage(path)
      return html.replace('<!--app-->', () => markup)
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: (await loadServer()).renderLlmsTxt() })
    },
  }
}

export default defineConfig({
  plugins: [react(), site()],
  build: { rolldownOptions: { input: ['index.html', 'card/index.html'] } },
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
})
