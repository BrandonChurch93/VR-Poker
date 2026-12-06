// THE MEN'S HELD CARDS CARRY THEIR SEAT (the lead's B1244, 3, Dec 5, 2026; the light's B1236, 3): the lines of
// the light's builder's 9069e67ee in src/scenes/table/draw.ts, committed here by that file's one writer (B724, 2)
// with the test he sent (the second case of his tests/world.heldcards.test.ts, word for word; his first case
// reads src/world/lights.ts and stays his).
//
// `cardHeldSeat`, one float for each row of "every card": 1 for a card in Sal's hand, 2 Vince's, 3 Donnie's,
// 0 for every other card (the player's fan, a card in the air, the deck, a card that lies on the felt). The
// card's material reads it and adds the light's held-card fill to a man's held cards only. No draw is added.
//
// What is not as sent, and why:
//   - a card on its way between a man's row and his hand reads 0 (third case here). In his tree every card
//     that reached his line was in the hand; in this file's `carryFan` a card on its way passes it too;
//   - draw.ts reads the light's uniform by its name from whatever src/world/lights.ts exports, so that it
//     stands on a tree without the light's commit (there the fill is 0 and no pixel changes).
// No browser: the body files are joined from this machine's disk. Nothing is drawn to a picture.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Pose, type Stage, type Thing, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { builtDonnie } from "../src/scenes/donnie/built";
import { DONNIE } from "../src/scenes/donnie/character";
import { fanDownAt, fanHoldOf, heldBy } from "../src/scenes/men/holds";
import { HELD_MEN, joinHeld, type HeldManName } from "../src/scenes/men/holds.tool";
import { FAN_WAY_TICKS, fanCardPose } from "../src/scenes/table/cards";
import { FAN_ID, HAND, ROWS, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, system as tableSystem } from "../src/scenes/table";
import { CARD_HELD_SEAT_ATTR, CARD_HELD_SEAT_CODE } from "../src/scenes/table/draw";
import { builtVince } from "../src/scenes/vince/built";
import { VINCE } from "../src/scenes/vince/character";

const makeFrame = (tier: "rough" | "film", tick = 0): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 2,
  tier,
  diagnostic: "none",
  captions: false,
});

const cardThing = (
  id: string,
  where: Thing["where"],
  p: [number, number, number],
  data: Thing["data"],
): Thing => ({
  id,
  kind: "card",
  where,
  p,
  q: [0, 0, 0, 1],
  v: [0, 0, 0],
  w: [0, 0, 0],
  asleep: true,
  heldBy: null,
  owner: null,
  data,
});

describe("B1236 (3): state-gated held-card lighting", () => {
  it("sets cardHeldSeat strictly for men's held fans and 0 for You's fan, in-flight cards above y=0.85, and deck cards", async () => {
    const world = emptyWorld(config, 2);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    tableSystem.init!(world, ctx);
    const root = new THREE.Group();
    const stage = {
      root,
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
      tier: "rough",
      standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
    } as Stage;
    const noStandIn = (): never => {
      throw new Error("a stand-in was asked for");
    };
    const vince = await builtVince({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Vince", "rough")) as never })(VINCE, stage, ctx);
    const donnie = await builtDonnie({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Donnie", "rough")) as never })(DONNIE, stage, ctx);
    try {
      await tableSystem.build!(stage, ctx);
      world.things.list = [
        cardThing("c.vince", "table", [-0.8, 0.9, 0], { seat: "Vince", spot: "fan", slot: 0, index: 1 }),
        cardThing("c.donnie", "table", [0.8, 0.9, 0], { seat: "Donnie", spot: "fan", slot: 0, index: 2 }),
        cardThing("c.you", "table", [0, 0.98, 0.65], { seat: "You", spot: "fan", slot: 0, index: 3 }),
        cardThing("c.air", "air", [0, 0.98, 0.1], { index: 4 }),
        cardThing("c.deck", "table", [0.1, 0.75, 0], { spot: "deck", index: 5 }),
      ];
      tableSystem.draw!(world, makeFrame("rough", 10));

      const cardMeshes: THREE.InstancedMesh[] = [];
      root.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") {
          cardMeshes.push(o as THREE.InstancedMesh);
        }
      });
      expect(cardMeshes.length).toBe(1);
      const mesh = cardMeshes[0]!;
      const rows = mesh.userData.rows as string[];
      const attr = mesh.geometry.getAttribute(CARD_HELD_SEAT_ATTR) as THREE.InstancedBufferAttribute;
      expect(attr).toBeDefined();
      const seatOf = (id: string) => attr.getX(rows.indexOf(id));

      expect(seatOf("c.vince")).toBe(CARD_HELD_SEAT_CODE.Vince);
      expect(seatOf("c.donnie")).toBe(CARD_HELD_SEAT_CODE.Donnie);
      expect(seatOf("c.you")).toBe(0);
      expect(seatOf("c.air")).toBe(0);
      expect(seatOf("c.deck")).toBe(0);
    } finally {
      vince.dispose?.();
      donnie.dispose?.();
    }
  });

  // The table's builder's own case (not the light's): the reading of tests/table.carryfan.test.ts, with the seat read.
  it("through every action of Vince and Donnie: a card reads his seat at the steps it is in his hand, and 0 on its way and in his row", async () => {
    const world = emptyWorld(config, 2);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    tableSystem.init!(world, ctx);
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    const noStandIn = (): never => {
      throw new Error("a stand-in was asked for");
    };
    const vince = await builtVince({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Vince", "rough")) as never })(VINCE, stage, ctx);
    const donnie = await builtDonnie({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Donnie", "rough")) as never })(DONNIE, stage, ctx);
    try {
      await tableSystem.build!(stage, ctx);
      let mesh: THREE.InstancedMesh | null = null;
      root.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
      });
      expect(mesh, "every card").not.toBeNull();
      const cards = mesh! as THREE.InstancedMesh;
      const read = (id: string): { seat: number; kept: number; p: number[] } => {
        const rows = cards.userData.rows as string[];
        expect(rows.filter((r) => r === id).length, `${id}: drawn once`).toBe(1);
        const row = rows.indexOf(id);
        const place = (cards.userData.place as (row: number) => number[])(row);
        const attr = cards.geometry.getAttribute(CARD_HELD_SEAT_ATTR) as THREE.InstancedBufferAttribute;
        return { seat: attr.getX(row), kept: (cards.userData.cardHeldSeats as number[])[row]!, p: [place[12]!, place[13]!, place[14]!] };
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
      for (const who of HELD_MEN as readonly HeldManName[]) {
        const held = heldBy(who)!;
        expect(held, `${who} is built`).not.toBeNull();
        const hand = deck.slice(next, next + 5);
        next += 5;
        hand.forEach((t, i) => {
          t.data.seat = who;
          t.data.spot = "fan";
          t.data.slot = i;
        });
        const others = deck.slice(10, 20);
        const play = (action: string, variant: number, step: number, steps: number): { name: string; step: number; as: string } => {
          const man = world.men[who];
          man.action = action as never;
          man.variant = variant;
          man.actionSince = tick - step * k;
          man.actionUntil = man.actionSince + steps * k;
          (who === "Vince" ? vince : donnie).draw(world, makeFrame("rough", tick));
          tableSystem.draw!(world, makeFrame("rough", tick));
          return held.man.drawAt(world as never, tick).now;
        };
        const seen = { up: 0, way: 0, down: 0 };
        const actions = ["idle", "look at his cards", "sip", "fold", "show his cards", "pull in the pot", "laugh", "lean back", "ask for cards", "swap cards", "call", "raise", "check"];
        for (const action of actions) {
          for (let variant = 0; variant < 3; variant++) {
            const steps = held.man.clips.get(play(action, variant, 0, 400).name)?.steps ?? 44;
            for (let s = 0; s < steps; s += s + 4 < steps ? 4 : Math.max(1, steps - 1 - s)) {
              const now = play(action, variant, s, steps);
              const label = `${who} ${action}.${variant}@${s}`;
              const isDown = fanDownAt(who, now, held.man.clips);
              const gone = Math.min(1, (held.fanFlipTicks(world.men[who], tick) + 1) / FAN_WAY_TICKS);
              const inHand = gone >= 1 && !isDown;
              seen[gone < 1 ? "way" : isDown ? "down" : "up"] += 1;
              const hold = fanHoldOf(who, holdPose(held.man.body.holds.L as THREE.Object3D));
              hand.forEach((t, i) => {
                const got = read(t.id);
                expect(got.seat, `${label}: ${t.id}, ${inHand ? "in his hand" : gone < 1 ? "on its way" : "in his row"}`).toBe(inHand ? CARD_HELD_SEAT_CODE[who] : 0);
                expect(got.kept, `${label}: ${t.id}, the row's record`).toBe(got.seat);
                // In his hand as the seat says: drawn at its place in the fan at his left hold.
                const at = fanCardPose(hold, i, hand.length).p;
                const mm = Math.hypot(got.p[0]! - at[0], got.p[1]! - at[1], got.p[2]! - at[2]) * 1000;
                if (inHand) expect(mm, `${label}: ${t.id} from its place in his fan, mm`).toBeLessThan(0.01);
              });
              // No card that is not in a man's hand reads a seat.
              for (const t of others) expect(read(t.id).seat, `${label}: ${t.id} (${String(t.data.spot)})`).toBe(0);
            }
          }
        }
        expect(seen.up, `${who}: steps read with the fan in his hand`).toBeGreaterThan(50);
        expect(seen.way, `${who}: steps read with his cards on their way`).toBeGreaterThan(0);
        expect(seen.down, `${who}: steps read with his cards in his row`).toBeGreaterThan(0);
        console.log(`MEASURED rough ${who}: his five cards read seat ${CARD_HELD_SEAT_CODE[who]} at ${seen.up} steps read in his hand, 0 at ${seen.way} on their way and at ${seen.down} in his row`);
        hand.forEach((t) => {
          t.data.spot = "deck";
        });
      }
    } finally {
      vince.dispose?.();
      donnie.dispose?.();
    }
  }, 60000);

  // The lead's B1271 (4), Dec 5, 2026: "gives the player's held cards their own number in the uniform that reads
  // 1, 2 and 3 for the men (it reads 0 for the player today)". The number is 4. Read on a night dealt as the game
  // deals it, the player's hand taking his fan up, letting it go over his row, and taking one card alone.
  it("a card in the player's hand reads 4: each of his five in his fan and a single card he holds; let go into his row they read 0 again, and no other card reads 4", async () => {
    expect(CARD_HELD_SEAT_CODE.You).toBe(4);
    expect(new Set(Object.values(CARD_HELD_SEAT_CODE)).size).toBe(4);
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    tableSystem.init!(world, ctx);
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    await tableSystem.build!(stage, ctx);
    let tick = 0;
    const step = (ticks: number) => {
      for (let i = 0; i < ticks; i++, tick++) {
        world.tick = tick;
        tableSystem.step!(world, stillInputs(tick, config), tick, ctx);
      }
    };
    const things = world.things;
    const deck = deckCards(things).reverse().map(cardOfThing);
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, n) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + n])])) as Record<SeatName, Card[]>;
    step(dealHands(things, hands, SEAT_NAMES, 0, ctx.clock, 1 / ctx.clock.tickHz) + 2);
    let mesh: THREE.InstancedMesh | null = null;
    root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
    });
    expect(mesh, "every card").not.toBeNull();
    const cards = mesh! as THREE.InstancedMesh;
    const seats = (): Map<string, number> => {
      tableSystem.draw!(world, makeFrame("rough", tick));
      const rows = cards.userData.rows as string[];
      const attr = cards.geometry.getAttribute(CARD_HELD_SEAT_ATTR) as THREE.InstancedBufferAttribute;
      const got = new Map<string, number>();
      rows.forEach((id, row) => {
        expect(got.has(id), `${id}: drawn once`).toBe(false);
        expect((cards.userData.cardHeldSeats as number[])[row], `${id}: the row's record`).toBe(attr.getX(row));
        got.set(id, attr.getX(row));
      });
      return got;
    };
    const all = things.list.filter((t) => t.kind === "card");
    const mine = all.filter((t) => t.data.seat === "You").map((t) => t.id);
    expect(mine.length).toBe(5);
    const count = (got: Map<string, number>, code: number) => [...got.values()].filter((v) => v === code).length;

    // Dealt, lying in his row: no card reads a seat (the men are not built here; their cards lie in their rows).
    let got = seats();
    expect(got.size).toBe(52);
    expect(count(got, 0)).toBe(52);

    // His left hand takes the fan up.
    const o = HAND.gripOffset;
    const grip = [0, TABLE.feltY + 0.22, 0.42];
    world.hands.left.wrist = { p: [grip[0]! - o[0], grip[1]! - o[1], grip[2]! - o[2]], q: [0, 0, 0, 1] };
    world.hands.left.holds = FAN_ID;
    step(2);
    for (const id of mine) expect(things.list.find((t) => t.id === id)!.heldBy, `${id} is in his left hand`).toBe("left");
    got = seats();
    for (const id of mine) expect(got.get(id), `${id} in his fan`).toBe(CARD_HELD_SEAT_CODE.You);
    expect(count(got, 4)).toBe(5);
    expect(count(got, 0)).toBe(47);

    // He lets it go gently over his own row: the five lie there and read 0.
    world.hands.left.wrist = { p: [ROWS.You.at[0] - o[0], TABLE.feltY + 0.05 - o[1], ROWS.You.at[1] - o[2]], q: [0, 0, 0, 1] };
    step(2);
    world.hands.left.holds = null;
    step(30);
    for (const id of mine) expect(things.list.find((t) => t.id === id)!.heldBy, `${id} is let go`).toBeNull();
    got = seats();
    expect(count(got, 0)).toBe(52);

    // One card alone in his right hand (a setting, as the hands' unit holds a single card: heldBy is the side).
    const one = things.list.find((t) => t.id === mine[2])!;
    one.heldBy = "right";
    got = seats();
    expect(got.get(one.id), "a single card he holds").toBe(CARD_HELD_SEAT_CODE.You);
    expect(count(got, 4)).toBe(1);
    expect(count(got, 0)).toBe(51);
    one.heldBy = null;
    expect(count(seats(), 0)).toBe(52);
  });
});
