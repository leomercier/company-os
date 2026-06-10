/**
 * lib/contracts.ts — Shared contract types: run-log (LOOP.md) and skill
 * frontmatter (SKILL_SPEC.md). These mirror the markdown specs; the
 * markdown is normative, this file must track it.
 */
import { z } from "zod";
import { Tier } from "./registry";

export const ToolCall = z.object({
  tool: z.string(),
  tier: Tier,
  ok: z.boolean().optional(),
  routed: z.literal("approval-queue").optional(),
  queue_id: z.string().optional(),
});

export const RunLog = z.object({
  run_id: z.string().uuid(),
  ts: z.string().datetime(),
  runtime: z.string(),                 // claude-code | cursor | codex | other
  framework_version: z.string(),
  skill: z.object({ id: z.string(), version: z.string() }),
  client: z.string().nullable(),
  owner: z.string().min(1),            // named human. Never an agent.
  oriented: z.array(z.string()).min(2),
  recall: z.object({
    refs: z.array(z.string()),
    skipped: z.boolean(),
  }),
  plan: z.string(),
  fanout: z.object({ n: z.number().int().min(0), budget_ok: z.boolean() }),
  tool_calls: z.array(ToolCall),
  verify: z.object({
    passed: z.boolean(),
    checks: z.number().int(),
    failed: z.number().int(),
  }),
  steps_attempted: z.number().int().min(1),
  steps_clean: z.number().int().nullable(),   // back-filled at review
  output_ref: z.string().nullable(),
  friction: z.object({
    issue: z.string().nullable(),
    duplicate_of: z.string().nullable(),
  }),
  corrections_ref: z.string().nullable(),     // back-filled at review
});
export type RunLog = z.infer<typeof RunLog>;

export const SkillFrontmatter = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  version: z.string(),
  owner: z.string().min(1),
  framework_min_version: z.string(),
  sop: z.string(),
  required_tools: z.array(z.string()),
  risk_ceiling: Tier,
  human_checkpoints: z.array(z.object({
    before: z.string(),
    reason: z.string(),
  })),
  recall: z.enum(["required", "optional", "none"]),
  automation_steps: z.number().int().min(1),
  manual_runbook: z.boolean(),
});
export type SkillFrontmatter = z.infer<typeof SkillFrontmatter>;

/** Shipping rule (SKILL_SPEC.md): >=5 golden cases or it doesn't merge. */
export const MIN_GOLDEN_CASES = 5;
