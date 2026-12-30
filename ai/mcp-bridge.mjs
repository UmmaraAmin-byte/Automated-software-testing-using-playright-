// Small HTTP bridge to the Playwright Test MCP server (npx playwright run-test-mcp-server).
// It lets an AI agent session that cannot load MCP servers natively call the same MCP tools
// the Planner, Generator and Healer agent definitions in .claude/agents/ use.
//   node ai/mcp-bridge.mjs            -> listens on http://127.0.0.1:7801
//   POST /call {"tool": "...", "args": {...}}   GET /tools
// Every call and its result is appended to ai/logs/mcp-calls.jsonl as evidence.
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import fs from 'node:fs'
import http from 'node:http'

const transport = new StdioClientTransport({ command: 'npx', args: ['playwright', 'run-test-mcp-server'], cwd: process.cwd(), stderr: 'inherit' })
const client = new Client({ name: 'uplinq-mcp-bridge', version: '1.0.0' })
await client.connect(transport)
fs.mkdirSync('ai/logs', { recursive: true })
const log = (entry) => fs.appendFileSync('ai/logs/mcp-calls.jsonl', JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n')

http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/tools') {
      const { tools } = await client.listTools()
      res.end(JSON.stringify(tools.map((t) => ({ name: t.name, description: t.description, input: t.inputSchema })), null, 2))
      return
    }
    let body = ''
    for await (const chunk of req) body += chunk
    const { tool, args } = JSON.parse(body)
    const result = await client.callTool({ name: tool, arguments: args ?? {} }, undefined, { timeout: 600_000 })
    const text = (result.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n')
    log({ tool, args, isError: !!result.isError, result: text.slice(0, 20000) })
    res.end(text || JSON.stringify(result))
  } catch (e) {
    log({ error: String(e) })
    res.statusCode = 500
    res.end(String(e))
  }
}).listen(7801, '127.0.0.1', () => console.log('MCP bridge on http://127.0.0.1:7801'))
