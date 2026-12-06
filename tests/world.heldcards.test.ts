// State-gated held-card lighting (B1224 / B1236 (3)): `cardHeldSeat` on `"every card"` is non-zero ONLY for cards
// actively held in a man's left hand (`1=Sal`, `2=Vince`, `3=Donnie`), and `0` for `You`'s own fan, cards in flight
// (even above y=0.85 m), deck cards, and cards laid down on the felt. `HELD_CARD_FILL_UNIFORM` tracks `now.lamp` and
// drops to exact `(0, 0, 0)` when the lamp is out. Zero extra draw calls.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing } from "../src/core/world";
import { builtDonnie } from "../src/scenes/donnie/built";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinHeld } from "../src/scenes/men/holds.tool";
import { system as tableSystem } from "../src/scenes/table";
import { CARD_HELD_SEAT_ATTR, CARD_HELD_SEAT_CODE } from "../src/scenes/table/draw";
import { builtVince } from "../src/scenes/vince/built";
import { VINCE } from "../src/scenes/vince/character";
import { buildLights, HELD_CARD_FILL_UNIFORM, type LightsNow } from "../src/world/lights";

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

const makeNow = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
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
  it("drives HELD_CARD_FILL_UNIFORM from lamp on and zeroes it when lamp is out", () => {
    const scene = new THREE.Scene();
    const lights = buildLights(scene, [0.46, 1.44, -2.35]);

    lights.set(makeNow(1), makeFrame("rough"));
    expect(HELD_CARD_FILL_UNIFORM.value.length()).toBeGreaterThan(0.1);

    lights.set(makeNow(0), makeFrame("rough"));
    expect(HELD_CARD_FILL_UNIFORM.value.toArray()).toEqual([0, 0, 0]);
  });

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
});
