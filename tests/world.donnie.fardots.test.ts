// B3788 (1) and (2), lead, Dec 8, 2026, 9:30 AM MT: "red row first (dots 0 at the far tick and three more ticks, with the
// samples on and off), then the mend in the fit." B3828 (2), 9:53 AM MT: "at tick 71 and ticks 40, 100 and 125 of E3.04,
// read with the samples as each tier ships them; samples off is a print beside it, not the row. Bar: dots 0".
//
// THE FAR FRAME: the game's own capture page (mode=capture, preset night.open, seed 2, each tier, 1280 x 720, captions=0 by
// B3766 (4)), stepped by the engine's own step to a tick of Donnie's line E3.04 (ticks 12 to 130), drawn from the seat's
// eye (0, 1.25, 0.898) at 13.3 degrees with the aim that puts his mouth's point (state().men.Donnie.mouth) at px 640,400.
// Nothing of the men's state is set by hand. The far tick is 71 (the first mouth's and the join's); the three more are
// 40, 100 and 125 of the same line.
//
// A DOT (the first mouth's rule, fardots.py of agent/mouth-inside-trials 52bbe26a6, for a head whose teeth are meshes of
// their own): the head file is drawn twice in flat colours that take no light, once as it is (pipeline/mouth/maskhead.py,
// then join_variants.py teethflat: the skin one grey, each part of the mouth's piece and each row of teeth a colour of its
// own) and once with the piece's triangles and the teeth's made to nothing (join_variants.py nopiece, then the same two).
// The piece shows at a px where the two stills differ by more than 8 in a channel. The opening is the largest 4-joined
// piece of those px, its holes filled, grown 2 px. A dot is a px where the piece shows outside the opening: the inside
// of his mouth seen through his skin, or before it.
//
// THE SAMPLES: the row is read with the samples the tier ships (what the page asks of GL, printed). Beside it, a print
// with no bar: the same count with every multisample store the page asks of GL given 0 samples (the first mouth's
// far_why.mjs switch). A dot that stands with the samples off is a whole px; one that stands only with them on is one
// sample or more of a px.
//
// The bar is 0 at each of the four ticks on each tier: eight rows. At tick 125 his mouth is all but shut and the opening
// by this rule is a few px; what shows of the piece beside it counts as dots there as anywhere. The head read is the
// tree's own head of the tier, or the file named by DONNIE_FARDOTS_ROUGH or DONNIE_FARDOTS_FILM (a trial, by hand).
// The rows judge no look.
import { describe, expect, it } from "vitest";
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const W = 1280;
const H = 720;
const EYE = [0, 1.25, 0.898];
const AT = [640, 400];
const FOV = 13.3;
const FAR_TICK = 71;
const TICKS = [40, FAR_TICK, 100, 125];
const LINE = "E3.04";
const DOTS_BAR = 0;
type Tier = "rough" | "film";
const headOf = (tier: Tier): string => {
  const file = path.resolve((tier === "rough" ? process.env.DONNIE_FARDOTS_ROUGH : process.env.DONNIE_FARDOTS_FILM) ?? path.join(ROOT, `public/assets/men/donnie-head.${tier}.glb`));
  if (`${fs.realpathSync(file)}/`.includes("/references/approved/")) throw new Error("a file under references/approved is never handed to a tool");
  return file;
};

type Vec = number[];
const sub = (a: Vec, b: Vec): Vec => a.map((v, i) => v - b[i]!);
const dot = (a: Vec, b: Vec): number => a.reduce((s, v, i) => s + v * b[i]!, 0);
const norm = (a: Vec): Vec => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a: Vec, b: Vec): Vec => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
const pxOf = (p: Vec, aim: Vec): Vec => {
  const f = norm(sub(aim, EYE)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, EYE); const t = Math.tan((FOV * Math.PI) / 360);
  return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)];
};
/** The aim that puts the point p at the px AT (far_frame_man.mjs's own steps). */
const aimFor = (p: Vec): Vec => {
  let aim = p.slice();
  for (let i = 0; i < 40; i++) {
    const f = norm(sub(aim, EYE)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = pxOf(p, aim);
    const k = (Math.tan((FOV * Math.PI) / 360) * Math.hypot(...sub(p, EYE))) / (H / 2);
    aim = aim.map((v, j) => v + r[j]! * (got[0]! - AT[0]!) * k - u[j]! * (got[1]! - AT[1]!) * k);
  }
  return aim.map((v) => Math.round(v * 1e5) / 1e5);
};

interface Still { tick: number; lineId: string | null; mouth: Vec; url: string; asked: number[] }
interface Dots { shows: number; pieces: number[]; opening: number; dots: { x: number; y: number; with: number[]; without: number[] }[] }
interface Read { head: string; way: Record<"on" | "off", { tick: number; lineId: string | null; asked: number[]; d: Dots }[]> }

/** The two flat-colour files of the head, in a folder of their own under the machine's temp folder. */
function flatPair(HEAD: string): { mask: Buffer; nomask: Buffer; dir: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fardots-"));
  const py = (tool: string, ...a: string[]): void => { execFileSync("python3", ["-B", path.join(ROOT, "pipeline/mouth", tool), ...a], { stdio: ["ignore", "ignore", "inherit"] }); };
  const f = (n: string): string => path.join(dir, n);
  py("maskhead.py", HEAD, f("m0.glb")); py("join_variants.py", f("m0.glb"), f("mask.glb"), "teethflat");
  py("join_variants.py", HEAD, f("np.glb"), "nopiece"); py("maskhead.py", f("np.glb"), f("n0.glb")); py("join_variants.py", f("n0.glb"), f("nomask.glb"), "teethflat");
  return { mask: fs.readFileSync(f("mask.glb")), nomask: fs.readFileSync(f("nomask.glb")), dir };
}

async function readTier(tier: Tier): Promise<Read> {
  const HEAD = headOf(tier);
  const pair = flatPair(HEAD);
  const port = 5300 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
  const stopSrv = (): void => { try { if (srv.pid) process.kill(-srv.pid); } catch { /* gone */ } };
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  try {
    for (let i = 0; i < 60; i++) {
      try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); }
    }
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const stills = async (body: Buffer, off: boolean): Promise<Still[]> => {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.addInitScript((s0: boolean) => {
          const w = window as any; w.__rbs = [];
          const o = WebGL2RenderingContext.prototype.renderbufferStorageMultisample;
          WebGL2RenderingContext.prototype.renderbufferStorageMultisample = function (this: WebGL2RenderingContext, tg: number, n: number, f: number, wd: number, ht: number) { w.__rbs.push(n); return o.call(this, tg, s0 ? 0 : n, f, wd, ht); };
        }, off);
        let served = 0;
        await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route: { fulfill: (opts: unknown) => Promise<void> }) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body }); });
        await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&w=${W}&h=${H}&preset=night.open&captions=0&seed=2`, { waitUntil: "domcontentloaded", timeout: 120_000 });
        await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), { timeout: 600_000 });
        await page.evaluate(() => (window as any).vrPoker.ready);
        if (served < 1) throw new Error(`the page did not ask for his ${tier} head`);
        const out: Still[] = [];
        for (const tick of TICKS) {
          const at = await page.evaluate((t: number) => {
            const api = (window as any).vrPoker; api.step(t - api.state().tick);
            const w = api.state(); const m = w.men.Donnie;
            return { tick: w.tick as number, lineId: (m.lineId ?? null) as string | null, mouth: Array.from(m.mouth as number[]) };
          }, tick);
          const aim = aimFor(at.mouth);
          const got = await page.evaluate((c: { eye: number[]; aim: number[]; fov: number }) => {
            const w = window as any; w.vrPoker.setCamera(c.eye, c.aim, c.fov);
            return { url: w.vrPoker.still("eyes") as string, asked: Array.from(new Set(w.__rbs as number[])) };
          }, { eye: EYE, aim, fov: FOV });
          out.push({ ...at, ...got });
        }
        return out;
      } finally { await ctx.close(); }
    };
    const read: Read = { head: `${path.relative(ROOT, HEAD)} sha256 ${createHash("sha256").update(fs.readFileSync(HEAD)).digest("hex").slice(0, 8)}`, way: { on: [], off: [] } };
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const bench = await ctx.newPage();
    await bench.goto("about:blank");
    try {
      for (const way of ["on", "off"] as const) {
        const withPiece = await stills(pair.mask, way === "off");
        const without = await stills(pair.nomask, way === "off");
        for (let i = 0; i < TICKS.length; i++) {
          const a = withPiece[i]!, b = without[i]!;
          if (a.tick !== TICKS[i] || b.tick !== TICKS[i]) throw new Error(`the page stands at tick ${a.tick} and ${b.tick}, not ${TICKS[i]}`);
          const d: Dots = await bench.evaluate(async (u: { a: string; b: string; W: number; H: number }) => {
            const pixels = async (url: string): Promise<Uint8ClampedArray> => {
              const img = new Image();
              await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
              if (img.width !== u.W || img.height !== u.H) throw new Error(`the still is ${img.width} x ${img.height}`);
              const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
              const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
              return g.getImageData(0, 0, c.width, c.height).data;
            };
            const A = await pixels(u.a), B = await pixels(u.b); const Wd = u.W, Ht = u.H, N = Wd * Ht;
            const flat = new Uint8Array(N); let shows = 0;
            for (let i = 0; i < N; i++) { const k = i * 4; if (Math.max(Math.abs(A[k]! - B[k]!), Math.abs(A[k + 1]! - B[k + 1]!), Math.abs(A[k + 2]! - B[k + 2]!)) > 8) { flat[i] = 1; shows++; } }
            // 4-joined pieces of the px where the piece shows
            const lab = new Int32Array(N); const sizes: number[] = [0]; const stack: number[] = [];
            const spread = (from: number, ok: (i: number) => boolean, mark: (i: number) => void): number => {
              let n = 0; stack.length = 0; stack.push(from); mark(from);
              while (stack.length) {
                const i = stack.pop()!; n++; const x = i % Wd;
                if (x > 0 && ok(i - 1)) { mark(i - 1); stack.push(i - 1); }
                if (x < Wd - 1 && ok(i + 1)) { mark(i + 1); stack.push(i + 1); }
                if (i >= Wd && ok(i - Wd)) { mark(i - Wd); stack.push(i - Wd); }
                if (i < N - Wd && ok(i + Wd)) { mark(i + Wd); stack.push(i + Wd); }
              }
              return n;
            };
            for (let i = 0; i < N; i++) if (flat[i] && !lab[i]) { const id = sizes.length; sizes.push(spread(i, (j) => flat[j] === 1 && lab[j] === 0, (j) => { lab[j] = id; })); }
            let big = 0; for (let id = 1; id < sizes.length; id++) if (big === 0 || sizes[id]! > sizes[big]!) big = id;
            // the largest piece, its holes filled (what the picture's edge cannot reach round it), grown 2 px
            let op = new Uint8Array(N);
            if (big) {
              const out = new Uint8Array(N); const free = (j: number): boolean => lab[j] !== big && out[j] === 0; const set = (j: number): void => { out[j] = 1; };
              for (let x = 0; x < Wd; x++) { if (free(x)) spread(x, free, set); if (free(N - Wd + x)) spread(N - Wd + x, free, set); }
              for (let y = 0; y < Ht; y++) { if (free(y * Wd)) spread(y * Wd, free, set); if (free(y * Wd + Wd - 1)) spread(y * Wd + Wd - 1, free, set); }
              for (let i = 0; i < N; i++) op[i] = out[i] ? 0 : 1;
              for (let it = 0; it < 2; it++) {
                const nx = op.slice();
                for (let i = 0; i < N; i++) if (op[i]) { const x = i % Wd; if (x > 0) nx[i - 1] = 1; if (x < Wd - 1) nx[i + 1] = 1; if (i >= Wd) nx[i - Wd] = 1; if (i < N - Wd) nx[i + Wd] = 1; }
                op = nx;
              }
            }
            let opening = 0; const dots: { x: number; y: number; with: number[]; without: number[] }[] = [];
            for (let i = 0; i < N; i++) { if (op[i]) opening++; else if (flat[i]) dots.push({ x: i % Wd, y: Math.floor(i / Wd), with: [A[i * 4]!, A[i * 4 + 1]!, A[i * 4 + 2]!], without: [B[i * 4]!, B[i * 4 + 1]!, B[i * 4 + 2]!] }); }
            return { shows, pieces: sizes.slice(1).sort((p, q) => q - p).slice(0, 8), opening, dots };
          }, { a: a.url, b: b.url, W, H });
          read.way[way].push({ tick: a.tick, lineId: a.lineId, asked: a.asked, d });
        }
      }
    } finally { await ctx.close(); }
    /* eslint-enable @typescript-eslint/no-explicit-any */
    return read;
  } finally {
    await browser.close();
    stopSrv();
    fs.rmSync(pair.dir, { recursive: true, force: true });
  }
}

describe("Donnie's far frame as the game draws it (capture, night.open, seed 2, 1280 x 720, captions=0, his mouth's point at 640,400 at 13.3 degrees): the inside of his mouth shows at no px outside its opening (B3788 (1), (2); B3828 (2))", () => {
  const reads = new Map<Tier, Promise<Read>>();
  const of = (tier: Tier): Promise<Read> => {
    if (!reads.has(tier)) reads.set(tier, readTier(tier));
    return reads.get(tier)!;
  };
  const said = (d: Dots): string => d.dots.map((p) => `${p.x},${p.y} (${p.with.join(",")} against ${p.without.join(",")})`).join("; ") || "none";
  for (const tier of ["rough", "film"] as const) {
    for (const tick of TICKS) {
      it(`${tier}, tick ${tick}${tick === FAR_TICK ? ", the far tick" : ""}, the samples as the tier ships them: dots ${DOTS_BAR} (px where the mouth's piece or his teeth show outside the opening, by the two flat-colour stills; beside it with no bar, the same with the samples off)`, async () => {
        const r = await of(tier); const t = r.way.on.find((q) => q.tick === tick)!; const off = r.way.off.find((q) => q.tick === tick)!;
        console.log(`[fardots] ${tier}, ${r.head}; tick ${t.tick}, line ${t.lineId}, the samples as shipped (the page asked GL for ${t.asked.join(" and ") || "no multisample store"}): the piece shows at ${t.d.shows} px in pieces of ${t.d.pieces.join(", ")}; the opening ${t.d.opening} px; dots ${t.d.dots.length}: ${said(t.d)}`);
        console.log(`[fardots] ${tier}, tick ${off.tick}, beside it with no bar, the samples off (0 given where the page asks ${off.asked.join(" and ") || "none"}): the piece shows at ${off.d.shows} px in pieces of ${off.d.pieces.join(", ")}; the opening ${off.d.opening} px; dots ${off.d.dots.length}: ${said(off.d)}`);
        expect(t.lineId, "the tick stands inside his line").toBe(LINE);
        expect(t.d.dots.length, `dots at ${said(t.d)}`).toBeLessThanOrEqual(DOTS_BAR);
      }, 900_000);
    }
  }
});
