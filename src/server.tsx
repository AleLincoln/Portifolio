import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { App } from './App.js'
import { Card } from './Card.js'

/** Used by vite.config.ts, at build time and in the dev server. */
export { renderLlmsTxt } from './profile/llms.js'
export { handleMcpRequest } from './profile/mcp.js'

export const renderPage = (path: string) =>
  path.startsWith('/card') ? renderToStaticMarkup(<Card />) : renderToString(<App />)
