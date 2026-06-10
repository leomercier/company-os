/**
 * commands/bootstrap.ts — session bootstrap.
 * Sequence (must match README + AGENTS.md):
 *  1. git pull instance (+ clone/pull client repo if --client)
 *  2. detect runtime (claude-code | cursor | codex | generic) unless --runtime
 *  3. verify secret broker reachable (doppler/infisical CLI) — NEVER write
 *     a raw token to disk; tools run under the broker via the proxy
 *  4. generate runtime-native MCP config from registry → .generated/
 *     (every server points AT THE PROXY, not at real endpoints)
 *  5. ensure proxy running (spawn `bun os proxy` detached if not)
 *  6. generate AGENTS.md + mirrors (CLAUDE.md) from framework template
 *     + local/ overlay; stamp GENERATED header
 *  7. conformance --quick
 *  8. print briefing
 */
import type { Flags } from "../cli";
import { loadRegistry } from "../lib/registry";
import { generateRuntimeConfig, generateManifest } from "../lib/generate";
import { conformance } from "./conformance";

export async function bootstrap(flags: Flags): Promise<number> {
  const client = typeof flags.client === "string" ? flags.client : null;
  const runtime = typeof flags.runtime === "string"
    ? flags.runtime : await detectRuntime();

  await gitPullAll(client);                       // TODO(build)
  await assertBrokerReachable();                  // TODO(build)

  const reg = await loadRegistry("registry/mcp-registry.json");
  await generateRuntimeConfig(reg, runtime, ".generated/");
  await ensureProxyRunning(client);               // TODO(build)
  await generateManifest("framework/AGENTS.md", "local/", ["CLAUDE.md"]);

  const ok = await conformance({ quick: true });
  if (ok !== 0) return ok;

  printBriefing({ runtime, client, reg });        // TODO(build)
  return 0;
}

async function detectRuntime(): Promise<string> {
  for (const [bin, name] of [["claude", "claude-code"], ["cursor", "cursor"], ["codex", "codex"]] as const) {
    if (Bun.which(bin)) return name;
  }
  return "generic";
}
async function gitPullAll(_client: string | null) { /* TODO(build) */ }
async function assertBrokerReachable() {
  if (!Bun.which("doppler") && !Bun.which("infisical")) {
    throw new Error("FATAL: no secret broker CLI found (doppler|infisical)");
  }
}
async function ensureProxyRunning(_client: string | null) { /* TODO(build) */ }
function printBriefing(_: unknown) { /* TODO(build) */ }
