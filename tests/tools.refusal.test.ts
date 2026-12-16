// The reckoning of tools/refusal.mjs (a headset session the browser refuses), with no browser.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { copy } from "../src/copy";
import { HEADSET_MODE } from "../src/core/headset";
// @ts-expect-error a plain module of tools/
import { REFUSALS, refusingXr, faultsOf, linesOf } from "../tools/lib/refusal-plan.mjs";

const want = { sentence: copy.seated.noSession, mode: HEADSET_MODE };
const good = { error: "NotAllowedError", asked: [{ mode: HEADSET_MODE, required: ["local-floor"], optional: ["hand-tracking"] }], seated: true, said: copy.seated.noSession, links: [], buttons: [], tookGlass: true, pageErrors: [], coverPercent: 3 };

describe("a refused headset session", () => {
  it("no fault: one session asked for, seated, the game's own sentence, no link, the mouse hand takes the glass", () => {
    expect(faultsOf(good, want)).toEqual([]);
    expect(linesOf(good, want, []).at(-1)).toMatch(/MEASURED with a stand-in navigator\.xr.*NOT MEASURED\.$/);
  });
  it("each thing that can go wrong is a fault of its own", () => {
    expect(faultsOf({ ...good, asked: [] }, want)).toHaveLength(1);
    expect(faultsOf({ ...good, asked: [{ mode: "inline", required: [], optional: [] }] }, want)).toHaveLength(1);
    expect(faultsOf({ ...good, seated: false }, want)).toHaveLength(1);
    expect(faultsOf({ ...good, said: "" }, want)).toHaveLength(1);
    expect(faultsOf({ ...good, links: [{ text: "Open in a new tab", href: "https://example.com" }] }, want)[0]).toMatch(/shows a link/);
    expect(faultsOf({ ...good, tookGlass: false }, want)).toHaveLength(1);
    expect(faultsOf({ ...good, pageErrors: ["TypeError: x"] }, want)).toHaveLength(1);
  });
  it("a read with faults never prints the MEASURED line, and always says a real headset is NOT MEASURED", () => {
    const faults = faultsOf({ ...good, said: "" }, want);
    const lines = linesOf({ ...good, said: "" }, want, faults);
    expect(lines.some((l: string) => l.startsWith("FAIL: "))).toBe(true);
    expect(lines.at(-1)).toMatch(/1 fault\. A real headset's refusal is NOT MEASURED\.$/);
  });
  it("the stand-in says a headset is there, refuses with the name asked, and keeps what was asked", async () => {
    for (const name of REFUSALS) {
      const win: { __xrAsked?: unknown[] } = {};
      class Navigator {}
      class DOMException extends Error {
        constructor(message: string, public name: string) {
          super(message);
        }
      }
      new Function("window", "Navigator", "DOMException", refusingXr(name))(win, Navigator, DOMException);
      const xr = (new Navigator() as unknown as { xr: { isSessionSupported(m: string): Promise<boolean>; requestSession(m: string, i: unknown): Promise<unknown> } }).xr;
      expect(await xr.isSessionSupported("immersive-vr")).toBe(true);
      expect(await xr.isSessionSupported("immersive-ar")).toBe(false);
      await expect(xr.requestSession("immersive-vr", { requiredFeatures: ["local-floor"] })).rejects.toMatchObject({ name });
      expect(win.__xrAsked).toEqual([{ mode: "immersive-vr", required: ["local-floor"], optional: [] }]);
    }
  });
  it("the game's sentence offers no address and no link of its own", () => {
    expect(copy.seated.noSession).not.toMatch(/https?:|www\.|<a\b/);
    expect(readFileSync(new URL("../src/ui/page/page.ts", import.meta.url), "utf8")).not.toMatch(/window\.open|target: *"_blank"|target="_blank"/);
  });
});
