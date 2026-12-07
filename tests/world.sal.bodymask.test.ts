// B1515 (3): Sal's rough body (sal_clay_skin) must mask its in-shader skin grade to skin pixels only
// (0 extra draws), keeping his wine tie, cream shirt, and vest within 6 Lab of film at rest from the seat
// while keeping his hand skin's Lab within 1.0 of its graded rough baseline.
//
// B1984 (4) / B1998 (2) / B2021 (2): the file as six rows that share one built site and one browser, so
// that each drawn row ends under half its limit:
//   0. the sound list is on the disk. A tree without public/audio plays hand.ante on other ticks (the voices'
//      lengths are then guessed), which moved the right hand's box by 1.275 Lab on one machine against 0.010
//      on a whole tree (MEASURED Dec 6, 2026, B2021 (1)). Without the list every drawn row stops with one
//      plain line and gives no number.
//   1. the shader's gate (no drawing).
//   2. hands: the shipped rough against the same rough with the mask taken out of the shader (the grade laid
//      on everything, which is the "graded rough baseline" itself, drawn here and not remembered), and against
//      the kept numbers of the baseline as before.
//   3. the middle camera: a 320x180 page whose camera stands at the eyes, looks the eyes' way and takes in
//      the middle quarter of their view (each way) draws the same px as the middle 320x180 of the 1280x720
//      picture. Read here on rough at each run, since row 4 leans on it for film.
//   4. cloth: rough against film, in the same boxes and at the same px size as before. The rough picture is
//      row 2's own 1280x720 still; film is drawn on a 320x180 page by the middle camera of row 3, and each
//      box is moved by (-480, -270). No picture is made small, so no box takes in its neighbour's cloth.
//      The film's agreement is read ONCE, by a probe and not by this file, at hand.ante's tick 2 (seed 42),
//      MEASURED Dec 6, 2026 on b28682d3's tree (4 cores, SwiftShader): the middle page against the middle
//      320x180 of a whole 1280x720 film still: a mean of 0.014 of 255 a channel over all 57,600 px, the
//      largest 10; the three boxes 0.00 Lab apart; the whole still drawn in 78.77 s, the middle one in
//      17.42 s. At another tick or preset it is UNKNOWN (the free camera draws with look.lens, the eyes with
//      lensForEyes: src/capture/api.ts, drawGame); row 3 holds the camera itself at each run, on rough only.
//   5. B1913 (2) / B1915 (3): the rough grade on against off, as before.
// No bar is changed: 6.0 for the cloth, 1.0 for the hands, 1.0 and > 1.0 for the grade. No limit is changed.
// Two pages are never drawn at once: the software GPU takes every core for one page.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { FrameInfo } from "../src/core/world";
import { buildLights, type LightsNow } from "../src/world";
import { gameViews } from "../src/capture/views";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Lab = [number, number, number];
type Box = readonly [number, number, number, number];
type Boxes = Record<string, Box>;

const labDist = (a: Lab, b: Lab): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lab3 = (v: Lab): string => `[${v.map((x) => x.toFixed(2)).join(", ")}]`;

// 1280x720 seat `eyes` crops on hand.ante (seed 42):
const BOXES = {
  tie: [632, 362, 650, 384] as const,
  shirt: [620, 356, 629, 368] as const,
  vest: [604, 360, 622, 390] as const,
  handL: [556, 362, 590, 380] as const,
  handR: [716, 376, 740, 394] as const,
};
// The middle camera: a page of 320x180 that draws the middle of the 1280x720 picture px for px. The upright
// angle is the one whose tangent is a quarter of the eyes' (70 degrees: config/showcase.json, formats.
// seatFovDegrees), and a box of the whole picture lies on it moved by (-480, -270).
const WHOLE = { w: 1280, h: 720 } as const;
const MIDDLE = { w: 320, h: 180, x: 480, y: 270 } as const;
const EYES_FOV_DEGREES = 70;
const MIDDLE_FOV_DEGREES = (2 * Math.atan((Math.tan((EYES_FOV_DEGREES * Math.PI) / 360) * MIDDLE.h) / WHOLE.h) * 180) / Math.PI;
// The way the eyes look at the table: the seat's first view (src/scenes/room/views.ts through src/capture/views.ts).
const EYES_WAY: [number, number, number] = [
  gameViews["room.v1"]!.aim[0] - gameViews["room.v1"]!.from[0],
  gameViews["room.v1"]!.aim[1] - gameViews["room.v1"]!.from[1],
  gameViews["room.v1"]!.aim[2] - gameViews["room.v1"]!.from[2],
];
const inMiddle = (boxes: Boxes): Boxes =>
  Object.fromEntries(
    Object.entries(boxes).map(([k, [x0, y0, x1, y1]]) => {
      if (x0 < MIDDLE.x || y0 < MIDDLE.y || x1 > MIDDLE.x + MIDDLE.w || y1 > MIDDLE.y + MIDDLE.h) throw new Error(`box ${k} lies outside the middle ${MIDDLE.w}x${MIDDLE.h} of the picture`);
      return [k, [x0 - MIDDLE.x, y0 - MIDDLE.y, x1 - MIDDLE.x, y1 - MIDDLE.y] as const];
    }),
  );
const CLOTH_BOXES_WHOLE: Boxes = { tie: BOXES.tie, shirt: BOXES.shirt, vest: BOXES.vest };

// Graded rough hand baselines before B1515 (3) mask (1280x720, hand.ante, seed 42, seat eyes):
const BASELINE_ROUGH_HANDS: Record<"handL" | "handR", Lab> = {
  handL: [64.1, 29.55, 25.94],
  handR: [47.77, 30.18, 22.95],
};

// The mask's line in the shipped rough shader of Sal's body (src/world/lights.ts). Row 2 swaps it for the
// film's line in the page's script on its way to the browser, and fails if it found nothing to swap.
const ROUGH_MASK_LINE = /float bsMask = smoothstep\(0\.22, 0\.28, diffuseColor\.r\)[^";]+;/g;
const NO_MASK_LINE = "float bsMask = 1.0;";

const SOUND_LIST = "public/audio/manifest.json";
const HAS_SOUND = existsSync(resolve(process.cwd(), SOUND_LIST));
const NO_SOUND =
  `${SOUND_LIST} is not on the disk. This file draws the preset hand.ante, which plays on other ticks without the shipped sound (B2021 (1): 1.275 Lab on the right hand's box against 0.010 with it), so it gives no number here. Lay public/audio (the list and its files) in this tree and run it again.`;

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 42,
  tier,
  diagnostic: "none",
  captions: false,
});

const now = (): LightsNow => ({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] });

const compileFrag = (mat: THREE.MeshStandardMaterial): string => {
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <begin_vertex>\n#include <beginnormal_vertex>\n#include <worldpos_vertex>",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>",
  };
  mat.onBeforeCompile(shader as never, {} as never);
  return shader.fragmentShader;
};

// What the rows need of a page of tools/lib/browser.mjs (playwright's own types are not loaded here).
interface Route {
  fetch: () => Promise<{ text: () => Promise<string> }>;
  fulfill: (r: Record<string, unknown>) => Promise<void>;
}
interface Page {
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
  setViewportSize: (s: { width: number; height: number }) => Promise<void>;
  route: (glob: string, handler: (route: Route) => Promise<void>) => Promise<void>;
  unroute: (glob: string) => Promise<void>;
}

describe("B1515 (3) Sal rough body in-shader skin mask", () => {
  let served: { address: string; missing: string[]; close: () => Promise<void> } | null = null;
  let browser: { close: () => Promise<void> } | null = null;
  let page: Page | null = null;
  let where = "";
  // Row 2's shipped rough still at 1280x720 (a data URL), kept for row 3.
  let roughStill: string | null = null;

  beforeAll(async () => {
    if (!HAS_SOUND) return;
    const site = (await frozenSite()) as { dir: string; publicDir: string; sha256: string; seconds: number };
    served = await serveDirs([site.dir, site.publicDir]);
    const launched = (await launch({ width: 1280, height: 720 })) as { browser: { close: () => Promise<void> }; page: Page };
    browser = launched.browser;
    page = launched.page;
    let commit = "unknown";
    try {
      commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
    } catch {
      // a tree that is not a git checkout still draws; the line then says so
    }
    const renderer = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      const info = gl?.getExtension("WEBGL_debug_renderer_info");
      return gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "unknown";
    }, null);
    where = `commit=${commit} site=${site.sha256.slice(0, 12)} built in ${site.seconds.toFixed(1)} s renderer="${renderer}"`;
    console.log(`[bodymask] ${where}`);
  }, 60_000);

  afterAll(async () => {
    await page?.goto("about:blank").catch(() => {});
    await browser?.close().catch(() => {});
    await served?.close().catch(() => {});
  });

  /** The page a drawn row draws on; without the sound list the row stops here with the plain line. */
  const drawingPage = (): { page: Page; address: string } => {
    if (!HAS_SOUND) throw new Error(NO_SOUND);
    if (!page || !served) throw new Error("the built site or the browser did not start (see the hook's own failure above)");
    return { page, address: served.address };
  };

  /**
   * hand.ante (seed 42) two steps in, from the seat's eyes, as a data URL. With `middle` the page's camera
   * stands at the eyes and takes in only the middle of their view (MIDDLE above).
   */
  const anteStill = async (tier: "rough" | "film", w: number, h: number, middle = false): Promise<string> => {
    const { page: p, address } = drawingPage();
    await p.setViewportSize({ width: w, height: h });
    await p.goto(`${address}?mode=capture&preset=hand.ante&seed=42&tier=${tier}&w=${w}&h=${h}`, { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    return p.evaluate(
      async ({ way, fov }: { way: [number, number, number] | null; fov: number }) => {
        const api = (
          window as unknown as {
            vrPoker: {
              ready: Promise<void>;
              step: (n: number) => void;
              still: (cam: string) => string;
              state: () => { hands: { head: { p: [number, number, number] } } };
              setCamera: (place: [number, number, number] | null, aim?: [number, number, number], fov?: number) => unknown;
            };
          }
        ).vrPoker;
        await api.ready;
        api.step(2);
        if (way) {
          const p = api.state().hands.head.p;
          api.setCamera([p[0], p[1], p[2]], [p[0] + way[0], p[1] + way[1], p[2] + way[2]], fov);
        }
        return api.still("eyes");
      },
      { way: middle ? EYES_WAY : null, fov: MIDDLE_FOV_DEGREES },
    );
  };

  /** The mean Lab of each box of a still, the still first drawn `w` by `h` (its own size when they are 0). */
  const labOfBoxes = async (dataUrl: string, boxes: Boxes, w = 0, h = 0): Promise<Record<string, Lab>> => {
    const { page: p } = drawingPage();
    return p.evaluate(
      async ({ dataUrl, boxes, w, h }: { dataUrl: string; boxes: Boxes; w: number; h: number }) => {
        const img = new Image();
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej(new Error("img load failed"));
          img.src = dataUrl;
        });
        const c = document.createElement("canvas");
        c.width = w || img.width;
        c.height = h || img.height;
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const out: Record<string, [number, number, number]> = {};
        const srgbToLabPx = (r255: number, g255: number, b255: number): [number, number, number] => {
          const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          const r = lin(r255 / 255);
          const g = lin(g255 / 255);
          const b = lin(b255 / 255);
          const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
          const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
          const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
          const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
          const fx = f(x);
          const fy = f(y);
          const fz = f(z);
          return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
        };
        for (const [k, [x0, y0, x1, y1]] of Object.entries(boxes)) {
          const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
          let l = 0;
          let a = 0;
          let b = 0;
          const n = d.length / 4;
          for (let i = 0; i < d.length; i += 4) {
            const [pl, pa, pb] = srgbToLabPx(d[i]!, d[i + 1]!, d[i + 2]!);
            l += pl;
            a += pa;
            b += pb;
          }
          out[k] = [l / n, a / n, b / n];
        }
        return out;
      },
      { dataUrl, boxes, w, h },
    );
  };

  const took = (name: string, t0: number, limitMs: number): void => {
    const s = (performance.now() - t0) / 1000;
    console.log(`[bodymask] ${name}: ${s.toFixed(2)} s of ${limitMs / 1000} s (${((s * 1000 * 100) / limitMs).toFixed(1)}%)`);
  };

  it("B2021 (2): the shipped sound list is on the disk, so hand.ante plays on its own ticks", () => {
    expect(HAS_SOUND, NO_SOUND).toBe(true);
  });

  it("gates sal_clay_skin with a vertex-color skin mask on rough while keeping film unmasked", () => {
    const rootRough = new THREE.Group();
    const salRough = new THREE.MeshStandardMaterial({ name: "sal_clay_skin" });
    rootRough.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salRough));
    buildLights(rootRough, [0, 1.61, 0]).set(now(), frame("rough"));
    const roughFrag = compileFrag(salRough);
    expect(roughFrag).toContain("bsSkinMask");
    expect(roughFrag).not.toContain("float bsMask = 1.0;");
    expect(roughFrag).toContain("diffuseColor.r - diffuseColor.g");

    const rootFilm = new THREE.Group();
    const salFilm = new THREE.MeshStandardMaterial({ name: "sal_clay_skin" });
    rootFilm.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salFilm));
    buildLights(rootFilm, [0, 1.61, 0]).set(now(), frame("film"));
    const filmFrag = compileFrag(salFilm);
    expect(filmFrag).toContain("float bsMask = 1.0;");
  });

  it(
    "keeps Sal's rough hand skin within 1.0 Lab of its graded rough baseline (the same rough drawn with the mask taken out, and the kept numbers)",
    async () => {
      const t0 = performance.now();
      const { page: p } = drawingPage();
      roughStill = await anteStill("rough", 1280, 720);
      const shipped = await labOfBoxes(roughStill, BOXES);

      // The baseline, drawn: the same page with the mask's line swapped for the film's (the grade on all of
      // sal_clay_skin, as it was before B1515 (3)).
      let patched = 0;
      await p.route("**/*.js", async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(ROUGH_MASK_LINE, () => {
          patched++;
          return NO_MASK_LINE;
        });
        await route.fulfill({ response, body });
      });
      let unmasked: Record<string, Lab>;
      try {
        unmasked = await labOfBoxes(await anteStill("rough", 1280, 720), BOXES);
      } finally {
        await p.unroute("**/*.js");
      }
      expect(patched, "the mask's line was not found in the page's script; the baseline was not drawn without the mask").toBeGreaterThan(0);

      const handLShift = labDist(shipped.handL!, unmasked.handL!);
      const handRShift = labDist(shipped.handR!, unmasked.handR!);
      const handLKept = labDist(shipped.handL!, BASELINE_ROUGH_HANDS.handL);
      const handRKept = labDist(shipped.handR!, BASELINE_ROUGH_HANDS.handR);
      console.log(
        `[bodymask hands 1280x720 hand.ante seed 42] ${where} patched=${patched}\n` +
          `  shipped:  ${Object.entries(shipped).map(([k, v]) => `${k}=${lab3(v)}`).join(" ")}\n` +
          `  unmasked: ${Object.entries(unmasked).map(([k, v]) => `${k}=${lab3(v)}`).join(" ")}\n` +
          `  handLShift=${handLShift.toFixed(3)} handRShift=${handRShift.toFixed(3)} (shipped against unmasked, <= 1.0); against the kept numbers handL=${handLKept.toFixed(3)} handR=${handRKept.toFixed(3)} (<= 1.0)`,
      );
      took("hands", t0, 120_000);
      expect(handLShift, `handL shift=${handLShift.toFixed(2)}`).toBeLessThanOrEqual(1.0);
      expect(handRShift, `handR shift=${handRShift.toFixed(2)}`).toBeLessThanOrEqual(1.0);
      expect(handLKept, `handL shift against the kept baseline=${handLKept.toFixed(2)}`).toBeLessThanOrEqual(1.0);
      expect(handRKept, `handR shift against the kept baseline=${handRKept.toFixed(2)}`).toBeLessThanOrEqual(1.0);
    },
    120_000,
  );

  it(
    "the middle camera draws the middle 320x180 of the 1280x720 picture (rough; the cloth's row leans on it for film)",
    async () => {
      const t0 = performance.now();
      const reused = roughStill !== null;
      roughStill ??= await anteStill("rough", WHOLE.w, WHOLE.h);
      const whole = await labOfBoxes(roughStill, BOXES);
      const middle = await labOfBoxes(await anteStill("rough", MIDDLE.w, MIDDLE.h, true), inMiddle(BOXES));
      const apart = Object.fromEntries(Object.keys(BOXES).map((k) => [k, labDist(whole[k]!, middle[k]!)]));
      console.log(
        `[bodymask middle camera ${MIDDLE.w}x${MIDDLE.h} at ${MIDDLE_FOV_DEGREES.toFixed(3)} degrees, rough, hand.ante seed 42] ${where} whole still ${reused ? "of the hands' row" : "drawn here"}\n` +
          `  whole:  ${Object.entries(whole).map(([k, v]) => `${k}=${lab3(v)}`).join(" ")}\n` +
          `  middle: ${Object.entries(middle).map(([k, v]) => `${k}=${lab3(v)}`).join(" ")}\n` +
          `  apart:  ${Object.entries(apart).map(([k, v]) => `${k}=${v.toFixed(3)}`).join(" ")} (<= 0.1 Lab)`,
      );
      took("middle camera", t0, 120_000);
      for (const [k, v] of Object.entries(apart)) expect(v, `${k}: the middle camera's box is ${v.toFixed(3)} Lab from the whole picture's`).toBeLessThanOrEqual(0.1);
    },
    120_000,
  );

  it(
    "keeps Sal's rough tie, shirt, and vest within 6 Lab of film at rest",
    async () => {
      const t0 = performance.now();
      // Row 2's rough still when it ran in this process; drawn here when this row is run alone (-t).
      const reused = roughStill !== null;
      roughStill ??= await anteStill("rough", WHOLE.w, WHOLE.h);
      const filmStill = await anteStill("film", MIDDLE.w, MIDDLE.h, true);
      const roughLab = await labOfBoxes(roughStill, CLOTH_BOXES_WHOLE);
      const filmLab = await labOfBoxes(filmStill, inMiddle(CLOTH_BOXES_WHOLE));

      const tieDe = labDist(roughLab.tie!, filmLab.tie!);
      const shirtDe = labDist(roughLab.shirt!, filmLab.shirt!);
      const vestDe = labDist(roughLab.vest!, filmLab.vest!);
      console.log(
        `[bodymask cloth, rough ${WHOLE.w}x${WHOLE.h} against film's middle ${MIDDLE.w}x${MIDDLE.h} of it, hand.ante seed 42] ${where} rough still ${reused ? "of the hands' row" : "drawn here"}\n` +
          `  rough: ${Object.entries(roughLab).map(([k, v]) => `${k}=${lab3(v)}`).join(" ")}\n` +
          `  film:  ${Object.entries(filmLab).map(([k, v]) => `${k}=${lab3(v)}`).join(" ")}\n` +
          `  tieDe=${tieDe.toFixed(2)} shirtDe=${shirtDe.toFixed(2)} vestDe=${vestDe.toFixed(2)} (<= 6.0)`,
      );
      took("cloth", t0, 120_000);
      expect(tieDe, `tie dE=${tieDe.toFixed(2)}`).toBeLessThanOrEqual(6.0);
      expect(shirtDe, `shirt dE=${shirtDe.toFixed(2)}`).toBeLessThanOrEqual(6.0);
      expect(vestDe, `vest dE=${vestDe.toFixed(2)}`).toBeLessThanOrEqual(6.0);
    },
    120_000,
  );

  it(
    "B1913 (2) / B1915 (3): rough skin grade leaves Sal's collar, tie, vest, and jacket within 1.0 CIELAB (grade on vs off) while grading his face",
    async () => {
      const t0 = performance.now();
      const { page: p, address } = drawingPage();
      const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
      const VOICE_ROWS = "**/audio/*/voice/*.json";
      await p.route(VOICE_ROWS, async (route) => {
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
      });
      const CLOTH_BOXES = {
        collar: [150, 195, 195, 235] as const,
        tie: [202, 235, 242, 295] as const,
        vest: [255, 295, 295, 345] as const,
        jacket: [20, 135, 110, 225] as const,
        face: [165, 20, 265, 110] as const,
      };
      try {
        await p.setViewportSize({ width: 512, height: 384 });
        const sampleGrade = async (mengrade: boolean): Promise<Record<string, Lab>> => {
          const q = mengrade ? "" : "&mengrade=0";
          await p.goto(`${address}?mode=capture&preset=hand.before-draw&seed=1987&tier=rough&w=512&h=384${q}`, {
            waitUntil: "domcontentloaded",
          });
          await p.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
          const dataUrl = await p.evaluate(async () => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            w.tick = 1260;
            w.talk.speaking.length = 0;
            const m = w.men.Sal;
            m.lineId = null;
            m.lastLineId = null;
            m.lineSince = 0;
            m.lineUntil = 0;
            m.action = "idle";
            m.actionSince = 0;
            m.actionUntil = 0;
            m.temper = 0;
            m.tells = [];
            const SEAT_EYE = [0, 1.32, 0.85];
            m.lookPoint = SEAT_EYE;
            m.lookFromPoint = SEAT_EYE;
            m.lookFromEyes = SEAT_EYE;
            m.lookFromShoulders = SEAT_EYE;
            m.lookFromStand = SEAT_EYE;
            m.lookSince = 1080;
            api.setCamera([0, 1.25, 0.9], [0.04, 1.01, -0.58], 18);
            return api.still("eyes") as string;
          }, null);
          return labOfBoxes(dataUrl, CLOTH_BOXES);
        };

        const gradeOn = await sampleGrade(true);
        const gradeOff = await sampleGrade(false);
        const dCollar = labDist(gradeOn.collar!, gradeOff.collar!);
        const dTie = labDist(gradeOn.tie!, gradeOff.tie!);
        const dVest = labDist(gradeOn.vest!, gradeOff.vest!);
        const dJacket = labDist(gradeOn.jacket!, gradeOff.jacket!);
        const dFace = labDist(gradeOn.face!, gradeOff.face!);
        console.log(
          `[B1915 rough grade ON vs OFF] collar=${dCollar.toFixed(2)} tie=${dTie.toFixed(2)} vest=${dVest.toFixed(2)} jacket=${dJacket.toFixed(2)} face=${dFace.toFixed(2)}`,
        );
        took("grade", t0, 120_000);
        expect(dCollar, `collar dE=${dCollar.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dTie, `tie dE=${dTie.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dVest, `vest dE=${dVest.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dJacket, `jacket dE=${dJacket.toFixed(2)}`).toBeLessThanOrEqual(1.0);
        expect(dFace, `face dE=${dFace.toFixed(2)}`).toBeGreaterThan(1.0);
      } finally {
        await p.unroute(VOICE_ROWS);
      }
    },
    120_000,
  );
});
