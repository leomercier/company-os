# conformance.md — Conformance suite spec v1.0

Run by: CI on every PR · `bun os bootstrap` (--quick) · `bun os update` (--full).
Purpose: prove a cold-start agent on any runtime can operate the instance.

## --quick (≤30s, bootstrap-time)
1. AGENTS.md exists, parses, was generated (header check), mirrors match.
2. SAFEGUARDS.md present at root and parseable.
3. registry/mcp-registry.json validates against schema; every secret_ref
   resolves in the secret broker (existence only, values never read).
4. Proxy answers ping; at least one `irreversible` pattern routes to
   approval queue (synthetic call, asserted not forwarded).
5. Skill enumeration: every skills/*/SKILL.md has valid frontmatter and
   framework_min_version ≤ pinned version.

## --full (CI / update-time)
All of --quick, plus:
6. No file under framework/ differs from the release artifact (local-edit
   detection).
7. No generated file hand-edited (regenerate, diff must be empty).
8. Cold-start simulation: headless agent session given only the repo:
   must orient (cite the 4 ORIENT files), enumerate skills, and dry-run
   one read-tier skill per category, emitting a valid run-log.
9. Secrets scan across the tree (fail on any token-shaped string).
10. Client-schema check on any client repos in scope: BRIEF.md ≤ 800
    lines; SAFEGUARDS.md additive-only vs instance baseline.
11. Eval harness: golden cases for every skill touched by the diff
    (--all on framework updates).

## Failure policy
Any failure blocks merge/update. Conformance failures are valid
agent-friction issues (type:bootstrap or type:spec-gap) — the suite
prints a pre-filled issue body on failure to make filing trivial.
