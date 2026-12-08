// B2089 (3): Player's hands and cuffs from the seat (`hand.before-draw`, seed 1987, frame 30, eyes view)
// measured on both tiers with `pipeline/look/bench/hands_tools/skin_measure.py` against a `/tmp` copy of H5.
// Bars:
//   - each channel of the right hand's skin median within 12 of H5's right hand median
//   - at most 25% of the right hand's skin pixels over 240 in red
//   - the cuffs' luma median within 12 of H5's right cuff luma median
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const FILM_RECORD_PATH = resolve(process.cwd(), "pipeline/look/film-lab-record.json");
const RECORD_SCRIPT = "node tools/record-film-lab.mjs";
const HAND_FILM_INPUTS = [
  "public/models/hands/left-hand.film.glb",
  "public/models/hands/right-hand.film.glb",
  "public/models/room/room.film.glb",
  "public/models/table/table.film.glb",
  "config/look.json",
  "src/world/lights.ts",
  "src/world/look.ts",
  "src/world/materials.ts",
  "src/hands/built.ts",
  "src/hands/sleeve.ts",
  // B2583 (2): a change of the film focus (src/capture/focus.ts) asks for a new record.
  "src/capture/focus.ts",
] as const;

interface FilmHandRecord {
  sha256: Record<string, string>;
  handSkinSeat: {
    film: Record<string, MeasureRow | null>;
  };
}

const sha256File = (relPath: string): string =>
  createHash("sha256").update(readFileSync(resolve(process.cwd(), relPath))).digest("hex");

const readFilmRecord = (): FilmHandRecord => {
  if (!existsSync(FILM_RECORD_PATH)) {
    throw new Error(`Missing film Lab record pipeline/look/film-lab-record.json; run: ${RECORD_SCRIPT}`);
  }
  return JSON.parse(readFileSync(FILM_RECORD_PATH, "utf8")) as FilmHandRecord;
};

interface MeasureRow {
  pixels: number;
  median: [number, number, number];
  over240RedPercent: number;
  saturation: number;
  luma5_50_95: [number, number, number];
  lumaSpread: number;
}

const SKIN_TOOL = resolve(process.cwd(), "pipeline/look/bench/hands_tools/skin_measure.py");
const H5_APPROVED = resolve(process.cwd(), "references/approved/VR Poker - R5 H5 - 2720x1530.png");

// Normalized boxes from pipeline/look/bench/hands_tools/skin_measure.py:
const SEAT_BOXES = {
  left_hand: "0.335,0.80,0.44,0.95",
  right_hand: "0.565,0.80,0.665,0.95",
  cuffs: "0.28,0.90,0.72,1.0",
} as const;

const H5_BOXES = {
  right_hand: "0.55,0.74,0.75,0.95",
  right_cuff: "0.72,0.76,1.0,1.0",
} as const;

const runSkinMeasure = (specs: readonly string[]): Record<string, MeasureRow | null> => {
  const stdout = execFileSync("python3", [SKIN_TOOL, ...specs], { encoding: "utf8" });
  const out: Record<string, MeasureRow | null> = {};
  for (const line of stdout.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const sp = line.indexOf(" ");
    const name = line.slice(0, sp);
    out[name] = JSON.parse(line.slice(sp + 1)) as MeasureRow | null;
  }
  return out;
};

interface Page {
  route: (
    url: string,
    handler: (route: {
      fetch: () => Promise<{ text: () => Promise<string> }>;
      fulfill: (o: Record<string, unknown>) => Promise<void>;
    }) => Promise<void>,
  ) => Promise<void>;
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
  setViewportSize: (s: { width: number; height: number }) => Promise<void>;
}

describe("B2089 (3) player hand skin and cuffs from the seat vs H5", () => {
  let workDir = "";
  let h5Copy = "";
  let h5: { right_hand: MeasureRow; right_cuff: MeasureRow } | null = null;
  let srv: ChildProcess | null = null;
  let served: { address: string; close: () => Promise<void> } | null = null;
  let browser: { close: () => Promise<void> } | null = null;
  let page: Page | null = null;

  beforeAll(async () => {
    workDir = mkdtempSync(join(tmpdir(), "b2089-hand-skin-"));
    h5Copy = join(workDir, "h5_copy.png");
    copyFileSync(H5_APPROVED, h5Copy);
    const h5Res = runSkinMeasure([
      `${h5Copy}|right_hand|${H5_BOXES.right_hand}|skin`,
      `${h5Copy}|right_cuff|${H5_BOXES.right_cuff}|cuff`,
    ]);
    if (!h5Res.right_hand || !h5Res.right_cuff) {
      throw new Error("H5 copy measurement returned null");
    }
    h5 = { right_hand: h5Res.right_hand, right_cuff: h5Res.right_cuff };

    const port = 4830 + Math.floor(Math.random() * 150);
    srv = spawn(
      resolve(process.cwd(), "node_modules/.bin/vite"),
      ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
      { cwd: process.cwd(), stdio: "ignore", detached: true },
    );
    let ready = false;
    for (let i = 0; i < 150; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/`);
        if (r.ok) {
          ready = true;
          break;
        }
      } catch {
        // waiting for Vite dev server
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!ready) throw new Error(`Vite server did not start on port ${port}`);
    served = {
      address: `http://127.0.0.1:${port}/`,
      close: async () => {
        if (srv?.pid) {
          try {
            process.kill(-srv.pid);
          } catch {
            // already exited
          }
        }
      },
    };
    const launched = (await launch({ width: 1280, height: 720 })) as {
      browser: { close: () => Promise<void> };
      page: Page;
    };
    browser = launched.browser;
    page = launched.page;
    await page.route("**/src/world/lights.ts*", async (route) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      await route.fulfill({ response: resp, body });
    });
  }, 60_000);

  afterAll(async () => {
    await page?.goto("about:blank").catch(() => {});
    await browser?.close().catch(() => {});
    await served?.close().catch(() => {});
    if (workDir) rmSync(workDir, { recursive: true, force: true });
  });

  const captureSeat = async (tier: "rough" | "film"): Promise<Record<string, MeasureRow | null>> => {
    if (!page || !served) throw new Error("browser or site not ready");
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(
      `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });
    const { dataUrl, cuffMaskUrl } = await page.evaluate(async () => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const win = window as any;
      const api = win.vrPoker;
      await api.ready;
      api.step(30);
      const frameUrl: string = api.still("eyes");
      // B3999 (1): GPU sleeve/cuff mark pass (left_denim_cuff / right_denim_cuff on film, _part == 1 on rough)
      const root = win.__WORLD_ROOT;
      const T = win.__THREE_REF;
      const saved: Array<{ o: any; mat: any; origColor?: any; restoreColor?: boolean }> = [];
      const whiteMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const blackMat = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
      const vcolMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      root.traverse((o: any) => {
        if (!o.isMesh) return;
        let p = o;
        let isPlayerHand = false;
        while (p) {
          if (p.name === "hands.built.left" || p.name === "hands.built.right") {
            isPlayerHand = true;
            break;
          }
          p = p.parent;
        }
        if (!isPlayerHand) {
          saved.push({ o, mat: o.material });
          o.material = blackMat;
          return;
        }
        const partAttr = o.geometry?.getAttribute?.("_part");
        if (o.name === "left_denim_cuff" || o.name === "right_denim_cuff") {
          saved.push({ o, mat: o.material });
          o.material = whiteMat;
        } else if (partAttr) {
          const origColor = o.geometry.getAttribute("color");
          const arr = new Float32Array(partAttr.count * 3);
          for (let i = 0; i < partAttr.count; i++) {
            const v = Math.round(partAttr.getX(i)) === 1 ? 1 : 0;
            arr[i * 3] = v;
            arr[i * 3 + 1] = v;
            arr[i * 3 + 2] = v;
          }
          o.geometry.setAttribute("color", new T.BufferAttribute(arr, 3));
          saved.push({ o, mat: o.material, origColor, restoreColor: true });
          o.material = vcolMat;
        } else {
          saved.push({ o, mat: o.material });
          o.material = blackMat;
        }
      });
      const maskUrl: string = api.still("eyes");
      for (const s of saved) {
        s.o.material = s.mat;
        if (s.restoreColor) {
          if (s.origColor) s.o.geometry.setAttribute("color", s.origColor);
          else s.o.geometry.deleteAttribute("color");
        }
      }
      whiteMat.dispose();
      blackMat.dispose();
      vcolMat.dispose();
      return { dataUrl: frameUrl, cuffMaskUrl: maskUrl };
    }, null);
    const pngPath = join(workDir, `seat_${tier}.png`);
    const maskPath = join(workDir, `seat_${tier}_cuff_mask.png`);
    writeFileSync(pngPath, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
    writeFileSync(maskPath, Buffer.from(cuffMaskUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
    return runSkinMeasure([
      `${pngPath}|left_hand|${SEAT_BOXES.left_hand}|skin`,
      `${pngPath}|right_hand|${SEAT_BOXES.right_hand}|skin`,
      `${pngPath}|cuffs|${SEAT_BOXES.cuffs}|cuff|${maskPath}`,
    ]);
  };

  it("film hand-skin record matches current film assets and light settings", () => {
    const rec = readFilmRecord();
    for (const relPath of HAND_FILM_INPUTS) {
      const actual = sha256File(relPath);
      const recorded = rec.sha256?.[relPath];
      expect(
        recorded,
        `Film hand-skin record sha256 mismatch for ${relPath} (recorded=${recorded ?? "missing"}, tree=${actual}); run: ${RECORD_SCRIPT}`,
      ).toBe(actual);
    }
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps player right hand skin and cuffs within H5 bars on ${tier} from the seat`,
      async () => {
        if (!h5) throw new Error("H5 baseline not loaded");
        const m = tier === "film" ? readFilmRecord().handSkinSeat.film : await captureSeat(tier);
        const rh = m.right_hand;
        const cuffs = m.cuffs;
        expect(rh, `${tier} right_hand skin pixels missing`).not.toBeNull();
        expect(cuffs, `${tier} cuffs denim pixels missing`).not.toBeNull();

        console.log(
          `[B2089 ${tier}] right_hand=${JSON.stringify(rh)} left_hand=${JSON.stringify(m.left_hand)} cuffs=${JSON.stringify(cuffs)} | H5 right_hand=${JSON.stringify(h5.right_hand)} H5 right_cuff=${JSON.stringify(h5.right_cuff)}`,
        );

        for (let c = 0; c < 3; c++) {
          const d = Math.abs(rh!.median[c]! - h5.right_hand.median[c]!);
          expect(
            d,
            `${tier} right_hand median[${c}]=${rh!.median[c]} vs H5=${h5.right_hand.median[c]} (delta=${d}, bar <= 12)`,
          ).toBeLessThanOrEqual(12);
        }
        expect(
          rh!.over240RedPercent,
          `${tier} right_hand over240RedPercent=${rh!.over240RedPercent}% (bar <= 25%)`,
        ).toBeLessThanOrEqual(25);

        const cuffLumaDelta = Math.abs(cuffs!.luma5_50_95[1] - h5.right_cuff.luma5_50_95[1]);
        expect(
          cuffLumaDelta,
          `${tier} cuffs luma50=${cuffs!.luma5_50_95[1]} vs H5=${h5.right_cuff.luma5_50_95[1]} (delta=${cuffLumaDelta}, bar <= 12)`,
        ).toBeLessThanOrEqual(12);
      },
      120_000,
    );
  }
});
