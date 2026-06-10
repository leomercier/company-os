/**
 * lib/generate.ts — derived-file generation. Generated files are never
 * hand-edited (conformance check 7); each carries a GENERATED header
 * naming its sources.
 */
import type { Registry } from "./registry";

/** Emit runtime-native MCP config pointing every server at the proxy.
 *  Supports: claude-code (.mcp.json), cursor, codex, generic (plain
 *  MCP json). TODO(build): per-runtime emitters, shared core. */
export async function generateRuntimeConfig(
  _reg: Registry, _runtime: string, _outDir: string,
): Promise<void> { /* TODO(build) */ }

/** Merge framework AGENTS.md template with local/ overlay; write root
 *  AGENTS.md + mirrors (CLAUDE.md, ...), all byte-identical, stamped:
 *  <!-- GENERATED from framework/AGENTS.md + local/ — do not edit -->
 *  TODO(build): overlay = local/agents.append.md concatenation +
 *  local/agents.replace/ section substitution. Keep it dumb. */
export async function generateManifest(
  _template: string, _overlayDir: string, _mirrors: string[],
): Promise<void> { /* TODO(build) */ }
