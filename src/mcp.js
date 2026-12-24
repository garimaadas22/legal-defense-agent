/**
 * MCP server (stdio): exposes the license scanner as a tool for
 * GitHub Copilot, VS Code and other MCP clients.
 * Never write to stdout here (console.log); stdout carries the protocol.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { scanCodeForLicenseIssues } from "./core/licenseScanner.js";

const DISCLAIMER =
  "Pattern check against a small built-in list. A match is not proof of copying, " +
  "no match is not proof of compliance (AGPL is not covered), and this is not legal advice.";

const server = new McpServer({ name: "legal-defense", version: "1.0.0" });

server.registerTool(
  "scan_license",
  {
    title: "Scan code for license risks",
    description: "Checks a code snippet for patterns that may carry license obligations.",
    inputSchema: { code: z.string().min(1).max(100_000).describe("Source code to check") },
  },
  async ({ code }) => {
    const { violations } = scanCodeForLicenseIssues([code]);
    const findings = violations.map(({ id, license, risk, description, refactorHint }) => ({
      id, license, risk, description, advice: refactorHint,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify({ findings, disclaimer: DISCLAIMER }, null, 2) }],
    };
  }
);

await server.connect(new StdioServerTransport());
