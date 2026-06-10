import { describe, expect, test } from "bun:test";
import { Registry, resolveTier, globMatch, assertNoRawSecrets } from "./registry";

const reg = Registry.parse({
  version: "1",
  servers: [{
    name: "hubspot",
    transport: { type: "http", url: "https://example.com/mcp" },
    auth: { method: "env", secret_ref: "doppler://gtm/prod/HUBSPOT" },
    tools: [
      { pattern: "contacts.*", tier: "read" },
      { pattern: "deals.update", tier: "write" },
      { pattern: "sequences.send", tier: "irreversible", approval: "outbound" },
    ],
  }],
});

describe("fail closed", () => {
  test("unlisted tool is irreversible", () =>
    expect(resolveTier(reg, "hubspot", "contacts.delete_all").tier === "read").toBe(false));
  test("unknown tool → irreversible", () =>
    expect(resolveTier(reg, "hubspot", "nuke.everything").tier).toBe("irreversible"));
  test("unknown server → irreversible", () =>
    expect(resolveTier(reg, "ghost", "anything").tier).toBe("irreversible"));
  test("declared read tool resolves read", () =>
    expect(resolveTier(reg, "hubspot", "contacts.list").tier).toBe("read"));
});

test("glob", () => {
  expect(globMatch("contacts.*", "contacts.list")).toBe(true);
  expect(globMatch("contacts.*", "deals.list")).toBe(false);
});

test("irreversible requires approval channel", () => {
  expect(() => Registry.parse({
    version: "1",
    servers: [{
      name: "x",
      transport: { type: "stdio", command: "x" },
      auth: { method: "none", secret_ref: "none" },
      tools: [{ pattern: "send", tier: "irreversible" }],
    }],
  })).toThrow();
});

test("raw secrets rejected", () => {
  expect(() => assertNoRawSecrets("token: ghp_" + "a".repeat(24))).toThrow();
  expect(() => assertNoRawSecrets("doppler://gtm/prod/TOKEN")).not.toThrow();
});
