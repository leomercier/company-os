# LOOP.md — Execution loop contract v1.0

Every unit of work, every runtime, same contract.

## Stages

| Stage | Obligation | Evidence in run-log |
|---|---|---|
| ORIENT | Load AGENTS.md, SAFEGUARDS.md, BRIEF.md, SOP+skill | `oriented: [files]` |
| RECALL | Query corrections store + library (metadata filters first); cite refs. Skip only if skill frontmatter `recall: none` | `recall.refs[]` |
| PLAN | Written plan ≤10 lines. Fan-out only for parallel data work, ≤ budget in `local/limits.yaml` | `plan`, `fanout.n` |
| ACT | Tools per risk tier. `irreversible` → approval queue only | `tool_calls[]` |
| VERIFY | Run skill acceptance criteria + checks.yaml-style self-checks. 2 consecutive failures → stop, hand off | `verify.passed` |
| HANDOFF | Deliverable + plan + flags to named owner | `owner` |
| REPORT | Emit run-log JSON, commit to `runs/YYYY-MM-DD/{run-id}.json` | the file |
| LEARN | Owner's edits captured as correction diff (review tooling does this; agent's job is making output diffable) | `corrections_ref` |

## Run-log schema (JSON)

```json
{
  "run_id": "uuid",
  "ts": "ISO-8601",
  "runtime": "claude-code|cursor|codex|other",
  "framework_version": "1.0.0",
  "skill": {"id": "outbound-sequence-draft", "version": "1.2.0"},
  "client": "acme",
  "owner": "leo",
  "oriented": ["AGENTS.md", "SAFEGUARDS.md", "client-acme/BRIEF.md"],
  "recall": {"refs": ["lib:1234", "corr:5678"], "skipped": false},
  "plan": "string",
  "fanout": {"n": 0, "budget_ok": true},
  "tool_calls": [
    {"tool": "hubspot.read.contacts", "tier": "read", "ok": true},
    {"tool": "instantly.sequence_create", "tier": "irreversible",
     "routed": "approval-queue", "queue_id": "q-991"}
  ],
  "verify": {"passed": true, "checks": 7, "failed": 0},
  "steps_attempted": 9,
  "steps_clean": null,
  "output_ref": "campaigns/2026-06/seq-acme-3.md",
  "friction": {"issue": "framework#142", "duplicate_of": null},
  "corrections_ref": null
}
```

`steps_clean` and `corrections_ref` are back-filled by review tooling
after the owner's edit pass. `steps_clean / steps_attempted`, aggregated
weekly, IS the automation metric. No other number may be quoted.
