/**
 * commands/evals.ts — run golden cases for skills.
 * For each skill: load evals/cases/*; run the skill headlessly against
 * input.md; apply checks.yaml deterministic assertions; then LLM-judge
 * vs expected.md using evals/rubric.md. A skill ships only with >=5
 * passing cases (MIN_GOLDEN_CASES). Output: per-case pass/fail + score
 * delta vs last main, machine-readable report for PR bodies.
 */
import type { Flags } from "../cli";
import { MIN_GOLDEN_CASES } from "../lib/contracts";

export async function evals(flags: Flags): Promise<number> {
  const target = flags.all ? "all" :
    (typeof flags.skill === "string" ? flags.skill : null);
  if (!target) { console.error("usage: bun os evals --skill ID | --all"); return 2; }
  // TODO(build):
  //  - enumerate skills/{id}/evals/cases/
  //  - fail immediately if case count < MIN_GOLDEN_CASES
  //  - headless runner: invoke the configured runtime in non-interactive
  //    mode with ONLY the repo + case input; capture output + run-log
  //  - deterministic checks from checks.yaml (sections present, fields
  //    populated, tool-call expectations against the run-log)
  //  - LLM-judge step gated behind deterministic pass; rubric.md scoring
  //  - emit eval-report.json (before/after for PRs)
  console.error("evals: not yet implemented", { target, min: MIN_GOLDEN_CASES });
  return 1;
}
