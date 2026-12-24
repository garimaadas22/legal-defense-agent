# Legal Defense Agent 

A small Node.js tool that flags code patterns which may carry open-source license obligations. It works as an MCP server for GitHub Copilot and other MCP clients.

## What it does
- `scan_license` tool: checks a code snippet against a small built-in pattern list
- Returns the likely license, risk level and suggested next step

## Limitations
- Pattern matching only. A match is not proof of copying.
- No match does not mean the code is safe. AGPL is not covered.
- Not legal advice.

## Run it
```bash
npm install
npm test
```
To use it in VS Code, open this folder, start `legal-defense` from `.vscode/mcp.json`, and ask Copilot Chat (Agent mode) to check a snippet with `scan_license`.

## HTTP server (legacy)
The `/agent` endpoint was built for GitHub Copilot Extensions, which GitHub shut down on 10 November 2025. A health check is still available at https://legal-defense-agent-la5f.onrender.com/health

## Tech stack
Node.js, Express, MCP SDK, Render
