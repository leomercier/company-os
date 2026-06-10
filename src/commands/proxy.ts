/**
 * commands/proxy.ts — risk-tier enforcing MCP proxy (sidecar).
 * THE security boundary. Model behaviour is advisory; this is mandatory.
 *
 * Design:
 *  - Stands up one MCP server endpoint per registered upstream server;
 *    runtime configs point HERE, never at real endpoints.
 *  - Upstream processes are spawned under the secret broker
 *    (`doppler run --`), so raw tokens never touch disk or configs.
 *  - On every tool call: resolveTier(registry, server, tool) — FAIL
 *    CLOSED (unlisted = irreversible).
 *      read         → forward
 *      write        → forward + append to run-log tool_calls
 *      irreversible → DO NOT FORWARD. Insert into approval queue
 *                     (Supabase table `approval_queue`) + Slack notify;
 *                     return queue_id to the agent.
 *  - `--ping` health endpoint for conformance check 4.
 *  - Hot-reloads registry on file change; reload failure = keep old
 *    rules and alert (never fail open).
 *
 * Invariant for tests: there is NO code path from an inbound
 * irreversible call to an upstream forward. Approval execution happens
 * in a separate human-triggered worker, not in this process.
 */
import type { Flags } from "../cli";
import { loadRegistry, resolveTier } from "../lib/registry";

export async function proxy(_flags: Flags): Promise<number> {
  const reg = await loadRegistry("registry/mcp-registry.json");
  void resolveTier; // used per-call in the server loop
  // TODO(build): MCP server loop via @modelcontextprotocol/sdk per header.
  console.error("proxy: not yet implemented", { servers: reg.servers.length });
  return 1;
}
