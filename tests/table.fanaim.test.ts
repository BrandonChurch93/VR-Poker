// A HAND THAT CLOSES ON A MAN'S CARDS WHERE IT SEES THEM (the lead's B8264, Dec 16, 2026: "fix visible fan grab
// aiming as an immediate next step, no hand should need to guess a point 239 mm away. Preserve no stealing, the
// ordinary turn and the line starting at the end of speech."; B8286: "choose the moving per-step card hold
// using a pure port like the men's drawn-head and own ports. A fixed target misses far too many hands. No game
// logic in draw; preserve the headless fallback for a run without assets.").
//
// B8309: "let the live target replace the invisible one ONLY where the drawn fan and the man exist, keep the
// absent-body fallback. Derive the point of contact from the port without touching the real cards. Cover both
// tiers, one true contact and one old-place miss; diagnose Sal's worst, especially laid-down and blended."
//
// WHAT IS ASKED.
//   1. A real night with the three men's bodies drawn, the rough tier on seed 1987 and the film tier on seed 3
//      (the lead's B8335: "a second seed"): on every tick, every
//      card of a man's fan is read from the picture (the cards' instanced mesh) and held against where the
//      port says it is drawn (src/scenes/table/fanhold.ts, `fanAimIn`: no three.js, no file read) and against
//      the card's own place in the world. On sampled ticks: a closing with its grip point on his fan as drawn
//      (the true contact; B8335, B8349: "extreme cards as well as centre", "the shoulder and outer cards"), at
//      the middle of his first, middle and last card and at the outer corner of his first and last, is
//      told "grabbed", naming a card of his, the row's `at` the port's place of that card. Every closing not
//      told is printed with its tick, what he does and how far the port is from the picture. Which card of his
//      is named is counted and not asked: the cards of a fan lie on one another and the rule names the higher; a closing at the card's own place in the world (the old place) names no card; nothing is
//      taken or moved by either. Sal's card ticks farther than the grab radius are counted by what he does
//      (in his hand, laid down, on the way; a plain pose, a mix of poses, a cut sip's walk home).
//   2. No body and no picture (the table's and the hands' units alone): with the men as an empty world has
//      them the table's own step tells a closing at the port's place, one row on the closing tick, and tells
//      none at the old place; with no men in the world (the absent-body fallback), and with a hand the port
//      has no row for (a performance taken out of the three tables), it tells one at the card's own place and
//      none at the port's. The pointer's place of the card (src/hands/table-port.ts, `theirs`) is the place the
//      table measures from in every case: the port's where there is one, the card's own where there is none. The hand holds nothing on any tick; no card moves, turns or changes a datum (no poker move).
//   2b. In the same night, as drawn, both tiers (the lead's B8383, B8408, B8444): no face of a man's card the
//      game has not turned up is on the player's side, from his seat, leaned 0.3 m toward that man, or with his
//      head anywhere within 0.3 m of his seated eyes; and no card of a man's fan has a corner under the top of
//      the table it is over (`groundAt`, the table's own plane).
//   3. The tables hold every performance of each man's file, step for step.
//
// WHAT IT DOES NOT SHOW: a page whose body file did not load (the world has the men, the picture a stand-in:
// UNKNOWN, see the commit); the ordinary turn and the line at the end of the speech (tests/table.private.test.ts,
// not changed); a hand of a headset (the hand is set by the test). Ticks are asserted, nothing is timed.
// MEASURED in Node; Headset: UNKNOWN.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal } from "../src/scenes/sal/built";
import { headPlanAt, headTurnAt } from "../src/scenes/sal/built/headdrawn";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { HAND, SEAT_NAMES, groundAt, system as tableSystem } from "../src/scenes/table";
import { SEATS, eyesOf } from "../src/scenes/table/layout";
import { cardOfThing, cardsAt, dealHands, holdPoseOf, pickUpRow, spotOf } from "../src/scenes/table/cards";
import donnieTable from "../src/scenes/table/fanhold.donnie.json";
import salTable from "../src/scenes/table/fanhold.sal.json";
import { ownDrawnAt as donnieDrawnAt } from "../src/scenes/donnie/built/played";
import { kindOf } from "../src/scenes/table/kinds";
import { ownDrawnAt as vinceDrawnAt } from "../src/scenes/vince/built/played";
import { HEAD_SUM as DONNIE_SUM } from "../src/scenes/donnie/built/headdrawn";
import { HEAD_SUM as VINCE_SUM } from "../src/scenes/vince/built/headdrawn";
import { GLASS_EASE_STEPS, REST_RISE_M, REST_RISE_RAMP_M } from "../src/scenes/sal/built/man";
import { SAL_GLASS_EASE_STEPS, SAL_REST_RISE_M, SAL_REST_RISE_RAMP_M, TRUNK_YAW_LAID, fanAimIn, manFanHold, manFanPlayed, type FanAim, type FanHoldTable } from "../src/scenes/table/fanhold";
import vinceTable from "../src/scenes/table/fanhold.vince.json";
import { reachOf, sayGrabbed } from "../src/scenes/table/queries";
import { builtVince, builtState as builtVinceState } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const clock = clockNumbers(config);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const SEED = 1987;
const TICKS = 20000;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (v: number): string => (v * 1000).toFixed(1);
const at = (sorted: readonly number[], share: number): number => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]!;
const o = HAND.gripOffset;
const wristFor = (grip: Vec3) => ({ p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] });
const fanCards = (world: World, man: Man): Thing[] =>
  world.things.list.filter((t) => t && t.kind === "card" && t.data.seat === man && spotOf(t) === "fan" && t.where === "man" && t.heldBy === null && !t.data.path).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));

type Tier = "rough" | "film";
/**
 * THE BARS, millimetres, from the card as drawn to where the port has it; `within` the least share of card
 * ticks inside the hand's grab radius (HAND.grabRadiusM) of the drawn card; `told` the least share of the
 * sampled closings on his drawn fan that name a card of his, each of five places alone: the middle of his first,
 * middle and last card (`told`) and the outer corner of his first and last (`corner`); `very` the least share
 * of those closings that name the card under the palm as the picture alone has it (`underPalm`), at the first
 * card and the two corners 1, at the middle and the last card this. What is drawn and not in the port: Vince's
 * shoulders' yaw as his sum gives it (TRUNK_YAW_LAID), a reach that solves an arm after the clip, Sal's lean to
 * serve. The measured numbers are in the test's own print and in the commit.
 */
const BARS: Record<Man, { median: number; p99: number; within: number; told: number; corner: number; very: number }> = {
  // Vince: his breath laid and no yaw. MEASURED: median 0.0, 99% 0.1, most 0.8 mm (seed 1987); the card under
  // the palm named on every closing of both seeds. With the yaw of his sum laid: 99% 24.5, most 27.6 mm.
  Vince: { median: 0.5, p99: 1, within: 0.999, told: 1, corner: 1, very: 1 },
  // Donnie: the turn of his shoulders and his breath laid (men's headsum.ts, `trunkAt`). MEASURED: median 0.1,
  // 99% 4.4 and 7.1, most 14.7 and 15.2 mm; the card under the palm at the middle 136 of 138 and 146 of 148, at
  // the last 136 of 138 and 145 of 148. Without the turn: median 4.3, 99% 40.9, 4 corner closings told his stack.
  Donnie: { median: 1, p99: 9, within: 0.999, told: 1, corner: 1, very: 0.97 },
  // Sal: the turn of his trunk (his headdrawn.ts, `trunkTurnAt`) and the rise of his left hand over the rail
  // laid. MEASURED: median 0.0, 99% 15.5 and 24.7, most 51.8 and 26.2 mm; the card under the palm at the middle
  // 123 of 135 and 148 of 164, at the last 123 of 135 and 149 of 164. Without the rise: median 7.5, the card
  // under the palm at the middle 2 of 135 and 3 of 164. Without the turn: median 11.0, 99% 73.6.
  Sal: { median: 1, p99: 28, within: 0.999, told: 1, corner: 1, very: 0.88 },
};
const TICKS_OF: Record<Tier, number> = { rough: TICKS, film: TICKS };
const YAW_DEG = [2, 4, 6, 8, 10, Infinity];
const SEED_2 = 3;
const SHOTS = ["first", "middle", "last", "outer corner of the first", "outer corner of the last"] as const;
/** How far the player leans toward a man, level, when the faces of that man's cards are read again (tests/table.private's own). */
const LEAN_M = 0.3;
/** A corner of a drawn card farther under the table's top than this is through it (a card is 0.3 mm thick). */
const UNDER_M = 0.0005;
const CARD_SIZE = kindOf("card").size;
/** A card tick the port stands farther than this from the picture is counted by what he does (the leftover). */
const FAR_M = 0.02;
/** A card as the picture draws it: its middle and its own axes (x across it, y through it, z along it). */
type Sheet = { c: Vec3; x: Vec3; y: Vec3; z: Vec3 };
const unit3 = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const dot3 = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** How far `at` is from the drawn card: off its rectangle in its own plane (0: over it), and from the card. */
const sheetFar = (sh: Sheet, at: Vec3): { flat: number; all: number } => {
  const d: Vec3 = [at[0] - sh.c[0], at[1] - sh.c[1], at[2] - sh.c[2]];
  const flat = Math.hypot(Math.max(0, Math.abs(dot3(d, sh.x)) - CARD_SIZE[0] / 2), Math.max(0, Math.abs(dot3(d, sh.z)) - CARD_SIZE[2] / 2));
  return { flat, all: Math.hypot(flat, Math.max(0, Math.abs(dot3(d, sh.y)) - CARD_SIZE[1] / 2)) };
};
/**
 * THE CARD UNDER THE PALM, FROM THE PICTURE ALONE (the lead's B8372): of the drawn cards the point is over (to
 * `slackM` of its edge: a point on a card's very corner is over it), the one in front as the hand comes, its
 * sheet the nearest the wrist; over none, the nearest sheet. The index in his fan, or -1.
 */
const underPalm = (sheets: readonly (Sheet | null)[], at: Vec3, wrist: Vec3, slackM = 1e-6): number => {
  let best = -1;
  let bestOver = false;
  let bestKey = Infinity;
  sheets.forEach((sh, i) => {
    if (!sh) return;
    const f = sheetFar(sh, at);
    const over = f.flat <= slackM;
    const key = over ? Math.abs(dot3(sh.y, [wrist[0] - sh.c[0], wrist[1] - sh.c[1], wrist[2] - sh.c[2]])) : f.all;
    if ((bestOver && !over) || (bestOver === over && key >= bestKey)) return;
    best = i;
    bestOver = over;
    bestKey = key;
  });
  return best;
};

describe("a hand closes on a man's fan of cards where it is drawn (B8264, B8286, B8309)", () => {
  for (const [tier, seed] of [["rough", SEED], ["film", SEED_2]] as const) {
    it(`a real night, the three bodies drawn, ${tier}, seed ${seed}: the port's place of each card of a man's fan against the picture's, tick by tick; a closing at the drawn middle card is told at the port's place, one at the old place names no card, and neither takes anything`, async () => {
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, obj: THREE.Object3D) => markStandIn(id, obj) } as Stage;
      stage.scene.add(root);
      const no = (): never => {
        throw new Error("a stand-in was asked for: the body's file was not read");
      };
      const body = (man: string) => parseGlb(join(repo, "public", "assets", "men", `${man}-body.${tier}.glb`));
      const sal = await builtSal({ standIn: no, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
      const vince = await builtVince({ standIn: no, load: async () => { const b = await body("vince"); return joinVince({ config, body: b.scene, animations: b.animations, tier }); } })(VINCE, stage, ctx);
      const donnie = await builtDonnie({ standIn: no, load: async () => { const b = await body("donnie"); return joinDonnie({ config, body: b.scene, animations: b.animations }); } })(DONNIE, stage, ctx);
      await tableSystem.build!(stage, ctx);
      let every: THREE.InstancedMesh | null = null;
      root.traverse((obj) => {
        if ((obj as THREE.InstancedMesh).isInstancedMesh && obj.name === "every card") every = obj as THREE.InstancedMesh;
      });
      const cards = every! as THREE.InstancedMesh;
      expect(cards, "the cards' instanced mesh").toBeTruthy();

      // 3. THE TABLES AGAINST THE FILES: every performance of his body's file, step for step.
      const files = { Vince: builtVinceState().man!.clips, Donnie: builtDonnieState().man!.clips } as const;
      const tables = { Vince: vinceTable, Donnie: donnieTable, Sal: salTable } as unknown as Record<Man, FanHoldTable>;
      for (const man of ["Vince", "Donnie"] as const) {
        expect(Object.keys(tables[man].clips).sort(), `${man}: the performances of the table`).toEqual([...files[man].keys()].sort());
        for (const [name, clip] of files[man]) expect(tables[man].clips[name]!.length, `${man} ${name}: steps`).toBe(clip.steps);
      }
      for (const man of MEN) for (const rows of [[tables[man].home], ...Object.values(tables[man].clips)]) for (const row of rows) expect(row.length === (man === "Sal" ? 6 : 7) && row.every(Number.isFinite), `${man}: a row of ${man === "Sal" ? "six numbers (his hold's place, his wrist's place)" : "seven numbers"}`).toBe(true);

      // 1. THE NIGHT.
      const night = startNight({ preset: "hand.deal", seed, autoplay: true });
      const world: World = night.engine.world;
      const m = new THREE.Matrix4();
      type Shot = { tried: number; told: number; very: number; blocked: number; falsely: number; none: number; missed: string[]; other: string[] };
      type Got = { port: number[]; own: number[]; lower: number[]; shots: Record<(typeof SHOTS)[number], Shot>; contactFar: number; oldTried: number; oldNamedACard: number; far: Map<string, { n: number; most: number }> };
      const got = Object.fromEntries(MEN.map((man) => [man, { port: [], own: [], lower: [], shots: Object.fromEntries(SHOTS.map((k) => [k, { tried: 0, told: 0, very: 0, blocked: 0, falsely: 0, none: 0, missed: [], other: [] }])), contactFar: 0, oldTried: 0, oldNamedACard: 0, far: new Map() }])) as unknown as Record<Man, Got>;
      const stateOf = (t: Thing): string => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]);
      // Sal: the port's distance from the picture by how far the face player turns his shoulders on the tick.
      const byYaw: { n: number; sum: number }[] = YAW_DEG.map(() => ({ n: 0, sum: 0 }));
      // THE FACES THE PLAYER MAY NOT SEE (the lead's B8383): every card of a man's as it is drawn, on every tick
      // the game has not turned it up (`faceUp`, `toFaceUp`, Sal's `showFrom`): the cosine between its face
      // (its own +y as drawn) and the line from its middle to the seated player's eyes. Over 0: its face is on
      // the player's side. By where the card is (its spot; on a path: the deal, the draw, a fold).
      // B8444 ("prove all three fans stay private on both tiers"): read also with the player leaned LEAN_M toward
      // the man, and as the least way of the head from the seated eyes that brings a face on to the eyes' side.
      // What is NOT read: a head farther than that from the seat (standing, or round a man's shoulder), whether
      // anything stands between the eyes and the face, and what a man does about a head that comes (the lead's).
      const planes = Object.fromEntries(MEN.map((man) => [man, { n: 0, under: 0, most: -Infinity, at: "", by: new Map<string, { n: number; most: number }>() }])) as Record<Man, { n: number; under: number; most: number; at: string; by: Map<string, { n: number; most: number }> }>;
      const youEyes = eyesOf("You");
      const faces = new Map<string, { n: number; toward: number; most: number; first: string; leanToward: number; leanMost: number; leanFirst: string; least: number; leastLevel: number; leastAt: string }>();
      // The same with the player leaned LEAN_M toward the man whose card it is (level, from his seated eyes).
      const leanedTo = Object.fromEntries(MEN.map((man) => {
        const dx = SEATS[man].at[0] - youEyes[0];
        const dz = SEATS[man].at[1] - youEyes[2];
        const l = Math.hypot(dx, dz) || 1;
        return [man, [youEyes[0] + (dx / l) * LEAN_M, youEyes[1], youEyes[2] + (dz / l) * LEAN_M] as Vec3];
      })) as Record<Man, Vec3>;
      // Vince, Donnie: the same by the yaw his head's sum gives, with the port's choice (TRUNK_YAW_LAID) and with
      // the other one (the port's place taken round his chest by the yaw, or back by it).
      const byYawOf = { Vince: YAW_DEG.map(() => ({ n: 0, sum: 0, other: 0 })), Donnie: YAW_DEG.map(() => ({ n: 0, sum: 0, other: 0 })) };
      // (the card as it is drawn is as wide as the table's card along its own x and as long along its own z: what
      // the corners of a drawn card are counted from)
      let sized = false;
      for (let i = 0; i < TICKS_OF[tier]; i++) {
        night.engine.step(1);
        const fans = MEN.map((man) => fanCards(world, man));
        if (fans.every((f) => f.length === 0)) continue;
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false };
        sal.draw(world, f);
        vince.draw(world, f);
        donnie.draw(world, f);
        tableSystem.draw!(world, f);
        cards.updateWorldMatrix(true, false);
        const rows = cards.userData.rows as string[];
        rows.forEach((id, r) => {
          const t = world.things.list.find((x) => x.id === id);
          if (!t || t.kind !== "card" || !MEN.includes(t.data.seat as Man) || t.where === "away") return;
          if (t.data.faceUp === true || t.data.toFaceUp === true || typeof t.data.showFrom === "number") return;
          cards.getMatrixAt(r, m);
          m.premultiply(cards.matrixWorld);
          const e = m.elements;
          const up = Math.hypot(e[4]!, e[5]!, e[6]!);
          if (!(up > 1e-6)) return;
          const to = unit3([youEyes[0] - e[12]!, youEyes[1] - e[13]!, youEyes[2] - e[14]!]);
          const cos = (e[4]! * to[0] + e[5]! * to[1] + e[6]! * to[2]) / up;
          const key = `${String(t.data.seat)}, ${t.heldBy !== null ? "in a hand of the player's" : `${String(t.data.spot)}${t.data.path ? " on a path" : ""}`}`;
          const row = faces.get(key) ?? { n: 0, toward: 0, most: -1, first: "", leanToward: 0, leanMost: -1, leanFirst: "", least: Infinity, leastLevel: Infinity, leastAt: "" };
          // How far the seated eyes are behind the card's own plane (the least way of the head, in any
          // direction, that brings its face on to the eyes' side), and the least such way kept level.
          const behind = -((youEyes[0] - e[12]!) * e[4]! + (youEyes[1] - e[13]!) * e[5]! + (youEyes[2] - e[14]!) * e[6]!) / up;
          const flat = Math.hypot(e[4]!, e[6]!) / up;
          if (behind < row.least) {
            row.least = behind;
            row.leastAt = `tick ${world.tick} ${t.id} (${world.men[t.data.seat as Man].action})`;
          }
          if (flat > 1e-6) row.leastLevel = Math.min(row.leastLevel, behind / flat);
          const eyesL = leanedTo[t.data.seat as Man];
          const toL = unit3([eyesL[0] - e[12]!, eyesL[1] - e[13]!, eyesL[2] - e[14]!]);
          const cosL = (e[4]! * toL[0] + e[5]! * toL[1] + e[6]! * toL[2]) / up;
          if (cosL > 0) {
            row.leanToward += 1;
            if (!row.leanFirst) row.leanFirst = `tick ${world.tick} ${t.id} (${world.men[t.data.seat as Man].action})`;
          }
          row.leanMost = Math.max(row.leanMost, cosL);
          row.n += 1;
          if (cos > 0) {
            row.toward += 1;
            if (!row.first) row.first = `tick ${world.tick} ${t.id} (${world.men[t.data.seat as Man].action})`;
          }
          row.most = Math.max(row.most, cos);
          faces.set(key, row);
        });
        const aim = fanAimIn(world, world.tick);
        const yawDeg = fans[2]!.length > 0 ? (Math.abs(headTurnAt(world as never, world.tick, config)[3]) * 180) / Math.PI : 0;
        MEN.forEach((man, mi) => {
          const fan = fans[mi]!;
          if (fan.length === 0) return;
          const g = got[man];
          const share = Math.min(manFanPlayed(man, world.men[man], world.tick) ?? 1, fan[0]!.data.fanUp === undefined ? 1 : 0);
          const trunk = man === "Sal" ? null : (man === "Vince" ? VINCE_SUM : DONNIE_SUM).trunkAt(world as never, world.tick, config);
          const drawnAt: (Vec3 | null)[] = fan.map(() => null);
          // (two corners of the card as it is drawn, on the end its pose calls up: half its width along its own x, half its length against its own z)
          const cornersAt: ([Vec3, Vec3] | null)[] = fan.map(() => null);
          const sheetsAt: (Sheet | null)[] = fan.map(() => null);
          fan.forEach((t, ci) => {
            const r = rows.indexOf(t.id);
            if (r < 0) return;
            cards.getMatrixAt(r, m);
            m.premultiply(cards.matrixWorld);
            const drawn: Vec3 = [m.elements[12]!, m.elements[13]!, m.elements[14]!];
            const ported = aim(t);
            expect(ported, `${man} ${t.id} tick ${world.tick}: the port has a place for a card of his fan`).not.toBeNull();
            const d = far(ported!, drawn);
            g.port.push(d);
            if (trunk && share >= 1) {
              // (the other choice: the yaw laid where the port leaves it, taken off where the port lays it)
              const turn = TRUNK_YAW_LAID[man as "Vince" | "Donnie"] ? -trunk.yaw : trunk.yaw;
              const x = ported![0] - trunk.chest[0];
              const z = ported![2] - trunk.chest[2];
              const other: Vec3 = [trunk.chest[0] + x * Math.cos(turn) + z * Math.sin(turn), ported![1], trunk.chest[2] - x * Math.sin(turn) + z * Math.cos(turn)];
              const row = byYawOf[man as "Vince" | "Donnie"][YAW_DEG.findIndex((hi) => (Math.abs(trunk.yaw) * 180) / Math.PI < hi)]!;
              row.n += 1;
              row.sum += d;
              row.other += far(other, drawn);
            }
            if (man === "Sal") {
              const row = byYaw[YAW_DEG.findIndex((hi) => yawDeg < hi)]!;
              row.n += 1;
              row.sum += d;
            }
            g.own.push(far(t.p, drawn));
            if (share < 1) g.lower.push(d);
            if (d > FAR_M) {
              // What he is doing on a card tick the port stands farther than the grab radius from the picture.
              const plan = man === "Sal" ? headPlanAt(world.men.Sal, world.tick, config) : null;
              const pose = plan === null ? "" : plan.carryingCutSip ? ", a cut sip's walk home" : plan.base && plan.chain.length > 0 ? `, a mix of ${plan.chain.length + 1} poses` : ", a plain pose";
              // (Vince, Donnie: the step the men's port says is drawn of him)
              const own = man === "Sal" ? null : (man === "Vince" ? vinceDrawnAt : donnieDrawnAt)(world.men[man], world.tick, config.clock.tickHz / config.clock.puppetStepHz);
              const step = own === null ? "" : `, ${own.as} ${own.name} step ${own.step}${own.from ? `, going over from ${own.from.name}` : ""}${own.arm ? `, arm ${own.arm.side} of ${own.arm.name}` : ""}${own.ahead ? `, ${own.ahead} ahead` : ""}`;
              const key = `${world.men[man].action}, ${share >= 1 ? "in his hand" : share <= 0 ? "laid down" : "on the way"}${pose}${step}`;
              const row = g.far.get(key) ?? { n: 0, most: 0 };
              row.n += 1;
              row.most = Math.max(row.most, d);
              g.far.set(key, row);
            }
            drawnAt[ci] = drawn;
            const e = m.elements;
            const xs = Math.hypot(e[0]!, e[1]!, e[2]!) || 1;
            const zs = Math.hypot(e[8]!, e[9]!, e[10]!) || 1;
            const corner = (side: number): Vec3 => [0, 1, 2].map((c) => drawn[c]! + (side * (CARD_SIZE[0] / 2) * e[c]!) / xs - ((CARD_SIZE[2] / 2) * e[8 + c]!) / zs) as unknown as Vec3;
            cornersAt[ci] = [corner(-1), corner(1)];
            // (the card as drawn: its middle and its own three axes, a unit long)
            sheetsAt[ci] = { c: drawn, x: [e[0]! / xs, e[1]! / xs, e[2]! / xs], y: unit3([e[4]!, e[5]!, e[6]!]), z: [e[8]! / zs, e[9]! / zs, e[10]! / zs] };
            // THE TABLE'S OWN PLANE (the lead's B8408: "read actual table plane"): the card's four corners as
            // drawn against the top under each (`groundAt`: the felt, the rail), where one is over the table.
            const pl = planes[man];
            pl.n += 1;
            let deepest = -Infinity;
            for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
              const cx = drawn[0] + (sx * (CARD_SIZE[0] / 2) * e[0]!) / xs + (sz * (CARD_SIZE[2] / 2) * e[8]!) / zs;
              const cy = drawn[1] + (sx * (CARD_SIZE[0] / 2) * e[1]!) / xs + (sz * (CARD_SIZE[2] / 2) * e[9]!) / zs;
              const cz = drawn[2] + (sx * (CARD_SIZE[0] / 2) * e[2]!) / xs + (sz * (CARD_SIZE[2] / 2) * e[10]!) / zs;
              const ground = groundAt(cx, cz);
              if (ground.name !== "floor") deepest = Math.max(deepest, ground.y - cy);
            }
            if (deepest > UNDER_M) {
              pl.under += 1;
              const key = `${world.men[man].action}, ${share >= 1 ? "in his hand" : share <= 0 ? "laid down" : "on the way"}`;
              const row = pl.by.get(key) ?? { n: 0, most: 0 };
              row.n += 1;
              row.most = Math.max(row.most, deepest);
              pl.by.set(key, row);
            }
            if (deepest > pl.most) {
              pl.most = deepest;
              pl.at = `tick ${world.tick} ${t.id} (${world.men[man].action})`;
            }
            if (!sized) {
              cards.geometry.computeBoundingBox();
              const box = cards.geometry.boundingBox!;
              expect((box.max.x - box.min.x) * xs, "the drawn card's width along its own x").toBeCloseTo(CARD_SIZE[0], 4);
              expect((box.max.z - box.min.z) * zs, "the drawn card's length along its own z").toBeCloseTo(CARD_SIZE[2], 4);
              expect(Math.abs(box.max.x + box.min.x) + Math.abs(box.max.z + box.min.z), "the drawn card's middle is its own origin").toBeLessThan(1e-6);
              sized = true;
            }
          });
          // Every 61st tick, as the table's step calls it (the rows taken off again): the true contact, a closing
          // at the drawn first, middle and last card of his fan; and the old place, a closing at the middle
          // card's own place in the world.
          const mid = Math.floor((fan.length - 1) / 2);
          if (drawnAt[mid] && world.tick % 61 === 0) {
            const was = fan.map(stateOf);
            const before = world.things.happened.length;
            // (the outer corner: of those two corners, the one farther from the middle card)
            const outer = (ci: number): Vec3 | null => {
              const two = cornersAt[ci];
              return two ? (far(two[0], drawnAt[mid]!) >= far(two[1], drawnAt[mid]!) ? two[0] : two[1]) : null;
            };
            const last = fan.length - 1;
            for (const [shot, ci, at] of [["first", 0, drawnAt[0]], ["middle", mid, drawnAt[mid]], ["last", last, drawnAt[last]], ["outer corner of the first", 0, outer(0)], ["outer corner of the last", last, outer(last)]] as const) {
              if (!at || (shot !== "middle" && fan.length < 3)) continue;
              sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(at), holds: null }, aim);
              const told = world.things.happened.splice(before);
              const sh = g.shots[shot];
              sh.tried += 1;
              const named = told.length === 1 ? world.things.list.find((t) => t.id === told[0]!.id) : undefined;
              const doing = `${world.men[man].action}, ${share >= 1 ? "in his hand" : share <= 0 ? "laid down" : "on the way"}`;
              if (named && (told[0]!.what as string) === "grabbed" && told[0]!.on === man && named.data.seat === man && named.kind === "card") {
                sh.told += 1;
                // The card under the palm, read from the picture alone, against the card named.
                const seen = underPalm(sheetsAt, at, wristFor(at).p);
                if (named === fan[seen]) sh.very += 1;
                else if (sh.other.length < 4) sh.other.push(`tick ${world.tick} (${doing}): named his card ${fan.indexOf(named) + 1} of ${fan.length}, under the palm his card ${seen + 1}; the port ${mm(far(aim(fan[seen]!)!, drawnAt[seen]!))} mm from that card as drawn`);
                // The point of contact is the port's place of the card named, and no place of the world's card.
                expect(far(told[0]!.at, aim(named)!), `${man} tick ${world.tick}: the row's place against the port's place of ${named.id}`).toBeLessThan(1e-9);
                if (!shot.startsWith("outer")) g.contactFar = Math.max(g.contactFar, far(told[0]!.at, at));
              } else {
                // NO CARD OF HIS (B8372: "for misses distinguish blocking from false priority"). The grip point
                // is on a card as drawn. BLOCKED: the thing told holds the point in its own solid (its reach 0),
                // or is nearer it than the nearest drawn card. FALSE PRIORITY: it is not, and was told before
                // the card. NOTHING TOLD: no thing of a man's within the hand's reach of the point.
                const nearest = Math.min(...sheetsAt.map((x) => (x ? sheetFar(x, at).all : Infinity)));
                const reach = named ? reachOf(named, at) : Infinity;
                const kind = told.length === 0 ? "NOTHING TOLD" : named && (reach <= 1e-9 || reach < nearest) ? "BLOCKED" : "FALSE PRIORITY";
                if (kind === "BLOCKED") sh.blocked += 1;
                else if (kind === "FALSE PRIORITY") sh.falsely += 1;
                else sh.none += 1;
                sh.missed.push(`tick ${world.tick} (${doing}): ${kind}${told.length ? `, told ${told.map((h) => `${h.id} on ${String(h.on)}`).join(" ")}, ${mm(reach)} mm from the grip point` : ""}; the nearest drawn card ${mm(nearest)} mm from it, the port's place of the card ${mm(far(aim(fan[ci]!)!, drawnAt[ci]!))} mm from the picture's`);
              }
            }
            const card = fan[mid]!;
            if (far(aim(card)!, card.p) > 2 * HAND.grabRadiusM) {
              g.oldTried += 1;
              sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor([card.p[0], card.p[1], card.p[2]]), holds: null }, aim);
              const old = world.things.happened.splice(before);
              if (old.some((h) => world.things.list.find((t) => t.id === h.id)?.kind === "card")) g.oldNamedACard += 1;
            }
            expect(fan.map(stateOf), `${man} tick ${world.tick}: his cards after the tellings`).toEqual(was);
          }
        });
      }
      const lines: string[] = [];
      for (const man of MEN) {
        const g = got[man];
        expect(g.port.length, `${man}: card ticks measured`).toBeGreaterThan(5000);
        const port = [...g.port].sort((a, b) => a - b);
        const own = [...g.own].sort((a, b) => a - b);
        const lower = [...g.lower].sort((a, b) => a - b);
        const within = (list: readonly number[]): number => list.filter((d) => d <= HAND.grabRadiusM).length / list.length;
        lines.push(
          `${man}: ${g.port.length} card ticks; drawn card to the PORT's place median ${mm(at(port, 0.5))}, 99% ${mm(at(port, 0.99))}, most ${mm(port[port.length - 1]!)} mm, ${(within(port) * 100).toFixed(2)}% inside ${mm(HAND.grabRadiusM)} mm; ` +
            `of them laid down or on the way ${lower.length}${lower.length ? `: median ${mm(at(lower, 0.5))}, most ${mm(lower[lower.length - 1]!)} mm` : ""}; ` +
            `to the WORLD's own place median ${mm(at(own, 0.5))}, 99% ${mm(at(own, 0.99))} mm, ${(within(own) * 100).toFixed(2)}% inside; ` +
            `true contact, a closing on the drawn fan: ${SHOTS.map((k) => `${k}: a card of his told ${g.shots[k].told} of ${g.shots[k].tried}, the card under the palm ${g.shots[k].very}`).join("; ")}; the row's place at the most ${mm(g.contactFar)} mm from the grip point (the three at a card's middle); ` +
            `NO CARD OF HIS TOLD: blocked ${SHOTS.reduce((n, k) => n + g.shots[k].blocked, 0)}, false priority ${SHOTS.reduce((n, k) => n + g.shots[k].falsely, 0)}, nothing told ${SHOTS.reduce((n, k) => n + g.shots[k].none, 0)}${SHOTS.flatMap((k) => g.shots[k].missed.map((x) => `; ${k} ${x}`)).join("")}; ` +
            `ANOTHER CARD OF HIS THAN THE ONE UNDER THE PALM: ${SHOTS.reduce((n, k) => n + g.shots[k].told - g.shots[k].very, 0)}${SHOTS.flatMap((k) => g.shots[k].other.slice(0, 2).map((x) => `; ${k} ${x}`)).join("")}; ` +
            `the old place: a card named ${g.oldNamedACard} of ${g.oldTried}; ` +
            `card ticks farther than ${mm(FAR_M)} mm, by what he does: ${[...g.far].sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([key, row]) => `${key}: ${row.n} (most ${mm(row.most)})`).join("; ") || "none"}`,
        );
      }
      lines.push(`THE FACES OF THE MEN'S CARDS AGAINST THE SEATED PLAYER'S EYES, as drawn, where the game has not turned the card up (card ticks; of them with the face on the player's side; the greatest cosine of the face to the line to his eyes, and the angle): ${[...faces.entries()].sort().map(([k, row]) => `${k}: ${row.n}, ${row.toward}, ${row.most.toFixed(3)} (${((Math.acos(Math.max(-1, Math.min(1, row.most))) * 180) / Math.PI).toFixed(1)} degrees)${row.first ? `, first ${row.first}` : ""}`).join("; ")}`);
      lines.push(`THE SAME WITH THE PLAYER LEANED ${LEAN_M} m TOWARD THE MAN WHOSE CARD IT IS (card ticks with the face on the player's side; the greatest cosine and the angle): ${[...faces.entries()].sort().map(([k, row]) => `${k}: ${row.leanToward}, ${row.leanMost.toFixed(3)} (${((Math.acos(Math.max(-1, Math.min(1, row.leanMost))) * 180) / Math.PI).toFixed(1)} degrees)${row.leanFirst ? `, first ${row.leanFirst}` : ""}`).join("; ")}`);
      lines.push(`HOW FAR THE SEATED EYES ARE BEHIND THE NEAREST CARD'S PLANE (the least way of the head, any direction, that brings a face on to the eyes' side; the least such way kept level; mm): ${[...faces.entries()].sort().map(([k, row]) => `${k}: ${mm(row.least)}, level ${Number.isFinite(row.leastLevel) ? mm(row.leastLevel) : "none"}, ${row.leastAt}`).join("; ")}`);
      lines.push(`A MAN'S FAN AS DRAWN AGAINST THE TABLE'S OWN PLANE (card ticks read; of them with a corner more than ${mm(UNDER_M)} mm under the top it is over; the deepest corner, mm under, less than 0 is over it; by what he does): ${MEN.map((man) => `${man}: ${planes[man].n}, ${planes[man].under}, ${mm(planes[man].most)} at ${planes[man].at}${[...planes[man].by].sort((x, y) => y[1].n - x[1].n).slice(0, 5).map(([k, row]) => `; ${k}: ${row.n} (most ${mm(row.most)})`).join("")}`).join(" | ")}`);
      // No face of a man's card is on the seated player's side where the game has not turned it up.
      expect(faces.size, "cards of the men's drawn and read").toBeGreaterThanOrEqual(6);
      for (const [k, row] of faces) expect([k, row.toward, row.first], `${k}: card ticks with the face on the player's side`).toEqual([k, 0, ""]);
      // Nor with him leaned LEAN_M toward that man; nor with his head anywhere within LEAN_M of his seated eyes
      // (MEASURED, both tiers: the nearest plane is Sal's fan's, 301.2 mm, mostly upward: level 1,187 mm).
      for (const [k, row] of faces) expect([k, row.leanToward, row.leanFirst], `${k}: card ticks with the face on the leaned player's side`).toEqual([k, 0, ""]);
      for (const [k, row] of faces) expect(row.least, `${k}: the seated eyes behind the nearest card's plane, m (${row.leastAt})`).toBeGreaterThanOrEqual(LEAN_M);
      // No card of a man's fan as drawn has a corner through the top it is over (MEASURED, both tiers: 0 of
      // 115,985 and 130,100 card ticks; in his hand Sal's lowest corner is 18.6 mm over the rail, laid down
      // each lies 0.1 mm over the felt).
      for (const man of MEN) {
        expect(planes[man].n, `${man}: card ticks read against the table's plane`).toBeGreaterThan(1000);
        expect([man, planes[man].under, planes[man].under > 0 ? planes[man].at : ""], `${man}: card ticks with a corner under the table's top`).toEqual([man, 0, ""]);
      }
      lines.push(`Sal, the port's distance from the picture by the turn of his shoulders the face player asks (in the port: trunkTurnAt): ${byYaw.map((row, i) => `${i === 0 ? 0 : YAW_DEG[i - 1]} to ${YAW_DEG[i] === Infinity ? "more" : YAW_DEG[i]} degrees: ${row.n} card ticks${row.n ? `, mean ${mm(row.sum / row.n)} mm` : ""}`).join("; ")}`);
      for (const man of ["Vince", "Donnie"] as const) lines.push(`${man}, his fan in his hand, by the yaw his head's sum gives for his shoulders (the port ${TRUNK_YAW_LAID[man] ? "lays it" : "leaves it and lays his breath alone"}), mean mm from the picture with the port's choice and with the other: ${byYawOf[man].map((row, i) => `${i === 0 ? 0 : YAW_DEG[i - 1]} to ${YAW_DEG[i] === Infinity ? "more" : YAW_DEG[i]} degrees: ${row.n} card ticks${row.n ? `, ${mm(row.sum / row.n)} and ${mm(row.other / row.n)}` : ""}`).join("; ")}`);
      console.log(`MEASURED, hand.deal seed ${seed}, ${TICKS_OF[tier]} ticks, ${tier} tier, every tick with a man's fan drawn:\n  ${lines.join("\n  ")}`);
      for (const man of MEN) {
        const g = got[man];
        const port = [...g.port].sort((a, b) => a - b);
        expect(at(port, 0.5) * 1000, `${man}: median, mm`).toBeLessThanOrEqual(BARS[man].median);
        expect(at(port, 0.99) * 1000, `${man}: 99%, mm`).toBeLessThanOrEqual(BARS[man].p99);
        expect(g.port.filter((d) => d <= HAND.grabRadiusM).length / g.port.length, `${man}: share inside the grab radius`).toBeGreaterThanOrEqual(BARS[man].within);
        for (const k of SHOTS) {
          expect(g.shots[k].tried, `${man}: closings tried, ${k}`).toBeGreaterThan(20);
          expect(g.shots[k].told / g.shots[k].tried, `${man}: share of closings on his drawn fan that name a card of his, ${k}`).toBeGreaterThanOrEqual(k.startsWith("outer") ? BARS[man].corner : BARS[man].told);
          expect(g.shots[k].very / g.shots[k].tried, `${man}: share of closings that name the card under the palm, ${k}`).toBeGreaterThanOrEqual(k === "middle" || k === "last" ? BARS[man].very : 1);
          expect([g.shots[k].blocked, g.shots[k].falsely, g.shots[k].none], `${man}, ${k}: closings blocked by a nearer thing, told another thing first, told nothing`).toEqual([0, 0, 0]);
        }
        expect(g.oldTried, `${man}: closings at the old place tried`).toBeGreaterThan(20);
        expect(g.oldNamedACard, `${man}: closings at the old place that name a card`).toBe(0);
      }
    }, 900000);
  }

  it("the rise of Sal's left hand over the rail: the port's numbers are his drawer's own", () => {
    expect([SAL_REST_RISE_M, SAL_REST_RISE_RAMP_M, SAL_GLASS_EASE_STEPS]).toEqual([REST_RISE_M, REST_RISE_RAMP_M, GLASS_EASE_STEPS]);
  });

  it("no body and no picture: the table's own step tells a closing at the port's place and none at the old place; with no men in the world, or a hand the port has no row for, it tells one at the card's own place; the pointer's place of the card is the table's; the hands hold nothing; no card moves or changes", () => {
    const lines: string[] = [];
    for (const man of ["Vince", "Donnie", "Sal"] as const) {
      for (const where of ["the port's place", "the old place", "0.3 m over the port's place", "no men: the card's own place", "no men: the port's place", "unmapped: the card's own place", "unmapped: the port's place"] as const) {
        const world: World = emptyWorld(config, config.seed);
        const ctx: Ctx = { config, random: createRandom(config.seed), clock };
        const hands = handsSystem(tablePort);
        hands.init(world, ctx);
        tableSystem.init(world, ctx);
        let tick = 0;
        const rows: { tick: number; id: string; on: string; at: Vec3 }[] = [];
        let heldTicks = 0;
        let grip: Vec3 | null = null;
        let closed = false;
        // What the table's step is given on the closing tick, and what the pointer is given (the hands' port).
        let seenAtClosing: FanAim | null = null;
        let pointerAtClosing: Vec3 | null = null;
        const step = (n: number): void => {
          for (let i = 0; i < n; i++, tick++) {
            world.tick = tick;
            const inputs = stillInputs(tick, config);
            if (grip) inputs.hands.right = { tracked: true, wrist: wristFor(grip), pinch: closed ? 1 : 0, curl: [0, 0, 0, 0, 0], joints: null };
            hands.step(world, inputs, tick, ctx);
            if (closed && seenAtClosing === null) {
              const aim = fanAimIn(world, tick);
              const places = new Map(world.things.list.map((x) => [x.id, aim(x)] as const));
              seenAtClosing = (x) => places.get(x.id) ?? null;
              pointerAtClosing = [...(tablePort.theirs!(world).find((x) => x.id === pointed)?.p ?? [NaN, NaN, NaN])] as Vec3;
            }
            tableSystem.step(world, inputs, tick, ctx);
            if (world.hands.right.holds !== null) heldTicks++;
            for (const h of world.things.happened) if ((h.what as string) === "grabbed") rows.push({ tick, id: h.id, on: h.on as string, at: [h.at[0], h.at[1], h.at[2]] });
          }
        };
        const deck = world.things.list.filter((t) => t.kind === "card" && spotOf(t) === "deck");
        const dealt = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, deck.slice(s * 5, s * 5 + 5).map(cardOfThing)])) as Parameters<typeof dealHands>[1];
        const landed = dealHands(world.things, dealt, SEAT_NAMES, tick, clock, 1 / clock.tickHz);
        step(landed + 30);
        expect(cardsAt(world.things, "row", man).length, `${man}: cards in his row after the deal`).toBe(5);
        pickUpRow(world.things, man, holdPoseOf(man));
        step(60);
        const fan = fanCards(world, man);
        expect(fan.length, `${man}: cards of his fan`).toBe(5);
        const card = fan[2]!;
        const closingTick = tick + 40;
        const pointed = card.id;
        const ported = fanAimIn(world, closingTick)(card)!;
        expect(ported, `${man}: the port's place of his middle card with no body`).not.toBeNull();
        expect(far(ported, card.p), `${man}: the port's place is not the old place`).toBeGreaterThan(2 * HAND.grabRadiusM);
        const noMen = where.startsWith("no men");
        const unmapped = where.startsWith("unmapped");
        const own = where === "the old place" || where.endsWith("the card's own place");
        // The absent-body fallback: a world with no men in it.
        if (noMen) (world as { men: unknown }).men = {};
        // A hand the port has no row for: the performances are taken out of the three tables (the port reads the
        // same objects) and put back after the closing.
        const tables = [vinceTable, donnieTable, salTable] as unknown as FanHoldTable[];
        const kept = tables.map((table) => ({ ...table.clips }));
        if (unmapped) for (const table of tables) for (const name of Object.keys(table.clips)) delete table.clips[name];
        const target: Vec3 = own ? [card.p[0], card.p[1], card.p[2]] : where === "0.3 m over the port's place" ? [ported[0], ported[1] + 0.3, ported[2]] : ported;
        const was = fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]));
        grip = target;
        try {
        step(40);
        expect(tick).toBe(closingTick);
        closed = true;
        step(40);
        closed = false;
        step(20);
        } finally {
          tables.forEach((table, i) => Object.assign(table.clips, kept[i]));
        }
        const fallen = noMen || unmapped;
        // The pointer's place of the card (the hands' port, `theirs`) is the place the table measures from.
        expect(far(pointerAtClosing!, fallen ? card.p : seenAtClosing!(card)!), `${man}, ${where}: the pointer's place of the card against the table's`).toBeLessThan(1e-9);
        if (fallen) expect(seenAtClosing!(card), `${man}, ${where}: the port has no place for the card`).toBeNull();
        lines.push(`${man}, ${where}: the port's place ${mm(far(ported, card.p))} mm from the card's own; closing tick ${closingTick}; rows ${rows.map((r) => `${r.id} on ${r.on} at tick ${r.tick}, ${mm(far(r.at, target))} mm from the grip point`).join(", ") || "none"}; the hand held a thing ${heldTicks} ticks`);
        if (where === "the port's place" || (fallen && own)) {
          expect(rows.length, `${man}, ${where}: rows of what grabbed for one closing`).toBe(1);
          expect(rows[0]!.tick, `${man}, ${where}: the row's tick`).toBe(closingTick);
          expect(rows[0]!.on).toBe(man);
          const named = fan.find((t) => t.id === rows[0]!.id);
          expect(named, `${man}, ${where}: the row names a card of his fan`).toBeTruthy();
          // The point of contact: the port's place of the card named; with no men, the card's own.
          expect(far(rows[0]!.at, fallen ? named!.p : seenAtClosing!(named!)!), `${man}, ${where}: the row's place`).toBeLessThan(1e-9);
          expect(far(rows[0]!.at, target), `${man}, ${where}: the row's place from the grip point`).toBeLessThanOrEqual(HAND.grabRadiusM);
        } else expect(rows.length, `${man}, ${where}: rows of what grabbed`).toBe(0);
        expect(heldTicks, `${man}, ${where}: ticks the hand held a thing`).toBe(0);
        expect(fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data])), `${man}, ${where}: his cards after the closing (no move, no turn, no datum)`).toEqual(was);
      }
      expect(manFanHold(man, null, 0)).toBeNull();
      expect(manFanHold("You", emptyWorld(config, config.seed).men[man], 0)).toBeNull();
    }
    console.log(`MEASURED, the hands' unit and the table's stepped alone (no body, no picture):\n  ${lines.join("\n  ")}`);
  });
});
