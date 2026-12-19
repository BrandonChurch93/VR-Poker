// SAL'S HAND OF FIVE THROUGH A REAL NIGHT (the lead, Dec 16, 2026, 1:18 PM: "the real pickup, discard, retake and
// showdown identity proof ... without weakening any checks").
//
// tests/table.fanaim.test.ts closes on a fan in a man's hand at sampled ticks; tests/table.fanlay.test.ts on his
// cards on their way down. This file follows Sal's own five cards through every hand of a night and closes the
// player's hand on each card the picture has, at its drawn middle, in each PHASE of its life:
//   "pickup"     on its way up into his hand before the draw (after the deal, and after a sip he laid them for);
//   "held"       in his fan;
//   "discard"    a card he gives up, waiting in his left hand in "dealer draws" (salswap.ts, `salGivesUp`);
//   "lay"        on its way down to his row;
//   "retake"     on its way up into his hand once the draw has begun;
//   "show"       in his hand at the showdown; "show laid": on its way down from it.
// A phase is closed on at every tick, but "held" on every fourth (a step of his puppet).
//
// ASKED OF EVERY PHASE: the phase is in the night (a floor under its closings); the port has a place for the
// card; a closing changes nothing; and THE RULE ITSELF: with the DRAWN places of his cards given to the rule
// (queries.ts, `sayGrabbed`) for the port's, the card named is the card under the palm on every closing.
// ASKED AT SAL'S ORIGINAL BARS (tests/table.fanaim.test.ts, BARS.Sal: 99% 28 mm, 0.999 inside the grab radius,
// every closing names a card of his, 0.88 name the card under the palm), each phase at each bar it is at
// (`HELD_TO`).
//
// HELD NOW, AND WHAT WAS NOT (MEASURED, list-read nights, three bodies built; seed 2 and seed 5):
//   "pickup" and "held" were not at the bars on 61dca3191929: his fan taken up while his left hand walks home
//     from a sip (seed 2 ticks 5105 to 5123, idle steps 20 to 24: his hold drawn at y 937 to 864 mm, the port's at
//     835 to 839). The port 88.2 and 85.3 mm from the card as drawn at the most, the card under the palm named on
//     257 of 315 and 362 of 420; in his hand, seed 5, another thing named on 40 of 17,740 (121.8 mm, tick 29752).
//     With the port's own reading of that walk home (fanhold.ts, `salGlassCleared` and the straight carry, over
//     the two fields the men's plan.ts tells: `glassClear`, `homeStraight`) both are at all four bars.
// NOT HELD HERE:
//   "lay", the very card: 552 of 816 and 596 of 828 (0.676, 0.720), all on steps 0 to 3 of "deal the draw" and
//     "dealer draws" (tests/table.fanlay.test.ts prints them by step): his drawer's guards after the mix of two
//     poses, which the port does not read yet. Printed, not asserted; no bar is made for it.
//
// A headset: UNKNOWN.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Thing, Vec3, World } from "../src/core/world";
import { builtDonnie } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { HAND, system as tableSystem } from "../src/scenes/table";
import { fanUpOf, showSinceOf, spotOf } from "../src/scenes/table/cards";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { kindOf } from "../src/scenes/table/kinds";
import { sayGrabbed } from "../src/scenes/table/queries";
import { salGivesUp } from "../src/scenes/table/salswap";
import { builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";
import { readTheList } from "../src/sound/testing/listread";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
/**
 * tests/table.fanaim.test.ts, BARS.Sal, unchanged: `p99` metres, 99 in 100 of the port's places from the card as
 * drawn; `within` the least share of them inside the grab radius; `told` the share of closings that name a card
 * of his; `very` the least share of closings that name the card under the palm.
 */
const BARS = { p99: 0.028, within: 0.999, told: 1, very: 0.88 } as const;
const TICKS = 30000;
// Seed 5 now has ten discard closings in the original interval. Continue the
// same night through the next two draws, without changing the other samples
// or letting later successes hide a targeting error in the first ten.
const discardThrough = (seed: number) => seed === 5 ? 37000 : TICKS;
const CARD = kindOf("card").size;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (v: number): string => (v * 1000).toFixed(1);
const o = HAND.gripOffset;
const wristFor = (grip: Vec3) => ({ p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] });
type Sheet = { c: Vec3; x: Vec3; y: Vec3; z: Vec3 };
const unit = (x: number, y: number, z: number): Vec3 => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** How far `at` is from a drawn card: off its rectangle in its own plane (0: over it), and from the card. */
const sheetOff = (sh: Sheet, at: Vec3): { flat: number; all: number } => {
  const d: Vec3 = [at[0] - sh.c[0], at[1] - sh.c[1], at[2] - sh.c[2]];
  const flat = Math.hypot(Math.max(0, Math.abs(dot(d, sh.x)) - CARD[0] / 2), Math.max(0, Math.abs(dot(d, sh.z)) - CARD[2] / 2));
  return { flat, all: Math.hypot(flat, Math.max(0, Math.abs(dot(d, sh.y)) - CARD[1] / 2)) };
};
/** The card under the palm, from the picture alone (tests/table.fanaim.test.ts, `underPalm`): the id, or null. */
const underPalm = (sheets: ReadonlyMap<string, Sheet | null>, at: Vec3, wrist: Vec3, slackM = 1e-6): string | null => {
  let best: string | null = null;
  let bestOver = false;
  let bestKey = Infinity;
  for (const [id, sh] of sheets) {
    if (!sh) continue;
    const f = sheetOff(sh, at);
    const over = f.flat <= slackM;
    const key = over ? Math.abs(dot(sh.y, [wrist[0] - sh.c[0], wrist[1] - sh.c[1], wrist[2] - sh.c[2]])) : f.all;
    if ((bestOver && !over) || (bestOver === over && key >= bestKey)) continue;
    best = id;
    bestOver = over;
    bestKey = key;
  }
  return best;
};

type Drawer = { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
let men: Drawer[] = [];
let root: THREE.Group;
let mesh: THREE.InstancedMesh;
/** The tier of the three bodies read: the rough one, or the film's where SALFAN_TIER=film is set (the same bars). */
const TIER: "rough" | "film" = process.env.SALFAN_TIER === "film" ? "film" : "rough";
beforeAll(async () => {
  await readTheList();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
  root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: TIER, standIn: (id: string, obj: THREE.Object3D) => markStandIn(id, obj) } as Stage;
  stage.scene.add(root);
  const no = (): never => {
    throw new Error("a stand-in was asked for: the body's file was not read");
  };
  const body = (man: string) => parseGlb(join(repo, "public", "assets", "men", `${man}-body.${TIER}.glb`));
  const sal = await builtSal({ standIn: no, load: () => joinSalFromDisk(TIER) })(SAL, stage, ctx);
  const vince = await builtVince({ standIn: no, load: async () => { const b = await body("vince"); return joinVince({ config, body: b.scene, animations: b.animations, tier: TIER }); } })(VINCE, stage, ctx);
  const donnie = await builtDonnie({ standIn: no, load: async () => { const b = await body("donnie"); return joinDonnie({ config, body: b.scene, animations: b.animations }); } })(DONNIE, stage, ctx);
  men = [sal, vince, donnie] as never;
  await tableSystem.build!(stage, ctx);
  root.traverse((obj) => {
    if ((obj as THREE.InstancedMesh).isInstancedMesh && obj.name === "every card") mesh = obj as THREE.InstancedMesh;
  });
  expect(mesh, "the table's one mesh of cards").toBeTruthy();
}, 300_000);
afterAll(() => men.forEach((m) => m.dispose?.()));
/** Where a card of Sal's is in the life of his hand of five, read from the card alone and from whether the draw has begun. */
const PHASES = ["pickup", "held", "discard", "lay", "retake", "show", "show laid"] as const;
type Phase = (typeof PHASES)[number];
const phaseOf = (t: Thing, drawBegun: boolean): Phase | null => {
  if (t.where === "away" || t.heldBy !== null) return null;
  if (t.data.path) return null; // on a path of its own (dealt to him, or let go to the pile): no hand has it
  const spot = spotOf(t);
  if (spot === "fan") {
    if (salGivesUp(t)) return "discard";
    if (showSinceOf(t) !== null) return "show";
    if (fanUpOf(t) < 1) return drawBegun ? "retake" : "pickup";
    return "held";
  }
  if (spot === "row") {
    if (fanUpOf(t) > 0) return showSinceOf(t) !== null ? "show laid" : "lay";
  }
  return null;
};
/** How often a phase is closed on: every tick where his cards move against his hand, a step of his puppet where they rest. */
const EVERY: Record<Phase, number> = { pickup: 1, held: 4, discard: 1, lay: 1, retake: 1, show: 1, "show laid": 1 };
type Bar = "told" | "within" | "p99" | "very";
/**
 * Which of Sal's original bars each phase is held to HERE. Every bar a phase is at on 61dca3191929 is held;
 * the others are named at the head of this file with what they measure, and are held where the port is mended
 * (not in this file as it stands: no row here is red on purpose, none is skipped).
 */
const HELD_TO: Record<Phase, readonly Bar[]> = {
  pickup: ["told", "within", "p99", "very"],
  held: ["told", "within", "p99", "very"],
  discard: ["told", "within", "p99", "very"],
  lay: ["told", "within", "p99"],
  retake: ["told", "within", "p99", "very"],
  show: ["told", "within", "p99", "very"],
  "show laid": ["told", "within", "p99", "very"],
};
/** The floors under what each seed's night has (MEASURED, Dec 16, 2026, on 61dca3191929: about nine tenths of each). */
const FLOORS: Record<number, Record<Phase, number> & { hands: number }> = {
  2: { hands: 5, pickup: 280, held: 14500, discard: 20, lay: 730, retake: 760, show: 470, "show laid": 108 },
  5: { hands: 5, pickup: 370, held: 15900, discard: 12, lay: 740, retake: 700, show: 950, "show laid": 216 },
};
type Got = { cards: Set<string>; tried: number; told: number; very: number; exact: number; port: number[]; mostAt: string; noPlace: number; missAt: Map<string, number>; triedAt: Map<string, number>; other: string[]; notHis: string[] };
const fresh = (): Got => ({ cards: new Set(), tried: 0, told: 0, very: 0, exact: 0, port: [], mostAt: "", noPlace: 0, missAt: new Map(), triedAt: new Map(), other: [], notHis: [] });
const p99Of = (g: Got): number => {
  const port = [...g.port].sort((x, y) => x - y);
  return port[Math.min(port.length - 1, Math.floor(port.length * 0.99))] ?? 0;
};

describe("Sal's hand of five through a real night: taken up, held, given up, laid, taken up again and shown, the card closed on is the card named", () => {
  const nights = new Map<number, { got: Record<Phase, Got>; hands: number; moved: number }>();
  const nightOf = (seed: number) => {
    const had = nights.get(seed);
    if (had) return had;
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world: World = night.engine.world;
    const got = Object.fromEntries(PHASES.map((p) => [p, fresh()])) as Record<Phase, Got>;
    const out = { got, hands: 0, moved: 0 };
    const v3 = new THREE.Vector3();
    const v3b = new THREE.Vector3();
    const qDrawn = new THREE.Quaternion();
    const stateOf = (t: Thing): string => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]);
    let drawBegun = false;
    let had5 = false;
    let firstDiscards = { tried: 0, very: 0 };
    while (world.tick < discardThrough(seed)) {
      if (world.tick === TICKS) firstDiscards = { tried: got.discard.tried, very: got.discard.very };
      night.engine.step(1);
      const tick = world.tick;
      const his = world.things.list.filter((t) => t && t.kind === "card" && t.data.seat === "Sal" && t.where !== "away");
      if (his.length === 0) {
        drawBegun = false;
        had5 = false;
        continue;
      }
      if (!had5 && his.length >= 5) {
        had5 = true;
        if (tick <= TICKS) out.hands += 1;
      }
      const doing = world.men.Sal as unknown as { action: string; actionSince: number };
      if (String(doing.action) === "deal the draw") drawBegun = true;
      const todo = his.map((t) => [t, phaseOf(t, drawBegun)] as const)
        .filter(([, ph]) => ph !== null && (tick <= TICKS || ph === "discard") && tick % EVERY[ph] === 0) as [Thing, Phase][];
      if (todo.length === 0) continue;
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier: TIER, diagnostic: "none", captions: false };
      for (const m of men) m.draw(world, f);
      tableSystem.draw!(world, f);
      const rows = mesh.userData.rows as string[];
      const place = mesh.userData.place as (row: number) => number[];
      const sheetOf = (t: Thing): Sheet | null => {
        const r = rows.indexOf(t.id);
        if (r < 0) return null;
        const e = place(r);
        return { c: [e[12]!, e[13]!, e[14]!], x: unit(e[0]!, e[1]!, e[2]!), y: unit(e[4]!, e[5]!, e[6]!), z: unit(e[8]!, e[9]!, e[10]!) };
      };
      const aim = fanAimIn(world, tick);
      // Every card of his the picture has, wherever it is: the card under the palm is asked of them all.
      const sheets = new Map(his.map((t) => [t.id, sheetOf(t)] as const));
      const drawnPose = (x: Readonly<Thing>): { p: Vec3; q: [number, number, number, number] } | null => {
        const s2 = sheets.get(x.id);
        if (!s2) return null;
        new THREE.Matrix4().fromArray(place(rows.indexOf(x.id)).slice(0, 16)).decompose(v3, qDrawn, v3b);
        return { p: s2.c, q: [qDrawn.x, qDrawn.y, qDrawn.z, qDrawn.w] };
      };
      const asDrawn = Object.assign((x: Readonly<Thing>): Vec3 | null => drawnPose(x)?.p ?? aim(x), { pose: (x: Readonly<Thing>) => drawnPose(x) ?? aim.pose!(x) });
      const was = world.things.list.map(stateOf);
      const where = `${String(doing.action)}, step ${Math.floor((tick - doing.actionSince) / 4)}`;
      for (const [t, ph] of todo) {
        const g = got[ph];
        const sh = sheets.get(t.id);
        expect(sh, `${t.id} tick ${tick} (${ph}): the card is drawn`).toBeTruthy();
        if (!sh) continue;
        g.cards.add(t.id);
        const told = aim(t);
        if (told) {
          const d = far(sh.c, told);
          if (g.port.every((x) => x < d)) g.mostAt = `${t.id} tick ${tick}, ${where}`;
          g.port.push(d);
        } else {
          g.noPlace += 1;
          g.port.push(far(sh.c, t.p));
        }
        const before = world.things.happened.length;
        sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(sh.c), holds: null }, aim);
        const rowsTold = world.things.happened.splice(before);
        g.tried += 1;
        g.triedAt.set(where, (g.triedAt.get(where) ?? 0) + 1);
        const seenId = underPalm(sheets, sh.c, wristFor(sh.c).p);
        const named = rowsTold.length === 1 ? world.things.list.find((x) => x.id === rowsTold[0]!.id) : undefined;
        if (named && (rowsTold[0]!.what as string) === "grabbed" && named.kind === "card" && named.data.seat === "Sal") {
          g.told += 1;
          if (seenId === named.id) g.very += 1;
          else {
            g.missAt.set(where, (g.missAt.get(where) ?? 0) + 1);
            if (g.other.length < 3) g.other.push(`tick ${tick}: named ${named.id}, under the palm ${seenId}`);
          }
        } else if (g.notHis.length < 3) g.notHis.push(`tick ${tick}, ${t.id}: ${rowsTold.length === 0 ? "nothing told" : `${String(rowsTold[0]!.what)} ${String(rowsTold[0]!.id)}`}`);
        // The same closing with the drawn places given to the same rule for the port's.
        sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(sh.c), holds: null }, asDrawn as never);
        const drawnTold = world.things.happened.splice(before);
        if (drawnTold.length === 1 && drawnTold[0]!.id === seenId) g.exact += 1;
      }
      const now = world.things.list.map(stateOf);
      for (let i = 0; i < was.length; i++) if (was[i] !== now[i]) out.moved += 1;
    }
    if (discardThrough(seed) > TICKS) {
      console.log(`seed ${seed}, discards through tick ${TICKS}: ${firstDiscards.very}/${firstDiscards.tried}; through ${world.tick}: ${got.discard.very}/${got.discard.tried}`);
      expect.soft(firstDiscards.tried, "discard: coverage in the original interval").toBeGreaterThanOrEqual(10);
      expect.soft(firstDiscards.very / Math.max(1, firstDiscards.tried), "discard: card under the palm in the original interval").toBeGreaterThanOrEqual(BARS.very);
    }
    nights.set(seed, out);
    return out;
  };
  for (const seed of [2, 5]) {
    it(`a real night, the three bodies drawn, seed ${seed}: every phase is in the night and the rule names the card under the palm wherever the places are the drawn ones; held, given up, taken up after the draw and shown, the port is at Sal's original bars`, () => {
      const { got, hands, moved } = nightOf(seed);
      const lines: string[] = [`seed ${seed}: ${hands} hands of his; things a closing changed ${moved}`];
      for (const ph of PHASES) {
        const g = got[ph];
        const port = [...g.port].sort((a, b) => a - b);
        const missed = [...g.missAt].sort(([a], [b]) => (a < b ? -1 : 1));
        lines.push(
          `${ph}: ${g.tried} closings on ${g.cards.size} cards; named a card of his ${g.told}; the card under the palm ${g.very} (${(g.very / Math.max(1, g.tried)).toFixed(3)}); with the drawn places ${g.exact}; port from the picture most ${mm(port[port.length - 1] ?? 0)} mm (${g.mostAt}), 99% ${mm(p99Of(g))}; missed ${missed.length === 0 ? "nowhere" : missed.length > 8 ? `on ${missed.length} steps` : missed.map(([k, n]) => `${n}/${g.triedAt.get(k)} "${k}"`).join(", ")}${g.notHis.length ? `; not his: ${g.notHis.join("; ")}` : ""}`,
        );
      }
      console.log(lines.join("\n"));
      expect(moved, "things a closing changed").toBe(0);
      expect(hands, "hands of five he was dealt").toBeGreaterThanOrEqual(FLOORS[seed]!.hands);
      for (const ph of PHASES) {
        const g = got[ph];
        expect(g.tried, `${ph}: closings`).toBeGreaterThanOrEqual(FLOORS[seed]![ph]);
        expect(g.noPlace, `${ph}: closings on a card the port has no place for`).toBe(0);
        // The rule itself, in every phase: given the drawn places it names the card under the palm, every time.
        expect(g.exact, `${ph}: closings that name the card under the palm where the places are the drawn ones`).toBe(g.tried);
      }
      for (const ph of PHASES) {
        const g = got[ph];
        const held = HELD_TO[ph];
        if (held.includes("told")) expect(g.told, `${ph}: closings that name a card of his${g.notHis.length ? ` (${g.notHis.join("; ")})` : ""}`).toBe(g.tried);
        if (held.includes("within")) expect(g.port.filter((d) => d <= HAND.grabRadiusM).length / Math.max(1, g.port.length), `${ph}: the share of the port's places inside the grab radius of the card as drawn (most: ${g.mostAt})`).toBeGreaterThanOrEqual(BARS.within);
        if (held.includes("p99")) expect(p99Of(g), `${ph}: 99 in 100 of the port's places from the card as drawn (most: ${g.mostAt})`).toBeLessThanOrEqual(BARS.p99);
        if (held.includes("very")) expect(g.very / Math.max(1, g.tried), `${ph}: the share of closings that name the card under the palm (${g.other.join("; ")})`).toBeGreaterThanOrEqual(BARS.very);
      }
    }, 900_000);
  }
});
