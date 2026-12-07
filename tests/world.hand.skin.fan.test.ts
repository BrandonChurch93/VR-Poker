// B2140 (3)-(4): Player's raised fan hand and cuff from the seat (live-play fan hold on `hand.before-draw`,
// seed 1987, eyes view) measured on both tiers with the same pixel rule as H5's raised hand, resting hand,
// and sleeve (read from a /tmp copy of H5):
//   - Skin: R > G > B, R - B > 50, lum > 70 (lum = 0.299 R + 0.587 G + 0.114 B)
//   - Denim cuff/sleeve: B - R > 10, B > 40
// Bars (B2140 (3)):
//   - the two hands of one picture within 20 lum (H5 holds 12-17)
//   - the raised hand within 20 lum of H5's raised hand
//   - the raised cuff within 20 lum of H5's sleeve
// Reported beside it (B2140 (4), no bar): raised hand 10th-90th percentile lum spread vs H5 (~110).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

interface LumRow {
  px: number;
  meanRgb: [number, number, number];
  meanLum: number;
  p10: number;
  p50: number;
  p90: number;
  p90_p10: number;
}

const H5_REF = resolve(process.cwd(), "references/approved/VR Poker - R5 H5 - 2720x1530.png");
const MOUSE_KEYS = JSON.parse(readFileSync(resolve(process.cwd(), "src/hands/mouse-keys.json"), "utf8")) as {
  keys: Array<{ do: string; codes: string[] }>;
};
const TURN_KEY = MOUSE_KEYS.keys.find((k) => k.do === "turn")!.codes[0]!;

const MEASURE_PY = `
import json, sys
import numpy as np
from PIL import Image

def read_box(path, box, kind):
    if "references/approved" in path:
        raise SystemExit("approved picture must be read from /tmp copy")
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    h, w, _ = im.shape
    x0, y0, x1, y1 = [int(v) for v in (box[0]*w, box[1]*h, box[2]*w, box[3]*h)]
    c = im[y0:y1, x0:x1].reshape(-1, 3)
    r, g, b = c[:, 0], c[:, 1], c[:, 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    m = ((r > g) & (g > b) & ((r - b) > 50) & (lum > 70)) if kind == "skin" else (((b - r) > 10) & (b > 40))
    s = c[m]
    l = lum[m]
    if len(s) == 0:
        return None
    p10, p50, p90 = np.percentile(l, [10, 50, 90])
    return {
        "px": int(len(s)),
        "meanRgb": [round(float(v), 1) for v in s.mean(0)],
        "meanLum": round(float(l.mean()), 1),
        "p10": round(float(p10), 1),
        "p50": round(float(p50), 1),
        "p90": round(float(p90), 1),
        "p90_p10": round(float(p90 - p10), 1),
    }

out = {}
for spec in sys.argv[1:]:
    path, name, box, kind = spec.split("|")
    out[name] = read_box(path, [float(v) for v in box.split(",")], kind)
print(json.dumps(out))
`;

const runMeasure = (specs: readonly string[]): Record<string, LumRow | null> => {
  const stdout = execFileSync("python3", ["-c", MEASURE_PY, ...specs], { encoding: "utf8" });
  return JSON.parse(stdout.trim()) as Record<string, LumRow | null>;
};

interface Page {
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
  setViewportSize: (s: { width: number; height: number }) => Promise<void>;
}

describe("B2140 (3)-(4) player raised fan hand and cuff light from the seat vs H5", () => {
  let workDir = "";
  let h5Copy = "";
  let h5: { raised: LumRow; rest: LumRow; sleeve: LumRow } | null = null;
  let served: { address: string; close: () => Promise<void> } | null = null;
  let browser: { close: () => Promise<void>; process?: () => { kill: (sig?: string) => void } | null } | null = null;
  let page: Page | null = null;

  beforeAll(async () => {
    workDir = mkdtempSync(join(tmpdir(), "b2140-hand-fan-"));
    h5Copy = join(workDir, "h5_copy.png");
    copyFileSync(H5_REF, h5Copy);
    const ref = runMeasure([
      `${h5Copy}|raised|0.19,0.72,0.295,0.93|skin`,
      `${h5Copy}|rest|0.55,0.74,0.745,0.95|skin`,
      `${h5Copy}|sleeve|0.72,0.75,1.0,1.0|cuff`,
    ]);
    if (!ref.raised || !ref.rest || !ref.sleeve) throw new Error("H5 reference boxes missing");
    h5 = { raised: ref.raised, rest: ref.rest, sleeve: ref.sleeve };

    const site = (await frozenSite()) as { dir: string; publicDir: string };
    served = await serveDirs([site.dir, site.publicDir]);
    const launched = (await launch({ width: 640, height: 360, frameLimit: true })) as {
      browser: { close: () => Promise<void>; process?: () => { kill: (sig?: string) => void } | null };
      page: Page;
    };
    browser = launched.browser;
    page = launched.page;
  }, 60_000);

  afterAll(async () => {
    if (browser) {
      await Promise.race([
        browser.close().catch(() => {}),
        new Promise<void>((r) =>
          setTimeout(() => {
            browser?.process?.()?.kill("SIGKILL");
            r();
          }, 5000),
        ),
      ]);
    }
    await served?.close().catch(() => {});
    if (workDir) rmSync(workDir, { recursive: true, force: true });
  }, 30_000);

  const captureFan = async (tier: "rough" | "film") => {
    if (!page || !served) throw new Error("browser or site not ready");
    await page.goto("about:blank").catch(() => {});
    await page.setViewportSize({ width: 640, height: 360 });
    await page.goto(
      `${served.address}?mode=live&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=360`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });
    const res = await page.evaluate(async (turnKey: string) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const v = (window as any).vrPoker;
      await v.ready;
      window.requestAnimationFrame = () => 0;
      v.sit();
      const settle = (most: number) => {
        let last: number[] | null = null;
        for (let ticks = 0; ticks < most; ticks++) {
          const w = v.step(1);
          const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
          const still = last !== null && now.every((n: number, i: number) => Math.abs(n - last![i]!) < 1e-6);
          last = now;
          if (ticks > 60 && still) break;
        }
      };
      const tap = (code: string) => {
        v.mouse({ type: "key", code, down: true });
        v.step(3);
        v.mouse({ type: "key", code, down: false });
      };
      settle(400);
      const list = v.state().things.list as Array<{
        kind: string;
        data?: { seat?: string };
        where: string;
        heldBy: string | null;
        p: [number, number, number];
      }>;
      const his = list
        .filter((t) => t.kind === "card" && t.data?.seat === "You" && t.where === "table" && t.heldBy === null)
        .sort((p, q) => p.p[0] - q.p[0]);
      if (his.length < 5) throw new Error("player's five cards not on table");
      const xy = v.mouseAt(his[2]!.p);
      v.mouse({ type: "move", x: xy[0], y: xy[1] });
      settle(400);
      v.mouse({ type: "down" });
      let heldAt = -1;
      for (let i = 1; i <= 300 && heldAt < 0; i++) {
        const w = v.step(1);
        if (w.hands.left.holds === "fan.You" || w.hands.right.holds === "fan.You") heldAt = i;
      }
      if (heldAt < 0) throw new Error("hand did not pick up fan.You");
      tap(turnKey);
      settle(300);
      return v.still("eyes") as string;
    }, TURN_KEY);

    const pngPath = join(workDir, `fan_${tier}.png`);
    writeFileSync(pngPath, Buffer.from(res.replace(/^data:image\/png;base64,/, ""), "base64"));
    return runMeasure([
      `${pngPath}|left_hand|0.31,0.84,0.45,1.0|skin`,
      `${pngPath}|raised_hand|0.70,0.71,0.92,1.0|skin`,
      `${pngPath}|raised_cuff|0.85,0.78,1.0,1.0|cuff`,
    ]);
  };

  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps raised fan hand and cuff light within B2140 (3) bars on ${tier} from the seat`,
      async () => {
        const m = await captureFan(tier);
        expect(m.left_hand, `${tier} left_hand missing`).not.toBeNull();
        expect(m.raised_hand, `${tier} raised_hand missing`).not.toBeNull();
        expect(m.raised_cuff, `${tier} raised_cuff missing`).not.toBeNull();
        const lh = m.left_hand!;
        const rh = m.raised_hand!;
        const rc = m.raised_cuff!;
        const ref = h5!;
        const handsGap = Math.abs(lh.meanLum - rh.meanLum);
        const raisedVsH5 = Math.abs(rh.meanLum - ref.raised.meanLum);
        const cuffVsH5 = Math.abs(rc.meanLum - ref.sleeve.meanLum);
        console.log(
          `[B2140 fan ${tier}] left=${JSON.stringify(lh)} raised=${JSON.stringify(rh)} cuff=${JSON.stringify(rc)} | ` +
            `H5 raised=${ref.raised.meanLum} (p90-p10=${ref.raised.p90_p10}) rest=${ref.rest.meanLum} sleeve=${ref.sleeve.meanLum} | ` +
            `gaps: hands=${handsGap.toFixed(1)} raisedVsH5=${raisedVsH5.toFixed(1)} cuffVsH5=${cuffVsH5.toFixed(1)} raisedSpread=${rh.p90_p10}`,
        );
        expect(handsGap, `${tier} two hands gap=${handsGap.toFixed(1)} lum (bar <= 20)`).toBeLessThanOrEqual(20);
        expect(raisedVsH5, `${tier} raised hand vs H5=${raisedVsH5.toFixed(1)} lum (bar <= 20)`).toBeLessThanOrEqual(20);
        expect(cuffVsH5, `${tier} raised cuff vs H5=${cuffVsH5.toFixed(1)} lum (bar <= 20)`).toBeLessThanOrEqual(20);
      },
      120_000,
    );
  }
});
