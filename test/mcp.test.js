import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("scan_license works over MCP", async () => {
  const client = new Client({ name: "test", version: "1.0.0" });
  const path = fileURLToPath(new URL("../src/mcp.js", import.meta.url));
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [path] }));
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name), ["scan_license"]);
    const res = await client.callTool({ name: "scan_license", arguments: { code: "struct list_head x;" } });
    assert.equal(JSON.parse(res.content[0].text).findings[0].id, "gpl-linux-list");
  } finally {
    await client.close();
  }
});
