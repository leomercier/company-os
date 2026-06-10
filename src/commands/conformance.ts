/**
 * commands/conformance.ts — can a cold-start agent operate this instance?
 * Spec: framework/ci/conformance.md (normative). Quick = checks 1–5,
 * Full = 1–11. Any failure returns non-zero and prints a pre-filled
 * friction-issue body (type:bootstrap or type:spec-gap).
 */
import type { Flags } from "../cli";
import { loadRegistry } from "../lib/registry";
import { assertNoRawSecrets } from "../lib/registry";

type Check = { id: number; name: string; run: () => Promise<void> };

export async function conformance(flags: Flags): Promise<number> {
  const full = !!flags.full;
  const checks: Check[] = [
    { id: 1, name: "manifest generated + mirrors match", run: checkManifest },
    { id: 2, name: "SAFEGUARDS.md present + parseable", run: checkSafeguards },
    { id: 3, name: "registry valid + secret_refs resolve", run: checkRegistry },
    { id: 4, name: "proxy ping + irreversible routes to queue", run: checkProxy },
    { id: 5, name: "skills enumerate + version pins ok", run: checkSkills },
    ...(full ? fullChecks() : []),
  ];
  let failed = 0;
  for (const c of checks) {
    try { await c.run(); console.log(`  ✓ ${c.id}. ${c.name}`); }
    catch (e) {
      failed++;
      console.error(`  ✗ ${c.id}. ${c.name}: ${(e as Error).message}`);
      printFrictionIssueBody(c, e as Error);      // TODO(build)
    }
  }
  return failed === 0 ? 0 : 1;
}

async function checkManifest() { /* TODO(build): GENERATED header, mirror diff */ }
async function checkSafeguards() {
  const f = Bun.file("SAFEGUARDS.md");
  if (!(await f.exists())) throw new Error("missing — agents must halt");
}
async function checkRegistry() {
  const reg = await loadRegistry("registry/mcp-registry.json");
  void reg; /* TODO(build): broker existence check per secret_ref */
}
async function checkProxy() { /* TODO(build): ping + synthetic irreversible call asserted NOT forwarded */ }
async function checkSkills() { /* TODO(build): frontmatter parse, min_version <= pinned */ }

function fullChecks(): Check[] {
  return [
    { id: 6, name: "framework/ matches release artifact", run: async () => { /* TODO(build) */ } },
    { id: 7, name: "no generated file hand-edited", run: async () => { /* TODO(build) */ } },
    { id: 8, name: "cold-start simulation emits valid run-log", run: async () => { /* TODO(build) */ } },
    { id: 9, name: "secrets scan", run: async () => {
        // walk tree, assertNoRawSecrets per file. TODO(build): walker
        assertNoRawSecrets("");
    } },
    { id: 10, name: "client schema (BRIEF<=800 lines, safeguards additive)", run: async () => { /* TODO(build) */ } },
    { id: 11, name: "eval harness on touched skills", run: async () => { /* TODO(build) */ } },
  ];
}
function printFrictionIssueBody(_c: Check, _e: Error) { /* TODO(build) */ }
