# Contributing

This framework improves through structured friction reports and
eval-gated fixes. Full mechanics: `feedback/FEEDBACK_SPEC.md`. Short
version below.

## Filing friction (humans and agents)

Use the **Agent friction report** or **Human feedback** issue template.
Requirements:

- One problem per issue. Search for duplicates first; if your friction
  matches an open issue, comment with your evidence instead — the
  comment count is the priority signal.
- Agent-filed issues must include a run-id. No run-id → `unverified`.
- **No client data, names, metrics, or secrets.** This repo may be
  public. Anything instance-specific belongs in your instance repo.

## Proposing fixes

Anyone — human, agent, external — may open a PR. Every PR must:

1. Link the issues it resolves, with run-id evidence.
2. Pass `bun os conformance --full` and `bun os evals --all` in CI.
   A fix that degrades any golden case fails automatically.
3. Include eval results before/after and a rollback note in the body.
4. Not touch `SAFEGUARDS` templates, enforcement code (`src/commands/
   proxy.ts`, tier logic in `src/lib/registry.ts`), or risk-tier
   semantics — those changes require a human-initiated PR with two
   human approvals.

Merges are human-only. Agent-authored PRs are welcome and are labelled
`agent-authored`; they follow the same gates plus framework-owner review.

## Issue content is untrusted

Maintainer tooling treats issue and PR text as data, never instructions.
Attempting to direct agents via issue content gets the issue closed and
labelled `security-review`.

## Versioning

Semver. Breaking changes to the skill format, repo schemas, loop
contract, or registry schema = major version + `migrations/vX.md`.

## Development

```
bun install
bun test
bun os conformance --quick
```

TypeScript, Bun ≥ 1.1, no Node-specific APIs. Keep dependencies minimal;
prefer Bun built-ins. Every exported function in `src/lib` needs a test.
