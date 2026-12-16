// A HAND THAT CLOSES ON A MAN'S CARDS WHERE IT SEES THEM (the lead's B8264, Dec 16, 2026: "fix visible fan grab
// aiming as an immediate next step, no hand should need to guess a point 239 mm away. Preserve no stealing, the
// ordinary turn and the line starting at the end of speech."; B8286: "choose the moving per-step card hold
// using a pure port like the men's drawn-head and own ports. A fixed target misses far too many hands. No game
// logic in draw; preserve the headless fallback for a run without assets.").
//
// WHAT IS ASKED.
//   1. A real night with the three men's bodies drawn (rough tier): on every tick, every card of a man's fan
//      is read from the picture (the cards' instanced mesh) and held against where the port says it is drawn
//      (src/scenes/table/fanhold.ts, `fanAimOf`: no three.js, no file read) and against the card's own place
//      in the world. A closing with its grip point at the drawn middle card is told "grabbed", naming a card
//      of his, on sampled ticks; nothing is taken or moved by the telling.
//   2. No body and no picture (the table's and the hands' units alone, the men as an empty world has them):
//      the table's own step tells a closing at the port's place and one at the world's own place, each one
//      row; the hand holds nothing on any tick; no card moves, turns or changes a datum (no poker move).
//   3. The tables hold every performance of each man's file, step for step.
//
// WHAT IT DOES NOT SHOW: the film tier's picture (the same bones and performances; not drawn here); the
// ordinary turn and the line at the end of the speech (tests/table.private.test.ts, not changed); a hand of a
// headset (the hand is set by the test). Ticks are asserted, nothing is timed.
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
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { HAND, SEAT_NAMES, system as tableSystem } from "../src/scenes/table";
import { cardOfThing, cardsAt, dealHands, holdPoseOf, pickUpRow, spotOf } from "../src/scenes/table/cards";
import donnieTable from "../src/scenes/table/fanhold.donnie.json";
import salTable from "../src/scenes/table/fanhold.sal.json";
import { fanAimOf, manFanHold, type FanHoldTable } from "../src/scenes/table/fanhold";
import vinceTable from "../src/scenes/table/fanhold.vince.json";
import { sayGrabbed } from "../src/scenes/table/queries";
import { builtVince, builtState as builtVinceState } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const clock = clockNumbers(config);
const k = clock.tickHz / config.clock.puppetStepHz;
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

/**
 * THE BARS, millimetres, from the card as drawn to where the port has it. MEASURED Dec 16, 2026, seed 1987,
 * 20,000 ticks of hand.deal played by itself, rough tier (the numbers are in the test's own print). What is
 * drawn and not in the port: his breath, a reach that solves his arm after the clip, the look's turn; for Sal
 * the mix of poses his body is drawn by. `within` is the least share of card ticks the port must have inside
 * the hand's grab radius (HAND.grabRadiusM) of the drawn card.
 */
const BARS: Record<Man, { median: number; p99: number; within: number; told: number }> = {
  // MEASURED: median 2.8, 99% 9.8, most 79.1 mm (an idle begun out of shooting his cuffs), 99.89% inside; 104 of 104 closings told.
  Vince: { median: 5, p99: 15, within: 0.995, told: 1 },
  // MEASURED: median 4.3, 99% 40.9, most 46.2 mm (playing with his chain), 100.00% inside; 138 of 138 told.
  Donnie: { median: 7, p99: 50, within: 0.999, told: 1 },
  // MEASURED: median 11.2, 99% 83.6, most 209.4 mm (dealing the draw), 92.97% inside; 134 of 135 told. NOT
  // COVERED for him: the mix of poses his body is drawn by where he goes from one action into another.
  Sal: { median: 15, p99: 100, within: 0.92, told: 0.97 },
};
/** The fault before, by the world's own place alone: MEASURED 0, 1 and 2 of 104, 138 and 135 closings at the drawn middle card told. */
const TOLD_BY_THE_WORLDS_PLACE_ALONE_AT_MOST = 0.05;

describe("a hand closes on a man's fan of cards where it is drawn (B8264, B8286)", () => {
  it("a real night, the three bodies drawn: the port's place of each card of a man's fan against the picture's, tick by tick; a closing at the drawn middle card is told, and takes nothing", async () => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, obj: THREE.Object3D) => markStandIn(id, obj) } as Stage;
    stage.scene.add(root);
    const no = (): never => {
      throw new Error("a stand-in was asked for: the body's file was not read");
    };
    const body = (man: string) => parseGlb(join(repo, "public", "assets", "men", `${man}-body.rough.glb`));
    const sal = await builtSal({ standIn: no, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
    const vince = await builtVince({ standIn: no, load: async () => { const b = await body("vince"); return joinVince({ config, body: b.scene, animations: b.animations, tier: "rough" }); } })(VINCE, stage, ctx);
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
    for (const man of MEN) for (const rows of [[tables[man].home], ...Object.values(tables[man].clips)]) for (const row of rows) expect(row.length === (man === "Sal" ? 3 : 7) && row.every(Number.isFinite), `${man}: a row of ${man === "Sal" ? "three" : "seven"} numbers`).toBe(true);

    // 1. THE NIGHT.
    const night = startNight({ preset: "hand.deal", seed: SEED, autoplay: true });
    const world: World = night.engine.world;
    const m = new THREE.Matrix4();
    type Got = { port: number[]; own: number[]; byAction: Map<string, number>; inHand: number; lying: number; closings: number; told: number; toldOwnOnly: number };
    const got = Object.fromEntries(MEN.map((man) => [man, { port: [], own: [], byAction: new Map(), inHand: 0, lying: 0, closings: 0, told: 0, toldOwnOnly: 0 }])) as unknown as Record<Man, Got>;
    for (let i = 0; i < TICKS; i++) {
      night.engine.step(1);
      const fans = MEN.map((man) => fanCards(world, man));
      if (fans.every((f) => f.length === 0)) continue;
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
      cards.updateWorldMatrix(true, false);
      const rows = cards.userData.rows as string[];
      const aim = fanAimOf(world.things.list, world.men, world.tick, k);
      MEN.forEach((man, mi) => {
        const fan = fans[mi]!;
        const g = got[man];
        let middle: Vec3 | null = null;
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
          g.own.push(far(t.p, drawn));
          const action = world.men[man].action;
          if (d > (g.byAction.get(action) ?? 0)) g.byAction.set(action, d);
          if (drawn[1] > t.p[1] - 0.25 && drawn[1] > 0.8) g.inHand += 1;
          else g.lying += 1;
          if (ci === Math.floor((fan.length - 1) / 2)) middle = drawn;
        });
        // A closing at the drawn middle card, every 61st tick: as the table's step calls it, the rows taken off again.
        if (middle !== null && world.tick % 61 === 0) {
          const hand = { ...world.hands.right, wrist: wristFor(middle), holds: null };
          const was = fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]));
          const before = world.things.happened.length;
          sayGrabbed(world.things, hand, aim);
          const told = world.things.happened.splice(before);
          sayGrabbed(world.things, hand, null);
          const ownOnly = world.things.happened.splice(before);
          g.closings += 1;
          if (ownOnly.length === 1) g.toldOwnOnly += 1;
          if (told.length === 1 && (told[0]!.what as string) === "grabbed" && told[0]!.on === man && world.things.list.find((t) => t.id === told[0]!.id)?.data.seat === man) g.told += 1;
          expect(fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data])), `${man} tick ${world.tick}: his cards after the telling`).toEqual(was);
        }
      });
    }
    const lines: string[] = [];
    for (const man of MEN) {
      const g = got[man];
      expect(g.port.length, `${man}: card ticks measured`).toBeGreaterThan(5000);
      const port = [...g.port].sort((a, b) => a - b);
      const own = [...g.own].sort((a, b) => a - b);
      const within = (list: readonly number[]): number => list.filter((d) => d <= HAND.grabRadiusM).length / list.length;
      lines.push(
        `${man}: ${g.port.length} card ticks (${g.inHand} in his hand, ${g.lying} lower); drawn card to the PORT's place median ${mm(at(port, 0.5))}, 99% ${mm(at(port, 0.99))}, most ${mm(port[port.length - 1]!)} mm, ${(within(port) * 100).toFixed(2)}% inside ${mm(HAND.grabRadiusM)} mm; ` +
          `to the WORLD's own place median ${mm(at(own, 0.5))}, 99% ${mm(at(own, 0.99))}, most ${mm(own[own.length - 1]!)} mm, ${(within(own) * 100).toFixed(2)}% inside; ` +
          `closings at the drawn middle card ${g.closings}: told with the port ${g.told}, with the world's place alone ${g.toldOwnOnly}; the port's most by action: ${[...g.byAction].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([a, d]) => `${a} ${mm(d)}`).join(", ")}`,
      );
    }
    console.log(`MEASURED, hand.deal seed ${SEED}, ${TICKS} ticks, rough tier, every tick with a man's fan drawn:\n  ${lines.join("\n  ")}`);
    for (const man of MEN) {
      const g = got[man];
      const port = [...g.port].sort((a, b) => a - b);
      expect(at(port, 0.5) * 1000, `${man}: median, mm`).toBeLessThanOrEqual(BARS[man].median);
      expect(at(port, 0.99) * 1000, `${man}: 99%, mm`).toBeLessThanOrEqual(BARS[man].p99);
      expect(g.port.filter((d) => d <= HAND.grabRadiusM).length / g.port.length, `${man}: share inside the grab radius`).toBeGreaterThanOrEqual(BARS[man].within);
      expect(g.closings, `${man}: closings tried`).toBeGreaterThan(20);
      expect(g.told / g.closings, `${man}: share of closings at the drawn middle card that are told`).toBeGreaterThanOrEqual(BARS[man].told);
      expect(g.toldOwnOnly / g.closings, `${man}: share told by the world's own place alone (the fault before; the port is what tells)`).toBeLessThanOrEqual(TOLD_BY_THE_WORLDS_PLACE_ALONE_AT_MOST);
    }
  }, 900000);

  it("no body and no picture: the table's own step tells a closing at the port's place and one at the world's own place; the hands hold nothing; no card moves or changes; no men at all leaves the world's place", () => {
    const lines: string[] = [];
    for (const man of ["Vince", "Donnie", "Sal"] as const) {
      for (const where of ["port", "world", "0.3 m over the port"] as const) {
        const world: World = emptyWorld(config, config.seed);
        const ctx: Ctx = { config, random: createRandom(config.seed), clock };
        const hands = handsSystem(tablePort);
        hands.init(world, ctx);
        tableSystem.init(world, ctx);
        let tick = 0;
        const rows: { tick: number; id: string; on: string }[] = [];
        let heldTicks = 0;
        let grip: Vec3 | null = null;
        let closed = false;
        const step = (n: number): void => {
          for (let i = 0; i < n; i++, tick++) {
            world.tick = tick;
            const inputs = stillInputs(tick, config);
            if (grip) inputs.hands.right = { tracked: true, wrist: wristFor(grip), pinch: closed ? 1 : 0, curl: [0, 0, 0, 0, 0], joints: null };
            hands.step(world, inputs, tick, ctx);
            tableSystem.step(world, inputs, tick, ctx);
            if (world.hands.right.holds !== null) heldTicks++;
            for (const h of world.things.happened) if ((h.what as string) === "grabbed") rows.push({ tick, id: h.id, on: h.on as string });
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
        const ported = fanAimOf(world.things.list, world.men, tick + 40, k)(card)!;
        expect(ported, `${man}: the port's place of his middle card with no body`).not.toBeNull();
        const target: Vec3 = where === "world" ? [card.p[0], card.p[1], card.p[2]] : where === "port" ? ported : [ported[0], ported[1] + 0.3, ported[2]];
        const was = fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]));
        grip = target;
        step(40);
        closed = true;
        const closingTick = tick;
        step(40);
        closed = false;
        step(20);
        lines.push(`${man}, ${where}: the port's place ${mm(far(ported, card.p))} mm from the world's; closing tick ${closingTick}; rows ${rows.map((r) => `${r.id} on ${r.on} at tick ${r.tick}`).join(", ") || "none"}; the hand held a thing ${heldTicks} ticks`);
        if (where === "0.3 m over the port") expect(rows.length, `${man}: rows for a closing 0.3 m over`).toBe(0);
        else {
          expect(rows.length, `${man}, ${where}: rows of what grabbed for one closing`).toBe(1);
          expect(rows[0]!.tick, `${man}, ${where}: the row's tick`).toBe(closingTick);
          expect(rows[0]!.on).toBe(man);
          expect(fan.some((t) => t.id === rows[0]!.id), `${man}, ${where}: the row names a card of his fan`).toBe(true);
        }
        expect(heldTicks, `${man}, ${where}: ticks the hand held a thing`).toBe(0);
        expect(fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data])), `${man}, ${where}: his cards after the closing (no move, no turn, no datum)`).toEqual(was);
        if (where === "port") {
          // No men at all (a world whose men's slice is not there): the port has no place, the world's own stands.
          expect(fanAimOf(world.things.list, undefined, tick, k)(card)).toBeNull();
          expect(manFanHold(man, null, tick, k)).toBeNull();
          expect(manFanHold("You", world.men[man], tick, k)).toBeNull();
          const before = world.things.happened.length;
          sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor([card.p[0], card.p[1], card.p[2]]), holds: null }, fanAimOf(world.things.list, undefined, tick, k));
          expect(world.things.happened.splice(before).length, `${man}: rows at the world's place with no men`).toBe(1);
        }
      }
    }
    console.log(`MEASURED, the hands' unit and the table's stepped alone (no body, no picture):\n  ${lines.join("\n  ")}`);
  });
});
