/**
 * commands/update.ts — vendor a framework release into the instance.
 * NEVER applied silently: always lands as a PR.
 * Sequence:
 *  1. resolve target release (--to or latest) via `gh release`
 *  2. branch framework-update/vX.Y.Z
 *  3. download release tarball; REPLACE framework/ wholesale;
 *     write .framework-version. Never touch local/, sops/, skills/,
 *     registry/.
 *  4. regenerate derived files (manifest mirrors, runtime configs)
 *  5. gates: conformance --full, evals --all, skill
 *     framework_min_version pins vs target
 *  6. commit, push, `gh pr create` with changelog delta + migration
 *     notes (framework/migrations/vX.Y.md) + gate results
 */
import type { Flags } from "../cli";

export async function update(flags: Flags): Promise<number> {
  const target = typeof flags.to === "string"
    ? flags.to : await latestRelease();           // TODO(build)
  const current = (await Bun.file(".framework-version").text()).trim();
  if (current === target) { console.log(`already on ${target}`); return 0; }
  // TODO(build): steps 2–6 per header. Each gate failure aborts with the
  // failing report printed and the branch left for inspection.
  console.error("update: not yet implemented", { current, target });
  return 1;
}
async function latestRelease(): Promise<string> { /* TODO(build) */ return "v0.0.0"; }
