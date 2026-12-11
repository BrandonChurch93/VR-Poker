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
// The piece shows at a px where the two stills differ by more than 8 in a channel. A dot is a px where the piece shows
// outside the opening: the inside of his mouth seen through his skin, or before it.
//
// THE OPENING (B3880 (1), lead, Dec 8, 11:01 AM MT: "every joined piece that holds teeth colours or lies within 2 px of
// the lips' line counts as the opening"): the largest 4-joined piece of the px where the piece shows, its holes filled,
// grown 2 px (the first rule, kept), and with it every other 4-joined piece that (a) holds a px within 48 in each
// channel of a teeth row's flat colour (255,0,0 or 0,255,0) in the still with the piece, or (b) lies, every px of it by
// its middle, within 1 px of the lips' line (B3934 (1), lead, Dec 8, 11:59 AM MT: "clause (b) at 1 px in place of 2 (your
// corner px lie 0.1 to 0.7 px from it)"; each row's title says how many px clause (b) took when the row was read on
// the heads named in TOOK_ON, and each row's line prints the live count). THE LIPS' LINE (B3961 (3), lead, Dec 8,
// 12:07 PM MT: "read it from the skin's own lip loop, not from the piece's sewn rim, so that it does not move when a
// piece is unsewn"): his skin's open edges (an edge that one skin triangle alone holds, points that share a rest place
// taken as one) join into loops; the line is every edge of the loop, or loops, that hold an edge whose two ends are at
// rest also places of points of the mouth's piece. Each point is taken from the page as the game poses it at that
// tick and carried to px by the camera the still is drawn with. If the page gives no such edge the row fails by name.
// (Until B3961 (3) the line was the piece's own edges that lie on skin points; on the landed heads the two are the same
// 35 edges on rough and 81 on film, and a trial that moves the piece's loop back at a corner loses the old line there.)
// Or (c), THE SLIT (B3954 (4), lead, Dec 8, 12:05 PM MT: "The four dots on the lips' slit are the skin's own gap: bring
// the slit into the opening's rule"): every px of the piece holds a GAP POINT. Of 8 x 8 points of the px, each at its
// cell's middle, read from the head as the page poses it (pipeline/mouth/piece_before_skin.py, "slit"), a gap point is
// one where the nearest of all triangles on the eye's line (his skin whichever way it faces, the piece and the teeth
// where they face the eye) is the piece's or the teeth's and the first skin triangle behind it has its back to the eye:
// the line comes in between his lips without meeting his skin. Each row's line prints what clause (c) took and, for
// each dot left, its gap points of 64.
// Clause (c) takes no more than SLIT_MOST px at any tick on either tier (B3987 (1), lead, Dec 8, 12:35 PM MT: "(c) takes no
// more than 8 px at any tick on either tier, and the row prints what it took"); when the cap was written it took 0, 0, 0, 4
// on rough bb3f2c36 and 0, 0, 0, 0 on film b48f5f03 at ticks 40, 71, 100, 125.
// Why: with his lips all but shut (tick 125) the slit between them shows in several pieces, and the first rule counted
// all but the largest as dots. The count by the first rule alone is printed beside each row, with no bar.
//
// THE SAMPLES: the row is read with the samples the tier ships (what the page asks of GL, printed). Beside it, a print
// with no bar: the same count with every multisample store the page asks of GL given 0 samples (the first mouth's
// far_why.mjs switch). A dot that stands with the samples off is a whole px; one that stands only with them on is one
// sample or more of a px.
//
// BEFORE THE SKIN (B3880 (2), lead, Dec 8, 11:01 AM MT: "A separate row, red first: no triangle of the mouth's piece
// stands before the skin's front at a px that shows. Bar 0 px."): at each px where the piece shows (the same px as
// above, with the samples as the tier ships them), read at the px's middle from the head as the page poses it at that
// tick (every point of the head's mesh and of the two teeth nodes, taken from the page): the px counts when, of the
// triangles that face the eye there, the nearest is the piece's (a head triangle with no skin point) and a triangle of
// his skin lies behind it on the same line (pipeline/mouth/piece_before_skin.py). TWO CLASSES (B3934 (2), B3961 (1), lead,
// Dec 8, 12:07 PM MT: "The bar of 0 stands on the NEAR class (under 50 mm: the piece stands before the skin it belongs
// under). The far class (the hollow's wall seen through the open mouth with the head's far side behind it: triangle
// 6942) is printed in each row's line with no bar."): near, the skin's front under 50 mm behind the piece; far, 50 mm
// or farther. Beside them with no bar the tool's own print: at how many of the px a skin triangle with its back to the
// eye lies between the piece and that front. Eight rows more, bar 0 px on the near class; each
// prints its px with the triangle and how far behind it the skin lies. On rough the head read is the one the still was
// drawn from. On film the still is 16 draws laid together, each at its own place in the shutter (src/capture/api.ts,
// beforeSample), and the head is read as the last of them left it: the row reads that one of the sixteen.
//
// The bar is 0 at each of the four ticks on each tier: eight rows. The head read is the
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
// clause (b) of the opening: a piece counts when every px of it lies, by its middle, within this many px of the lips' line (B3934 (1))
const LINE_PX = 1;
// what clause (b) took, in px, when the rows were read on the heads named in TOOK_ON (each row's line prints the live count beside it)
const TOOK: Record<"rough" | "film", Record<number, number>> = { rough: { 40: 1, 71: 4, 100: 6, 125: 0 }, film: { 40: 0, 71: 0, 100: 0, 125: 7 } };
const TOOK_ON: Record<"rough" | "film", string> = { rough: "rough bb3f2c36", film: "film ac37fba3" };
// B3987 (1): the most px clause (c), the slit, may take at one tick
const SLIT_MOST = 8;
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

interface Posed { name: string; world: string; index: string; part: string | null }
interface Still { tick: number; lineId: string | null; mouth: Vec; url: string; asked: number[]; rim: number[]; aim: Vec; meshes: Posed[] }
interface Before { px: number; outside: number; inside: number; at: { x: number; y: number; triangle: number; parts: number[]; mm: number; back: boolean; skin: number }[]; teethBeside: number; read: number; slit: { x: number; y: number; gap: number; of: number }[] }
interface Dots { showsAt: number[]; shows: number; pieces: number[]; opening: number; first: number; byTeeth: number[]; byLine: number[]; byLineAt: number[]; bySlit: number[]; dots: { x: number; y: number; with: number[]; without: number[]; piece: number; gap: number }[] }
interface Read { head: string; way: Record<"on" | "off", { tick: number; lineId: string | null; asked: number[]; d: Dots; before: Before }[]> }

/** The two flat-colour files of the head, in a folder of their own under the machine's temp folder. */
function flatPair(HEAD: string): { mask: Buffer; nomask: Buffer; dir: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fardots-"));
  const py = (tool: string, ...a: string[]): void => { execFileSync("python3", ["-B", path.join(ROOT, "pipeline/mouth", tool), ...a], { stdio: ["ignore", "ignore", "inherit"] }); };
  const f = (n: string): string => path.join(dir, n);
  py("maskhead.py", HEAD, f("m0.glb")); py("join_variants.py", f("m0.glb"), f("mask.glb"), "teethflat");
  py("join_variants.py", HEAD, f("np.glb"), "nopiece"); py("maskhead.py", f("np.glb"), f("n0.glb")); py("join_variants.py", f("n0.glb"), f("nomask.glb"), "teethflat");
  // SCRATCH READ (B6044 (4)): where DONNIE_FARDOTS_ONEFLAT names a tool, the still with the piece is drawn from mask.glb with every point of the piece given ONE flat
  // colour by that tool. The dots' counts of such a draw are not the rows': the teeth rule reads the parts' own colours. Without the knob nothing changes.
  if (process.env.DONNIE_FARDOTS_ONEFLAT) { execFileSync("python3", ["-B", process.env.DONNIE_FARDOTS_ONEFLAT, f("mask.glb"), f("mask1.glb")], { stdio: ["ignore", "ignore", "inherit"] }); fs.renameSync(f("mask1.glb"), f("mask.glb")); }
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
    // SCRATCH PRINT (B6035 (5), lead, Dec 10, 2026, 9:48 PM MT: "The print beside the dots' row that says whether the GL it ran on turns a sample's depth: yes, on
    // scratch, a print with no bar."): before the game's page opens, on a blank page of this same browser. No bar; no row reads it.
    {
      const ctx0 = await browser.newContext(); const blank = await ctx0.newPage();
      try {
        const behind = (await blank.evaluate(`(${GL_TURN})(false)`)) as GlTurn | null; const front = (await blank.evaluate(`(${GL_TURN})(true)`)) as GlTurn | null;
        console.log(glTurnSaid(behind, front));
      } catch (e) { console.log(`[fardots] the GL this ran on: the print could not be made (${String(e).slice(0, 160)})`); } finally { await ctx0.close(); }
    }
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const stills = async (body: Buffer, off: boolean, pose: boolean): Promise<Still[]> => {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.addInitScript((s0: boolean) => {
          const w = window as any; w.__rbs = [];
          // three's own notice of each scene it makes (the far-frame tool's way to the posed head)
          w.__seen = []; const tgt = new EventTarget(); tgt.addEventListener("observe", (e) => w.__seen.push((e as CustomEvent).detail)); w.__THREE_DEVTOOLS__ = tgt;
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
          const got = await page.evaluate((c: { eye: number[]; aim: number[]; fov: number; pose: boolean }) => {
            const w = window as any; w.vrPoker.setCamera(c.eye, c.aim, c.fov);
            const url = w.vrPoker.still("eyes") as string;
            // the lips' line: the loop of the skin's open edges that the piece is sewn to, as posed now (world places, six numbers an edge)
            const rim: number[] = []; const meshes: { name: string; world: string; index: string; part: string | null }[] = [];
            const b64 = (arr: Float32Array | Uint32Array): string => { const by = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); let t = ""; for (let i = 0; i < by.length; i += 0x8000) t += String.fromCharCode(...by.subarray(i, i + 0x8000)); return btoa(t); };
            const posed = (s: any, part: ArrayLike<number> | null): void => {
              const g = s.geometry; const n = g.attributes.position.count as number; const P = new Float32Array(n * 3); s.updateWorldMatrix(true, false); const v = s.position.clone();
              for (let i = 0; i < n; i++) { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
              // SCRATCH READ (B5995 (4a)): the mesh's own place in the room and the shapes' weights as the page holds them at this tick go into the record
              meshes.push({ name: s.name as string, world: b64(P), index: b64(Uint32Array.from(g.index.array as ArrayLike<number>)), part: part ? b64(Float32Array.from(part)) : null, matrixWorld: Array.from(s.matrixWorld.elements as ArrayLike<number>), weights: Array.from((s.morphTargetInfluences ?? []) as ArrayLike<number>), names: s.morphTargetDictionary ?? null } as any);
            };
            for (const sc of (w.__seen as any[]).filter((x) => x && x.isScene)) sc.traverse((root: any) => {
              if (root.name !== "donnie.built") return;
              root.traverse((s: any) => {
                const g = s.geometry; if (!s.isMesh || !g || !g.index || typeof s.getVertexPosition !== "function") return;
                const pk = Object.keys(g.attributes).find((k) => k.toLowerCase() === "_part");
                if (!pk) { if (c.pose && (s.name === "teeth_upper" || s.name === "teeth_lower")) posed(s, null); return; }
                if (c.pose) posed(s, g.attributes[pk].array as ArrayLike<number>);
                const part = g.attributes[pk].array as ArrayLike<number>; const pos = g.attributes.position.array as ArrayLike<number>; const n = g.attributes.position.count as number;
                const key = (i: number): string => `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`;
                const ids = new Map<string, number>(); const wid = new Int32Array(n);
                for (let i = 0; i < n; i++) { const k = key(i); let id = ids.get(k); if (id === undefined) { id = ids.size; ids.set(k, id); } wid[i] = id; }
                const pieceAt = new Set<number>(); for (let i = 0; i < n; i++) if (Math.round(part[i]!) !== 0) pieceAt.add(wid[i]!);
                const idx = g.index.array as ArrayLike<number>; s.updateWorldMatrix(true, false); const v = s.position.clone();
                const place = (i: number): number[] => { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); return [v.x, v.y, v.z]; };
                // the skin's open edges, points that share a rest place taken as one
                const held = new Map<string, number[]>();
                for (let t = 0; t + 2 < idx.length; t += 3) {
                  const tri = [idx[t]!, idx[t + 1]!, idx[t + 2]!]; if (tri.some((i) => Math.round(part[i]!) !== 0)) continue;
                  for (const [a, b] of [[tri[0]!, tri[1]!], [tri[1]!, tri[2]!], [tri[2]!, tri[0]!]] as const) {
                    const wa = wid[a]!, wb = wid[b]!; const k = wa < wb ? `${wa},${wb}` : `${wb},${wa}`; const e = held.get(k); if (e) e[0] = e[0]! + 1; else held.set(k, [1, a, b]);
                  }
                }
                const open = Array.from(held.values()).filter((e) => e[0] === 1);
                // joined into loops; the loops that hold an edge the piece is sewn to
                const up = new Map<number, number>(); const top = (x: number): number => { let r = x; while (up.get(r) !== r) r = up.get(r)!; return r; };
                for (const e of open) { const wa = wid[e[1]!]!, wb = wid[e[2]!]!; if (!up.has(wa)) up.set(wa, wa); if (!up.has(wb)) up.set(wb, wb); const ra = top(wa), rb = top(wb); if (ra !== rb) up.set(ra, rb); }
                const lips = new Set<number>(); for (const e of open) if (pieceAt.has(wid[e[1]!]!) && pieceAt.has(wid[e[2]!]!)) lips.add(top(wid[e[1]!]!));
                for (const e of open) if (lips.has(top(wid[e[1]!]!))) rim.push(...place(e[1]!), ...place(e[2]!));
              });
            });
            return { url, asked: Array.from(new Set(w.__rbs as number[])), rim, meshes };
          }, { eye: EYE, aim, fov: FOV, pose });
          const segs: number[] = [];
          for (let k = 0; k + 5 < got.rim.length; k += 6) segs.push(...pxOf(got.rim.slice(k, k + 3), aim), ...pxOf(got.rim.slice(k + 3, k + 6), aim));
          out.push({ ...at, url: got.url, asked: got.asked, rim: segs, aim, meshes: got.meshes });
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
        const withPiece = await stills(pair.mask, way === "off", true);
        const without = await stills(pair.nomask, way === "off", false);
        for (let i = 0; i < TICKS.length; i++) {
          const a = withPiece[i]!, b = without[i]!;
          if (a.tick !== TICKS[i] || b.tick !== TICKS[i]) throw new Error(`the page stands at tick ${a.tick} and ${b.tick}, not ${TICKS[i]}`);
          if (a.rim.length < 4) throw new Error(`the page gave no edge of the lips' line at tick ${a.tick}`);
          const d: Dots = await bench.evaluate(async (u: { a: string; b: string; W: number; H: number; rim: number[]; linePx: number }) => {
            const pixels = async (url: string): Promise<Uint8ClampedArray> => {
              const img = new Image();
              await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
              if (img.width !== u.W || img.height !== u.H) throw new Error(`the still is ${img.width} x ${img.height}`);
              const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
              const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
              return g.getImageData(0, 0, c.width, c.height).data;
            };
            const A = await pixels(u.a), B = await pixels(u.b); const Wd = u.W, Ht = u.H, N = Wd * Ht;
            const flat = new Uint8Array(N); let shows = 0; const showsAt: number[] = [];
            for (let i = 0; i < N; i++) { const k = i * 4; if (Math.max(Math.abs(A[k]! - B[k]!), Math.abs(A[k + 1]! - B[k + 1]!), Math.abs(A[k + 2]! - B[k + 2]!)) > 8) { flat[i] = 1; shows++; showsAt.push(i % Wd, Math.floor(i / Wd)); } }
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
            // the dots by the first rule alone, counted before the other pieces join the opening
            let first = 0; for (let i = 0; i < N; i++) if (flat[i] && !op[i]) first++;
            // B3880 (1), B3934 (1): every other piece that holds a teeth colour, or lies whole within LINE_PX of the lips' line, is the opening too
            const teethAt = (i: number): boolean => { const r = A[i * 4]!, g = A[i * 4 + 1]!, b = A[i * 4 + 2]!; return (r >= 207 && g <= 48 && b <= 48) || (r <= 48 && g >= 207 && b <= 48); };
            const fromLine = (i: number): number => {
              const qx = (i % Wd) + 0.5, qy = Math.floor(i / Wd) + 0.5; let best = Infinity;
              for (let k = 0; k + 3 < u.rim.length; k += 4) {
                const ax = u.rim[k]!, ay = u.rim[k + 1]!, dx = u.rim[k + 2]! - ax, dy = u.rim[k + 3]! - ay; const L = dx * dx + dy * dy;
                const t = L === 0 ? 0 : Math.min(1, Math.max(0, ((qx - ax) * dx + (qy - ay) * dy) / L)); best = Math.min(best, Math.hypot(ax + dx * t - qx, ay + dy * t - qy));
              }
              return best;
            };
            const holds = new Uint8Array(sizes.length); const far = new Float64Array(sizes.length);
            for (let i = 0; i < N; i++) { const id = lab[i]!; if (!id || id === big) continue; if (teethAt(i)) holds[id] = 1; const dl = fromLine(i); if (dl > far[id]!) far[id] = dl; }
            const byTeeth: number[] = [], byLine: number[] = [];
            for (let id = 1; id < sizes.length; id++) { if (id === big) continue; if (holds[id]) byTeeth.push(sizes[id]!); else if (far[id]! <= u.linePx) byLine.push(sizes[id]!); else holds[id] = 2; }
            // B4466 (3): where clause (b)'s px stand (x, y, x, y, ...), for the rows' print; no bar reads it
            const byLineAt: number[] = []; for (let i = 0; i < N; i++) { const id = lab[i]!; if (id && id !== big && !holds[id]) byLineAt.push(i % Wd, Math.floor(i / Wd)); }
            for (let i = 0; i < N; i++) { const id = lab[i]!; if (id && id !== big && holds[id] !== 2) op[i] = 1; }
            let opening = 0; const dots: { x: number; y: number; with: number[]; without: number[]; piece: number; gap: number }[] = [];
            for (let i = 0; i < N; i++) { if (op[i]) opening++; else if (flat[i]) dots.push({ x: i % Wd, y: Math.floor(i / Wd), with: [A[i * 4]!, A[i * 4 + 1]!, A[i * 4 + 2]!], without: [B[i * 4]!, B[i * 4 + 1]!, B[i * 4 + 2]!], piece: lab[i]!, gap: 0 }); }
            return { showsAt, shows, pieces: sizes.slice(1).sort((p, q) => q - p).slice(0, 8), opening, first, byTeeth, byLine, byLineAt, bySlit: [] as number[], dots };
          }, { a: a.url, b: b.url, W, H, rim: a.rim, linePx: LINE_PX });
          // SCRATCH PRINT (B6044 (4)), no bar: the colour of each px named by DONNIE_FARDOTS_PX in the still with the piece and in the still without it; and, where
          // DONNIE_FARDOTS_KEEP names a folder, both stills' colours in a window of 30 px about the named px, for a read by files.
          if (process.env.DONNIE_FARDOTS_PX) {
            const at = process.env.DONNIE_FARDOTS_PX.trim().split(/[;\s]+/).map((q) => q.split(",").map(Number));
            const x0 = Math.max(0, Math.min(...at.map((q) => q[0]!)) - 30), y0 = Math.max(0, Math.min(...at.map((q) => q[1]!)) - 30), x1 = Math.min(W - 1, Math.max(...at.map((q) => q[0]!)) + 30), y1 = Math.min(H - 1, Math.max(...at.map((q) => q[1]!)) + 30);
            const win = await bench.evaluate(async (u: { a: string; b: string; x0: number; y0: number; w: number; h: number }) => {
              const cut = async (url: string): Promise<number[]> => {
                const img = new Image();
                await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
                const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
                return Array.from(g.getImageData(u.x0, u.y0, u.w, u.h).data);
              };
              return { with: await cut(u.a), without: await cut(u.b) };
            }, { a: a.url, b: b.url, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
            const col = (v: number[], x: number, y: number): string => { const k = ((y - y0) * (x1 - x0 + 1) + (x - x0)) * 4; return `${v[k]},${v[k + 1]},${v[k + 2]}`; };
            console.log(`[fardots px] ${tier}, tick ${a.tick}, the samples ${way}: ${at.map((q) => `${q[0]},${q[1]} with the piece ${col(win.with, q[0]!, q[1]!)}, without it ${col(win.without, q[0]!, q[1]!)}`).join("; ")} (a print, no bar)`);
            if (process.env.DONNIE_FARDOTS_KEEP) fs.writeFileSync(path.join(process.env.DONNIE_FARDOTS_KEEP, `${tier}.win.${way}.${a.tick}.json`), JSON.stringify({ x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, with: win.with, without: win.without }));
          }
          // B3880 (2): the px where the piece shows, read at their middles from the head as the page poses it
          const poseFile = path.join(pair.dir, `pose.${way}.${a.tick}.json`); const pxs: number[][] = [];
          for (let k = 0; k + 1 < d.showsAt.length; k += 2) pxs.push([d.showsAt[k]!, d.showsAt[k + 1]!]);
          if (!a.meshes.some((m) => m.part)) throw new Error(`the page gave no head mesh with its parts at tick ${a.tick}`);
          fs.writeFileSync(poseFile, JSON.stringify({ eye: EYE, aim: a.aim, fov: FOV, W, H, px: pxs, dots: d.dots.map((p) => [p.x, p.y]), meshes: a.meshes }));
          const before = JSON.parse(execFileSync("python3", ["-B", path.join(ROOT, "pipeline/mouth/piece_before_skin.py"), poseFile], { encoding: "utf8", maxBuffer: 1 << 26 })) as Before;
          // SCRATCH READ (B5995 (4a)): the record of this tick is kept where DONNIE_FARDOTS_KEEP names a folder; nothing else of the test is changed
          if (process.env.DONNIE_FARDOTS_KEEP) { fs.copyFileSync(poseFile, path.join(process.env.DONNIE_FARDOTS_KEEP, `${tier}.${path.basename(poseFile)}`)); fs.writeFileSync(path.join(process.env.DONNIE_FARDOTS_KEEP, `${tier}.before.${way}.${a.tick}.json`), JSON.stringify(before)); }
          fs.rmSync(poseFile, { force: true }); d.showsAt = [];
          // B3954 (4), clause (c): a piece of the dots left whose every px holds a gap point is the lips' slit, and counts as the opening
          for (const p of d.dots) p.gap = before.slit.find((q) => q.x === p.x && q.y === p.y)?.gap ?? 0;
          for (const id of Array.from(new Set(d.dots.map((p) => p.piece)))) {
            const mine = d.dots.filter((p) => p.piece === id); if (!mine.every((p) => p.gap > 0)) continue;
            d.bySlit.push(mine.length); d.opening += mine.length; d.dots = d.dots.filter((p) => p.piece !== id);
          }
          read.way[way].push({ tick: a.tick, lineId: a.lineId, asked: a.asked, d, before });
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

// SCRATCH PRINT (B6035 (5)), no bar. THE GL'S OWN TURN. Measured on a blank page beforehand (Dec 10): the swiftshader, with a multisample store, reads a triangle's
// depth at a sample's place turned over in x (its PixelRoutine takes x MINUS the sample's offset); Mesa's llvmpipe does not. Drawn here into a 4-sample store 64 px
// square: a grey sheet at depth 0; a red strip 0.4 px wide (a px's right part) wholly BEHIND the sheet, its depth plane sloped 1 a px so that it is NEARER than the
// sheet at the place turned over in x ("turned", column 10) and, with the slope the other way, farther there ("control", column 20); and with "front" the same strip
// wholly BEFORE the sheet ("before", column 10), which every GL must show. Counted: of 32 px of the column, how many are not the sheet's grey.
interface GlTurn { renderer: string | null; given: number; turned: number; control: number }
const GL_TURN = `function (front) {
  var N = 64, c = document.createElement("canvas"); c.width = N; c.height = N; var gl = c.getContext("webgl2", { antialias: false }); if (!gl) return null;
  var e = gl.getExtension("WEBGL_debug_renderer_info"), renderer = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : null;
  var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\\nin vec3 a; void main(){ gl_Position = vec4(a, 1.0); }"));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#version 300 es\\nprecision highp float; uniform vec4 c; out vec4 o; void main(){ o = c; }"));
  gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p);
  var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  var col = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, col); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.RGBA8, N, N);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, col);
  var dep = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, dep); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.DEPTH_COMPONENT24, N, N);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dep);
  var given = gl.getRenderbufferParameter(gl.RENDERBUFFER, gl.RENDERBUFFER_SAMPLES);
  gl.viewport(0, 0, N, N); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.clearColor(0, 0, 1, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  var nd = function (v) { return 2 * v / N - 1; };
  var quad = function (x0, y0, x1, y1, zl, zr, rgba) {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([nd(x0), nd(y0), zl, nd(x1), nd(y0), zr, nd(x0), nd(y1), zl, nd(x0), nd(y1), zl, nd(x1), nd(y0), zr, nd(x1), nd(y1), zr]), gl.STATIC_DRAW);
    gl.uniform4fv(gl.getUniformLocation(p, "c"), rgba); gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  quad(0, 0, N, N, 0, 0, [0.5, 0.5, 0.5, 1]);
  var n_ = front ? -0.42 : 0.02, f_ = front ? -0.02 : 0.42, red = [1, 0, 0, 1];
  quad(10.55, 8, 10.95, 40, n_, f_, red); quad(20.55, 8, 20.95, 40, f_, n_, red);
  var out = gl.createFramebuffer(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out); var oc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, oc);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, N, N); gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, oc);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.blitFramebuffer(0, 0, N, N, 0, 0, N, N, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out); var px = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px);
  var colN = function (x) { var n = 0; for (var y = 8; y < 40; y++) { var i = (y * N + x) * 4; if (Math.abs(px[i] - 128) > 8 || Math.abs(px[i + 1] - 128) > 8 || Math.abs(px[i + 2] - 128) > 8) n++; } return n; };
  return { renderer: renderer, given: given, turned: colN(10), control: colN(20) };
}`;
const glTurnSaid = (behind: GlTurn | null, front: GlTurn | null): string => {
  if (!behind || !front) return "[fardots] the GL this ran on: no webgl2 on the blank page; whether it turns a sample's depth over in x: not read";
  const answer = front.turned === 0 ? "not read (the strip before the sheet does not show: the print is blind here)" : behind.control !== 0 ? "not read (the control shows)" : behind.turned > 0 ? "yes" : "no";
  return `[fardots] the GL this ran on: ${behind.renderer ?? "not named"}; a store asked 4 samples holds ${behind.given}; a strip behind a sheet whose depth is nearer at the sample's place turned over in x shows at ${behind.turned} of 32 px, its control at ${behind.control} of 32, the same strip before the sheet at ${front.turned} of 32; THIS GL TURNS A SAMPLE'S DEPTH OVER IN X: ${answer} (a print, no bar)`;
};

const reads = new Map<Tier, Promise<Read>>();
const of = (tier: Tier): Promise<Read> => {
  if (!reads.has(tier)) reads.set(tier, readTier(tier));
  return reads.get(tier)!;
};

describe("Donnie's far frame as the game draws it (capture, night.open, seed 2, 1280 x 720, captions=0, his mouth's point at 640,400 at 13.3 degrees): the inside of his mouth shows at no px outside its opening (B3788 (1), (2); B3828 (2))", () => {
  const also = (d: Dots): string => `, of it by teeth colours ${d.byTeeth.reduce((a, b) => a + b, 0)} px in ${d.byTeeth.length} pieces and by clause (b), within ${LINE_PX} px of the lips' line, ${d.byLine.reduce((a, b) => a + b, 0)} px in ${d.byLine.length} pieces and by clause (c), the slit, ${d.bySlit.reduce((a, b) => a + b, 0)} px in ${d.bySlit.length} pieces`;
  const said = (d: Dots): string => d.dots.map((p) => `${p.x},${p.y} (${p.with.join(",")} against ${p.without.join(",")}; gap points ${p.gap} of 64)`).join("; ") || "none";
  for (const tier of ["rough", "film"] as const) {
    for (const tick of TICKS) {
      it(`${tier}, tick ${tick}${tick === FAR_TICK ? ", the far tick" : ""}, the samples as the tier ships them: dots ${DOTS_BAR} (px where the mouth's piece or his teeth show outside the opening, by the two flat-colour stills; clause (b) took ${TOOK[tier][tick]} px on ${TOOK_ON[tier]}; clause (c), the slit, takes no more than ${SLIT_MOST} px; beside it with no bar, the same with the samples off)`, async () => {
        const r = await of(tier); const t = r.way.on.find((q) => q.tick === tick)!; const off = r.way.off.find((q) => q.tick === tick)!;
        console.log(`[fardots] ${tier}, ${r.head}; tick ${t.tick}, line ${t.lineId}, the samples as shipped (the page asked GL for ${t.asked.join(" and ") || "no multisample store"}): the piece shows at ${t.d.shows} px in pieces of ${t.d.pieces.join(", ")}; the opening ${t.d.opening} px${also(t.d)}; dots ${t.d.dots.length}: ${said(t.d)}; by the first rule alone (the largest piece only) ${t.d.first}`);
        console.log(`[fardots] ${tier}, tick ${off.tick}, beside it with no bar, the samples off (0 given where the page asks ${off.asked.join(" and ") || "none"}): the piece shows at ${off.d.shows} px in pieces of ${off.d.pieces.join(", ")}; the opening ${off.d.opening} px${also(off.d)}; dots ${off.d.dots.length}: ${said(off.d)}; by the first rule alone ${off.d.first}`);
        expect(t.lineId, "the tick stands inside his line").toBe(LINE);
        expect(t.d.bySlit.reduce((x, y) => x + y, 0), `clause (c), the slit, took pieces of ${t.d.bySlit.join(", ")} px`).toBeLessThanOrEqual(SLIT_MOST);
        expect(t.d.dots.length, `dots at ${said(t.d)}`).toBeLessThanOrEqual(DOTS_BAR);
      }, 900_000);
    }
  }
});

// B4335 (3), lead, Dec 8, 6:29 PM MT: "Clause (b)'s 9 px at tick 40 and 2 px at tick 100 (the line's pair 0 and 0) get a row of their
// own with the bar 0, seen red on the candidate, before any pair is named; mend it or list it by name." The rows stand on film at the
// ticks where clause (b) took 0 px on the landed film ac37fba3 and on the joined line's pair db9ba1f1 (40, 71 and 100). Tick 125, where
// it takes 31 px on both pairs, and rough keep their counts in the dots rows' lines with no bar of their own.
describe("Donnie's far frame as the game draws it (the same stills): on film clause (b), the pieces within 1 px of the lips' line, takes no px at the ticks where it took none on the landed film (B4335 (3))", () => {
  const LINE_TOOK_BAR = 0;
  for (const tick of TICKS.filter((t) => TOOK.film[t] === 0)) {
    it(`film, tick ${tick}, the samples as the tier ships them: clause (b) takes ${LINE_TOOK_BAR} px (the pieces of the mouth's piece that are not the largest, hold no teeth colour and lie whole within ${LINE_PX} px of the lips' line; ${TOOK.film[tick]} px on ${TOOK_ON.film})`, async () => {
      const r = await of("film"); const t = r.way.on.find((q) => q.tick === tick)!;
      const took = t.d.byLine.reduce((x, y) => x + y, 0);
      console.log(`[fardots] film, ${r.head}; tick ${t.tick}, line ${t.lineId}: clause (b) takes ${took} px in pieces of ${t.d.byLine.join(", ") || "none"}${took ? ", at px " + t.d.byLineAt.reduce((q: string[], v, k, all) => (k % 2 ? q : [...q, v + "," + all[k + 1]]), []).join(" ") : ""}; the piece shows at ${t.d.shows} px, the opening ${t.d.opening} px`);
      expect(t.lineId, "the tick stands inside his line").toBe(LINE);
      expect(took, `clause (b) took pieces of ${t.d.byLine.join(", ")} px`).toBeLessThanOrEqual(LINE_TOOK_BAR);
    }, 900_000);
  }
});

describe("Donnie's far frame as the game draws it (the same stills): no triangle of the mouth's piece stands before the skin's front at a px that shows (B3880 (2))", () => {
  const BEFORE_BAR = 0;
  const FAR_MM = 50;
  const near = (b: Before): number => b.at.filter((p) => p.mm < FAR_MM).length;
  const classes = (b: Before): string => `near, the skin under ${FAR_MM} mm behind, ${near(b)} px; far, ${FAR_MM} mm or farther, ${b.at.length - near(b)} px, no bar; a skin's back between at ${b.inside} of the ${b.px}`;
  const said = (b: Before): string => b.at.map((p) => `${p.x},${p.y} (triangle ${p.triangle}, parts ${p.parts.join(" ")}, the skin ${p.mm} mm behind, its triangle ${p.skin}${p.back ? ", a back between" : ""})`).join("; ") || "none";
  for (const tier of ["rough", "film"] as const) {
    for (const tick of TICKS) {
      it(`${tier}, tick ${tick}, the px where the piece shows with the samples as the tier ships them, read at their middles: ${BEFORE_BAR} px where the piece's triangle is the nearest facing the eye and his skin's front lies under ${FAR_MM} mm behind it (the near class; the far class, ${FAR_MM} mm or farther, is printed beside it with no bar)`, async () => {
        const r = await of(tier); const t = r.way.on.find((q) => q.tick === tick)!; const off = r.way.off.find((q) => q.tick === tick)!;
        console.log(`[beforeskin] ${tier}, ${r.head}; tick ${t.tick}, line ${t.lineId}: of ${t.before.read} px where the piece shows, the piece before the skin's front at ${t.before.px} (${classes(t.before)}): ${said(t.before)}; beside it with no bar, a teeth node nearest with the skin's front behind it at ${t.before.teethBeside} px; with the samples off, of ${off.before.read} px: ${off.before.px} (${classes(off.before)})`);
        expect(t.lineId, "the tick stands inside his line").toBe(LINE);
        expect(near(t.before), `the piece before the skin (${classes(t.before)}) at ${said(t.before)}`).toBeLessThanOrEqual(BEFORE_BAR);
      }, 900_000);
    }
  }
});

// B4378 (1), lead, Dec 8, 7:04 PM MT: "Tick 125: yes. One row there at the same bar 0, seen red at 31 px on both films, carried as an
// expected failure by name with its count printed; its mend after film A1 to A5." The row was a plain row at 34d12c399 and was seen red
// there, on scratch merge 8947aa4a3 (34d12c399's file with the joined line's tip e2d1b74e6), on both films: the candidate's 5a0f4a69 at
// 31 px in pieces of 10, 17, 1, 3 (Dec 8, 7:57:21 PM MT) and the joined line's db9ba1f1 at 31 px (Dec 8, 8:09:24 PM MT). From this commit it
// is carried as an EXPECTED FAILURE by name on the lead's word above: it.fails, so the row turns red the day clause (b) takes 0 px here
// and the mark must then come off. The count is printed by the row's own line each run. No bar is moved: it stays 0.
describe("Donnie's far frame as the game draws it (the same stills): on film clause (b), the pieces within 1 px of the lips' line, takes no px at tick 125 either (B4378 (1))", () => {
  const LINE_TOOK_BAR = 0;
  for (const tick of TICKS.filter((t) => TOOK.film[t] !== 0)) {
    it.fails(`EXPECTED FAILURE by name (B4378 (1)): film, tick ${tick}, the samples as the tier ships them: clause (b) takes ${LINE_TOOK_BAR} px (the pieces of the mouth's piece that are not the largest, hold no teeth colour and lie whole within ${LINE_PX} px of the lips' line; ${TOOK.film[tick]} px on ${TOOK_ON.film})`, async () => {
      const r = await of("film"); const t = r.way.on.find((q) => q.tick === tick)!;
      const took = t.d.byLine.reduce((x, y) => x + y, 0);
      console.log(`[fardots] film, ${r.head}; tick ${t.tick}, line ${t.lineId}: clause (b) takes ${took} px in pieces of ${t.d.byLine.join(", ") || "none"}${took ? ", at px " + t.d.byLineAt.reduce((q: string[], v, k, all) => (k % 2 ? q : [...q, v + "," + all[k + 1]]), []).join(" ") : ""}; the piece shows at ${t.d.shows} px, the opening ${t.d.opening} px`);
      expect(t.lineId, "the tick stands inside his line").toBe(LINE);
      expect(took, `clause (b) took pieces of ${t.d.byLine.join(", ")} px`).toBeLessThanOrEqual(LINE_TOOK_BAR);
    }, 900_000);
  }
});
