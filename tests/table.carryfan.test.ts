// THE TABLE CARRIES EACH MAN'S FAN OF CARDS (the lead's rulings B505 and B651 (4), Dec 5, 2026): `carryFan` of
// src/scenes/table/draw.ts, one reading for the three men. The table's instances are the game's cards, so they
// are what a man holds. Here Vince and Donnie (Sal's is held by tests/scene.sal.transitions.test.ts and
// tests/table.draw.test.ts): the cards of his that the game has in the spot "fan" are drawn fanned at his left
// hold (`fanHoldOf` of src/scenes/men/holds.ts, `fanCardPose`), as many as the game says (five; three after a
// draw), at every step of a performance with the cards in his hand; at the steps where his own scene's rule
// has them out of his hand (`fanDownAt`) they lie face down in his row; and the man has no fan of his own in the
// scene. Within FAN_WAY_TICKS ticks of the tick he lays the fan down or takes it up (`fanFlipTicks`) a card is
// on its way between the two places (B785, 4): on the straight line between them, at the share of the way
// that is gone. On the way up the tick he takes it up is the first of the way. On the way down the laying
// tick takes no share and the way begins on the tick after (the lead's B6093 (2), Dec 11, 2026, which rewords
// B785 (4) for the way down and in nothing else): the card is at its place in his hand on the laying tick
// and in its row FAN_WAY_TICKS ticks after it. Both tiers. No browser: the body files are joined from this
// machine's disk.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Pose, type Stage, type Vec3 } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { DONNIE } from "../src/scenes/donnie/character";
import { fanDownAt, fanHoldOf, heldBy } from "../src/scenes/men/holds";
import { HELD_MEN, joinHeld, type FileSet, type HeldManName } from "../src/scenes/men/holds.tool";
import { system as tableSystem } from "../src/scenes/table";
import { FAN_WAY_TICKS, fanCardPose, rowCardPose } from "../src/scenes/table/cards";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { VINCE } from "../src/scenes/vince/character";

const SETS: readonly FileSet[] = ["rough", "film"];
const dist3 = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("the table carries each man's fan of the game's cards in his left hand", () => {
  for (const tier of SETS) {
    it(`${tier}: Vince's and Donnie's cards in the spot "fan" are drawn fanned at his left hold, laid in his row where his cards are out of his hand, and no man has a fan of his own`, async () => {
      const world = emptyWorld(config, 2);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      tableSystem.init!(world, ctx);
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      const noStandIn = (): never => {
        throw new Error("a stand-in was asked for");
      };
      const vince = await builtVince({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Vince", tier)) as never })(VINCE, stage, ctx);
      const donnie = await builtDonnie({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Donnie", tier)) as never })(DONNIE, stage, ctx);
      try {
        expect([builtVinceState().drawn, builtDonnieState().drawn]).toEqual(["built", "built"]);
        await tableSystem.build!(stage, ctx);
        const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed: 2, tier, diagnostic: "none", captions: false });
        /** Where the table draws a card: its middle, and the way its face looks (the card's own y). */
        const drawn = (id: string): { p: Vec3; face: Vec3 } => {
          let found: THREE.InstancedMesh | null = null;
          root.traverse((o) => {
            if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") found = o as THREE.InstancedMesh;
          });
          expect(found, "every card").not.toBeNull();
          const rows = found!.userData.rows as string[];
          expect(rows.filter((r) => r === id).length, `${id}: drawn once`).toBe(1);
          const place = (found!.userData.place as (row: number) => number[])(rows.indexOf(id));
          return { p: [place[12]!, place[13]!, place[14]!], face: [place[4]!, place[5]!, place[6]!] };
        };
        const holdPose = (o: THREE.Object3D): Pose => {
          root.updateMatrixWorld(true);
          const p = o.getWorldPosition(new THREE.Vector3());
          const q = o.getWorldQuaternion(new THREE.Quaternion());
          return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
        };
        const k = 4;
        const tick = 4000;
        const deck = world.things.list.filter((t) => t.kind === "card");
        let next = 0;
        let wayOfAll = 0;
        for (const who of HELD_MEN as readonly HeldManName[]) {
          const held = heldBy(who)!;
          expect(held, `${who} is built`).not.toBeNull();
          // No fan of his own in the scene (B505).
          const own: string[] = [];
          held.man.root.traverse((o) => {
            if ((o as THREE.Mesh).isMesh && /card/i.test(`${o.name} ${o.parent?.name ?? ""}`)) own.push(o.name);
          });
          expect(own, `${who}: meshes of a fan of his own`).toEqual([]);
          // Five cards of the game in his fan.
          const hand = deck.slice(next, next + 5);
          next += 5;
          hand.forEach((t, i) => {
            t.data.seat = who;
            t.data.spot = "fan";
            t.data.slot = i;
          });
          const play = (action: string, variant: number, step: number, steps: number): { name: string; step: number; as: string } => {
            const man = world.men[who];
            man.action = action as never;
            man.variant = variant;
            man.actionSince = tick - step * k;
            man.actionUntil = man.actionSince + steps * k;
            (who === "Vince" ? vince : donnie).draw(world, frame(tick));
            tableSystem.draw!(world, frame(tick));
            return held.man.drawAt(world as never, tick).now;
          };
          let up = 0;
          let down = 0;
          let far = 0;
          let way = 0;
          let wayDown = 0;
          const downAt: string[] = [];
          const check = (label: string, cards: typeof hand, now: { name: string; step: number; as: string }): void => {
            const isDown = fanDownAt(who, now, held.man.clips);
            // How much of the way between row and hand is gone at this tick (B785, 4): FAN_WAY_TICKS ticks from
            // the tick he lays his fan down or takes it up in what he plays. On the way up that tick is the
            // first of the way. On the way down that tick takes no share (B6093 (2)): the way's first tick is
            // the one after it.
            const since = held.fanFlipTicks(world.men[who], tick);
            const gone = Math.min(1, (isDown ? since : since + 1) / FAN_WAY_TICKS);
            const holdL = holdPose(held.man.body.holds.L as THREE.Object3D);
            const hold = fanHoldOf(who, holdL);
            if (gone < 1) {
              // On its way: on the straight line between its place in the row and its place in the hand, at
              // the share of the way that is gone.
              way += 1;
              if (isDown) wayDown += 1;
              const share = isDown ? 1 - gone : gone;
              cards.forEach((t, i) => {
                const row = rowCardPose(who, Number(t.data.slot), false);
                const inHand = fanCardPose(hold, i, cards.length);
                const want = [0, 1, 2].map((a) => row.p[a]! + (inHand.p[a]! - row.p[a]!) * share);
                expect(dist3(drawn(t.id).p, want) * 1000, `${label}: ${t.id} is ${share.toFixed(3)} of its way from row to hand, mm`).toBeLessThan(0.01);
              });
              return;
            }
            if (isDown) {
              down += 1;
              if (!downAt.includes(now.name)) downAt.push(now.name);
              for (const t of cards) {
                const want = rowCardPose(who, Number(t.data.slot), false);
                const got = drawn(t.id);
                expect(dist3(got.p, want.p) * 1000, `${label}: ${t.id} lies in his row, mm`).toBeLessThan(0.01);
                expect(Math.abs(got.face[1]), `${label}: ${t.id} lies flat`).toBeGreaterThan(0.99);
              }
              return;
            }
            up += 1;
            cards.forEach((t, i) => {
              const want = fanCardPose(hold, i, cards.length);
              const got = drawn(t.id);
              expect(dist3(got.p, want.p) * 1000, `${label}: ${t.id} is card ${i} of ${cards.length} of the fan at his left hold, mm`).toBeLessThan(0.01);
              far = Math.max(far, dist3(got.p, holdL.p));
            });
          };

          // Every action the game can give him, each of its variants, at every fourth step and the last.
          const actions = ["idle", "look at his cards", "sip", "fold", "show his cards", "pull in the pot", "laugh", "lean back", "ask for cards", "swap cards", "call", "raise", "check"];
          for (const action of actions) {
            for (let variant = 0; variant < 3; variant++) {
              const steps = held.man.clips.get(play(action, variant, 0, 400).name)?.steps ?? 44;
              for (let s = 0; s < steps; s += s + 4 < steps ? 4 : Math.max(1, steps - 1 - s)) check(`${tier} ${who} ${action}.${variant}@${s}`, hand, play(action, variant, s, steps));
            }
          }
          // The two ticks the way down's words stand on (the lead's B6097 (2)(a), Dec 11, 2026), for each move of
          // the way down read above: on the tick he lays the fan down every card is at its place in his hand
          // of that tick, and on the FAN_WAY_TICKS-th tick after it every card lies at its place in his row.
          let laid = 0;
          for (const action of actions) {
            for (let variant = 0; variant < 3; variant++) {
              const steps = held.man.clips.get(play(action, variant, 0, 400).name)?.steps ?? 44;
              for (let s = 0; s < steps; s += s + 4 < steps ? 4 : Math.max(1, steps - 1 - s)) {
                const since = fanDownAt(who, play(action, variant, s, steps), held.man.clips) ? held.fanFlipTicks(world.men[who], tick) : FAN_WAY_TICKS;
                if (since >= FAN_WAY_TICKS) continue;
                laid += 1;
                const label = `${tier} ${who} ${action}.${variant}@${s}`;
                // The laying tick: `since` ticks before this read.
                expect(fanDownAt(who, play(action, variant, s - since / k, steps), held.man.clips), `${label}, the laying tick: his fan is down`).toBe(true);
                expect(held.fanFlipTicks(world.men[who], tick), `${label}, the laying tick: ticks since he laid it down`).toBe(0);
                const hold = fanHoldOf(who, holdPose(held.man.body.holds.L as THREE.Object3D));
                hand.forEach((t, i) => {
                  expect(dist3(drawn(t.id).p, fanCardPose(hold, i, hand.length).p) * 1000, `${label}, the laying tick: ${t.id} is at its place in his hand, mm`).toBeLessThan(0.01);
                });
                // The FAN_WAY_TICKS-th tick after the laying tick.
                expect(fanDownAt(who, play(action, variant, s + (FAN_WAY_TICKS - since) / k, steps), held.man.clips), `${label}, ${FAN_WAY_TICKS} ticks after the laying tick: his fan is down`).toBe(true);
                expect(held.fanFlipTicks(world.men[who], tick), `${label}, ${FAN_WAY_TICKS} ticks after the laying tick: ticks since he laid it down`).toBe(FAN_WAY_TICKS);
                for (const t of hand) {
                  expect(dist3(drawn(t.id).p, rowCardPose(who, Number(t.data.slot), false).p) * 1000, `${label}, ${FAN_WAY_TICKS} ticks after the laying tick: ${t.id} lies at its place in his row, mm`).toBeLessThan(0.01);
                }
              }
            }
          }
          expect(wayDown, `${who}: steps read with his cards on their way down`).toBeGreaterThan(0);
          expect(laid, `${who}: moves of the way down read at their laying tick and ${FAN_WAY_TICKS} ticks after it`).toBe(wayDown);
          console.log(`MEASURED ${tier} ${who}: ${laid} moves of the way down read at their laying tick (each card at its place in his hand) and ${FAN_WAY_TICKS} ticks after it (each card at its place in his row)`);
          // After a draw the game has three cards in his fan: three are fanned, the two he gave lie where the game has them.
          const gave = hand.slice(3);
          for (const t of gave) t.data.spot = "discards";
          check(`${tier} ${who} idle with three`, hand.slice(0, 3), play("idle", 0, 3, 44));
          for (const t of gave) expect(dist3(drawn(t.id).p, t.p), `${who}: a card he gave is drawn where the game has it`).toBeLessThan(1e-6);
          expect(up, `${who}: steps with the fan in his hand`).toBeGreaterThan(50);
          wayOfAll += way;
          expect(far, `${who}: a card's middle from his left hold, m`).toBeLessThan(0.15);
          console.log(`MEASURED ${tier} ${who}: the table's fan drawn at his left hold at ${up} steps read, on their way at ${way}, laid in his row at ${down} (${downAt.join(", ") || "none"}); the farthest card's middle from his left hold ${(far * 1000).toFixed(1)} mm; no mesh of a fan of his own`);
        }
        expect(wayOfAll, "steps read with a man's cards on their way between row and hand").toBeGreaterThan(0);
      } finally {
        vince.dispose?.();
        donnie.dispose?.();
      }
    }, 120000);
  }
});
