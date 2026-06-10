/**
 * lib/registry.ts — MCP registry: schema, validation, tier resolution.
 * Single source of truth for tool access. Runtime configs are GENERATED
 * from this; security depends on fail-closed resolution here.
 */
import { z } from "zod";

export const Tier = z.enum(["read", "write", "irreversible"]);
export type Tier = z.infer<typeof Tier>;

export const ToolRule = z.object({
  /** Tool name or glob, e.g. "contacts.*" */
  pattern: z.string().min(1),
  tier: Tier,
  /** Required for irreversible: approval queue channel */
  approval: z.string().optional(),
}).refine(r => r.tier !== "irreversible" || !!r.approval, {
  message: "irreversible tools must declare an approval channel",
});

export const Server = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  transport: z.discriminatedUnion("type", [
    z.object({ type: z.literal("stdio"), command: z.string() }),
    z.object({ type: z.literal("http"), url: z.string().url() }),
    z.object({ type: z.literal("sse"), url: z.string().url() }),
  ]),
  auth: z.object({
    method: z.enum(["env", "oauth", "none"]),
    /** Secret broker ref, e.g. doppler://gtm/prod/HUBSPOT_TOKEN.
     *  Raw tokens are forbidden anywhere in any repo. */
    secret_ref: z.string(),
  }),
  tools: z.array(ToolRule).min(1),
  used_by_skills: z.array(z.string()).default([]),
});

export const Registry = z.object({
  version: z.string(),
  servers: z.array(Server).min(1),
});
export type Registry = z.infer<typeof Registry>;

export async function loadRegistry(path: string): Promise<Registry> {
  const raw = await Bun.file(path).json();
  const reg = Registry.parse(raw); // throws with precise path on invalid
  assertNoRawSecrets(JSON.stringify(raw));
  return reg;
}

/** FAIL CLOSED: any tool not matching a pattern is irreversible. */
export function resolveTier(reg: Registry, server: string, tool: string): {
  tier: Tier; approval?: string;
} {
  const s = reg.servers.find(x => x.name === server);
  if (!s) return { tier: "irreversible", approval: "default" };
  for (const rule of s.tools) {
    if (globMatch(rule.pattern, tool)) {
      return { tier: rule.tier, approval: rule.approval };
    }
  }
  return { tier: "irreversible", approval: "default" };
}

export function globMatch(pattern: string, name: string): boolean {
  const re = new RegExp(
    "^" + pattern.split("*").map(escapeRe).join(".*") + "$",
  );
  return re.test(name);
}
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Reject token-shaped strings (sk-, ghp_, xoxb-, AKIA, JWT…). */
export function assertNoRawSecrets(text: string): void {
  const patterns = [
    /sk-[A-Za-z0-9]{20,}/, /ghp_[A-Za-z0-9]{20,}/, /xox[bap]-[A-Za-z0-9-]{10,}/,
    /AKIA[0-9A-Z]{16}/, /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/,
  ];
  for (const p of patterns) {
    if (p.test(text)) {
      throw new Error(
        "Raw secret detected. Use auth.secret_ref (broker reference) instead.",
      );
    }
  }
}
