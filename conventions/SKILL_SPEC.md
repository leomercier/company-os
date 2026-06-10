# SKILL_SPEC.md — Skill format v1.0

A skill is a self-contained folder any runtime can execute by reading
files. No runtime-proprietary formats.

## Layout

```
skills/{skill-id}/
├── SKILL.md          # required — instructions + frontmatter
├── scripts/          # optional — TypeScript run with Bun, deps pinned
├── templates/        # optional — output templates
└── evals/
    ├── cases/        # required to ship — 5–10 golden cases
    │   └── {case-id}/
    │       ├── input.md        # the real past task, redacted
    │       ├── expected.md     # the human-approved output
    │       └── checks.yaml     # deterministic assertions
    └── rubric.md     # LLM-judge rubric, calibrated to past approvals
```

## SKILL.md frontmatter (YAML, all fields required unless noted)

```yaml
id: outbound-sequence-draft
version: 1.2.0
owner: leo                      # named human owner
framework_min_version: 1.0.0
sop: sops/outbound-sequences.md # linked SOP
required_tools: [hubspot.read, instantly.read, corrections-store.query]
risk_ceiling: write             # highest tier this skill may touch
human_checkpoints:              # never skippable
  - before: instantly.sequence_create
    reason: outbound content approval
recall: required                # required | optional | none
automation_steps: 9             # SOP checklist steps agent attempts
manual_runbook: true            # has fallback section if tools missing
```

## Body sections (in order)

1. **Purpose** — one paragraph.
2. **Inputs** — what the agent needs and where it lives.
3. **Procedure** — numbered steps mapped 1:1 to the SOP checklist
   (this mapping is how automation % is measured from run-logs).
4. **Acceptance criteria** — what VERIFY checks before HANDOFF.
5. **Manual runbook** — human steps if `required_tools` unavailable.

## Shipping rule

A skill may not be merged to `main` unless `evals/cases/` contains ≥5
cases and the eval harness passes. If you cannot write 5 golden cases,
it is an SOP, not a skill.

## Versioning

Semver. Patch = wording; minor = procedure change, same checkpoints;
major = changed checkpoints, tools, or risk ceiling (requires owner +
one other human approval).
