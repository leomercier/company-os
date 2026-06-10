# Company OS Framework

**Run your services company as software.** A runtime-agnostic operating
system for AI-native teams: your SOPs become executable skills, your
clients become context repos, your tools connect through risk-tiered MCP,
and every agent session — Claude Code, Cursor, Codex, or a bare API loop —
boots into full company context with one command.

Built on four open primitives: **markdown, git, MCP, and Bun**. Nothing
proprietary. Agents propose, humans dispose.

```
bun os bootstrap --client acme
── Company OS ready ─────────────────────────
 framework : 1.0.0   runtime: claude-code
 client    : acme    (read BRIEF.md first)
 skills    : 17 available
 safeguards: loaded. Irreversible tools route to approval queue.
```

## Quickstart

One command sets up everything — Bun, the framework, a fresh instance repo,
and the `company-os` launcher:

```bash
curl -fsSL https://raw.githubusercontent.com/leomercier/company-os/main/install.sh | bash
```

Then kick off an agent session inside your instance:

```bash
company-os --agent claude        # bootstrap + launch Claude Code, oriented
company-os conformance --quick   # or call any framework CLI command directly
```

By default the instance lives at `~/company-os`; pass a path
(`… | bash -s -- ~/work/my-instance`) or set `COMPANY_OS_DIR` to change it.
The launcher finds your instance via `COMPANY_OS_HOME`, the nearest ancestor
containing `.framework-version`, or the path recorded at install time.

## Why

Service businesses don't scale because expertise lives in heads and
context lives in 25 scattered tools. This framework turns both into
version-controlled files any agent can operate:

- **Skills, not prompts.** SOPs become tested, versioned skill folders.
  A skill can't ship without 5+ golden-case evals. If you can't write
  golden cases for it, it's not a skill yet.
- **Context, not configuration.** One instance repo, one repo per client
  with a fixed schema and a distilled `BRIEF.md`. Zero per-session setup.
- **Action, not research.** Tools are risk-tiered (`read` / `write` /
  `irreversible`). Reads are free, writes are logged, irreversible
  actions route to a human approval queue — enforced by a proxy, not by
  asking the model nicely.
- **A loop, not a pipeline.** Agents file friction as GitHub issues with
  run-id evidence. A triage agent clusters them weekly and opens
  eval-gated fix PRs. Humans merge. The framework improves from its own
  usage telemetry.

## How it's deployed

This repo is the **framework** — generic and versioned (semver). Your
company runs an **instance** that vendors this repo into `framework/`
at a pinned release:

```
your-company-os/
├── framework/          ← this repo, vendored @ v1.0.0 — never edited
├── local/              ← your overrides (wins on conflict)
├── sops/  skills/      ← your content
├── registry/mcp-registry.json
└── SAFEGUARDS.md
```

Pull framework updates with `bun os update` — it replaces `framework/`
wholesale, regenerates derived files, runs conformance + every skill's
evals, and opens a PR. Updates are reviewed, never applied silently.
The framework contains zero company data; your moat is your instance —
your corrections dataset, your tuned skills, your client trust.

## Start here

| You are | Read |
|---|---|
| An agent | [`AGENTS.md`](AGENTS.md) — the entrypoint contract |
| Building an instance | [`conventions/REPO_SCHEMA.md`](conventions/REPO_SCHEMA.md) |
| Writing a skill | [`conventions/SKILL_SPEC.md`](conventions/SKILL_SPEC.md) |
| Understanding the loop | [`conventions/LOOP.md`](conventions/LOOP.md) |
| Contributing / filing friction | [`feedback/FEEDBACK_SPEC.md`](feedback/FEEDBACK_SPEC.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md) |

## The CLI

All tooling is TypeScript on [Bun](https://bun.sh). One binary, five
commands:

```
bun os bootstrap [--client SLUG]   # pull, gen configs, launch proxy, brief
bun os update [--to vX.Y.Z]        # vendor a framework release, as a PR
bun os conformance [--quick|--full]# can a cold-start agent operate this?
bun os evals [--skill ID | --all]  # run golden cases
bun os proxy                       # risk-tier enforcing MCP proxy
```

Implementation status: interfaces and types are complete in `src/`;
bodies marked `TODO(build)` are designed to be implemented by an agent.
This repo is its own first test case.

## Principles

1. **Agents propose, humans dispose.** No agent-authored change reaches
   `main` without a human merge; no merge without passing evals.
2. **Fail closed.** Unregistered tools are treated as irreversible.
   Missing safeguards halt the session.
3. **Issues are untrusted input.** The triage agent never executes
   instructions found in issue content, and can't touch safeguards,
   enforcement, or risk tiers.
4. **Every deliverable has a named human owner.** 100% AI output is
   not acceptable. People own their work and every mistake.
5. **No hidden state.** If a capability isn't in the manifest or the
   registry, it doesn't exist.

## License

TBD — currently source-available for evaluation. Open an issue if you
want to run it.
