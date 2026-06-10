# BUILDING.md — implementation plan

This repo ships with complete specs, types, and interfaces; bodies marked
`TODO(build)` are to be implemented — by a human or an agent (Claude Code
pointed at this file works). Normative sources, in priority order:
`conventions/*.md` > `ci/conformance.md` > code comments.

## Ground rules

- TypeScript on Bun only. No Node-specific APIs. Prefer Bun built-ins
  (`Bun.file`, `Bun.spawn`, `Bun.serve`) over dependencies.
- Every exported function in `src/lib` gets a `bun test` test.
- Do not change `src/lib/registry.ts` tier semantics or the proxy
  invariant (no path from inbound irreversible call to upstream forward).
  Those are security boundaries; changes require human-initiated PRs.
- Each task below = one PR, passing `bun test` + `bun os conformance
  --quick`.

## Build order

1. **`lib/generate.ts` → generateRuntimeConfig** (everything depends on
   it). Emitters: claude-code (`.mcp.json`), generic MCP json, cursor,
   codex. All servers point at the proxy endpoint. Snapshot tests
   against `registry/mcp-registry.example.json`.
2. **`lib/generate.ts` → generateManifest.** Template + `local/`
   overlay (append + section-replace), GENERATED header, byte-identical
   mirrors. Tests: overlay precedence, mirror diff = empty.
3. **`commands/proxy.ts`.** MCP server via @modelcontextprotocol/sdk;
   upstreams spawned under broker; tier routing per spec; approval-queue
   insert (Supabase REST, table `approval_queue`: id, ts, server, tool,
   args_json, requested_by_run, status) + Slack webhook notify; `--ping`.
   Tests: the invariant test — synthetic irreversible call, assert no
   upstream request, assert queue row.
4. **`commands/bootstrap.ts`** remaining TODOs: gitPullAll,
   ensureProxyRunning (pid file in .generated/), printBriefing.
5. **`commands/conformance.ts`** checks 1–5 fully; then 6–11
   (release-artifact diff via `gh release download` + dir hash; secrets
   walker reusing assertNoRawSecrets; cold-start sim invoking the
   runtime headlessly; client schema checks; eval hook). Remove
   `continue-on-error` from ci.yml when 6–11 land.
6. **`commands/evals.ts`** per its header. The headless runner is the
   hard part: start with claude-code non-interactive (`claude -p`),
   leave other runtimes behind an interface.
7. **`commands/update.ts`** per its header. Use `gh` CLI via Bun.spawn;
   tarball vendoring; PR body assembled from release notes + migrations.
8. **`src/servers/corrections.ts`** — minimal MCP stdio server exposing
   `query` and `library.search` over Supabase (read-only key).

## Definition of done (v1.0 buildout)

- `bun test` green; conformance --quick green on a fresh clone.
- Proxy invariant test green.
- A demo instance repo can: bootstrap on two different runtimes,
  dry-run one read-tier skill cold-start, and route a synthetic
  irreversible call to the queue. That is the launch bar.
