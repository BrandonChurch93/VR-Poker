// A LARGE TAKE STAYS IN THE PAGE AND IS READ IN PIECES (the lead's B8041, 3c).
// MEASURED on 07307998 (three runs, two machines): `npm run -s determinism -- --preset hand.whole` exit 1,
// "Determinism failed to run: page.evaluate: Target page, context or browser has been closed". The take of one whole
// hand is 6,840 ticks and 112,307,356 characters, and the command handed it out of the page and in again in one piece.
// Here a made-up page stands for the browser's: it closes when more than its limit is handed across in one call.
// The old way closes it; the new way reads every character, hashes it here, and never hands more than a piece.
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { PIECE, loadKeptTake, makeTakeInPage, sameTakes } from "../tools/lib/takepieces.mjs";

const LIMIT = 1000;
const g = globalThis as unknown as { window?: unknown };
afterEach(() => void delete g.window);

/** A page whose calls run here, and which closes when a call hands more than LIMIT characters in or out. */
const fakePage = (text: string) => {
  const loaded: string[] = [];
  let largest = 0;
  const win = {
    vrPoker: {
      makeTake: async (inputs: { preset: string; seed: number }) => ({ text: `${inputs.preset}|${inputs.seed}|${text}`, sha256: "the page's own hash", ticks: 7, bytes: text.length + inputs.preset.length + String(inputs.seed).length + 2 }),
      loadTake: async (t: string) => void loaded.push(t),
    },
  };
  const across = (value: unknown) => {
    const n = value === undefined ? 0 : JSON.stringify(value).length;
    largest = Math.max(largest, n);
    if (n > LIMIT) throw new Error("page.evaluate: Target page, context or browser has been closed");
  };
  return {
    loaded,
    largest: () => largest,
    evaluate: async (fn: (arg: unknown) => unknown, arg?: unknown) => {
      across(arg);
      g.window = win;
      const out = await fn(arg);
      across(out);
      return out;
    },
  };
};

const long = Array.from({ length: 900 }, (_, i) => `row ${i} é`).join("\n"); // far over the limit, with a letter of two bytes

describe("a take too large to hand across in one piece", () => {
  it("the old way, the whole text out of the page and in again, closes the page", async () => {
    const page = fakePage(long);
    await expect(page.evaluate(() => (g.window as { vrPoker: { makeTake(i: unknown): unknown } }).vrPoker.makeTake({ preset: "hand.whole", seed: 1987 }))).rejects.toThrow(/has been closed/);
  });
  it("is made and kept in the page, read whole in pieces no larger than asked, and hashed here", async () => {
    const page = fakePage(long);
    const take = await makeTakeInPage(page, { preset: "hand.whole", seed: 1987 }, 256);
    const whole = `hand.whole|1987|${long}`;
    expect(take.characters).toBe(whole.length);
    expect(take.read).toBe(whole.length);
    expect(take.textSha256).toBe(createHash("sha256").update(whole, "utf8").digest("hex"));
    expect(take.sha256).toBe("the page's own hash");
    expect(take.ticks).toBe(7);
    expect(page.largest()).toBeLessThanOrEqual(LIMIT);
    await loadKeptTake(page);
    expect(page.loaded).toEqual([whole]);
    expect(page.largest()).toBeLessThanOrEqual(LIMIT);
    expect(PIECE).toBeLessThanOrEqual(8 * 1024 * 1024);
  });
  it("two takes are the same only when every character of both was read and both hashes agree", async () => {
    const one = await makeTakeInPage(fakePage(long), { preset: "p", seed: 1 }, 256);
    const two = await makeTakeInPage(fakePage(long), { preset: "p", seed: 1 }, 256);
    const other = await makeTakeInPage(fakePage(long.replace("row 450", "row 45O")), { preset: "p", seed: 1 }, 256);
    expect(sameTakes(one, two)).toBe(true);
    expect(sameTakes(one, other)).toBe(false);
    expect(sameTakes(one, { ...two, read: two.read - 1 })).toBe(false);
    expect(sameTakes(one, { ...two, sha256: "another" })).toBe(false);
    expect(sameTakes({ ...one, characters: 0, read: 0 }, { ...two, characters: 0, read: 0 })).toBe(false);
  });
});
