// THE MEN'S ACTIONS AGAINST THE GAME'S CLOCK: THE TURN OF THE JOINTS AT A CHANGE OF ACTION, AND THE ACTING
// HAND AGAINST THE CHIPS OR CARDS IT MOVES (the lead's order B520, proof).
//
// A probe, not a test: it measures and writes; it asserts nothing. Run from the repo's root:
//   SEEDS=2,5,9 OUT=out/work/men_pace/turns.json npx tsx pipeline/look/bench/men_pace/probe.ts
// It plays whole nights in the engine as the joiner's probe does (kit/notes/pace-against-drawn.probe.ts on
// agent/whole-game: preset night.first, capture, the made-up player), one tick at a time, with Vince's and
// Donnie's built bodies loaded from public/assets/men by the game's own loaders.
//
// 1. THE TURN. At every tick it asks the scene which performance and step each man's body shows
//    (`performanceAt` of his played.ts, what `drawAt` asks) and, where the answer's name or its holding changes
//    from one tick to the next (an action begins, ends, or is cut by another), it poses the body both ways with
//    the scene's own `pose` and takes, over every bone of the file, the angle between the bone's two turns.
//    The greatest is the number. The face's turns of neck, head and shoulders and the breath, which `drawAt`
//    lays on top, are not in it: they are the reader's and are smooth by their own rule.
//    For scale: the greatest such angle between two neighbouring steps INSIDE each clip.
// 2. THE HAND AND THE CHIPS. For ante, call, raise, push a bet and fold: the things of his that move while the
//    action runs (and up to 8 ticks before it began), tick by tick; the hand that travels farther in the
//    clip, its place at every step the game let the clip reach; the step of its farthest reach from where it
//    began; and at that tick the distance from the hold of that hand to the nearest thing of his that moved.
import * as THREE from "three";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import type { ManState } from "../../../../src/core/world";
import { loadBuiltVince } from "../../../../src/scenes/vince/built/load";
import { loadBuiltDonnie } from "../../../../src/scenes/donnie/built/load";
import { seatVince } from "../../../../src/scenes/vince/built/man";
import { seatDonnie } from "../../../../src/scenes/donnie/built/man";
import * as vincePlayed from "../../../../src/scenes/vince/built/played";
import * as donniePlayed from "../../../../src/scenes/donnie/built/played";

const git = (c: string): string => { try { return execSync(`git ${c}`, { encoding: "utf8" }).trim(); } catch { return "UNKNOWN"; } };
const commitAtStart = process.env.PACE_COMMIT ?? git("rev-parse HEAD");
const changesAtStart = process.env.PACE_CHANGES !== undefined ? Number(process.env.PACE_CHANGES) : git("status --porcelain").split("\n").filter(Boolean).length;

const g = globalThis as Record<string, unknown>;
g.ProgressEvent = class { constructor(readonly type: string) {} };
const realFetch = g.fetch;
g.fetch = (input: unknown): Promise<Response> => {
  const url = typeof input === "string" ? input : ((input as { url?: string }).url ?? String(input));
  const path = `public${new URL(url).pathname}`;
  if (!existsSync(path)) return Promise.resolve(new Response("not found", { status: 404 }));
  return Promise.resolve(new Response(new Uint8Array(readFileSync(path)), { status: 200 }));
};
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
void realFetch;

type Man = "Vince" | "Donnie";
const MEN: readonly Man[] = ["Vince", "Donnie"];
const tier = (process.env.TIER ?? "rough") as "rough" | "film";
const files = (m: string) => ({ body: `http://site.test/assets/men/${m}-body`, head: `http://site.test/assets/men/${m}-head` });
const vince = await loadBuiltVince({ files: files("vince"), tier, config });
const donnie = await loadBuiltDonnie({ files: files("donnie"), tier, config });
seatVince(vince, config);
seatDonnie(donnie, config);
interface Now { name: string; step: number; as: string; from?: Now; mix?: number }
interface Unit {
  bones: readonly THREE.Object3D[];
  clips: ReadonlyMap<string, { steps: number }>;
  names: ReadonlySet<string>;
  root: THREE.Object3D;
  holds: { L: THREE.Object3D; R: THREE.Object3D };
  at(s: Readonly<ManState>, tick: number, k: number): Now;
  show(now: Now): void;
}
const unitOf = (man: typeof vince | typeof donnie, played: typeof vincePlayed | typeof donniePlayed): Unit => ({
  bones: man.bones,
  clips: man.clips,
  names: man.names,
  root: man.root,
  holds: man.body.holds,
  at: (s, tick, k) => played.performanceAt(s, tick, k, man.names) as Now,
  // The scene's own way of showing an answer of `performanceAt`: `showNow` where the scene has one (a blend
  // between two performances), else `pose`.
  show: (now) => {
    const m = man as unknown as { showNow?: (n: Now) => void; pose: (name: string, step: number) => void };
    if (m.showNow) m.showNow(now);
    else m.pose(now.name, now.step);
  },
});
const UNIT: Record<Man, Unit> = { Vince: unitOf(vince, vincePlayed), Donnie: unitOf(donnie, donniePlayed) };

const quats = (u: Unit): THREE.Quaternion[] => u.bones.map((b) => b.quaternion.clone());
const DEG = 180 / Math.PI;
const greatest = (u: Unit, a: readonly THREE.Quaternion[], b: readonly THREE.Quaternion[]): { deg: number; bone: string } => {
  let deg = 0;
  let bone = "";
  for (let i = 0; i < a.length; i++) {
    const d = 2 * Math.acos(Math.min(1, Math.abs(a[i]!.dot(b[i]!)))) * DEG;
    if (d > deg) { deg = d; bone = u.bones[i]!.name; }
  }
  return { deg, bone };
};
const sameNow = (a: Now, b: Now): boolean => a.name === b.name && a.as === b.as;
const keyNow = (n: Now): string => `${n.as === "HOLD" ? "home" : n.name.replace(/^.*\.(action|act)\./, "")}#${n.step}`;

// For scale: inside each clip, the greatest turn of any joint between two neighbouring steps.
const inside: Record<Man, { clip: string; deg: number; bone: string; step: number }[]> = { Vince: [], Donnie: [] };
for (const man of MEN) {
  const u = UNIT[man];
  for (const [name, c] of u.clips) {
    let top = { clip: name, deg: 0, bone: "", step: 0 };
    u.show({ name, step: 0, as: "PLAYS" });
    let was = quats(u);
    for (let st = 1; st < c.steps; st++) {
      u.show({ name, step: st, as: "PLAYS" });
      const q = quats(u);
      const gr = greatest(u, was, q);
      if (gr.deg > top.deg) top = { clip: name, deg: gr.deg, bone: gr.bone, step: st };
      was = q;
    }
    inside[man].push(top);
  }
}

interface Turn { seed: number; tick: number; man: Man; from: string; to: string; fromAction: string; toAction: string; deg: number; bone: string; kind: "begins" | "ends" | "cut" | "over" }
interface Reach {
  seed: number; man: Man; action: string; variant: number; since: number; until: number; performance: string; hand: "L" | "R";
  stepsShown: number; reachStep: number; reachTick: number; reachM: number;
  thing: string | null; thingKind: string | null; thingFlew: boolean | null; leftTick: number | null; landedTick: number | null;
  atReach: { handToThingM: number; thingWhere: string; thingGoneM: number } | null;
  atLeaving: { handToThingM: number; handGoneM: number } | null;
  atLanding: { handToThingM: number; handGoneM: number } | null;
  /** B528: over the steps shown, the least distance of each hold to where the thing lay before it moved (and the step), and to where it landed. */
  nearest: { toStart: Record<"L" | "R", { m: number; step: number }>; toLanding: Record<"L" | "R", { m: number; step: number }>; start: [number, number, number]; landing: [number, number, number] } | null;
}
const turns: Turn[] = [];
const reaches: Reach[] = [];
const nights: { seed: number; ticks: number; over: boolean }[] = [];
const MOVES = new Set(["ante", "call", "raise", "push a bet", "fold"]);
const seeds = (process.env.SEEDS ?? "2,5,9").split(",").map(Number);
const LIMIT = Number(process.env.LIMIT ?? 400000);
const v3 = new THREE.Vector3();
const t0 = Date.now();
let tickHz = 60;
let stepHz = 15;

for (const seed of seeds) {
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
  const world = n.engine.world;
  tickHz = n.engine.ctx.config.clock.tickHz;
  stepHz = n.engine.ctx.config.clock.puppetStepHz;
  const k = tickHz / stepHz;
  const last: Partial<Record<Man, { now: Now; action: string; since: number; until: number }>> = {};
  // every thing's place a tick ago, and the last 8 ticks of what moved
  let placeWas = new Map<string, { p: [number, number, number]; where: string; owner: string | null; kind: string }>();
  const recent: { tick: number; moved: { id: string; p: [number, number, number]; from: [number, number, number]; where: string; owner: string | null; kind: string }[] }[] = [];
  interface Open { man: Man; action: string; variant: number; since: number; until: number; performance: string; track: typeof recent }
  const open: Partial<Record<Man, Open>> = {};
  const close = (o: Open, endTick: number): void => {
    const u = UNIT[o.man];
    const c = u.clips.get(o.performance);
    if (!c) return;
    const shown = Math.min(c.steps, Math.ceil((endTick - o.since) / k));
    const hand: Record<"L" | "R", THREE.Vector3[]> = { L: [], R: [] };
    for (let st = 0; st < shown; st++) {
      u.show({ name: o.performance, step: st, as: "PLAYS" });
      u.root.updateMatrixWorld(true);
      hand.L.push(u.holds.L.getWorldPosition(new THREE.Vector3()));
      hand.R.push(u.holds.R.getWorldPosition(new THREE.Vector3()));
    }
    // over the whole clip, which hand travels farther from where it began
    const far = (side: "L" | "R"): { m: number; step: number } => {
      let m = 0, step = 0;
      hand[side].forEach((p, i) => { const d = p.distanceTo(hand[side][0]!); if (d > m) { m = d; step = i; } });
      return { m, step };
    };
    const side: "L" | "R" = far("R").m >= far("L").m ? "R" : "L";
    const reach = far(side);
    const reachTick = o.since + reach.step * k;
    // the things of his that moved: the one that travelled farthest in all
    // (one that flew, where any did: a stack that is only laid again in its pile in one tick is not the bet)
    const gone = new Map<string, { m: number; kind: string; first: number; last: number; start: [number, number, number]; flew: boolean }>();
    for (const t of o.track) for (const m of t.moved) {
      if (m.owner !== o.man && !m.id.includes(`.${o.man}`)) continue;
      const e = gone.get(m.id) ?? { m: 0, kind: m.kind, first: t.tick, last: t.tick, start: m.from, flew: false };
      e.m = Math.hypot(m.p[0] - e.start[0], m.p[1] - e.start[1], m.p[2] - e.start[2]);
      e.last = t.tick;
      if (m.where === "air") e.flew = true;
      gone.set(m.id, e);
    }
    let thing: string | null = null;
    const better = (a: { m: number; flew: boolean }, b: { m: number; flew: boolean }): boolean => (a.flew !== b.flew ? a.flew : a.m > b.m);
    for (const [id, e] of gone) if (thing === null || better(e, gone.get(thing)!)) thing = id;
    const out: Reach = {
      seed, man: o.man, action: o.action, variant: o.variant, since: o.since, until: endTick, performance: o.performance, hand: side,
      stepsShown: shown, reachStep: reach.step, reachTick, reachM: reach.m,
      thing, thingKind: thing ? gone.get(thing)!.kind : null, thingFlew: thing ? gone.get(thing)!.flew : null, leftTick: thing ? gone.get(thing)!.first : null, landedTick: thing ? gone.get(thing)!.last : null,
      atReach: null, atLeaving: null, atLanding: null, nearest: null,
    };
    if (thing) {
      const e = gone.get(thing)!;
      const placeAt = (tick: number): { p: [number, number, number]; where: string } => {
        let p = e.start, where = "table";
        for (const t of o.track) { if (t.tick > tick) break; const m = t.moved.find((x) => x.id === thing); if (m) { p = m.p; where = m.where; } }
        return { p, where };
      };
      const handAt = (tick: number): THREE.Vector3 => hand[side][Math.min(shown - 1, Math.max(0, Math.floor((tick - o.since) / k)))]!;
      const d = (h: THREE.Vector3, p: readonly number[]): number => Math.hypot(h.x - p[0]!, h.y - p[1]!, h.z - p[2]!);
      const r = placeAt(reachTick);
      out.atReach = { handToThingM: d(hand[side][reach.step]!, r.p), thingWhere: r.where, thingGoneM: Math.hypot(r.p[0] - e.start[0], r.p[1] - e.start[1], r.p[2] - e.start[2]) };
      out.atLeaving = { handToThingM: d(handAt(e.first), e.start), handGoneM: handAt(e.first).distanceTo(hand[side][0]!) };
      const l = placeAt(e.last);
      out.atLanding = { handToThingM: d(handAt(e.last), l.p), handGoneM: handAt(e.last).distanceTo(hand[side][0]!) };
      const least = (sd: "L" | "R", p: readonly number[]): { m: number; step: number } => {
        let m = Infinity, step = 0;
        hand[sd].forEach((h, i) => { const x = d(h, p); if (x < m) { m = x; step = i; } });
        return { m, step };
      };
      out.nearest = { toStart: { L: least("L", e.start), R: least("R", e.start) }, toLanding: { L: least("L", l.p), R: least("R", l.p) }, start: e.start, landing: l.p };
    }
    reaches.push(out);
  };

  let t = 0;
  for (; t < LIMIT && !world.game.over; t++) {
    n.engine.step(1);
    const tick = n.engine.clock.tick;
    // what moved this tick
    const placeNow = new Map<string, { p: [number, number, number]; where: string; owner: string | null; kind: string }>();
    const moved: (typeof recent)[number]["moved"] = [];
    for (const th of world.things.list) {
      if (th.kind !== "stack" && th.kind !== "roll" && th.kind !== "card") continue;
      const p: [number, number, number] = [th.p[0], th.p[1], th.p[2]];
      const was = placeWas.get(th.id);
      const here = { p, where: String(th.where), owner: th.owner, kind: th.kind };
      placeNow.set(th.id, here);
      if (was && (Math.hypot(p[0] - was.p[0], p[1] - was.p[1], p[2] - was.p[2]) > 0.0002 || was.where !== here.where)) {
        moved.push({ id: th.id, p, from: was.p, where: here.where, owner: th.owner ?? was.owner, kind: th.kind });
      }
    }
    placeWas = placeNow;
    const entry = { tick, moved };
    recent.push(entry);
    if (recent.length > 8) recent.shift();
    for (const man of MEN) {
      const u = UNIT[man];
      const s = world.men[man] as ManState;
      const now = u.at(s, tick, k);
      const was = last[man];
      const changed = (was && !sameNow(was.now, now)) || (was && was.since !== s.actionSince && now.as === "PLAYS");
      // A scene that goes over from one performance to the next (`from`, `mix`) is measured on every step of
      // the going-over too, not only on the tick the name changes: kind "over".
      const over = !changed && was && (was.now.from !== undefined || now.from !== undefined) && JSON.stringify(was.now) !== JSON.stringify(now);
      if (changed || over) {
        u.show(was!.now);
        const a = quats(u);
        u.show(now);
        const b = quats(u);
        const gr = greatest(u, a, b);
        const kind: Turn["kind"] = over ? "over" : now.as === "HOLD" ? "ends" : was!.now.as === "HOLD" ? "begins" : "cut";
        turns.push({ seed, tick, man, from: keyNow(was!.now), to: keyNow(now), fromAction: was!.action, toAction: s.action, deg: gr.deg, bone: gr.bone, kind });
      }
      last[man] = { now, action: tick >= s.actionUntil ? "idle" : s.action, since: s.actionSince, until: s.actionUntil };
      // the hand and the chips
      const o = open[man];
      if (o && (s.actionSince !== o.since || s.action !== o.action || tick >= s.actionUntil)) {
        close(o, Math.min(tick, o.until));
        delete open[man];
      }
      if (o && open[man]) { o.until = s.actionUntil; o.track.push(entry); }
      if (!open[man] && MOVES.has(s.action) && tick < s.actionUntil && now.as === "PLAYS") {
        open[man] = { man, action: s.action, variant: s.variant, since: s.actionSince, until: s.actionUntil, performance: now.name, track: [...recent] };
      }
    }
  }
  nights.push({ seed, ticks: t, over: world.game.over });
  console.log(`seed ${seed}: ${t} ticks, over ${world.game.over}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

const out = process.env.OUT ?? "out/work/men_pace/turns.json";
mkdirSync(dirname(out), { recursive: true });
const commitAtEnd = process.env.PACE_COMMIT ?? git("rev-parse HEAD");
const changesAtEnd = process.env.PACE_CHANGES !== undefined ? Number(process.env.PACE_CHANGES) : git("status --porcelain").split("\n").filter(Boolean).length;
writeFileSync(out, JSON.stringify({
  about: "The greatest turn of any joint between two ticks at a change of what a man's body shows, and the acting hand against the thing it moves. Made by pipeline/look/bench/men_pace/probe.ts; nothing here is a judgement.",
  commit: commitAtStart, changes: changesAtStart, commitAtEnd, changesAtEnd, tier, tickHz, stepHz, seeds, nights, inside, turns, reaches,
}));
console.log(`wrote ${out}: ${turns.length} changes, ${reaches.length} moves, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
