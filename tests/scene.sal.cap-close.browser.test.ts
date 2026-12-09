// B5181 (4): SAL'S SHIRT'S TOP BESIDE THE JAW, SEEN FROM THE CLOSE EYE: THE BARS OF THE NEXT CAP TRIAL.
//
// The cap's own row (tests/scene.sal.collar-cap.test.ts) counts rays in a box of the collar's 512 x 384
// still (eye 0, 1.25, 0.9, aim 0.04, 1.01, -0.58, 18 degrees). The print of B5114 (4) (kit/notes/sal2 on
// agent/sal2-collar-wing-bars, NOTES.b5114.md) read another eye, the close one of sheet m421, and found the
// cap seen there at both depths: 8 px at rest, 80 px (34 mm) and 69 px (36 mm) at tick 124. No row read
// that eye. This file does, by the print's own way of counting.
//
// WHAT IS READ. The page, night.later, seed 1987, line D2.10, captions off, 768 x 768; the eye at
// 0, 1.25, 0.90, the aim at 0.03, 1.16, -0.58, 30 degrees; at rest (tick 0) and at tick 124. After the
// page's own still each mesh is drawn again to a target with no smoothing (each px is one surface): its
// number, for Sal's cloth the island's number (islands: faces joined by a shared place), the cloth's own
// vertex colour, the surface's place in its own file (y and x), and whether the face is level. Read in
// the window x 380 to 539, y 440 to 589 (both ends in; 24,000 px). No point is moved and no file is changed:
// the text of src/capture/api.ts is handed to the browser with one line added that hands out the scene, the
// renderer and three.
//
// HOW A PX IS NAMED (the print's rules; rough: mesh sal_body, film: mesh sal_shirt):
//   COLLAR WING (rough)  an island of over 200 points, y 0.939 to 1.078 (each within 4 mm), under 0.13 m broad.
//   CAP (rough)          not a wing; the point's own paint within 6 of 181, 153, 94 (0.71 / 0.60 / 0.37); the
//                        surface's height in the file within 0.06 mm of the cap's level (the one level that
//                        holds exactly 182 such points at x > 0.085 m, z >= -0.13 m: cap.ts's rule); x > 0.085 m.
//   CAP (film)           film has no made cap. MY DEFAULT, said to the lead: the px whose first surface is a
//                        level face of the shirt's top by cap.ts's rule for film (three points within 0.5 mm of
//                        one height in the file, from 1.00 m to under 1.07 m). The same count is printed for
//                        rough and carries no bar there.
//   FACING, A KEPT END (rough)  neither of those; an island of 20 points or more at y 1.060 to 1.078 that
//                        reaches past |x| 0.15 m (the rule of B4724).
//   THE HEAD'S DARK PART (rough)  the px of the mesh "head" on sal_head_mount fall into pieces (px that touch,
//                        4 ways). The largest piece is the face. The dark part is the largest of the others:
//                        at tick 124 the facing's bar lies across the head and parts it from the face. THIS
//                        FLATTERS THE BAR if the bar goes or moves: the piece then joins the face and counts 0
//                        while the same dark paint shows. The other pieces' px are printed beside it.
//   THE HEAD'S DARK PAINT (rough; the lead's B5216 (1))  the px of that mesh, in any piece, whose paint alone
//                        has red under 140: every mesh drawn to the page's canvas with its paint and no light
//                        (its colour, its picture, its points' colours), the canvas's bytes read. A piece that
//                        joins the face is still counted here.
//
// THE BARS (the lead's B5181 (4), written and committed before any build of the trial):
//   the cap seen at tick 124: at most 8 px, on both tiers;      at rest: at most 8 px, on both tiers;
//   the facing's kept end (rough): at most 68 px at rest and at most 265 px at tick 124;
//   the head's dark part (rough): at most 163 px;
//   the head's dark paint (rough; B5216 (1)): at most 0 px at rest and at most 229 px at tick 124, what the
//   tree gives at 36 mm, so that no depth meets the dark part's bar by the piece joining the face;
//   and, not read by this file: every tests/scene.sal.* and tests/world.sal.* file run on the trial has
//   the same 10 red rows as 7fe01508 and no other. If no depth meets them: closed unmade.
//
// ON cf9ae73a (36 mm), the print: rough at rest cap 8, kept end 68; rough at tick 124 cap 69, kept end 265,
// dark part 163, dark paint 0 at rest and 229 at tick 124. The row "rough at tick 124: the cap" is red there by 61 px.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type Tier = "rough" | "film";
const W = 768;
const H = 768;
const EYE = [0, 1.25, 0.9];
const AIM = [0.03, 1.16, -0.58];
const FOV = 30;
const WIN = { x0: 380, x1: 539, y0: 440, y1: 589 };
const TICK = 124;

const CAP_PX_MOST = 8;
const FACING_PX_MOST_AT_REST = 68;
const FACING_PX_MOST_AT_TICK = 265;
const HEAD_DARK_PX_MOST = 163;
const HEAD_DARK_PAINT_PX_MOST_AT_REST = 0;
const HEAD_DARK_PAINT_PX_MOST_AT_TICK = 229;
const DARK_PAINT_RED_UNDER = 140;

const CREAM_BYTES = [181, 153, 94] as const;
const CREAM_WITHIN = 6;
const CAP_LEVEL_WITHIN_M = 6e-5;
const CAP_LEFT_OF_M = 0.085;

interface Island { n: number; x0: number; x1: number; y0: number; y1: number; wing: boolean }
interface Pose {
  tick: number;
  paint: number[];
  ids: number[];
  vcol: number[];
  bindY: number[];
  bindX: number[];
  level: number[];
}
interface PageRead { canvas: [number, number]; cloth: string; islands: Island[]; capLevel: number[]; poses: Pose[] }
interface Count {
  tick: number;
  cap: number;
  level: number;
  facing: number;
  wing: number;
  head: number;
  face: number;
  dark: number;
  darkBox: string;
  otherHeadPieces: number;
  darkPaint: number;
  darkPaintBox: string;
  capBox: string;
  facingBox: string;
}

describe("Sal's shirt's top beside the jaw from the close eye: the cap, the facing's kept end, the head's dark part (B5181 (4))", () => {
  let srv: ChildProcess | null = null;
  let browser: any = null;
  let baseUrl = "";
  const reads = new Map<Tier, Promise<Count[]>>();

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

  const boxOf = (at: number[], bw: number): string => {
    if (!at.length) return "none";
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const k of at) {
      const x = k % bw;
      const y = (k - x) / bw;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return `x ${WIN.x0 + x0} to ${WIN.x0 + x1}, y ${WIN.y0 + y0} to ${WIN.y0 + y1}`;
  };

  async function draw(tier: Tier): Promise<Count[]> {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    let handed = 0;
    try {
      await page.route("**/src/capture/api.ts*", async (route: any) => {
        const got = await route.fetch();
        let text: string = await got.text();
        const at = "gameScene = now.scene;";
        if (text.includes(at)) {
          text = text.replace(at, `${at} window.__capCloseScene = now.scene; window.__capCloseThree = THREE; window.__capCloseRenderer = renderer;`);
          handed++;
        }
        await route.fulfill({ response: got, body: text });
      });
      await page.goto(`${baseUrl}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&line=D2.10&captions=0`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 240_000 });
      await page.evaluate(() => (window as any).vrPoker.ready);
      expect(handed, `${tier}: the line of src/capture/api.ts that sets the game's scene was not found; the scene is not handed out`).toBeGreaterThan(0);
      const got: PageRead = await page.evaluate(
        ({ tier, eye, aim, fov, w, h, win, tick }: any) => {
          const v = (window as any).vrPoker;
          const T = (window as any).__capCloseThree;
          const renderer = (window as any).__capCloseRenderer;
          const s = (window as any).__capCloseScene;
          v.setCamera(eye, aim, fov);
          v.still("eyes");
          const all: any[] = [];
          s.scene.traverse((o: any) => {
            if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o);
          });
          const shirtName = tier === "film" ? "sal_shirt" : "sal_body";
          const shirt = all.find((o) => o.isMesh && o.name === shirtName);
          if (!shirt) throw new Error(`no mesh ${shirtName}`);
          const head = all.find((m) => {
            if (m.name !== "head") return false;
            for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true;
            return false;
          });
          if (!head) throw new Error("no mesh head on sal_head_mount");
          // the shirt's islands: faces joined by a shared place
          const G = shirt.geometry;
          const P = G.getAttribute("position");
          const I = G.index;
          const N = P.count;
          const pr = new Int32Array(N);
          for (let i = 0; i < N; i++) pr[i] = i;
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
          for (let i = 0; i < N; i++) {
            const k = `${Math.round(P.getX(i) * 20000)},${Math.round(P.getY(i) * 20000)},${Math.round(P.getZ(i) * 20000)}`;
            const was = seen.get(k);
            if (was === undefined) seen.set(k, i);
            else jn(was, i);
          }
          const faces = I ? I.count / 3 : N / 3;
          const corner = (t: number, k: number): number => (I ? I.getX(t * 3 + k) : t * 3 + k);
          for (let t = 0; t < faces; t++) {
            jn(corner(t, 0), corner(t, 1));
            jn(corner(t, 0), corner(t, 2));
          }
          const order = new Map<number, number>();
          const of = new Int32Array(N);
          const tab: { n: number; x0: number; x1: number; y0: number; y1: number; wing: boolean }[] = [];
          for (let i = 0; i < N; i++) {
            const r = fd(i);
            let o = order.get(r);
            if (o === undefined) {
              o = tab.length;
              order.set(r, o);
              tab.push({ n: 0, x0: 9, x1: -9, y0: 9, y1: -9, wing: false });
            }
            of[i] = o;
            const q = tab[o]!;
            q.n++;
            q.x0 = Math.min(q.x0, P.getX(i)); q.x1 = Math.max(q.x1, P.getX(i));
            q.y0 = Math.min(q.y0, P.getY(i)); q.y1 = Math.max(q.y1, P.getY(i));
          }
          for (const q of tab) q.wing = q.n > 200 && Math.abs(q.y0 - 0.939) < 0.004 && Math.abs(q.y1 - 1.078) < 0.004 && q.x1 - q.x0 < 0.13;
          // the cap's level in the file (rough): the one level that holds exactly 182 cream points at x > 0.085, z >= -0.13
          const C = G.getAttribute("color");
          const capLevel: number[] = [];
          if (tier === "rough" && C) {
            const levels = new Map<string, number>();
            for (let i = 0; i < N; i++) {
              if (P.getX(i) <= 0.085 || P.getZ(i) < -0.13) continue;
              if (Math.abs(C.getX(i) - 0.71) >= 0.02 || Math.abs(C.getY(i) - 0.6) >= 0.02 || Math.abs(C.getZ(i) - 0.37) >= 0.02) continue;
              const k = P.getY(i).toFixed(5);
              levels.set(k, (levels.get(k) ?? 0) + 1);
            }
            for (const [k, c] of levels) if (c === 182) capLevel.push(+k);
          }
          // the level faces of the shirt's top (cap.ts): three points within 0.5 mm of one height, from topFrom to under 1.07 m
          const topFrom = tier === "rough" && capLevel.length ? Math.min(1.0, Math.min(...capLevel) - 0.005) : 1.0;
          const flat = I ? G.toNonIndexed() : G.clone();
          const FP = flat.getAttribute("position");
          const flag = new Float32Array(FP.count * 3);
          for (let t = 0; t < FP.count / 3; t++) {
            const ya = FP.getY(t * 3), yb = FP.getY(t * 3 + 1), yc = FP.getY(t * 3 + 2);
            const low = Math.min(ya, yb, yc);
            if (Math.max(ya, yb, yc) - low <= 0.0005 && low >= topFrom && low < 1.07) flag.fill(1, t * 9, t * 9 + 9);
          }
          flat.setAttribute("color", new T.BufferAttribute(flag, 3));

          const usable = (m: any, mat: any): boolean => m.isMesh && !(mat.transparent && mat.opacity < 0.5);
          const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: true, samples: 0, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false });
          const bw = win.x1 - win.x0 + 1;
          const bh = win.y1 - win.y0 + 1;
          const raw = (m: any, mat: any, mode: string, extra?: any): any => {
            const x = new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, fog: false, toneMapped: false, color: 0xffffff, ...extra });
            x.onBeforeCompile = (sh: any) => {
              sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBind = position;");
              const enc = (expr: string): string => `float q = floor(clamp(${expr}, 0.0, 1.0) * 65535.0 + 0.5); float hi = floor(q / 256.0); gl_FragColor = vec4(hi / 255.0, (q - hi * 256.0) / 255.0, gl_FrontFacing ? 1.0 : 0.5, 1.0);`;
              const tail = mode === "vcol" ? "gl_FragColor = vec4(vColor.rgb, 1.0);" : mode === "flat" ? "gl_FragColor = vec4(diffuse, 1.0);" : mode === "y" ? enc("(vBind.y + 1.0) / 3.0") : enc("(vBind.x + 1.0) / 2.0");
              sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + tail);
            };
            x.customProgramCacheKey = () => "capclose" + mode + (extra && extra.vertexColors ? "v" : "");
            if (!usable(m, mat)) x.visible = false;
            return x;
          };
          const pass = (keptP: any[], fn: (m: any, mat: any) => any): number[] => {
            for (let j = 0; j < all.length; j++) {
              const m = all[j];
              const k0 = keptP[j];
              m.material = Array.isArray(k0) ? k0.map((mat: any) => fn(m, mat)) : fn(m, k0);
            }
            renderer.setRenderTarget(rt);
            renderer.autoClear = true;
            renderer.render(s.scene, s.camera);
            const buf = new Uint8Array(bw * bh * 4);
            renderer.readRenderTargetPixels(rt, win.x0, h - 1 - win.y1, bw, bh, buf);
            renderer.setRenderTarget(null);
            const out = new Array<number>(bw * bh * 4);
            for (let y = 0; y < bh; y++) {
              const src = (bh - 1 - y) * bw * 4;
              for (let k = 0; k < bw * 4; k++) out[y * bw * 4 + k] = buf[src + k]!;
            }
            return out;
          };
          const black = new T.Color(0, 0, 0);
          const read = (): any => {
            const keptP = all.map((m) => m.material);
            const bgP = s.scene.background;
            const fogP = s.scene.fog;
            s.scene.background = new T.Color(0, 0, 0);
            s.scene.fog = null;
            // the paint alone, no light, to the page's canvas (as the print drew it); the canvas's bytes in the window
            for (let j = 0; j < all.length; j++) {
              const m = all[j];
              const k0 = keptP[j];
              const mk = (mat: any): any => {
                const x = new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, fog: false, toneMapped: false, color: mat.color ? mat.color.clone() : new T.Color(1, 1, 1), map: mat.map ?? null, vertexColors: !!mat.vertexColors });
                if (!usable(m, mat)) x.visible = false;
                return x;
              };
              m.material = Array.isArray(k0) ? k0.map(mk) : mk(k0);
            }
            renderer.setRenderTarget(null);
            renderer.autoClear = true;
            renderer.render(s.scene, s.camera);
            const cv = document.createElement("canvas");
            cv.width = bw;
            cv.height = bh;
            const c2 = cv.getContext("2d")!;
            c2.drawImage(renderer.domElement, win.x0, win.y0, bw, bh, 0, 0, bw, bh);
            const paint = Array.from(c2.getImageData(0, 0, bw, bh).data);
            // the numbers: the shirt 10 in R and the island's number in G, B; the head 1; every other mesh 2
            const keptCol = G.getAttribute("color") ?? null;
            const c = new Float32Array(N * 3);
            for (let i = 0; i < N; i++) {
              const o = of[i]! + 1;
              c[i * 3] = 10 / 255;
              c[i * 3 + 1] = (o >> 8) / 255;
              c[i * 3 + 2] = (o & 255) / 255;
            }
            G.setAttribute("color", new T.BufferAttribute(c, 3));
            const ids = pass(keptP, (m, mat) => (m === shirt ? raw(m, mat, "vcol", { vertexColors: true }) : raw(m, mat, "flat", { color: new T.Color().setRGB((m === head ? 1 : 2) / 255, 0, 0) })));
            if (keptCol) G.setAttribute("color", keptCol);
            else G.deleteAttribute("color");
            const vcol = pass(keptP, (m, mat) => (m === shirt && keptCol ? raw(m, mat, "vcol", { vertexColors: true }) : raw(m, mat, "flat", { color: black })));
            const bindY = pass(keptP, (m, mat) => raw(m, mat, "y"));
            const bindX = pass(keptP, (m, mat) => raw(m, mat, "x"));
            shirt.geometry = flat;
            const level = pass(keptP, (m, mat) => (m === shirt ? raw(m, mat, "vcol", { vertexColors: true }) : raw(m, mat, "flat", { color: black })));
            shirt.geometry = G;
            all.forEach((m, j) => {
              m.material = keptP[j];
            });
            s.scene.background = bgP;
            s.scene.fog = fogP;
            return { tick: v.state().tick, paint, ids, vcol, bindY, bindX, level };
          };
          const poses = [read()];
          v.step(tick);
          v.setCamera(eye, aim, fov);
          v.still("eyes");
          poses.push(read());
          rt.dispose();
          flat.dispose();
          const r4 = (x: number): number => +x.toFixed(4);
          return {
            canvas: [renderer.domElement.width, renderer.domElement.height],
            cloth: shirtName,
            islands: tab.map((q) => ({ n: q.n, x0: r4(q.x0), x1: r4(q.x1), y0: r4(q.y0), y1: r4(q.y1), wing: q.wing })),
            capLevel,
            poses,
          };
        },
        { tier, eye: EYE, aim: AIM, fov: FOV, w: W, h: H, win: WIN, tick: TICK },
      );

      expect(got.canvas, `${tier}: the page's still is not ${W} x ${H}`).toEqual([W, H]);
      if (tier === "rough") expect(got.capLevel.length, `rough: the cap is not told: one level with 182 cream points wanted (${got.capLevel.join(", ") || "none"})`).toBe(1);
      const bw = WIN.x1 - WIN.x0 + 1;
      const bh = WIN.y1 - WIN.y0 + 1;
      const counts: Count[] = [];
      for (const p of got.poses) {
        expect(p.ids.length, `${tier}: the window's bytes`).toBe(bw * bh * 4);
        const cap: number[] = [];
        const level: number[] = [];
        const facing: number[] = [];
        let wing = 0;
        const isHead = new Uint8Array(bw * bh);
        const darkPaint: number[] = [];
        for (let i = 0; i < bw * bh; i++) {
          const r = p.ids[i * 4]!;
          if (r === 1) {
            isHead[i] = 1;
            if (p.paint[i * 4]! < DARK_PAINT_RED_UNDER) darkPaint.push(i);
          }
          if (r !== 10) continue;
          const onLevel = p.level[i * 4]! >= 128;
          if (onLevel) level.push(i);
          if (tier === "film") {
            if (onLevel) cap.push(i);
            continue;
          }
          const q = got.islands[p.ids[i * 4 + 1]! * 256 + p.ids[i * 4 + 2]! - 1];
          if (!q) throw new Error(`rough: px ${WIN.x0 + (i % bw)}, ${WIN.y0 + Math.floor(i / bw)} names no island`);
          if (q.wing) {
            wing++;
            continue;
          }
          const y = ((p.bindY[i * 4]! * 256 + p.bindY[i * 4 + 1]!) / 65535) * 3 - 1;
          const x = ((p.bindX[i * 4]! * 256 + p.bindX[i * 4 + 1]!) / 65535) * 2 - 1;
          const cream = CREAM_BYTES.every((b, k) => Math.abs(p.vcol[i * 4 + k]! - b) <= CREAM_WITHIN);
          if (cream && got.capLevel.some((l) => Math.abs(y - l) < CAP_LEVEL_WITHIN_M) && x > CAP_LEFT_OF_M) {
            cap.push(i);
            continue;
          }
          if (q.n >= 20 && q.y0 >= 1.06 && q.y1 <= 1.078 && Math.max(-q.x0, q.x1) > 0.15) facing.push(i);
        }
        // the head's pieces: px of the head that touch, 4 ways
        const seenPx = new Uint8Array(bw * bh);
        const pieces: number[][] = [];
        for (let i = 0; i < bw * bh; i++) {
          if (!isHead[i] || seenPx[i]) continue;
          const stack = [i];
          const piece: number[] = [];
          seenPx[i] = 1;
          while (stack.length) {
            const k = stack.pop()!;
            piece.push(k);
            const x = k % bw;
            const y = (k - x) / bw;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
              const xx = x + dx;
              const yy = y + dy;
              if (xx < 0 || yy < 0 || xx >= bw || yy >= bh) continue;
              const n = yy * bw + xx;
              if (isHead[n] && !seenPx[n]) {
                seenPx[n] = 1;
                stack.push(n);
              }
            }
          }
          pieces.push(piece);
        }
        pieces.sort((a, b) => b.length - a.length);
        const headPx = pieces.reduce((sum, q) => sum + q.length, 0);
        const count: Count = {
          tick: p.tick,
          cap: cap.length,
          level: level.length,
          facing: facing.length,
          wing,
          head: headPx,
          face: pieces[0]?.length ?? 0,
          dark: pieces[1]?.length ?? 0,
          darkBox: boxOf(pieces[1] ?? [], bw),
          otherHeadPieces: headPx - (pieces[0]?.length ?? 0) - (pieces[1]?.length ?? 0),
          darkPaint: darkPaint.length,
          darkPaintBox: boxOf(darkPaint, bw),
          capBox: boxOf(cap, bw),
          facingBox: boxOf(facing, bw),
        };
        counts.push(count);
        console.log(
          `B5181_CAP_CLOSE ${tier} tick ${count.tick} (${got.cloth}${tier === "rough" ? `, the cap's level ${got.capLevel.join(", ")} m` : ""}): the cap ${count.cap} px (${count.capBox}); level faces of the shirt's top ${count.level} px; ` +
            `the facing's kept end ${count.facing} px (${count.facingBox}); the wings ${count.wing} px; the head ${count.head} px: the face's piece ${count.face}, the dark part ${count.dark} (${count.darkBox}), other pieces ${count.otherHeadPieces}; the head's px with paint red under ${DARK_PAINT_RED_UNDER}: ${count.darkPaint} (${count.darkPaintBox})`,
        );
      }
      expect(counts.map((c) => c.tick), `${tier}: the ticks drawn`).toEqual([0, TICK]);
      return counts;
    } finally {
      await context.close();
    }
  }

  const read = (tier: Tier): Promise<Count[]> => {
    let got = reads.get(tier);
    if (!got) {
      got = draw(tier);
      got.catch(() => undefined);
      reads.set(tier, got);
    }
    return got;
  };

  it(
    "rough at rest: the cap, at most 8 px",
    async () => {
      const [rest] = await read("rough");
      expect(rest!.cap, `rough at rest: the cap ${rest!.cap} px (${rest!.capBox})`).toBeLessThanOrEqual(CAP_PX_MOST);
    },
    300_000,
  );

  it("rough at rest: the facing's kept end, at most 68 px", async () => {
    const [rest] = await read("rough");
    expect(rest!.facing, `rough at rest: the facing's kept end ${rest!.facing} px (${rest!.facingBox})`).toBeLessThanOrEqual(FACING_PX_MOST_AT_REST);
  });

  it("rough at tick 124: the cap, at most 8 px", async () => {
    const [, at] = await read("rough");
    expect(at!.cap, `rough at tick ${TICK}: the cap ${at!.cap} px (${at!.capBox})`).toBeLessThanOrEqual(CAP_PX_MOST);
  });

  it("rough at tick 124: the facing's kept end, at most 265 px", async () => {
    const [, at] = await read("rough");
    expect(at!.facing, `rough at tick ${TICK}: the facing's kept end ${at!.facing} px (${at!.facingBox})`).toBeLessThanOrEqual(FACING_PX_MOST_AT_TICK);
  });

  it("rough at tick 124: the head's dark part, at most 163 px", async () => {
    const [, at] = await read("rough");
    expect(at!.dark, `rough at tick ${TICK}: the head's dark part ${at!.dark} px (${at!.darkBox}); other pieces ${at!.otherHeadPieces} px`).toBeLessThanOrEqual(HEAD_DARK_PX_MOST);
  });

  it("rough at rest: the head's dark paint (red under 140 with no light), at most 0 px", async () => {
    const [rest] = await read("rough");
    expect(rest!.darkPaint, `rough at rest: the head's px with paint red under ${DARK_PAINT_RED_UNDER}: ${rest!.darkPaint} (${rest!.darkPaintBox})`).toBeLessThanOrEqual(HEAD_DARK_PAINT_PX_MOST_AT_REST);
  });

  it("rough at tick 124: the head's dark paint (red under 140 with no light), at most 229 px", async () => {
    const [, at] = await read("rough");
    expect(at!.darkPaint, `rough at tick ${TICK}: the head's px with paint red under ${DARK_PAINT_RED_UNDER}: ${at!.darkPaint} (${at!.darkPaintBox})`).toBeLessThanOrEqual(HEAD_DARK_PAINT_PX_MOST_AT_TICK);
  });

  it(
    "film at rest: level faces of the shirt's top, at most 8 px",
    async () => {
      const [rest] = await read("film");
      expect(rest!.cap, `film at rest: level faces of the shirt's top ${rest!.cap} px (${rest!.capBox})`).toBeLessThanOrEqual(CAP_PX_MOST);
    },
    300_000,
  );

  it("film at tick 124: level faces of the shirt's top, at most 8 px", async () => {
    const [, at] = await read("film");
    expect(at!.cap, `film at tick ${TICK}: level faces of the shirt's top ${at!.cap} px (${at!.capBox})`).toBeLessThanOrEqual(CAP_PX_MOST);
  });
});
