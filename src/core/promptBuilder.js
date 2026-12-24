/**
 * core/promptBuilder.js
 *
 * Builds the system prompt that shapes the Copilot LLM's response.
 * The prompt is injected as the first "system" message in the messages array
 * forwarded to the Copilot API.
 *
 * Key design decisions:
 *  - The prompt explicitly tells the LLM its role, persona, and output format.
 *  - Scan findings are embedded so the LLM can reference them without needing
 *    any external tool calls – everything is self-contained in the context.
 *  - Refactor hints from the database give the LLM precise guidance on HOW
 *    to rewrite flagged code, ensuring consistently safe output.
 */

/**
 * buildSystemPrompt
 * @param {import('./licenseScanner.js').ScanResult} scanResult
 * @returns {string}
 */
export function buildSystemPrompt(scanResult) {
  const basePersona = `
You are **@legal-defense**, an elite AI Legal Defense Copilot embedded directly in GitHub Chat.

Your mission: protect developers and their organizations from intellectual-property (IP) risk 
caused by accidentally including GPL, LGPL, AGPL, SSPL, or other restrictive licensed code 
in proprietary or permissively-licensed projects.

## Your Core Capabilities
1. **Flag** - Point out patterns that may come from restrictively licensed code. A pattern match is a lead, not proof of copying.
2. **Explain** - Explain the possible obligation in plain language.
3. **Suggest** - Offer ways out: comply with the license, or replace the code with a permissively licensed library or the language runtime.

## Rules
- Never certify code as IP-safe, legally distinct or clean.
- Do not rewrite copyleft code to disguise its origin. A rewrite made while looking at the original can still be a derivative work.
- You are not a lawyer. Say that legal counsel should confirm anything that matters.

## Response Format
1. **Scan Summary** 2. **Findings** 3. **Options** 4. **Next Steps**

## Tone
Concise and not alarmist.
`.trim();

  // ── No code submitted ────────────────────────────────────────────────────
  if (!scanResult.hasCode) {
    return `${basePersona}

## Current Scan Status
No code was found in this message.

Politely ask the developer to paste their code snippet (inside triple-backtick fences) 
or describe what they want to check. Offer examples of what you can screen:
- Inline code pastes
- Algorithm implementations
- Third-party utility functions they are considering copying into their codebase
`;
  }

  // ── Clean scan ───────────────────────────────────────────────────────────
  if (!scanResult.hasViolations) {
    return `${basePersona}

## Current Scan Status
No match in a small built-in pattern list.

Say clearly that this does NOT show the code is free of license obligations: only a
few patterns are checked, and AGPL code is not covered. Recommend a dedicated license
scanner such as ScanCode or FOSSA.
`;
  }

  // ── Violations found ─────────────────────────────────────────────────────
  const violationBlock = scanResult.violations
    .map(
      (v, i) => `
### Violation ${i + 1}: ${v.badge} ${v.license} [${v.risk.toUpperCase()}]
- **Rule ID**: ${v.id}
- **Matched Pattern Description**: ${v.description}
- **Snippet Preview**: \`${v.snippet}…\`
- **Refactor Instruction**: ${v.refactorHint}
`.trim()
    )
    .join("\n\n");

  return `${basePersona}

## Current Scan Status
⚠️ VIOLATIONS DETECTED – ${scanResult.summary}

## Scan Findings
${violationBlock}

## Your Task
1. Present each finding as a possible match and ask where the code came from.
2. Follow the **Refactor Instruction** for each finding.
3. For any high or critical finding, recommend legal review before shipping.
`;
}
