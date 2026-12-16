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
//   1. A real night with the three men's bodies drawn, the rough tier and the film tier: on every tick, every
//      card of a man's fan is read from the picture (the cards' instanced mesh) and held against where the
//      port says it is drawn (src/scenes/table/fanhold.ts, `fanAimOf`: no three.js, no file read) and against
//      the card's own place in the world. On sampled ticks: a closing with its grip point at the drawn middle
//      card (the true contact) is told "grabbed", naming a card of his, the row's `at` the port's place of
//      that card; a closing at the card's own place in the world (the old place) names no card; nothing is
//      taken or moved by either. Sal's card ticks farther than the grab radius are counted by what he does
//      (in his hand, laid down, on the way; a plain pose, a mix of poses, a cut sip's walk home).
//   2. No body and no picture (the table's and the hands' units alone): with the men as an empty world has
//      them the table's own step tells a closing at the port's place, one row on the closing tick, and tells
//      none at the old place; with no men in the world (the absent-body fallback) it tells one at the card's
//      own place. The hand holds nothing on any tick; no card moves, turns or changes a datum (no poker move).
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
import { HAND, SEAT_NAMES, system as tableSystem } from "../src/scenes/table";
import { cardOfThing, cardsAt, dealHands, holdPoseOf, pickUpRow, spotOf } from "../src/scenes/table/cards";
import donnieTable from "../src/scenes/table/fanhold.donnie.json";
import salTable from "../src/scenes/table/fanhold.sal.json";
import { fanAimOf, manFanHold, manFanPlayed, type FanHoldTable } from "../src/scenes/table/fanhold";
import vinceTable from "../src/scenes/table/fanhold.vince.json";
import { sayGrabbed } from "../src/scenes/table/queries";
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
 * sampled closings at the drawn middle card that are told. What is drawn and not in the port: his breath, a
 * reach that solves his arm after the clip, the look's turn, Sal's lean. The measured numbers are in the
 * test's own print and in the commit.
 */
const BARS: Record<Man, { median: number; p99: number; within: number; told: number }> = {
  Vince: { median: 4, p99: 6, within: 0.999, told: 1 },
  Donnie: { median: 6, p99: 45, within: 0.999, told: 1 },
  // Sal: the turn of his shoulders the face player asks is not in the port (the test prints the distance by it).
  Sal: { median: 13, p99: 78, within: 0.93, told: 1 },
};
const TICKS_OF: Record<Tier, number> = { rough: TICKS, film: TICKS };
const YAW_DEG = [2, 4, 6, 8, 10, Infinity];

describe("a hand closes on a man's fan of cards where it is drawn (B8264, B8286, B8309)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`a real night, the three bodies drawn, ${tier}: the port's place of each card of a man's fan against the picture's, tick by tick; a closing at the drawn middle card is told at the port's place, one at the old place names no card, and neither takes anything`, async () => {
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
      for (const man of MEN) for (const rows of [[tables[man].home], ...Object.values(tables[man].clips)]) for (const row of rows) expect(row.length === (man === "Sal" ? 3 : 7) && row.every(Number.isFinite), `${man}: a row of ${man === "Sal" ? "three" : "seven"} numbers`).toBe(true);

      // 1. THE NIGHT.
      const night = startNight({ preset: "hand.deal", seed: SEED, autoplay: true });
      const world: World = night.engine.world;
      const m = new THREE.Matrix4();
      type Got = { port: number[]; own: number[]; lower: number[]; closings: number; told: number; contactFar: number; oldTried: number; oldNamedACard: number; far: Map<string, { n: number; most: number }> };
      const got = Object.fromEntries(MEN.map((man) => [man, { port: [], own: [], lower: [], closings: 0, told: 0, contactFar: 0, oldTried: 0, oldNamedACard: 0, far: new Map() }])) as unknown as Record<Man, Got>;
      // Sal: the port's distance from the picture by how far the face player turns his shoulders on the tick.
      const byYaw: { n: number; sum: number }[] = YAW_DEG.map(() => ({ n: 0, sum: 0 }));
      const stateOf = (t: Thing): string => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]);
      for (let i = 0; i < TICKS_OF[tier]; i++) {
        night.engine.step(1);
        const fans = MEN.map((man) => fanCards(world, man));
        if (fans.every((f) => f.length === 0)) continue;
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier, diagnostic: "none", captions: false };
        sal.draw(world, f);
        vince.draw(world, f);
        donnie.draw(world, f);
        tableSystem.draw!(world, f);
        cards.updateWorldMatrix(true, false);
        const rows = cards.userData.rows as string[];
        const aim = fanAimOf(world.things.list, world.men, world.tick);
        const yawDeg = fans[2]!.length > 0 ? (Math.abs(headTurnAt(world as never, world.tick, config)[3]) * 180) / Math.PI : 0;
        MEN.forEach((man, mi) => {
          const fan = fans[mi]!;
          if (fan.length === 0) return;
          const g = got[man];
          const share = Math.min(manFanPlayed(man, world.men[man], world.tick) ?? 1, fan[0]!.data.fanUp === undefined ? 1 : 0);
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
            if (man === "Sal") {
              const row = byYaw[YAW_DEG.findIndex((hi) => yawDeg < hi)]!;
              row.n += 1;
              row.sum += d;
            }
            g.own.push(far(t.p, drawn));
            if (share < 1) g.lower.push(d);
            if (d > HAND.grabRadiusM) {
              // What he is doing on a card tick the port stands farther than the grab radius from the picture.
              const plan = man === "Sal" ? headPlanAt(world.men.Sal, world.tick, config) : null;
              const pose = plan === null ? "" : plan.carryingCutSip ? ", a cut sip's walk home" : plan.base && plan.chain.length > 0 ? `, a mix of ${plan.chain.length + 1} poses` : ", a plain pose";
              const key = `${world.men[man].action}, ${share >= 1 ? "in his hand" : share <= 0 ? "laid down" : "on the way"}${pose}`;
              const row = g.far.get(key) ?? { n: 0, most: 0 };
              row.n += 1;
              row.most = Math.max(row.most, d);
              g.far.set(key, row);
            }
            if (ci === Math.floor((fan.length - 1) / 2)) middle = drawn;
          });
          // Every 61st tick, as the table's step calls it (the rows taken off again): the true contact, a closing
          // at the drawn middle card; and the old place, a closing at that card's own place in the world.
          if (middle !== null && world.tick % 61 === 0) {
            const was = fan.map(stateOf);
            const before = world.things.happened.length;
            sayGrabbed(world.things, { ...world.hands.right, wrist: wristFor(middle), holds: null }, aim);
            const told = world.things.happened.splice(before);
            g.closings += 1;
            const named = told.length === 1 ? world.things.list.find((t) => t.id === told[0]!.id) : undefined;
            if (named && (told[0]!.what as string) === "grabbed" && told[0]!.on === man && named.data.seat === man && named.kind === "card") {
              g.told += 1;
              // The point of contact is the port's place of the card named, and no place of the world's card.
              expect(far(told[0]!.at, aim(named)!), `${man} tick ${world.tick}: the row's place against the port's place of ${named.id}`).toBeLessThan(1e-9);
              g.contactFar = Math.max(g.contactFar, far(told[0]!.at, middle));
            }
            const card = fan[Math.floor((fan.length - 1) / 2)]!;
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
            `true contact (a closing at the drawn middle card) told ${g.told} of ${g.closings}, the row's place at the most ${mm(g.contactFar)} mm from the grip point; ` +
            `the old place: a card named ${g.oldNamedACard} of ${g.oldTried}; ` +
            `card ticks farther than the radius, by what he does: ${[...g.far].sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([key, row]) => `${key}: ${row.n} (most ${mm(row.most)})`).join("; ") || "none"}`,
        );
      }
      lines.push(`Sal, the port's distance from the picture by the turn of his shoulders the face player asks (not in the port): ${byYaw.map((row, i) => `${i === 0 ? 0 : YAW_DEG[i - 1]} to ${YAW_DEG[i] === Infinity ? "more" : YAW_DEG[i]} degrees: ${row.n} card ticks${row.n ? `, mean ${mm(row.sum / row.n)} mm` : ""}`).join("; ")}`);
      console.log(`MEASURED, hand.deal seed ${SEED}, ${TICKS_OF[tier]} ticks, ${tier} tier, every tick with a man's fan drawn:\n  ${lines.join("\n  ")}`);
      for (const man of MEN) {
        const g = got[man];
        const port = [...g.port].sort((a, b) => a - b);
        expect(at(port, 0.5) * 1000, `${man}: median, mm`).toBeLessThanOrEqual(BARS[man].median);
        expect(at(port, 0.99) * 1000, `${man}: 99%, mm`).toBeLessThanOrEqual(BARS[man].p99);
        expect(g.port.filter((d) => d <= HAND.grabRadiusM).length / g.port.length, `${man}: share inside the grab radius`).toBeGreaterThanOrEqual(BARS[man].within);
        expect(g.closings, `${man}: closings tried`).toBeGreaterThan(20);
        expect(g.told / g.closings, `${man}: share of closings at the drawn middle card that are told`).toBeGreaterThanOrEqual(BARS[man].told);
        expect(g.oldTried, `${man}: closings at the old place tried`).toBeGreaterThan(20);
        expect(g.oldNamedACard, `${man}: closings at the old place that name a card`).toBe(0);
      }
    }, 900000);
  }

  it("no body and no picture: the table's own step tells a closing at the port's place and none at the old place; with no men in the world it tells one at the card's own place; the hands hold nothing; no card moves or changes", () => {
    const lines: string[] = [];
    for (const man of ["Vince", "Donnie", "Sal"] as const) {
      for (const where of ["the port's place", "the old place", "0.3 m over the port's place", "no men: the card's own place", "no men: the port's place"] as const) {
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
        const step = (n: number): void => {
          for (let i = 0; i < n; i++, tick++) {
            world.tick = tick;
            const inputs = stillInputs(tick, config);
            if (grip) inputs.hands.right = { tracked: true, wrist: wristFor(grip), pinch: closed ? 1 : 0, curl: [0, 0, 0, 0, 0], joints: null };
            hands.step(world, inputs, tick, ctx);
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
        const ported = fanAimOf(world.things.list, world.men, closingTick)(card)!;
        expect(ported, `${man}: the port's place of his middle card with no body`).not.toBeNull();
        expect(far(ported, card.p), `${man}: the port's place is not the old place`).toBeGreaterThan(2 * HAND.grabRadiusM);
        const noMen = where.startsWith("no men");
        // The absent-body fallback: a world with no men in it.
        if (noMen) (world as { men: unknown }).men = {};
        const target: Vec3 = where === "the old place" || where === "no men: the card's own place" ? [card.p[0], card.p[1], card.p[2]] : where === "0.3 m over the port's place" ? [ported[0], ported[1] + 0.3, ported[2]] : ported;
        const was = fan.map((t) => JSON.stringify([t.p, t.q, t.where, t.heldBy, t.data]));
        grip = target;
        step(40);
        expect(tick).toBe(closingTick);
        closed = true;
        step(40);
        closed = false;
        step(20);
        lines.push(`${man}, ${where}: the port's place ${mm(far(ported, card.p))} mm from the card's own; closing tick ${closingTick}; rows ${rows.map((r) => `${r.id} on ${r.on} at tick ${r.tick}, ${mm(far(r.at, target))} mm from the grip point`).join(", ") || "none"}; the hand held a thing ${heldTicks} ticks`);
        if (where === "the port's place" || where === "no men: the card's own place") {
          expect(rows.length, `${man}, ${where}: rows of what grabbed for one closing`).toBe(1);
          expect(rows[0]!.tick, `${man}, ${where}: the row's tick`).toBe(closingTick);
          expect(rows[0]!.on).toBe(man);
          const named = fan.find((t) => t.id === rows[0]!.id);
          expect(named, `${man}, ${where}: the row names a card of his fan`).toBeTruthy();
          // The point of contact: the port's place of the card named; with no men, the card's own.
          expect(far(rows[0]!.at, noMen ? named!.p : fanAimOf(world.things.list, world.men, closingTick)(named!)!), `${man}, ${where}: the row's place`).toBeLessThan(1e-9);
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
