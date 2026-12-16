// A MAN'S CARDS ON THEIR WAY DOWN FROM HIS HAND TO HIS ROW ARE TOUCHED WHERE THEY ARE DRAWN (the lead's B9044,
// Dec 16, 2026: "the localized fanAimOf way-down pose at visible position with natural draw vs hit tests, check
// all three characters and guard so that table/fan on the way down to idle and interruption are genuinely
// touchable only where visible").
//
// WHAT IT SHOWS, in real nights (night.first, the sound list read, nothing set by the test but the closing
// hand), the three bodies built and the table drawn, on EVERY tick a card of a man's row is still on its way
// down from his hand (`layFanOnItsWay`: spot "row", `fanUp` over 0, on no path):
//   1. The port (fanhold.ts, `fanAimOf`) has a place for the card, turned within 5 degrees of the card as it
//      is drawn (the turn of his hand on the tick it was laid), and it is within the grip bar (28 mm:
//      tests/table.fanaim.test.ts, BARS.Sal.p99, the widest of the three; held here on every card tick of every
//      man) of the card as it is drawn. The 99% of each man is printed beside his own bar of that table.
//   2. A closing at the drawn middle of the card is told "grabbed" on him, names a card of his whose drawn
//      sheet is within the hand's grab radius of the point, and the row's `at` is the port's place of it.
//   3. A closing at the card's own place in the world (the old place: on the way from the seat's fixed hold),
//      wherever that is farther than the grab radius and the grip bar from every drawn card of his, names no
//      card of his on its way.
//   4. No closing moves, turns or changes a thing.
//   5. The ways read are the natural ones: a lay as a deal begins, a lay as he begins a sip, a lay that
//      interrupts a take-up part way (`fanUp` under 1 on its first tick), and a lay to idle.
//   6. THE RED PROOF (the lead's B9061: "use the original bars to report the remaining miss ... pin the
//      outstanding exact-identity cases as their own red proof"), its own test of each seed: at each man's
//      ORIGINAL bars of a fan in his hand (tests/table.fanaim.test.ts, BARS), 99 in 100 of the port's places are
//      within `p99` of the picture and the card named is the card under the palm as the picture alone has it
//      (the lead's B8372; that file's `underPalm`) on `very` of the closings. MEASURED Dec 16, 2026, RED: Sal
//      99% 19.4 and 19.7 mm (bar 28: met), the card under the palm 678 of 936 and 836 of 1,068 (bar 0.88: NOT
//      met); Vince 99% 4.2 and 4.1 mm (bar 1: NOT met), 176 of 192 and 183 of 194 (bar 1: NOT met); Donnie 1.6
//      and 0.7 mm, 323 of 323 and 341 of 341 (met). Every one of those closings names a card of his that is
//      drawn within the grab radius of the point. No bar is changed for it and none is added.
//   7. WHERE THE RED PROOF'S MISSES ARE, and that the rule is not what misses: the same closing with the drawn
//      places given to the rule for the port's names the card under the palm on EVERY closing of every man;
//      Vince and Donnie are at their original bars; every miss of Sal's is on steps 0 to 3 of "deal the draw" or
//      of "dealer draws" (MEASURED: 264 of 936 and 232 of 1,068 closings; his lays as a sip begins, to his show
//      and to idle miss none). There his drawer's guards after the mix move his hand (the lift of his fingers
//      clear of the felt, his standing glass: his man.ts) and the port's sample of his hold is 14.4, 29.4 and
//      53.8 mm from sal_hold_L as drawn on steps 0, 1 and 2 (seed 5, ticks 6156, 6160, 6164).
//      SINCE Vince's going-over is laid on his bones (tests/table.fangoing.test.ts): Vince 0.3 and 0.1 mm, 192 of
//      192 and 194 of 194 (met). The red proof names Sal alone: 672 of 936 and 836 of 1,068.
//
// WHAT IT DOES NOT SHOW: a card on its way UP (a card of his fan: tests/table.fanaim.test.ts and
// tests/table.fancarry.test.ts); a page whose body file did not load (the port's place stands: UNKNOWN how far
// from a stand-in); a hand of a headset (the hand is set by the test). Ticks are asserted, nothing is timed.
// MEASURED in Node; Headset: UNKNOWN.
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
import { fanUpOf, spotOf } from "../src/scenes/table/cards";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { kindOf } from "../src/scenes/table/kinds";
import { sayGrabbed } from "../src/scenes/table/queries";
import { builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";
import { readTheList } from "../src/sound/testing/listread";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
/** tests/table.fanaim.test.ts, BARS.Sal.p99, metres: held here on every card tick of every man, not on 99 in 100. */
const BAR_M = 0.028;
/** tests/table.fanaim.test.ts, BARS of each man of a fan in his hand, unchanged: `p99` metres, `very` the least share of closings that name the card under the palm. */
const FANAIM: Record<Man, { p99: number; very: number }> = { Sal: { p99: 0.028, very: 0.88 }, Vince: { p99: 0.001, very: 1 }, Donnie: { p99: 0.009, very: 0.97 } };
/** tests/table.fancarry.test.ts, HOME_TURN_DEG: the most the port's turn may be from the picture's, degrees. */
const HOME_TURN_DEG = 5;
const TICKS = 30000;
/** The actions in whose first steps (0 to 3) Sal's hold is not yet sampled as his drawer leaves it: the red proof's cases, and no other. */
const SAL_PINNED: readonly string[] = ["deal the draw", "dealer draws"];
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
const sheetFar = (sh: Sheet, at: Vec3): number => sheetOff(sh, at).all;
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
beforeAll(async () => {
  await readTheList();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
  root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, obj: THREE.Object3D) => markStandIn(id, obj) } as Stage;
  stage.scene.add(root);
  const no = (): never => {
    throw new Error("a stand-in was asked for: the body's file was not read");
  };
  const body = (man: string) => parseGlb(join(repo, "public", "assets", "men", `${man}-body.rough.glb`));
  const sal = await builtSal({ standIn: no, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({ standIn: no, load: async () => { const b = await body("vince"); return joinVince({ config, body: b.scene, animations: b.animations, tier: "rough" }); } })(VINCE, stage, ctx);
  const donnie = await builtDonnie({ standIn: no, load: async () => { const b = await body("donnie"); return joinDonnie({ config, body: b.scene, animations: b.animations }); } })(DONNIE, stage, ctx);
  men = [sal, vince, donnie] as never;
  await tableSystem.build!(stage, ctx);
  root.traverse((obj) => {
    if ((obj as THREE.InstancedMesh).isInstancedMesh && obj.name === "every card") mesh = obj as THREE.InstancedMesh;
  });
  expect(mesh, "the table's one mesh of cards").toBeTruthy();
}, 300_000);
afterAll(() => men.forEach((m) => m.dispose?.()));

/** Every card of the man's that the picture carries from his hand: his fan, and his row's cards on their way down. */
const carried = (world: World, man: Man): Thing[] =>
  world.things.list.filter((t) => t && t.kind === "card" && t.data.seat === man && t.where !== "away" && t.heldBy === null && !t.data.path && (spotOf(t) === "fan" || (spotOf(t) === "row" && fanUpOf(t) > 0)));
const isDown = (t: Thing): boolean => spotOf(t) === "row" && fanUpOf(t) > 0;

/** What each seed's night must hold of each man (MEASURED, the floors under what the nights have). */
// MEASURED, Dec 16, 2026: seed 2, Sal 936 card ticks of 82 cards laid (50 as "deal the draw" began, 10 as a sip
// began, 10 to idle, 5 begun part way), Vince 192 of 16, Donnie 323 of 26; seed 5, Sal 1,068 of 89 (45, 10, 6,
// none part way), Vince 194 of 16, Donnie 341 of 28.
type Floor = { cardTicks: number; lays: number; began?: Record<string, number>; partWay?: number };
const FLOORS: Record<number, Record<Man, Floor>> = {
  2: { Sal: { cardTicks: 900, lays: 80, began: { "deal the draw": 45, sip: 10, idle: 10 }, partWay: 5 }, Vince: { cardTicks: 180, lays: 15 }, Donnie: { cardTicks: 300, lays: 25 } },
  5: { Sal: { cardTicks: 1000, lays: 85, began: { "deal the draw": 40, sip: 10, idle: 5 } }, Vince: { cardTicks: 180, lays: 15 }, Donnie: { cardTicks: 320, lays: 26 } },
};

describe("a man's cards on their way down to his row are touched where they are drawn, and nowhere else (B9044)", () => {
  type Got = { cardTicks: number; noPlace: number; port: number[]; own: number[]; mostAt: string; tried: number; told: number; self: number; very: number; exact: number; missAt: Map<string, number>; triedAt: Map<string, number>; other: string[]; unseen: string[]; atOff: number; oldTried: number; oldNamed: string[]; moved: number; lays: Map<string, number>; partWay: number; turn: number; turnAt: string };
  const nights = new Map<number, Record<Man, Got>>();
  /** The night of `seed`, read once for both tests of it. */
  const nightOf = (seed: number): Record<Man, Got> => {
    const had = nights.get(seed);
    if (had) return had;
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world: World = night.engine.world;
      const got = Object.fromEntries(MEN.map((man) => [man, { cardTicks: 0, noPlace: 0, port: [], own: [], mostAt: "", tried: 0, told: 0, self: 0, very: 0, exact: 0, missAt: new Map<string, number>(), triedAt: new Map<string, number>(), other: [], unseen: [], atOff: 0, oldTried: 0, oldNamed: [], moved: 0, lays: new Map(), partWay: 0, turn: 0, turnAt: "" }])) as unknown as Record<Man, Got>;
      const wasDown = new Set<string>();
      const v3 = new THREE.Vector3();
      const v3b = new THREE.Vector3();
      const qDrawn = new THREE.Quaternion();
      const stateOf = (t: Thing): string => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]);
      while (world.tick < TICKS) {
        night.engine.step(1);
        const tick = world.tick;
        const sets = MEN.map((man) => carried(world, man));
        const downs = sets.map((set) => set.filter(isDown));
        if (downs.every((d) => d.length === 0)) {
          wasDown.clear();
          continue;
        }
        const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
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
        MEN.forEach((man, mi) => {
          const g = got[man];
          const set = sets[mi]!;
          const sheets = new Map(set.map((t) => [t.id, sheetOf(t)] as const));
          for (const t of downs[mi]!) {
            const sh = sheets.get(t.id);
            expect(sh, `${man} ${t.id} tick ${tick}: the card is drawn`).toBeTruthy();
            if (!sh) continue;
            g.cardTicks += 1;
            if (!wasDown.has(t.id)) {
              const what = String(world.men[man]!.action);
              g.lays.set(what, (g.lays.get(what) ?? 0) + 1);
              if (fanUpOf(t) < 1 - 1.5 / 12) g.partWay += 1;
            }
            const told = aim(t);
            g.own.push(far(sh.c, t.p));
            if (!told) {
              g.noPlace += 1;
              continue;
            }
            const d = far(sh.c, told);
            if (g.port.every((x) => x < d)) g.mostAt = `${t.id} tick ${tick}, ${String(world.men[man]!.action)}`;
            g.port.push(d);
            const lies = aim.pose!(t)!;
            new THREE.Matrix4().fromArray(place(rows.indexOf(t.id)).slice(0, 16)).decompose(v3, qDrawn, v3b);
            const turn = (qDrawn.angleTo(new THREE.Quaternion(lies.q[0], lies.q[1], lies.q[2], lies.q[3])) * 180) / Math.PI;
            if (turn > g.turn) {
              g.turn = turn;
              g.turnAt = `${t.id} tick ${tick}, ${String(world.men[man]!.action)}`;
            }
            const was = world.things.list.map(stateOf);
            // The true contact: a closing at the drawn middle of the card.
            const before = world.things.happened.length;
            sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(sh.c), holds: null }, aim);
            const rowsTold = world.things.happened.splice(before);
            g.tried += 1;
            const named = rowsTold.length === 1 ? world.things.list.find((x) => x.id === rowsTold[0]!.id) : undefined;
            if (named && (rowsTold[0]!.what as string) === "grabbed" && rowsTold[0]!.on === man && named.kind === "card" && named.data.seat === man) {
              g.told += 1;
              if (named.id === t.id) g.self += 1;
              const seenId = underPalm(sheets, sh.c, wristFor(sh.c).p);
              if (seenId === named.id) g.very += 1;
              else if (g.other.length < 4) g.other.push(`tick ${tick}: named ${named.id}, under the palm ${seenId}`);
              // (which step of which action the closing is in: his action and the puppet steps since it began)
              const doing = world.men[man] as unknown as { action: string; actionSince: number };
              const where = `${String(doing.action)}, step ${Math.floor((tick - doing.actionSince) / 4)}`;
              g.triedAt.set(where, (g.triedAt.get(where) ?? 0) + 1);
              if (seenId !== named.id) g.missAt.set(where, (g.missAt.get(where) ?? 0) + 1);
              // THE SAME CLOSING WITH THE DRAWN PLACES FOR THE PORT'S: his cards as the picture has them given to
              // the same rule. Where this names the card under the palm and the port's places do not, the rule is
              // right and the port's sample of his hold is what is off.
              const drawnPose = (x: Readonly<Thing>): { p: Vec3; q: [number, number, number, number] } | null => {
                const s2 = sheets.get(x.id);
                if (!s2) return null;
                new THREE.Matrix4().fromArray(place(rows.indexOf(x.id)).slice(0, 16)).decompose(v3, qDrawn, v3b);
                return { p: s2.c, q: [qDrawn.x, qDrawn.y, qDrawn.z, qDrawn.w] };
              };
              const asDrawn = Object.assign((x: Readonly<Thing>): Vec3 | null => drawnPose(x)?.p ?? aim(x), { pose: (x: Readonly<Thing>) => drawnPose(x) ?? aim.pose!(x) });
              sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(sh.c), holds: null }, asDrawn as never);
              const drawnTold = world.things.happened.splice(before);
              if (drawnTold.length === 1 && drawnTold[0]!.id === seenId) g.exact += 1;
              const seen = sheets.get(named.id) ?? sheetOf(named);
              if (!seen || sheetFar(seen, sh.c) > HAND.grabRadiusM) g.unseen.push(`${named.id} for ${t.id} tick ${tick}`);
              const its = aim(named) ?? named.p;
              g.atOff = Math.max(g.atOff, far(rowsTold[0]!.at as Vec3, its));
            }
            // The old place: the card's own place in the world, where no card of his is drawn near it.
            const old: Vec3 = [t.p[0], t.p[1], t.p[2]];
            if ([...sheets.values()].every((s) => !s || sheetFar(s, old) > HAND.grabRadiusM + BAR_M)) {
              sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(old), holds: null }, aim);
              const oldTold = world.things.happened.splice(before);
              g.oldTried += 1;
              for (const r of oldTold) if (downs[mi]!.some((x) => x.id === r.id)) g.oldNamed.push(`${r.id} tick ${tick}`);
            }
            world.things.list.forEach((x, i) => {
              if (stateOf(x) !== was[i]) g.moved += 1;
            });
          }
        });
        wasDown.clear();
        for (const d of downs) for (const t of d) wasDown.add(t.id);
      }
    nights.set(seed, got);
    return got;
  };
  const p99Of = (g: Got): number => {
    const port = [...g.port].sort((x, y) => x - y);
    return port[Math.min(port.length - 1, Math.floor(port.length * 0.99))] ?? 0;
  };
  for (const seed of [2, 5]) {
    it(`a real night, the three bodies drawn, seed ${seed}: every card on its way down, the port against the picture, a closing at the drawn card and a closing at the old place`, () => {
      const got = nightOf(seed);
      const lines: string[] = [];
      for (const man of MEN) {
        const g = got[man];
        const port = [...g.port].sort((a, b) => a - b);
        const own = [...g.own].sort((a, b) => a - b);
        lines.push(
          `${man}: ${g.cardTicks} card ticks on the way down, ${[...g.lays].map(([k, n]) => `${n} begun in "${k}"`).join(", ")}, ${g.partWay} begun part way; no place of the port ${g.noPlace}; the port from the picture most ${mm(port[port.length - 1] ?? 0)} mm (${g.mostAt}), 99% ${mm(port[Math.min(port.length - 1, Math.floor(port.length * 0.99))] ?? 0)} (his bar of the fan ${mm(FANAIM[man].p99)}), median ${mm(port[Math.floor(port.length / 2)] ?? 0)}; its turn from the picture's most ${g.turn.toFixed(1)} degrees (${g.turnAt}); its own place from the picture most ${mm(own[own.length - 1] ?? 0)} mm, over the grab radius ${own.filter((x) => x > HAND.grabRadiusM).length}; closings at the drawn card ${g.tried}, a card of his told ${g.told}, the very card ${g.self}, the card under the palm ${g.very} (his bar of the fan ${FANAIM[man].very})${g.other.length ? ` (not: ${g.other.join("; ")})` : ""}, named where none is drawn ${g.unseen.length}; closings at the old place ${g.oldTried}, a card on its way named ${g.oldNamed.length}; things changed ${g.moved}`,
        );
      }
      console.log(`seed ${seed}\n${lines.join("\n")}`);
      for (const man of MEN) {
        const g = got[man];
        const floor = FLOORS[seed]![man];
        expect(g.cardTicks, `${man}: card ticks on the way down`).toBeGreaterThanOrEqual(floor.cardTicks);
        expect([...g.lays.values()].reduce((a, b) => a + b, 0), `${man}: cards laid`).toBeGreaterThanOrEqual(floor.lays);
        expect(g.noPlace, `${man}: card ticks on the way down the port has no place for`).toBe(0);
        for (const [what, n] of Object.entries(floor.began ?? {})) expect(g.lays.get(what) ?? 0, `${man}: cards laid as "${what}" began`).toBeGreaterThanOrEqual(n);
        expect(g.partWay, `${man}: cards laid part way through a take-up`).toBeGreaterThanOrEqual(floor.partWay ?? 0);
        expect(Math.max(0, ...g.port), `${man}: the port's place from the card as drawn, the most (${g.mostAt})`).toBeLessThanOrEqual(BAR_M);
        expect(g.turn, `${man}: the port's turn of the card from the picture's, degrees, the most (${g.turnAt})`).toBeLessThanOrEqual(HOME_TURN_DEG);
        expect(g.told, `${man}: closings at the drawn card that name a card of his`).toBe(g.tried);
        expect(g.unseen, `${man}: closings that name a card not drawn within the grab radius of the point`).toEqual([]);
        expect(g.atOff, `${man}: the row's place from the port's place of the card named`).toBeLessThan(1e-9);
        expect(g.oldNamed, `${man}: closings at the old place that name a card on its way`).toEqual([]);
        expect(g.moved, `${man}: things a closing changed`).toBe(0);
      }
    }, 900_000);
    it(`the same night, seed ${seed}: with the drawn places the rule names the card under the palm on every closing, Vince and Donnie are at their original bars, and every miss of Sal's is in the first steps of his two deals of the draw`, () => {
      const got = nightOf(seed);
      const lines: string[] = [];
      for (const man of MEN) {
        const g = got[man];
        expect(g.exact, `${man}: closings that name the card under the palm where the places are the drawn ones`).toBe(g.tried);
        const missed = [...g.missAt].sort(([a], [b]) => (a < b ? -1 : 1));
        lines.push(`${man}: with the drawn places ${g.exact} of ${g.tried}; with the port's ${g.very}; missed ${missed.length === 0 ? "nowhere" : missed.map(([k, n]) => `${n} of ${g.triedAt.get(k)} in "${k}"`).join(", ")}`);
        if (man === "Sal") {
          // THE PINNED CASES: his hold as his drawer leaves it after the mix's guards (the lift of his fingers
          // clear of the felt, his standing glass) on the steps his deal of the draw begins with. Nowhere else.
          const outside = missed.filter(([k]) => !SAL_PINNED.some((act) => [0, 1, 2, 3].some((step) => k === `${act}, step ${step}`)));
          expect(outside, "Sal: closings that miss the card under the palm outside the pinned steps").toEqual([]);
        } else {
          expect(p99Of(g), `${man}: 99 in 100 of the port's places from the picture, his original bar`).toBeLessThanOrEqual(FANAIM[man].p99);
          expect(g.very / Math.max(1, g.tried), `${man}: the share of closings that name the card under the palm, his original bar`).toBeGreaterThanOrEqual(FANAIM[man].very);
        }
      }
      console.log(`seed ${seed}, the card under the palm by where the closing is\n${lines.join("\n")}`);
    }, 900_000);
    it(`RED PROOF (B9061), the same night, seed ${seed}: at each man's original bars of a fan in his hand, 99 in 100 of the port's places and the very card under the palm`, () => {
      const got = nightOf(seed);
      const missed: string[] = [];
      for (const man of MEN) {
        const g = got[man];
        const share = g.very / Math.max(1, g.tried);
        if (p99Of(g) > FANAIM[man].p99) missed.push(`${man}: 99% of the port's places ${mm(p99Of(g))} mm from the picture, his bar ${mm(FANAIM[man].p99)} (most: ${g.mostAt})`);
        if (share < FANAIM[man].very) missed.push(`${man}: the card under the palm named on ${g.very} of ${g.tried} closings (${share.toFixed(3)}), his bar ${FANAIM[man].very} (${g.other.join("; ")})`);
      }
      expect(missed, "what is not at the original bars").toEqual([]);
    }, 900_000);
  }
});
