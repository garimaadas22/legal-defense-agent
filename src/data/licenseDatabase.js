/**
 * data/licenseDatabase.js
 *
 * Mock compliance database of known license fingerprints.
 *
 * In production this would be backed by:
 *   - A vector DB of embedded code snippets (e.g. pgvector / Qdrant)
 *   - SPDX license identifiers
 *   - Real TLDR-Legal / FOSSA API data
 *
 * For the hackathon we use pattern matching on structural signatures,
 * algorithm names, and recognisable idioms found in well-known OSS.
 *
 * Each entry:
 *   id          – unique identifier
 *   license     – SPDX licence expression
 *   risk        – "critical" | "high" | "medium" | "low"
 *   description – human-readable what this pattern matches
 *   patterns    – array of RegExp to test against submitted code
 *   refactorHint – instruction for the LLM refactor prompt
 */

export const LICENSE_DATABASE = [
  {
    id: "gpl-linux-list",
    license: "GPL-2.0-only",
    risk: "high",
    description: "Linux kernel linked-list identifiers (possible copy of kernel code)",
    patterns: [/\blist_head\b/, /\bLIST_HEAD_INIT\b/, /\blist_for_each_entry\s*\(/],
    refactorHint:
      "If copied from the kernel, remove it or comply with GPL-2.0. Otherwise use an independently written or permissively licensed list.",
  },
  {
    id: "gpl-wordpress-hooks",
    license: "GPL-2.0-or-later",
    risk: "medium",
    description: "WordPress hook API calls",
    patterns: [/add_action\s*\(\s*[\'\"`]/, /apply_filters\s*\(\s*[\'\"`]/, /do_action\s*\(\s*[\'\"`]/],
    refactorHint:
      "Calling hooks is not copying code, but distributing a WordPress plugin or theme can carry GPL obligations. Ask for legal review; no rewrite needed.",
  },
  {
    id: "lgpl-ffmpeg-av",
    license: "LGPL-2.1-or-later",
    risk: "medium",
    description: "FFmpeg API usage (GPL if FFmpeg is built with GPL components)",
    patterns: [/avcodec_open2\s*\(/, /av_read_frame\s*\(/, /avformat_open_input\s*\(/],
    refactorHint:
      "Check the FFmpeg build flags and linking method, and meet the LGPL or GPL terms. No rewrite needed.",
  },
  {
    id: "lgpl-glibc-getopt",
    license: "LGPL-2.1-or-later",
    risk: "low",
    description: "getopt_long usage",
    patterns: [/getopt_long\s*\(/, /struct\s+option\s+long_options\s*\[/],
    refactorHint:
      "Using the API is normal. Check only if the getopt implementation itself was copied or statically linked.",
  },
  {
    id: "apache-mongodb-driver",
    license: "Apache-2.0",
    risk: "low",
    description: "MongoDB driver usage (the driver is Apache-2.0; the server is SSPL-1.0)",
    patterns: [/MongoClient\.connect\s*\(/, /db\.collection\s*\(\s*[\'\"`]\w/],
    refactorHint:
      "Keep the driver's license notices. Review SSPL only if you modify or offer the MongoDB server itself as a service.",
  },
  {
    id: "apache-lucene-scorer",
    license: "Apache-2.0",
    risk: "low",
    description: "TF-IDF / BM25 scoring (a public algorithm)",
    patterns: [/\btf\s*\*\s*idf\b/i, /\bBM25\b/, /termFrequency\s*[\/*]/],
    refactorHint:
      "Attribution is needed only if code was actually copied from Lucene or another Apache-2.0 project.",
  },
  {
    id: "gpl-openjdk-timsort",
    license: "GPL-2.0-only WITH Classpath-exception-2.0",
    risk: "high",
    description: "OpenJDK TimSort internals",
    patterns: [/runBase\s*=\s*new\s+int/, /runLen\s*=\s*new\s+int/, /mergeLo\s*\(/, /mergeHi\s*\(/],
    refactorHint:
      "If copied from OpenJDK, replace it with the runtime's built-in sort.",
  },
  {
    id: "mit-react-fiber",
    license: "MIT",
    risk: "low",
    description: "React Fiber internal structure",
    patterns: [/fiberNode\s*[=:]/, /pendingProps\s*[=:]/, /memoizedState\s*[=:]/],
    refactorHint:
      "MIT allows reuse if the copyright notice is kept.",
  },
];

/**
 * getRiskColor – emoji badge for risk level (used in chat output).
 */
export function getRiskColor(risk) {
  return { critical: "🔴", high: "🟠", medium: "🟡", low: "🟢" }[risk] ?? "⚪";
}
