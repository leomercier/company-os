#!/usr/bin/env bun
/**
 * cli.ts — `os`, the Company OS CLI. Bun + TypeScript only.
 *
 *   bun os bootstrap [--client SLUG] [--runtime NAME]
 *   bun os update [--to vX.Y.Z]
 *   bun os conformance [--quick|--full]
 *   bun os evals [--skill ID | --all]
 *   bun os proxy
 */
import { bootstrap } from "./commands/bootstrap";
import { update } from "./commands/update";
import { conformance } from "./commands/conformance";
import { evals } from "./commands/evals";
import { proxy } from "./commands/proxy";

const [cmd, ...rest] = Bun.argv.slice(2);
const flags = parseFlags(rest);

const commands: Record<string, (f: Flags) => Promise<number>> = {
  bootstrap, update, conformance, evals, proxy,
};

const run = commands[cmd ?? ""];
if (!run) {
  console.error(`usage: bun os <${Object.keys(commands).join("|")}> [flags]`);
  process.exit(2);
}
process.exit(await run(flags));

export type Flags = Record<string, string | boolean>;
function parseFlags(args: string[]): Flags {
  const out: Flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    const next = args[i + 1];
    if (next && !next.startsWith("--")) { out[key] = next; i++; }
    else out[key] = true;
  }
  return out;
}
