// B5276 (2): THE GAP BETWEEN SAL'S LEFT COLLAR WING AND HIS CLOTH: THE BARS G1 AND G2 OF THE GAP TRIAL.
//
// The bars were pushed as words before any build (kit/notes/sal2/BARS.b5276.md on agent/sal2-collar-wing-bars,
// commit 1caea979) and rest on the print of NOTES.b5229.md (commit cdb21b2d). This file reads them by the
// print's own rules. The lead's B5303 (2): G1's bar stays on the print's WHOLE count; the split (runs that end
// on other cloth, runs that end on the left wing itself) is printed beside it and carries no bar.
//
// WHAT IS READ. The page, night.later, seed 1987, line D2.10, captions off; ticks 0, 58 and 124; rough and
// film; two eyes: CLOSE (768 x 768, the eye at 0, 1.25, 0.90, the aim at 0.03, 1.16, -0.58, 30 degrees) and
// SEAT (1280 x 960, the page's own still "eyes"). Twelve cells. After the page's own still each mesh is drawn
// again to a target with no smoothing (each px is one surface): its number (for the shirt's mesh the island's
// number, for the coat whether the point is an added one), the surface's distance along the eye's line, and
// its place in its own file. The lit luma is read on the page's still (0.2126 R + 0.7152 G + 0.0722 B).
// No point is moved and no file is changed: the text of src/capture/api.ts is handed to the browser with one
// line added that hands out the scene, the renderer and three.
//
// THE RULES (BARS.b5276.md, word for word where they are rules):
//   HIS LEFT WING  the px of the shirt's mesh (rough sal_body, film sal_shirt) on a wing island (over 200
//                  points, y 0.939 to 1.078 each within 4 mm, under 0.13 m broad) whose file x reaches past +0.05 m.
//   THE WINDOW     follows that wing: the wing's seen px give a least-squares map from the wing's file places
//                  to the picture; the file place 0.10871, 1.05989, 0.11945 (rough) or 0.11041, 1.05684, 0.11237
//                  (film) is put through it; the window is 60 mm to its left, 66 mm to its right, 85 mm up,
//                  55 mm down, at the mm per px of that place's depth.
//   HIS CLOTH      any px of the meshes sal_shirt, sal_body, sal_jacket, sal_waistcoat, sal_tie.
//   (G1) THE GAP   by rows: a run of px that are no cloth of his, starting in the window right after a px of
//                  his left wing, with any cloth of his at its right end (runs of 80 px or more are not ended).
//                  G1 counts the px of those runs that are px of the mesh "head" on sal_head_mount, in any
//                  piece. BAR: 0 on each of the twelve cells.
//   (G2) THE PLACE the px of G1's runs that are not head px; the runs of the window that start right after a
//                  px of his left wing and are cloth of his more than 150 mm further from the eye than the
//                  window's middle place on the wing; and (the amendment the lead took in B5303 (3), which asks
//                  more) every seen px of the ADDED faces of the coat (points of sal_jacket past the base's
//                  count: 13,114 film, 3,009 rough). BAR, two parts: (i) every px of the place is of the shirt's
//                  mesh or of sal_jacket; (ii) for each of those two meshes with px in the place, the mean lit
//                  luma of its px in the place lies from the 10th to the 90th percentile of the lit luma of the
//                  same mesh's px in the window that are not in the place and not more than 150 mm behind.
//                  A cell with no px in the place meets G2. In rough the shirt, the waistcoat and the tie are
//                  one mesh (sal_body): (i) cannot tell them apart there.
//
// PRINTED BESIDE, NO BAR (what would flatter G1, and the lead's B5303 (4)): the left wing's seen px and the
// map's rms; the rows in which a run after the wing holds head px and is not ended by cloth; the head px of
// the window cut off from the face's piece (the old count by shape); the same cell read with the ADDED faces
// not drawn (G1 as it would be without them), the left wing's px the added faces hide and the head px they
// cover outside the gap; and (G4) the rows in which coat px right after the wing's edge are darker than the
// coat's middle luma in the window by 15 or more, with the middle and the most breadth.
//
// ON THE BASE c9dc57f9 (36 mm), the print (python3 /tmp/k/print/tab44.py): G1 rough close 18 / 108 / 162,
// rough seat 4 / 23 / 44, film close 103 / 163 / 359, film seat 20 / 35 / 76 at ticks 0 / 58 / 124. All
// twelve G1 rows are red there.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type Tier = "rough" | "film";
type Eye = "close" | "seat";
const TICKS = [0, 58, 124] as const;
const CLOSE = { w: 768, h: 768, eye: [0, 1.25, 0.9], aim: [0.03, 1.16, -0.58], fov: 30 };
const SEAT = { w: 1280, h: 960 };
const ANCHOR: Record<Tier, [number, number, number]> = {
  rough: [0.10870527199206492, 1.0598916609445332, 0.11944762340733917],
  film: [0.11041428244449492, 1.056839856565194, 0.11236743724727205],
};
const BASE_COAT_POINTS: Record<Tier, number> = { rough: 3009, film: 13114 };
const WINDOW_MM = { left: 60, right: 66, up: 85, down: 55 };
const RUN_ENDS_UNDER_PX = 80;
const BEHIND_M = 0.15;
const G1_HEAD_PX_MOST = 0;
const G4_DARKER_BY = 15;
const PAGE_MS: Record<Tier, number> = { rough: 600_000, film: 1_500_000 };

interface Cell {
  tick: number;
  canvas: [number, number];
  fov: number;
  window: [number, number, number, number];
  mmPerPx: number;
  mapRmsPx: number;
  wingPx: number;
  g1: number;
  g1OtherCloth: number;
  g1LeftWing: number;
  g1Rows: number;
  g1Without: number;
  place: number;
  placeBy: Record<string, number>;
  placeAdded: number;
  placeFar: number;
  luma: { mesh: string; n: number; mean: number; ref: number; p10: number; p90: number; ok: boolean }[];
  g2i: boolean;
  g2ii: boolean;
  openRows: number;
  openHeadPx: number;
  shape: number;
  addedSeen: number;
  wingHidden: number;
  headCovered: number;
  headCoveredOutsideGap: number;
  g4: { rows: number; middle: number; most: number; coatMiddleLuma: number };
}

describe("the gap between Sal's left collar wing and his cloth: G1 and G2 of the gap trial (B5276 (2), B5303)", () => {
  let srv: ChildProcess | null = null;
  let browser: any = null;
  let baseUrl = "";
  const reads = new Map<string, Promise<Cell[]>>();

  beforeAll(async () => {
    const port = 4500 + Math.floor(Math.random() * 400);
    baseUrl = `http://127.0.0.1:${port}/`;
    srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
    browser = await chromium.launch({
      headless: true,
      args: [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--disable-gpu-vsync",
        "--disable-frame-rate-limit",
        "--force-color-profile=srgb",
        "--force-device-scale-factor=1",
      ],
    });
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(baseUrl);
        if (r.ok) break;
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  }, 60_000);

  afterAll(async () => {
    if (browser) await browser.close();
    try {
      if (srv?.pid) process.kill(-srv.pid);
    } catch {
      // gone
    }
  });

  async function draw(tier: Tier, eye: Eye): Promise<Cell[]> {
    const W = eye === "close" ? CLOSE.w : SEAT.w;
    const H = eye === "close" ? CLOSE.h : SEAT.h;
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    let handed = 0;
    try {
      await page.route("**/src/capture/api.ts*", async (route: any) => {
        const got = await route.fetch();
        let text: string = await got.text();
        const at = "gameScene = now.scene;";
        if (text.includes(at)) {
          text = text.replace(at, `${at} window.__gapScene = now.scene; window.__gapThree = THREE; window.__gapRenderer = renderer;`);
          handed++;
        }
        await route.fulfill({ response: got, body: text });
      });
      await page.goto(`${baseUrl}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&line=D2.10&captions=0`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 300_000 });
      await page.evaluate(() => (window as any).vrPoker.ready);
      expect(handed, `${tier}: the line of src/capture/api.ts that sets the game's scene was not found; the scene is not handed out`).toBeGreaterThan(0);
      const cells: Cell[] = await page.evaluate(
        async ({ tier, close, w, h, ticks, anchor, baseCoat, mm, runUnder, behind, darkerBy }: any) => {
          const v = (window as any).vrPoker;
          const T = (window as any).__gapThree;
          const renderer = (window as any).__gapRenderer;
          const s = (window as any).__gapScene;
          const N = w * h;
          const all: any[] = [];
          s.scene.traverse((o: any) => {
            if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o);
          });
          const shirtName = tier === "film" ? "sal_shirt" : "sal_body";
          const named = (n: string): any => all.find((o) => o.isMesh && o.name === n);
          const shirt = named(shirtName);
          const coat = named("sal_jacket");
          if (!shirt) throw new Error(`no mesh ${shirtName}`);
          if (!coat) throw new Error("no mesh sal_jacket");
          const head = all.find((m) => {
            if (m.name !== "head") return false;
            for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true;
            return false;
          });
          if (!head) throw new Error("no mesh head on sal_head_mount");
          // the classes: 1 the head, 10 the shirt's mesh, 20 the coat, 30 the waistcoat, 40 the tie, 50 sal_body where it is not the shirt's mesh, 2 any other mesh
          const classOf = (m: any): number =>
            m === head ? 1 : m === shirt ? 10 : m === coat ? 20 : m.isMesh && m.name === "sal_waistcoat" ? 30 : m.isMesh && m.name === "sal_tie" ? 40 : m.isMesh && (m.name === "sal_body" || m.name === "sal_shirt") ? 50 : 2;
          // the shirt's islands: faces joined by a shared place
          const G = shirt.geometry;
          const P = G.getAttribute("position");
          const I = G.index;
          const NP = P.count;
          const pr = new Int32Array(NP);
          for (let i = 0; i < NP; i++) pr[i] = i;
          const fd = (a: number): number => {
            while (pr[a] !== a) {
              pr[a] = pr[pr[a]!]!;
              a = pr[a]!;
            }
            return a;
          };
          const jn = (a: number, b: number): void => {
            a = fd(a);
            b = fd(b);
            if (a !== b) pr[b] = a;
          };
          const seen = new Map<string, number>();
          for (let i = 0; i < NP; i++) {
            const k = `${Math.round(P.getX(i) * 20000)},${Math.round(P.getY(i) * 20000)},${Math.round(P.getZ(i) * 20000)}`;
            const was = seen.get(k);
            if (was === undefined) seen.set(k, i);
            else jn(was, i);
          }
          const faces = I ? I.count / 3 : NP / 3;
          const corner = (t: number, k: number): number => (I ? I.getX(t * 3 + k) : t * 3 + k);
          for (let t = 0; t < faces; t++) {
            jn(corner(t, 0), corner(t, 1));
            jn(corner(t, 0), corner(t, 2));
          }
          const order = new Map<number, number>();
          const of = new Int32Array(NP);
          const tab: { n: number; x0: number; x1: number; y0: number; y1: number }[] = [];
          for (let i = 0; i < NP; i++) {
            const r = fd(i);
            let o = order.get(r);
            if (o === undefined) {
              o = tab.length;
              order.set(r, o);
              tab.push({ n: 0, x0: 9, x1: -9, y0: 9, y1: -9 });
            }
            of[i] = o;
            const q = tab[o]!;
            q.n++;
            q.x0 = Math.min(q.x0, P.getX(i)); q.x1 = Math.max(q.x1, P.getX(i));
            q.y0 = Math.min(q.y0, P.getY(i)); q.y1 = Math.max(q.y1, P.getY(i));
          }
          const leftWing = tab.map((q) => q.n > 200 && Math.abs(q.y0 - 0.939) < 0.004 && Math.abs(q.y1 - 1.078) < 0.004 && q.x1 - q.x0 < 0.13 && q.x1 > 0.05);
          if (leftWing.filter(Boolean).length !== 1) throw new Error(`his left wing is not told: ${leftWing.filter(Boolean).length} islands meet the rule`);
          // the colours that carry the numbers
          const shirtCol = new Float32Array(NP * 3);
          for (let i = 0; i < NP; i++) {
            const o = of[i]! + 1;
            shirtCol[i * 3] = 10 / 255;
            shirtCol[i * 3 + 1] = (o >> 8) / 255;
            shirtCol[i * 3 + 2] = (o & 255) / 255;
          }
          const CN = coat.geometry.getAttribute("position").count;
          const coatCol = new Float32Array(CN * 3);
          for (let i = 0; i < CN; i++) {
            coatCol[i * 3] = 20 / 255;
            coatCol[i * 3 + 1] = i >= baseCoat ? 1 : 0;
          }
          const addedPoints = Math.max(0, CN - baseCoat);

          const usable = (m: any, mat: any): boolean => m.isMesh && !(mat.transparent && mat.opacity < 0.5);
          const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: true, samples: 0, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false });
          const raw = (m: any, mat: any, mode: string, extra?: any): any => {
            const x = new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, fog: false, toneMapped: false, color: 0xffffff, ...extra });
            x.onBeforeCompile = (sh: any) => {
              sh.vertexShader = sh.vertexShader
                .replace("#include <common>", "#include <common>\nvarying vec3 vBind;\nvarying float vFar;")
                .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBind = position;")
                .replace("#include <project_vertex>", "#include <project_vertex>\nvFar = -mvPosition.z;");
              const enc = (expr: string): string => `float q = floor(clamp(${expr}, 0.0, 1.0) * 65535.0 + 0.5); float hi = floor(q / 256.0); gl_FragColor = vec4(hi / 255.0, (q - hi * 256.0) / 255.0, 0.0, 1.0);`;
              const tail =
                mode === "vcol" ? "gl_FragColor = vec4(vColor.rgb, 1.0);"
                : mode === "cut" ? "if (vColor.g > 0.5) discard; gl_FragColor = vec4(vColor.rgb, 1.0);"
                : mode === "flat" ? "gl_FragColor = vec4(diffuse, 1.0);"
                : mode === "far" ? enc("vFar / 8.0")
                : mode === "x" ? enc("(vBind.x + 4.0) / 8.0")
                : mode === "y" ? enc("(vBind.y + 4.0) / 8.0")
                : enc("(vBind.z + 4.0) / 8.0");
              sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind;\nvarying float vFar;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + tail);
            };
            x.customProgramCacheKey = () => "gap" + mode + (extra && extra.vertexColors ? "v" : "");
            if (!usable(m, mat)) x.visible = false;
            return x;
          };
          const pass = (keptP: any[], fn: (m: any, mat: any) => any): Uint8Array => {
            for (let j = 0; j < all.length; j++) {
              const m = all[j];
              const k0 = keptP[j];
              m.material = Array.isArray(k0) ? k0.map((mat: any) => fn(m, mat)) : fn(m, k0);
            }
            renderer.setRenderTarget(rt);
            renderer.autoClear = true;
            renderer.render(s.scene, s.camera);
            const buf = new Uint8Array(N * 4);
            renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
            renderer.setRenderTarget(null);
            const out = new Uint8Array(N * 4);
            for (let y = 0; y < h; y++) out.set(buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
            return out;
          };
          const num = (b: Uint8Array, span: number, off: number): Float32Array => {
            const o = new Float32Array(N);
            for (let i = 0; i < N; i++) o[i] = ((b[i * 4]! * 256 + b[i * 4 + 1]!) / 65535) * span - off;
            return o;
          };
          const solve = (A: number[][], b: number[]): number[] => {
            const n = b.length;
            const M = A.map((r, i) => [...r, b[i]!]);
            for (let c = 0; c < n; c++) {
              let p = c;
              for (let r = c + 1; r < n; r++) if (Math.abs(M[r]![c]!) > Math.abs(M[p]![c]!)) p = r;
              [M[c], M[p]] = [M[p]!, M[c]!];
              for (let r = 0; r < n; r++) {
                if (r === c) continue;
                const f = M[r]![c]! / M[c]![c]!;
                for (let k = c; k <= n; k++) M[r]![k]! -= f * M[c]![k]!;
              }
            }
            return M.map((r, i) => r[n]! / r[i]!);
          };
          const middle = (a: number[]): number => {
            if (!a.length) return 0;
            const q = [...a].sort((x, y) => x - y);
            return q.length % 2 ? q[(q.length - 1) / 2]! : (q[q.length / 2 - 1]! + q[q.length / 2]!) / 2;
          };
          const pct = (sorted: number[], p: number): number => {
            const k = ((sorted.length - 1) * p) / 100;
            const lo = Math.floor(k);
            const hi = Math.min(sorted.length - 1, lo + 1);
            return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (k - lo);
          };

          const readCell = async (): Promise<any> => {
            const url: string = v.still("eyes");
            const img = new Image();
            img.src = url;
            await img.decode();
            const cv = document.createElement("canvas");
            cv.width = w;
            cv.height = h;
            const c2 = cv.getContext("2d", { willReadFrequently: true })!;
            c2.drawImage(img, 0, 0);
            const lit = c2.getImageData(0, 0, w, h).data;
            const luma = new Float32Array(N);
            for (let i = 0; i < N; i++) luma[i] = 0.2126 * lit[i * 4]! + 0.7152 * lit[i * 4 + 1]! + 0.0722 * lit[i * 4 + 2]!;

            const keptP = all.map((m) => m.material);
            const bgP = s.scene.background;
            const fogP = s.scene.fog;
            s.scene.background = new T.Color(0, 0, 0);
            s.scene.fog = null;
            const keptShirtCol = G.getAttribute("color") ?? null;
            const keptCoatCol = coat.geometry.getAttribute("color") ?? null;
            G.setAttribute("color", new T.BufferAttribute(shirtCol, 3));
            coat.geometry.setAttribute("color", new T.BufferAttribute(coatCol, 3));
            const numbered = (cutAdded: boolean) => (m: any, mat: any): any =>
              m === shirt ? raw(m, mat, "vcol", { vertexColors: true })
              : m === coat ? raw(m, mat, cutAdded ? "cut" : "vcol", { vertexColors: true })
              : raw(m, mat, "flat", { color: new T.Color().setRGB(classOf(m) / 255, 0, 0) });
            const ids = pass(keptP, numbered(false));
            const idsCut = addedPoints ? pass(keptP, numbered(true)) : ids;
            if (keptShirtCol) G.setAttribute("color", keptShirtCol);
            else G.deleteAttribute("color");
            if (keptCoatCol) coat.geometry.setAttribute("color", keptCoatCol);
            else coat.geometry.deleteAttribute("color");
            const far = num(pass(keptP, (m, mat) => raw(m, mat, "far")), 8, 0);
            const fx = num(pass(keptP, (m, mat) => raw(m, mat, "x")), 8, 4);
            const fy = num(pass(keptP, (m, mat) => raw(m, mat, "y")), 8, 4);
            const fz = num(pass(keptP, (m, mat) => raw(m, mat, "z")), 8, 4);
            all.forEach((m, j) => {
              m.material = keptP[j];
            });
            s.scene.background = bgP;
            s.scene.fog = fogP;

            // the masks of one reading of the numbers
            const masks = (b: Uint8Array): { cls: Uint8Array; lw: Uint8Array; cloth: Uint8Array; hd: Uint8Array; added: Uint8Array } => {
              const cls = new Uint8Array(N), lw = new Uint8Array(N), cloth = new Uint8Array(N), hd = new Uint8Array(N), added = new Uint8Array(N);
              for (let i = 0; i < N; i++) {
                const r = b[i * 4]!;
                cls[i] = r;
                if (r === 1) hd[i] = 1;
                else if (r === 10 || r === 20 || r === 30 || r === 40 || r === 50) {
                  cloth[i] = 1;
                  if (r === 10 && leftWing[b[i * 4 + 1]! * 256 + b[i * 4 + 2]! - 1]) lw[i] = 1;
                  if (r === 20 && b[i * 4 + 1]! > 127) added[i] = 1;
                }
              }
              return { cls, lw, cloth, hd, added };
            };
            const A = masks(ids);
            const B = addedPoints ? masks(idsCut) : A;
            // the window: the wing's seen px give the map from the wing's file places to the picture
            const mapOf = (lw: Uint8Array): { ax: number; ay: number; wd: number; rms: number; n: number } => {
              const S = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
              const bx = [0, 0, 0, 0], by = [0, 0, 0, 0], bd = [0, 0, 0, 0];
              let n = 0;
              for (let i = 0; i < N; i++) {
                if (!lw[i]) continue;
                n++;
                const a = [fx[i]! - anchor[0], fy[i]! - anchor[1], fz[i]! - anchor[2], 1];
                const x = i % w, y = (i - x) / w;
                for (let p = 0; p < 4; p++) {
                  for (let q = 0; q < 4; q++) S[p]![q]! += a[p]! * a[q]!;
                  bx[p]! += a[p]! * x; by[p]! += a[p]! * y; bd[p]! += a[p]! * far[i]!;
                }
              }
              if (n < 50) throw new Error(`his left wing shows on ${n} px: no map`);
              const cx = solve(S.map((r) => [...r]), bx), cy = solve(S.map((r) => [...r]), by), cd = solve(S.map((r) => [...r]), bd);
              let e = 0;
              for (let i = 0; i < N; i++) {
                if (!lw[i]) continue;
                const a = [fx[i]! - anchor[0], fy[i]! - anchor[1], fz[i]! - anchor[2], 1];
                const x = i % w, y = (i - x) / w;
                const px = a[0]! * cx[0]! + a[1]! * cx[1]! + a[2]! * cx[2]! + cx[3]!, py = a[0]! * cy[0]! + a[1]! * cy[1]! + a[2]! * cy[2]! + cy[3]!;
                e += (px - x) ** 2 + (py - y) ** 2;
              }
              return { ax: cx[3]!, ay: cy[3]!, wd: cd[3]!, rms: Math.sqrt(e / n), n };
            };
            const fov = s.camera.fov;
            const M = mapOf(A.lw);
            const mp = ((2 * M.wd * Math.tan((fov * Math.PI) / 360)) / h) * 1000;
            const wx0 = Math.round(M.ax - mm.left / mp), wx1 = Math.round(M.ax + mm.right / mp), wy0 = Math.round(M.ay - mm.up / mp), wy1 = Math.round(M.ay + mm.down / mp);
            const X0 = Math.max(0, wx0), X1 = Math.min(w - 1, wx1), Y0 = Math.max(0, wy0), Y1 = Math.min(h - 1, wy1);
            const inWin = (x: number, y: number): boolean => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;
            // G1: the runs
            const runsOf = (K: { lw: Uint8Array; cloth: Uint8Array; hd: Uint8Array }): { gap: Uint8Array; headPx: number; onWing: number; rows: number; openRows: number; openHead: number } => {
              const gap = new Uint8Array(N);
              let headPx = 0, onWing = 0, rows = 0, openRows = 0, openHead = 0;
              for (let y = 0; y < h; y++) {
                let x = 1, any = false, open = false;
                while (x < w - 1) {
                  const i = y * w + x;
                  if (K.lw[i - 1] && !K.cloth[i] && inWin(x, y)) {
                    let e = x;
                    while (e < w && !K.cloth[y * w + e] && e - x < runUnder) e++;
                    let hp = 0;
                    for (let k = x; k < e; k++) if (K.hd[y * w + k]) hp++;
                    if (e < w && K.cloth[y * w + e] && e - x < runUnder) {
                      for (let k = x; k < e; k++) gap[y * w + k] = 1;
                      headPx += hp;
                      if (K.lw[y * w + e]) onWing += hp;
                      if (hp) any = true;
                    } else if (hp) {
                      open = true;
                      openHead += hp;
                    }
                    x = Math.max(e, x + 1);
                  } else x++;
                }
                if (any) rows++;
                if (open) openRows++;
              }
              return { gap, headPx, onWing, rows, openRows, openHead };
            };
            const RA = runsOf(A);
            const RB = addedPoints ? runsOf(B) : RA;
            // G2: the place
            const place = new Uint8Array(N);
            let placeFar = 0, placeAdded = 0;
            for (let i = 0; i < N; i++) if (RA.gap[i] && !A.hd[i]) place[i] = 1;
            const farLine = M.wd + behind;
            for (let y = Y0; y <= Y1; y++) {
              for (let x = Math.max(1, X0); x <= X1; x++) {
                const i = y * w + x;
                if (!(A.lw[i - 1] && A.cloth[i] && far[i]! > farLine)) continue;
                let e = x;
                while (e <= X1 && A.cloth[y * w + e] && far[y * w + e]! > farLine) {
                  if (!place[y * w + e]) placeFar++;
                  place[y * w + e] = 1;
                  e++;
                }
                x = e;
              }
            }
            let addedSeen = 0;
            for (let i = 0; i < N; i++) {
              if (!A.added[i]) continue;
              addedSeen++;
              if (!place[i]) placeAdded++;
              place[i] = 1;
            }
            const nameOf = (c: number): string => (c === 10 ? shirtName : c === 20 ? "sal_jacket" : c === 30 ? "sal_waistcoat" : c === 40 ? "sal_tie" : c === 50 ? "his other cloth" : c === 1 ? "head" : c === 2 ? "another mesh" : "no mesh");
            const placeBy: Record<string, number> = {};
            let placePx = 0;
            const inPlace: Record<number, number[]> = { 10: [], 20: [] };
            for (let i = 0; i < N; i++) {
              if (!place[i]) continue;
              placePx++;
              const c = A.cls[i]!;
              placeBy[nameOf(c)] = (placeBy[nameOf(c)] ?? 0) + 1;
              if (c === 10 || c === 20) inPlace[c]!.push(luma[i]!);
            }
            const g2i = Object.keys(placeBy).every((k) => k === shirtName || k === "sal_jacket");
            const lumaRows: any[] = [];
            for (const c of [10, 20]) {
              const mine = inPlace[c]!;
              if (!mine.length) continue;
              const ref: number[] = [];
              for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
                const i = y * w + x;
                if (A.cls[i] === c && !place[i] && far[i]! <= farLine) ref.push(luma[i]!);
              }
              ref.sort((a, b) => a - b);
              const mean = mine.reduce((a, b) => a + b, 0) / mine.length;
              const p10 = ref.length ? pct(ref, 10) : NaN, p90 = ref.length ? pct(ref, 90) : NaN;
              lumaRows.push({ mesh: nameOf(c), n: mine.length, mean: +mean.toFixed(1), ref: ref.length, p10: +p10.toFixed(1), p90: +p90.toFixed(1), ok: ref.length > 0 && mean >= p10 && mean <= p90 });
            }
            // the head's pieces (4 ways) over the whole picture; the old count by shape: head px of the window not of the largest piece
            const lab = new Int32Array(N).fill(-1);
            const sizes: number[] = [];
            const stack: number[] = [];
            for (let i = 0; i < N; i++) {
              if (!A.hd[i] || lab[i] >= 0) continue;
              const id = sizes.length;
              let n = 0;
              lab[i] = id;
              stack.push(i);
              while (stack.length) {
                const k = stack.pop()!;
                n++;
                const x = k % w;
                if (x > 0 && A.hd[k - 1] && lab[k - 1]! < 0) { lab[k - 1] = id; stack.push(k - 1); }
                if (x < w - 1 && A.hd[k + 1] && lab[k + 1]! < 0) { lab[k + 1] = id; stack.push(k + 1); }
                if (k >= w && A.hd[k - w] && lab[k - w]! < 0) { lab[k - w] = id; stack.push(k - w); }
                if (k < N - w && A.hd[k + w] && lab[k + w]! < 0) { lab[k + w] = id; stack.push(k + w); }
              }
              sizes.push(n);
            }
            let face = 0;
            for (let k = 1; k < sizes.length; k++) if (sizes[k]! > sizes[face]!) face = k;
            let shape = 0;
            for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
              const i = y * w + x;
              if (A.hd[i] && lab[i] !== face) shape++;
            }
            // what the added faces hide
            let wingHidden = 0, headCovered = 0, headCoveredOutsideGap = 0;
            if (addedPoints) for (let i = 0; i < N; i++) {
              if (!A.added[i]) continue;
              if (B.lw[i]) wingHidden++;
              if (B.hd[i]) {
                headCovered++;
                if (!RB.gap[i]) headCoveredOutsideGap++;
              }
            }
            // G4: coat px right after the wing's edge darker than the coat's middle luma in the window by darkerBy or more
            const coatLuma: number[] = [];
            for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (A.cls[y * w + x] === 20) coatLuma.push(luma[y * w + x]!);
            const coatMid = middle(coatLuma);
            const dark: number[] = [];
            for (let y = Y0; y <= Y1; y++) {
              let most = 0;
              for (let x = Math.max(1, X0); x <= X1; x++) {
                const i = y * w + x;
                if (!(A.lw[i - 1] && A.cls[i] === 20)) continue;
                let e = x;
                while (e < w && A.cls[y * w + e] === 20 && luma[y * w + e]! <= coatMid - darkerBy) e++;
                most = Math.max(most, e - x);
              }
              if (most) dark.push(most);
            }
            return {
              tick: v.state().tick,
              canvas: [img.width, img.height],
              fov,
              window: [wx0, wy0, wx1, wy1],
              mmPerPx: +mp.toFixed(3),
              mapRmsPx: +M.rms.toFixed(2),
              wingPx: M.n,
              g1: RA.headPx,
              g1OtherCloth: RA.headPx - RA.onWing,
              g1LeftWing: RA.onWing,
              g1Rows: RA.rows,
              g1Without: RB.headPx,
              place: placePx,
              placeBy,
              placeAdded,
              placeFar,
              luma: lumaRows,
              g2i,
              g2ii: lumaRows.every((r) => r.ok),
              openRows: RA.openRows,
              openHeadPx: RA.openHead,
              shape,
              addedSeen,
              wingHidden,
              headCovered,
              headCoveredOutsideGap,
              g4: { rows: dark.length, middle: middle(dark), most: dark.length ? Math.max(...dark) : 0, coatMiddleLuma: +coatMid.toFixed(1) },
            };
          };

          const out: any[] = [];
          let at = 0;
          if (close) v.setCamera(close.eye, close.aim, close.fov);
          v.still("eyes");
          for (const tick of ticks) {
            if (tick > at) {
              v.step(tick - at);
              at = tick;
              if (close) v.setCamera(close.eye, close.aim, close.fov);
            }
            out.push(await readCell());
          }
          rt.dispose();
          return out;
        },
        { tier, close: eye === "close" ? CLOSE : null, w: W, h: H, ticks: TICKS, anchor: ANCHOR[tier], baseCoat: BASE_COAT_POINTS[tier], mm: WINDOW_MM, runUnder: RUN_ENDS_UNDER_PX, behind: BEHIND_M, darkerBy: G4_DARKER_BY },
      );

      for (const c of cells) {
        expect(c.canvas, `${tier} ${eye}: the page's still is not ${W} x ${H}`).toEqual([W, H]);
        console.log(
          `B5276_GAP ${tier} ${eye} tick ${c.tick} (fov ${c.fov}; window ${c.window.join(", ")}; ${c.mmPerPx} mm a px; the left wing ${c.wingPx} px, the map's rms ${c.mapRmsPx} px): ` +
            `G1 ${c.g1} head px in ${c.g1Rows} rows (runs that end on other cloth ${c.g1OtherCloth}; on the left wing itself ${c.g1LeftWing}); ` +
            `G2 the place ${c.place} px ${JSON.stringify(c.placeBy)} (of them behind the wing's line by over 150 mm ${c.placeFar}, of the added faces alone ${c.placeAdded}), (i) ${c.g2i ? "met" : "NOT MET"}, (ii) ${c.g2ii ? "met" : "NOT MET"} ${JSON.stringify(c.luma)}; ` +
            `beside, no bar: runs after the wing with head px and no cloth at their end ${c.openHeadPx} px in ${c.openRows} rows; head px of the window cut off from the face's piece ${c.shape}; ` +
            `the added faces show on ${c.addedSeen} px, hide ${c.wingHidden} px of the left wing and cover ${c.headCovered} head px, ${c.headCoveredOutsideGap} of them outside the gap; G1 with the added faces not drawn ${c.g1Without}; ` +
            `G4 coat px right after the wing darker than the coat's middle luma ${c.g4.coatMiddleLuma} by ${G4_DARKER_BY} or more: ${c.g4.rows} rows, middle ${c.g4.middle} px, most ${c.g4.most} px`,
        );
      }
      expect(cells.map((c) => c.tick), `${tier} ${eye}: the ticks drawn`).toEqual([...TICKS]);
      return cells;
    } finally {
      await context.close();
    }
  }

  const read = (tier: Tier, eye: Eye): Promise<Cell[]> => {
    const key = `${tier} ${eye}`;
    let got = reads.get(key);
    if (!got) {
      got = draw(tier, eye);
      got.catch(() => undefined);
      reads.set(key, got);
    }
    return got;
  };

  for (const tier of ["rough", "film"] as const) {
    for (const eye of ["close", "seat"] as const) {
      TICKS.forEach((tick, k) => {
        it(
          `${tier}, ${eye} eye, tick ${tick}: G1, head px between the left wing and his cloth, 0`,
          async () => {
            const c = (await read(tier, eye))[k]!;
            expect(c.g1, `${tier} ${eye} tick ${tick}: G1 ${c.g1} head px in ${c.g1Rows} rows (runs that end on other cloth ${c.g1OtherCloth}; on the left wing itself ${c.g1LeftWing})`).toBeLessThanOrEqual(G1_HEAD_PX_MOST);
          },
          PAGE_MS[tier],
        );
        it(
          `${tier}, ${eye} eye, tick ${tick}: G2, what shows there is shirt or coat cloth, its lit luma inside the 10th to 90th percentile of that cloth beside it`,
          async () => {
            const c = (await read(tier, eye))[k]!;
            expect(c.g2i, `${tier} ${eye} tick ${tick}: G2 (i): the place's ${c.place} px are ${JSON.stringify(c.placeBy)}`).toBe(true);
            expect(c.g2ii, `${tier} ${eye} tick ${tick}: G2 (ii): ${JSON.stringify(c.luma)}`).toBe(true);
          },
          PAGE_MS[tier],
        );
      });
    }
  }
});
