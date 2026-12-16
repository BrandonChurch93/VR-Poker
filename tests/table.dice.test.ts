// THE DICE: which face looks up, the pair taken up and thrown by one hand, what the core reads (the lead's
// B8051, B8055, both B8056, Dec 15, 2026). src/scenes/table/dieface.ts, dice.ts, things.ts (rollDie).
// The hand is the table's stand-in grip (a wrist set by hand, as tests/table.hands does); the hands unit's own
// grab of a die is not read here. Asserted by ticks, faces and millimetres. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, TABLE, dieFaceOf, dieSnap, kindOf, makeThing, qAxis, qMul, qTurn, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; id: string; cue?: string; on?: string }[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) if (h.what === "activity") rows.push({ tick, id: h.id, cue: h.cue, on: h.on });
    }
  };
  return { world, things: world.things, step, rows, tick: () => tick };
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = holds;
};
/** The right hand takes `id` where it lies, lifts it, swings toward the far side at `mps` and lets go. Returns the tick of the let-go. */
const throwIt = (n: ReturnType<typeof night>, id: string, mps: number, aside = 0): number => {
  const t = thingById(n.things, id)!;
  const at: Vec3 = [t.p[0], t.p[1], t.p[2]];
  setHand(n.world, "right", at, null);
  n.step(2);
  setHand(n.world, "right", at, id);
  n.step(2);
  // up and back to 150 mm over the felt, in 30 ticks
  const from: Vec3 = [0.1, TABLE.feltY + 0.15, 0.4];
  for (let i = 1; i <= 30; i++) {
    setHand(n.world, "right", [at[0] + ((from[0] - at[0]) * i) / 30, at[1] + ((from[1] - at[1]) * i) / 30, at[2] + ((from[2] - at[2]) * i) / 30], id);
    n.step(1);
  }
  n.step(10);
  let p: Vec3 = from;
  for (let i = 0; i < 8; i++) {
    p = [p[0] + (aside * mps) / clock.tickHz, p[1], p[2] - mps / clock.tickHz];
    setHand(n.world, "right", p, id);
    n.step(1);
  }
  p = [p[0] + (aside * mps) / clock.tickHz, p[1], p[2] - mps / clock.tickHz];
  setHand(n.world, "right", p, null);
  const at0 = n.tick();
  n.step(1);
  return at0;
};
const upY = (q: Quat): number => Math.max(...([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Vec3[]).map((a) => qTurn(q, a)[1]));

describe("which face of a die looks up (dieface.ts)", () => {
  it("each of the die's six sides turned up reads the face of the mesh's maker: +y 6, -y 1, +x 5, -x 2, +z 3, -z 4; opposite faces add to 7", () => {
    const up: [Quat, number][] = [
      [[0, 0, 0, 1], 6],
      [qAxis([0, 0, 1], Math.PI), 1],
      [qAxis([0, 0, 1], Math.PI / 2), 5],
      [qAxis([0, 0, 1], -Math.PI / 2), 2],
      [qAxis([1, 0, 0], -Math.PI / 2), 3],
      [qAxis([1, 0, 0], Math.PI / 2), 4],
    ];
    for (const [q, face] of up) {
      expect(dieFaceOf(q)).toBe(face);
      expect(dieFaceOf(qMul(qAxis([0, 1, 0], 0.7), q)), "turned about the upright").toBe(face);
      expect(dieFaceOf(q) + dieFaceOf(qMul(qAxis([1, 0, 0], Math.PI), q))).toBe(7);
    }
  });

  it("a tumbled die is laid on the face nearest down: of 2000 even turns, each laid one shows the same face it showed, with that face's normal straight up to 1e-9; no face's normal was tilted further than 54.74 degrees (a cube's corner) before it was laid", () => {
    const random = createRandom(7).stream("dice-test");
    let mostTilt = 0;
    let mostTurn = 0;
    const seen = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 2000; i++) {
      // an even turn (Shoemake): three numbers of 0..1
      const u1 = random.next(), u2 = random.next() * Math.PI * 2, u3 = random.next() * Math.PI * 2;
      const q: Quat = [Math.sqrt(1 - u1) * Math.sin(u2), Math.sqrt(1 - u1) * Math.cos(u2), Math.sqrt(u1) * Math.sin(u3), Math.sqrt(u1) * Math.cos(u3)];
      const laid = dieSnap(q);
      expect(dieFaceOf(laid)).toBe(dieFaceOf(q));
      expect(Math.abs(upY(laid) - 1)).toBeLessThan(1e-9);
      const tilt = (Math.acos(Math.min(1, upY(q))) * 180) / Math.PI;
      if (tilt > mostTilt) mostTilt = tilt;
      const inv: Quat = [-q[0], -q[1], -q[2], q[3]];
      const turn = (2 * Math.acos(Math.min(1, Math.abs(qMul(laid, inv)[3]))) * 180) / Math.PI;
      if (turn > mostTurn) mostTurn = turn;
      seen[dieFaceOf(q)]!++;
    }
    console.log(`[dice] 2000 even turns laid flat: the most any up face was tilted ${mostTilt.toFixed(2)} deg; the most any die turned in being laid ${mostTurn.toFixed(1)} deg (a measure); faces 1..6 seen ${seen.slice(1).join(", ")}`);
    expect(mostTilt).toBeLessThan(54.74);
    for (let f = 1; f <= 6; f++) expect(seen[f]).toBeGreaterThan(280);
  });
});

describe("the house's pair taken up and thrown by one hand (dice.ts)", () => {
  it("the hand that takes dice.0 takes dice.1 with it (it lies 45 mm off); thrown at 1.2 m/s both leave on one tick with one throwTick and pair \"dice\", tumble, and each says one die.rest with its face on the tick it lies", () => {
    const n = night();
    n.step(5);
    const d0 = thingById(n.things, "dice.0")!, d1 = thingById(n.things, "dice.1")!;
    expect(d0.data.face).toBe(6);
    expect(d0.data.pair).toBe("dice");
    expect(d1.data.pair).toBe("dice");
    expect(d0.data.throwTick).toBeUndefined();
    const far = Math.hypot(d0.p[0] - d1.p[0], d0.p[2] - d1.p[2]);
    setHand(n.world, "right", [d0.p[0], d0.p[1], d0.p[2]], null);
    // (the hand stands at the die for ten ticks first: its way there is no throw's swing)
    n.step(10);
    setHand(n.world, "right", [d0.p[0], d0.p[1], d0.p[2]], "dice.0");
    n.step(1);
    expect(d0.heldBy).toBe("right");
    expect(d1.heldBy, "the second die").toBe("right");
    expect(d1.where).toBe("hand");
    expect(d1.data.with).toBe("dice.0");
    expect(d0.data.face).toBeUndefined();
    const apart = Math.hypot(d0.p[0] - d1.p[0], d0.p[1] - d1.p[1], d0.p[2] - d1.p[2]);
    expect(apart * 1000, "held beside it, not in it").toBeGreaterThanOrEqual(16);
    expect(apart * 1000).toBeLessThan(18);
    // let it lie again for the throw's own taking
    setHand(n.world, "right", [d0.p[0], d0.p[1], d0.p[2]], null);
    n.step(60);
    expect(n.rows.filter((r) => r.cue === "die.rest"), "set down: no throw").toEqual([]);
    expect(d0.data.throwTick).toBeUndefined();
    expect(d0.data.face).toBe(6);
    const letGo = throwIt(n, "dice.0", 1.2);
    expect(d0.heldBy).toBe(null);
    expect(d1.heldBy).toBe(null);
    expect(d0.data.throwTick).toBe(letGo);
    expect(d1.data.throwTick).toBe(letGo);
    expect(d1.data.with).toBeUndefined();
    expect(Math.hypot(...d0.w)).toBeGreaterThan(10);
    let turned = 0;
    const q0 = [...d0.q];
    for (let i = 0; i < 600 && !(d0.asleep && d1.asleep); i++) {
      n.step(1);
      if (d0.q.some((x, k) => Math.abs(x - q0[k]!) > 0.3)) turned++;
    }
    expect(d0.asleep && d1.asleep, "both lie").toBe(true);
    const rests = n.rows.filter((r) => r.cue === "die.rest");
    expect(rests.map((r) => r.id).sort()).toEqual(["dice.0", "dice.1"]);
    for (const d of [d0, d1]) {
      const row = rests.find((r) => r.id === d.id)!;
      expect(d.data.restTick).toBe(row.tick);
      expect(d.data.face).toBe(dieFaceOf(d.q));
      expect(Math.abs(upY(d.q) - 1)).toBeLessThan(1e-9);
      expect(d.data.throwTick).toBe(letGo);
      expect(d.data.thrown).toBeUndefined();
    }
    console.log(`[dice] taken ${(far * 1000).toFixed(0)} mm apart, held ${(apart * 1000).toFixed(1)} mm apart; thrown at tick ${letGo}: dice.0 face ${d0.data.face} at rest tick ${d0.data.restTick} on ${rests.find((r) => r.id === "dice.0")!.on} at (${d0.p[0].toFixed(3)}, ${d0.p[2].toFixed(3)}); dice.1 face ${d1.data.face} at rest tick ${d1.data.restTick} on ${rests.find((r) => r.id === "dice.1")!.on} at (${d1.p[0].toFixed(3)}, ${d1.p[2].toFixed(3)})`);
    // lying, then nudged by nothing: no second row
    n.step(120);
    expect(n.rows.filter((r) => r.cue === "die.rest").length).toBe(2);
  });

  it("24 throws of the pair at 0.6 to 1.75 m/s: every face is one of 1..6 read from the die as it lies; the two dice show different faces in some throws and at least four different faces come up", () => {
    const faces: string[] = [];
    const seen = new Set<number>();
    let differ = 0;
    let off = 0;
    for (let k = 0; k < 24; k++) {
      const n = night();
      n.step(5);
      const d0 = thingById(n.things, "dice.0")!, d1 = thingById(n.things, "dice.1")!;
      throwIt(n, "dice.0", 0.6 + k * 0.05, (k % 5) * 0.06 - 0.12);
      for (let i = 0; i < 900 && !(d0.asleep && d1.asleep); i++) n.step(1);
      expect(d0.asleep && d1.asleep, `throw ${k}: both lie`).toBe(true);
      for (const d of [d0, d1]) {
        expect(d.data.face).toBe(dieFaceOf(d.q));
        expect([1, 2, 3, 4, 5, 6]).toContain(d.data.face);
        seen.add(Number(d.data.face));
        if (d.where !== "table") off++;
      }
      if (d0.data.face !== d1.data.face) differ++;
      faces.push(`${d0.data.face}+${d1.data.face}`);
    }
    console.log(`[dice] 24 throws, 0.6 to 1.75 m/s: ${faces.join(" ")}; the two differ in ${differ}; faces seen ${[...seen].sort().join(",")}; dice not on the table at rest ${off}`);
    expect(seen.size).toBeGreaterThanOrEqual(4);
    expect(differ).toBeGreaterThan(6);
  });

  it("a bought pair beside the house's: the hand that takes a bought die takes the bought pair's other die and not a house die that lies nearer; the bought dice carry the buy's id as their pair", () => {
    const n = night();
    n.step(5);
    const d0 = thingById(n.things, "dice.0")!;
    const y = TABLE.feltY + kindOf("die").size[1] / 2;
    const b0 = makeThing(n.things, "die", [d0.p[0] - 0.03, y, d0.p[2] + 0.03], { id: "bought.7", owner: "You", data: { bought: "bought.7", item: "dice" } });
    const b1 = makeThing(n.things, "die", [d0.p[0] - 0.03, y, d0.p[2] + 0.075], { id: "bought.7.2", owner: "You", data: { bought: "bought.7", item: "dice" } });
    n.step(30);
    expect(b0.data.pair).toBe("bought.7");
    expect(b1.data.pair).toBe("bought.7");
    const nearHouse = Math.hypot(b0.p[0] - d0.p[0], b0.p[2] - d0.p[2]);
    const nearOwn = Math.hypot(b0.p[0] - b1.p[0], b0.p[2] - b1.p[2]);
    expect(nearHouse).toBeLessThan(nearOwn);
    setHand(n.world, "right", [b0.p[0], b0.p[1], b0.p[2]], null);
    n.step(2);
    setHand(n.world, "right", [b0.p[0], b0.p[1], b0.p[2]], "bought.7");
    n.step(1);
    expect(b1.heldBy).toBe("right");
    expect(d0.heldBy).toBe(null);
    console.log(`[dice] bought.7 taken: the house die ${(nearHouse * 1000).toFixed(0)} mm off stays, its own second die ${(nearOwn * 1000).toFixed(0)} mm off comes along`);
    const letGo = throwIt(n, "bought.7", 1.0);
    void letGo;
    for (let i = 0; i < 900 && !(b0.asleep && b1.asleep); i++) n.step(1);
    const rests = n.rows.filter((r) => r.cue === "die.rest").map((r) => r.id).sort();
    expect(rests).toEqual(["bought.7", "bought.7.2"]);
    expect(b0.data.throwTick).toBe(b1.data.throwTick);
    expect(d0.data.throwTick).toBeUndefined();
  });
});
