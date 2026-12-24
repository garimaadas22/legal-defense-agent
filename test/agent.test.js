import test from "node:test";
import assert from "node:assert/strict";
import { extractCodeBlocks } from "../src/utils/codeExtractor.js";
import { scanCodeForLicenseIssues } from "../src/core/licenseScanner.js";
import { verifySignature } from "../src/middleware/verifySignature.js";

test("extracts indented, CRLF and unclosed fences", () => {
  assert.deepEqual(extractCodeBlocks("  ```c\n  struct list_head x;\n  ```"), ["struct list_head x;"]);
  assert.deepEqual(extractCodeBlocks("```c\r\nint a = 1;\r\n```\r\n"), ["int a = 1;"]);
  assert.deepEqual(extractCodeBlocks("```c\nint a = 1;"), ["int a = 1;"]);
});

test("flags kernel list code", () => {
  assert.equal(scanCodeForLicenseIssues(["struct list_head x;"]).hasViolations, true);
});

test("refuses requests when no secret is set", () => {
  delete process.env.GITHUB_WEBHOOK_SECRET;
  delete process.env.ALLOW_UNSIGNED_REQUESTS;
  let status;
  const res = { status(s) { status = s; return this; }, json() {} };
  verifySignature({ headers: {} }, res, () => assert.fail("must not pass"));
  assert.equal(status, 503);
});
