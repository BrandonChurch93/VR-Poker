import { describe, expect, it } from "vitest";
import { stillAndSeenOf, workersOf } from "../tools/clip.mjs";

describe("tools/clip.mjs capture-path helpers (B8253)", () => {
  it("workersOf defaults to 1, caps at renderProcessesPerMachine, and rejects invalid values", () => {
    expect(workersOf(null, 2)).toBe(1);
    expect(workersOf(undefined, 2)).toBe(1);
    expect(workersOf(1, 2)).toBe(1);
    expect(workersOf(2, 2)).toBe(2);
    expect(workersOf(4, 2)).toBe(2);
    expect(workersOf(2, 1)).toBe(1);
    expect(() => workersOf(0, 2)).toThrow(/--workers/);
    expect(() => workersOf(-1, 2)).toThrow(/--workers/);
    expect(() => workersOf(1.5, 2)).toThrow(/--workers/);
  });

  it("stillAndSeenOf reads still() + info() + state() in a single page.evaluate round-trip", async () => {
    let evaluateCalls = 0;
    const fakePage = {
      async evaluate(fn, args) {
        evaluateCalls++;
        const prevWindow = globalThis.window;
        globalThis.window = {
          vrPoker: {
            still: (view, i) => `data:image/png;base64,${view}:${i}`,
            info: () => ({
              mouths: { sal: 0.25 },
              plates: 1,
              plateBoxes: [{ speaker: "sal", inside: 1 }],
              standInUnits: ["table"],
              captions: true,
            }),
            state: () => ({
              tick: 42,
              talk: { speaking: [{ lineId: "L1", speaker: "sal", startTick: 10, endTick: 60 }] },
              ui: { captions: [{ place: [0, 1, 0], lineId: "L1", speaker: "sal", text: "Deal.", fromTick: 10 }] },
            }),
          },
        };
        try {
          return fn(args);
        } finally {
          if (prevWindow === undefined) delete globalThis.window;
          else globalThis.window = prevWindow;
        }
      },
    };

    const r1 = await stillAndSeenOf(fakePage, "eyes", 7, { readMeta: false });
    expect(evaluateCalls).toBe(1);
    expect(r1.dataUrl).toBe("data:image/png;base64,eyes:7");
    expect(r1.seenNow.mouths).toEqual({ sal: 0.25 });
    expect(r1.seenNow.plates).toBe(1);
    expect(r1.seenNow.speaking).toBe(1);
    expect(r1.seenNow.speakers).toEqual(["sal"]);
    expect(r1.seenNow.hung).toEqual([{ lineId: "L1", speaker: "sal", text: "Deal.", fromTick: 10 }]);
    expect(r1.seenNow.tick).toBe(42);
    expect(r1.meta).toBeNull();

    const r2 = await stillAndSeenOf(fakePage, "eyes", 0, { readMeta: true });
    expect(evaluateCalls).toBe(2);
    expect(r2.meta).toEqual({ standIns: ["table"], captions: true });
  });

  it("stillAndSeenOf formats frame draw errors identically to stillOf", async () => {
    const failingPage = {
      async evaluate() {
        throw new Error("WebGL context lost\nstack");
      },
    };
    await expect(stillAndSeenOf(failingPage, "eyes", 19)).rejects.toThrow(
      "frame 19 is not drawn and no file is written for it: WebGL context lost",
    );
  });
});
