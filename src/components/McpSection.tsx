import { useState } from 'react'
import { MCP_COMMAND } from '../content.js'

export function McpSection() {
  const [label, setLabel] = useState('Copy command')

  async function copy() {
    try {
      await navigator.clipboard.writeText(MCP_COMMAND)
      setLabel('Copied')
    } catch {
      setLabel('Select the text to copy it')
    }
    setTimeout(() => setLabel('Copy command'), 2000)
  }

  return (
    <section className="mcp">
      <div className="in band two">
        <div>
          <h2>Let your assistant interview me</h2>
          <p className="lead">
            This site is also an MCP server. Connect Claude or any MCP client and it can search the same notes, with
            sources. It is read-only and needs no key.
          </p>
          <ul className="tools">
            <li>
              <b>search_profile</b> finds notes for a question
            </li>
            <li>
              <b>list_notes</b> and <b>get_note</b> browse them
            </li>
            <li>
              <b>get_contact</b> tells you where to write
            </li>
          </ul>
          <p className="tools">
            No MCP client? <a href="/llms.txt">llms.txt</a> has everything as plain text.
          </p>
        </div>
        <div className="cmd">
          <code>{MCP_COMMAND}</code>
          <button type="button" onClick={copy} aria-live="polite">
            {label}
          </button>
        </div>
      </div>
    </section>
  )
}
