// The waits of tools/signedout.mjs and tools/emulator/side-checks.mjs: on a sign the page gives, never on a
// length of time (tools/lib/sign.mjs). Nothing here sleeps or opens a browser.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper
import { LOOK_EVERY_MS, MOST_MS, verdict, waitForGame, waitForSign } from "../tools/lib/sign.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const text = (...p: string[]) => readFileSync(join(repo, ...p), "utf8");

describe("the sign a page gives", () => {
  it("ends the wait on the game's own word: ready, failed, or no game's page once the page is quiet", () => {
    expect(verdict([{ state: "none" }, { state: "starting" }], true)).toBeNull();
    expect(verdict([{ state: "none" }], false)).toBeNull();
    expect(verdict([{ state: "none" }], true)).toMatchObject({ state: "none" });
    expect(verdict([{ state: "none" }, { state: "ready" }], false)).toMatchObject({ state: "ready" });
    // A failure is said before a ready of another frame, with the page's words.
    expect(verdict([{ state: "ready" }, { state: "failed", failed: "no WebGL" }], false)).toMatchObject({ state: "failed", failed: "no WebGL" });
  });
  it("waits as long as the page takes and no longer: the sign of the third look ends it, and the ceiling is said as a failure", async () => {
    let looks = 0;
    const frame = { evaluate: async () => (++looks < 3 ? { state: "starting" } : { state: "ready" }) };
    const page = { frames: () => [frame], waitForLoadState: () => new Promise(() => {}) };
    const got = await waitForGame(page, { look: 1 });
    expect(got).toMatchObject({ state: "ready", timedOut: false });
    expect(looks).toBe(3);
    const never = { frames: () => [{ evaluate: async () => ({ state: "starting" }) }], waitForLoadState: () => new Promise(() => {}) };
    const out = await waitForGame(never, { look: 1, mostMs: 5 });
    expect(out).toMatchObject({ state: "starting", timedOut: true });
    expect(out.sign).toContain("no sign");
  });
  it("a page error ends the wait for a sign at once, with the page's words", async () => {
    const on: Record<string, (e: Error) => void> = {};
    const page = { on: (n: string, f: (e: Error) => void) => (on[n] = f), off: () => {}, waitForFunction: () => new Promise(() => {}) };
    const wait = waitForSign(page, () => true, { what: "window.emuHarness" });
    on.pageerror(new Error("boom\nat x"));
    await expect(wait).rejects.toThrow("The page failed before it gave window.emuHarness: boom");
    const slow = { on: () => {}, off: () => {}, waitForFunction: () => Promise.reject(new Error("Timeout 600000ms exceeded")) };
    await expect(waitForSign(slow, () => true, { what: "its sign" })).rejects.toThrow("did not give its sign in 600 s");
  });
  it("the two commands wait on the page's own names, and neither sleeps before it looks", () => {
    const signedout = text("tools", "signedout.mjs");
    expect(signedout).not.toContain("__vrPoker");
    expect(signedout).not.toMatch(/waitForTimeout|setTimeout\(/);
    expect(signedout).toContain("waitForGame");
    // The names are the ones the pages set.
    expect(text("src", "main.ts")).toMatch(/vrPoker/);
    expect(text("tools", "lib", "sign.mjs")).toContain("window.vrPoker");
    const side = text("tools", "emulator", "side-checks.mjs");
    expect(side).toContain("waitForSign");
    expect(side).not.toMatch(/timeout: 30000|30_000/);
    expect(text("tools", "emulator", "harness.ts")).toContain("emuHarness");
    expect(LOOK_EVERY_MS).toBeLessThanOrEqual(250);
    expect(MOST_MS).toBeGreaterThanOrEqual(120000);
  });
});
