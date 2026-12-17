// Pass 12: Table Prop Physics / Grab-Drop-Throw Boundary-Clamp Audit.
// Audits loose prop physics, grab/release/throw/drop trajectories, boundary clamping (feltY, feltRadius,
// side-table/crate/rail/wall boundaries), extreme throw velocities, NaN/Infinity velocity/pose inputs,
// resting convergence, hand/night state resets, and two-run bit-exact determinism.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Pose, type Thing, type Vec3, type World } from "../src/core/world";
import {
  CRATE,
  FAN_ID,
  HAND,
  MEN_SOLIDS,
  ROOM,
  SEAT_NAMES,
  SIDE_TABLE,
  SIM,
  TABLE,
  cardOfThing,
  cardsOf,
  carry,
  clampVelocity,
  dealHands,
  deckCards,
  halfOf,
  hold,
  insideASolid,
  isFree,
  keepOut,
  knockAt,
  layAt,
  letFly,
  makeThing,
  pushWith,
  qUnit,
  radiusOf,
  readKnock,
  release,
  spotOf,
  supportOf,
  system,
  thingById,
  undersideOf,
} from "../src/scenes/table";
import { door, shell } from "../src/scenes/room/layout";

const clock = clockNumbers();

const makeWorld = (seed = config.seed) => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  // Add a loose bill to cover every loose prop kind in the audit.
  layAt(world.things, makeThing(world.things, "bill", [0, 0, 0], { id: "bill.audit", owner: "You" }), -0.1, 0.25, [0, 0, 0, 1]);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, ctx, step, tickNow: () => tick };
};

const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, q: [number, number, number, number] = [0, 0, 0, 1]) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q };
  world.hands[side].holds = holds;
};

/** Fast invariant scanner for per-tick checks (avoids Vitest expect() overhead inside tight loops). */
const scanWorldViolations = (world: World, label: string, out: string[], limit = 25) => {
  if (out.length >= limit) return;
  for (const t of world.things.list) {
    if (t.where === "away") continue;
    if (!t.p.every(Number.isFinite)) { out.push(`${label}: ${t.id} non-finite p=${JSON.stringify(t.p)}`); if (out.length >= limit) return; continue; }
    if (!t.q.every(Number.isFinite)) { out.push(`${label}: ${t.id} non-finite q=${JSON.stringify(t.q)}`); if (out.length >= limit) return; continue; }
    if (!t.v.every(Number.isFinite)) { out.push(`${label}: ${t.id} non-finite v=${JSON.stringify(t.v)}`); if (out.length >= limit) return; continue; }
    if (!t.w.every(Number.isFinite)) { out.push(`${label}: ${t.id} non-finite w=${JSON.stringify(t.w)}`); if (out.length >= limit) return; continue; }

    const qNorm = Math.hypot(t.q[0], t.q[1], t.q[2], t.q[3]);
    if (Math.abs(qNorm - 1) > 1e-3) { out.push(`${label}: ${t.id} non-unit q norm=${qNorm}`); if (out.length >= limit) return; }

    const r = radiusOf(t);
    const half = halfOf(t);
    // RESTATED Dec 15, 2026 (the lead's B8140: the table's walls are the room's own shell). The room's air is
    // ROOM's box and, through the beads in the back wall, the doorway and the alcove behind it (the room's
    // layout.ts: "things thrown through the beads stay in it"): a thing there is in the room. Before: the box alone.
    const outOfBox = t.p[0] < ROOM.x0 - 1e-4 || t.p[0] > ROOM.x1 + 1e-4 || t.p[2] < ROOM.z0 - 1e-4 || t.p[2] > ROOM.z1 + 1e-4 || t.p[1] + half > ROOM.ceiling + 1e-4;
    const behindBeads = t.p[2] < ROOM.z0 && t.p[2] >= ROOM.z0 - shell.wallThick - door.alcoveDepth - 1e-4 && t.p[0] >= door.x - door.width / 2 - 1e-4 && t.p[0] <= door.x + door.width / 2 + door.alcoveWiderRight + 1e-4 && t.p[1] + half <= door.alcoveHigh + 1e-4;
    if ((outOfBox && !behindBeads) || t.p[1] - half < -1e-4) {
      out.push(`${label}: ${t.id} out of room bounds at [${t.p.map((n) => n.toFixed(4)).join(", ")}]`);
      if (out.length >= limit) return;
    }

    const d = Math.hypot(t.p[0], t.p[2]);
    if (d <= TABLE.feltRadius && t.p[1] - half < TABLE.feltY - 1e-5) {
      out.push(`${label}: ${t.id} tunneled below TABLE.feltY (${(t.p[1] - half).toFixed(5)} < ${TABLE.feltY})`);
      if (out.length >= limit) return;
    }

    const inside = insideASolid(t.p, half, r);
    if (inside !== null) {
      out.push(`${label}: ${t.id} insideASolid(${inside}) at [${t.p.map((n) => n.toFixed(4)).join(", ")}]`);
      if (out.length >= limit) return;
    }

    if (isFree(t)) {
      const speed = Math.hypot(t.v[0], t.v[1], t.v[2]);
      if (speed > SIM.maxSpeed * 3 + 1) {
        out.push(`${label}: ${t.id} speed=${speed.toFixed(2)} exceeds bound`);
        if (out.length >= limit) return;
      }
    }

    if (isFree(t) && t.asleep) {
      if (t.v[0] !== 0 || t.v[1] !== 0 || t.v[2] !== 0) {
        out.push(`${label}: ${t.id} non-zero v while asleep`);
        if (out.length >= limit) return;
      }
      const gap = Math.abs(undersideOf(t) - supportOf(world.things.list, t));
      if (gap > 1e-5) {
        out.push(`${label}: ${t.id} resting gap=${gap.toFixed(6)}`);
        if (out.length >= limit) return;
      }
    }
  }
};

const assertWorldInvariants = (world: World, label: string) => {
  const violations: string[] = [];
  scanWorldViolations(world, label, violations);
  expect(violations, label).toEqual([]);
};

const AUDIT_PROP_IDS = (world: World): string[] => {
  const list = world.things.list;
  const pick = (pred: (t: Thing) => boolean, name: string): string => {
    const found = list.find(pred);
    if (!found) throw new Error(`Missing audit prop: ${name}`);
    return found.id;
  };
  return [
    pick((t) => t.kind === "card", "card"),
    pick((t) => t.kind === "stack" && t.owner === "You", "stack"),
    pick((t) => t.kind === "bill", "bill"),
    pick((t) => t.kind === "ashtray", "ashtray"),
    pick((t) => t.kind === "lighter", "lighter"),
    pick((t) => t.id === "glass.You", "glass"),
    pick((t) => t.kind === "house_card", "house_card"),
    pick((t) => t.kind === "ranking_card", "ranking_card"),
  ];
};

describe("Pass 12: Table Prop Physics & Grab-Drop-Throw Boundary-Clamp Audit", () => {
  it("drops and throws all loose prop kinds from high, low, and off-rail positions at extreme velocities with zero tunneling and clean convergence", () => {
    const audit = makeWorld(42);
    const propIds = AUDIT_PROP_IDS(audit.world);
    expect(propIds.length).toBe(8);

    const dropSites: { label: string; at: Vec3; v: Vec3; w: Vec3 }[] = [
      // High drop straight down onto felt at extreme velocity
      { label: "high-slam-felt", at: [0.05, TABLE.feltY + 1.35, 0.1], v: [0, -1000, 0], w: [40, -30, 20] },
      // Low drop right above felt
      { label: "low-drop-felt", at: [-0.08, TABLE.feltY + 0.004, 0.12], v: [0, -0.1, 0], w: [0, 0, 0] },
      // Off-rail drop right over the padded rail ring
      { label: "rail-top-drop", at: [0, TABLE.feltY + TABLE.railRise + 0.15, (TABLE.feltRadius + TABLE.radius) / 2], v: [0, -50, 50], w: [10, 5, -10] },
      // Off-rail drop just outside the table toward the side table
      { label: "side-table-throw", at: [(SIDE_TABLE.x0 + SIDE_TABLE.x1) / 2, SIDE_TABLE.top + 0.5, (SIDE_TABLE.z0 + SIDE_TABLE.z1) / 2], v: [250, -300, 250], w: [-80, 90, 60] },
      // Off-rail drop over the left crate
      { label: "crate-drop", at: [(CRATE.x0 + CRATE.x1) / 2, CRATE.top + 0.4, (CRATE.z0 + CRATE.z1) / 2], v: [-200, -400, 100], w: [15, -15, 15] },
      // Extreme overflow velocity (1e308 hypot overflow) across the felt
      { label: "extreme-overflow-throw", at: [0, TABLE.feltY + 0.2, 0.2], v: [1e308, -1e308, 1e308], w: [1e308, -1e308, 0] },
    ];

    const violations: string[] = [];
    for (const id of propIds) {
      for (const [index, site] of dropSites.entries()) {
        // The overflow ashtray has already smashed glass.You in this shared world.
        // Start each glass throw intact: a player cannot pick up or throw shards.
        const glass = id === "glass.You";
        const { world, things, step } = glass ? makeWorld(42) : audit;
        const t = thingById(things, id)!;
        if (glass) expect(t.data.broken).not.toBe(true);
        const lands: number[] = [];
        const smashes: number[] = [];
        t.p = keepOut(site.at, halfOf(t), radiusOf(t));
        letFly(t, site.v, site.w);

        // Velocity must be finite and clamped immediately after letFly.
        expect(t.v.every(Number.isFinite), `${id} ${site.label} finite v`).toBe(true);
        expect(Math.hypot(t.v[0], t.v[1], t.v[2]), `${id} ${site.label} clamped v`).toBeLessThanOrEqual(SIM.maxSpeed + 1e-6);
        expect(t.w.every(Number.isFinite), `${id} ${site.label} finite w`).toBe(true);

        // Step until resting convergence (bounded max ticks).
        let ticks = 0;
        while ((!t.asleep || t.data.path) && ticks < 600) {
          step(1);
          ticks++;
          if (glass) for (const event of things.happened) {
            if (event.id !== id) continue;
            if (event.what === "landed") lands.push(event.speed);
            if (event.cue === "glass.smash") smashes.push(event.speed);
          }
          if (ticks % 5 === 0 || ticks <= 10) {
            scanWorldViolations(world, `${id} ${site.label} tick ${ticks}`, violations);
          }
        }
        scanWorldViolations(world, `${id} ${site.label} converged`, violations);
        expect(t.asleep, `${id} ${site.label} converged to sleep within 600 ticks`).toBe(true);
        if (glass) {
          // O, seed 42 with one intact glass per site. The low release does not break.
          const impact = [18, 0, 13.054258622415523, 12.253497178866903, 15.731656510552428, 10.502894724498997][index]!;
          expect(lands, site.label).toHaveLength([3, 0, 2, 2, 2, 3][index]!);
          expect(smashes, site.label).toHaveLength(impact ? 1 : 0);
          if (impact) expect(smashes[0]).toBeCloseTo(impact, 9);
          expect(t.data.broken === true).toBe(impact !== 0);
          expect(t.where).toBe(impact ? "shards" : "table");
          expect(undersideOf(t)).toBeCloseTo(supportOf(things.list, t), 6);
          expect(thingById(things, id)).toBe(t);
        } else expect(["table", "floor"]).toContain(t.where);
        expect(t.v).toEqual([0, 0, 0]);
      }
    }
    expect(violations).toEqual([]);
  });

  it("maintains clean inner-rail containment across 100 radial slide angles without floating-point rail pop-up or trapping", () => {
    const world = emptyWorld(config, 7);
    const ctx: Ctx = { config, random: createRandom(7), clock };
    system.init(world, ctx);
    // Isolate a single lighter on the clear felt so radial rail bounces are unobstructed by other props.
    const lighter = thingById(world.things, "lighter")!;
    world.things.list = [lighter];
    let tick = 0;
    const step = (n = 1) => { for (let k = 0; k < n; k++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); } };
    const startR = TABLE.feltRadius - 0.04;
    const violations: string[] = [];

    for (let i = 0; i < 100; i++) {
      const angle = (i / 100) * Math.PI * 2;
      const sx = Math.cos(angle) * startR;
      const sz = Math.sin(angle) * startR;
      layAt(world.things, lighter, sx, sz, [0, 0, 0, 1]);
      // Slide outward along the radial vector at high speed, staying below railTop.
      letFly(lighter, [Math.cos(angle) * 15, 0, Math.sin(angle) * 15], [0, 0, 0]);

      let ticks = 0;
      while (!lighter.asleep && ticks < 300) {
        step(1);
        ticks++;
        const dist = Math.hypot(lighter.p[0], lighter.p[2]);
        if (dist > TABLE.feltRadius + 1e-9) violations.push(`angle #${i} tick ${ticks}: escaped feltRadius (${dist})`);
        if (Math.abs((lighter.p[1] - halfOf(lighter)) - TABLE.feltY) > 1e-5) violations.push(`angle #${i} tick ${ticks}: rail pop-up y=${lighter.p[1] - halfOf(lighter)}`);
        if (lighter.data.on !== "felt") violations.push(`angle #${i} tick ${ticks}: data.on=${String(lighter.data.on)}`);
      }
      if (!lighter.asleep) violations.push(`angle #${i}: did not converge within 300 ticks`);
      scanWorldViolations(world, `rail-sweep-${i}`, violations);
    }
    expect(violations).toEqual([]);
  });

  it("sanitizes NaN, Infinity, -Infinity, and degenerate quaternion inputs across physics, queries, and hand stepping", () => {
    // 1. Pure math & clamp helpers
    expect(qUnit([NaN, 0, 0, 1])).toEqual([0, 0, 0, 1]);
    expect(qUnit([Infinity, -Infinity, 0, 0])).toEqual([0, 0, 0, 1]);
    expect(qUnit([0, 0, 0, 0])).toEqual([0, 0, 0, 1]);

    for (const badV of [
      [NaN, NaN, NaN],
      [Infinity, 0, 0],
      [0, -Infinity, 0],
      [Infinity, -Infinity, NaN],
      [1e308, 1e308, 1e308],
    ] as Vec3[]) {
      const clamped = clampVelocity(badV);
      expect(clamped.every(Number.isFinite)).toBe(true);
      expect(Math.hypot(clamped[0], clamped[1], clamped[2])).toBeLessThanOrEqual(SIM.maxSpeed + 1e-6);
    }

    // 2. keepOut with NaN, Infinity, and deep-dip fallback near a man / outside room
    const badPoses: Vec3[] = [
      [NaN, NaN, NaN],
      [Infinity, Infinity, Infinity],
      [-Infinity, -Infinity, -Infinity],
      [50, 0.1, 0], // outside room + below felt
      [MEN_SOLIDS[0].x, 0.1, MEN_SOLIDS[0].z], // inside Sal + below felt
      [0, TABLE.feltY - 0.5, 0], // dipped deep into table center
    ];
    for (const p of badPoses) {
      const out = keepOut(p, 0.04, 0.04);
      expect(out.every(Number.isFinite), `keepOut(${p}) finite`).toBe(true);
      expect(insideASolid(out, 0.04, 0.04), `keepOut(${p}) outside solids`).toBeNull();
    }

    // 3. Direct query/physics calls with NaN / Infinity
    const { world, things, step } = makeWorld(99);
    const glass = thingById(things, "glass.You")!;
    const badPose: Pose = { p: [NaN, Infinity, -Infinity], q: [NaN, Infinity, 0, 0] };

    expect(hold(things, glass.id, "right", badPose)).toBe(true);
    carry(things, glass.id, "right", badPose);
    expect(glass.p.every(Number.isFinite)).toBe(true);
    expect(glass.q.every(Number.isFinite)).toBe(true);
    expect(insideASolid(glass.p, halfOf(glass), radiusOf(glass))).toBeNull();

    release(things, glass.id, [Infinity, NaN, -Infinity], [NaN, Infinity, -Infinity]);
    expect(glass.v.every(Number.isFinite)).toBe(true);
    expect(glass.w.every(Number.isFinite)).toBe(true);
    step(20);
    assertWorldInvariants(world, "after-direct-bad-release");

    // layAt with non-finite coordinates & quaternion
    layAt(things, glass, NaN, Infinity, [NaN, 0, 0, 0]);
    expect(glass.p.every(Number.isFinite)).toBe(true);
    expect(glass.q.every(Number.isFinite)).toBe(true);

    // readKnock, knockAt, pushWith with non-finite inputs
    expect(readKnock(things, "right", [NaN, 1, 0], [0, TABLE.feltY, 0], null, clock.tickHz)).toBeNull();
    const knock = knockAt(things, "right", [NaN, Infinity, -Infinity], NaN);
    expect(knock.at.every(Number.isFinite)).toBe(true);
    expect(Number.isFinite(knock.speed)).toBe(true);
    expect(pushWith(things, [Infinity, TABLE.feltY, 0], [0, TABLE.feltY, NaN], null, clock.tickHz)).toEqual([]);

    // 4. Full system.step with poisoned wrist & hands.more inputs, then recovery
    const lighter = thingById(things, "lighter")!;
    setHand(world, "right", [lighter.p[0], lighter.p[1] + 0.01, lighter.p[2]], lighter.id);
    step(2);
    // Poison wrist & more on tick N
    world.hands.right.wrist = { p: [NaN, Infinity, -Infinity], q: [NaN, NaN, NaN, NaN] };
    world.hands.more = {
      left: { thing: null, v: [0, 0, 0], w: [0, 0, 0] },
      right: { thing: { p: [Infinity, NaN, -Infinity], q: [0, 0, 0, 0] }, v: [Infinity, NaN, -Infinity], w: [Infinity, -Infinity, NaN] },
      knocks: [{ side: "left", at: [NaN, NaN, NaN], speed: Infinity }],
    } as unknown as World["hands"]["more"];
    step(1);
    assertWorldInvariants(world, "poisoned-hand-carry");
    expect(world.things.handWas.right.p.every(Number.isFinite)).toBe(true);

    // Release while poisoned
    world.hands.right.holds = null;
    step(1);
    assertWorldInvariants(world, "poisoned-hand-release");
    expect(world.things.handWas.right.p.every(Number.isFinite)).toBe(true);

    // Restore valid hand and let everything settle cleanly
    delete (world.hands as { more?: unknown }).more;
    setHand(world, "right", [0.2, TABLE.feltY + 0.25, 0.7], null);
    step(120);
    assertWorldInvariants(world, "recovered-after-poison");
  });

  it("resets table prop state cleanly across next hand (hand_ended / deal_started) and new night (system.init)", () => {
    const { world, things, ctx, step } = makeWorld(123);

    // Deal a hand so cards leave the deck.
    const top = deckCards(things).reverse().map(cardOfThing);
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => top[n * SEAT_NAMES.length + s])])) as Parameters<typeof dealHands>[1];
    step(dealHands(things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 5);

    // Scatter props: throw player's fan off the table, throw ranking_card, house_card, and tip glass.You.
    setHand(world, "left", [0, TABLE.feltY + 0.25, 0.45], FAN_ID);
    step(2);
    setHand(world, "left", [0, TABLE.feltY + 0.25, 0.85], null); // throws fan over the floor
    step(1);

    const ranking = thingById(things, "ranking_card")!;
    const house = thingById(things, "house_card")!;
    const glass = thingById(things, "glass.You")!;
    const ashtray = thingById(things, "ashtray")!;
    const lighter = thingById(things, "lighter")!;

    letFly(ranking, [8, 3, 8], [5, 5, 5]);
    letFly(house, [-8, 3, 8], [-5, 5, 5]);
    letFly(glass, [4, 2, 4], [10, 0, 10]);
    letFly(ashtray, [2, 1, -3], [0, 0, 0]);
    letFly(lighter, [-4, 2, -4], [8, 8, 8]);
    step(240);
    assertWorldInvariants(world, "after-mid-hand-chaos");

    // End hand -> gatherCards should return all 52 cards to the deck.
    world.game.happenings = [{ kind: "hand_ended", hand: 1, reason: "showdown" } as never];
    step(1);
    world.game.happenings = [];
    step(360);
    assertWorldInvariants(world, "after-hand-ended-gather");

    const allCards = cardsOf(things);
    expect(allCards.length).toBe(52);
    for (const c of allCards) {
      expect(spotOf(c), `${c.id} back in deck`).toBe("deck");
      expect(c.heldBy).toBeNull();
      expect(c.where).toBe("table");
      expect(c.asleep).toBe(true);
    }

    // Strays configured in shop.alwaysComeBack (ranking_card, house_card, cards, money) must be back on the table.
    expect(ranking.where).toBe("table");
    expect(house.where).toBe("table");

    // Simulate a stale waitingDeal and poisoned hand wrist before starting a new night.
    world.things.waitingDeal = {
      hands: Object.fromEntries(SEAT_NAMES.map((seat) => [seat, [...(hands[seat] ?? [])]])),
      order: [...SEAT_NAMES],
      since: 999,
    };
    world.hands.left.holds = "lighter";
    world.hands.left.wrist = { p: [NaN, NaN, NaN], q: [NaN, NaN, NaN, NaN] };

    system.init(world, ctx);
    expect(world.things.waitingDeal).toBeNull();
    expect(world.things.handWas.left.p.every(Number.isFinite)).toBe(true);
    expect(world.things.handWas.right.p.every(Number.isFinite)).toBe(true);
    expect(cardsOf(world.things).length).toBe(52);
    expect(cardsOf(world.things).every((c) => spotOf(c) === "deck" && c.asleep)).toBe(true);

    const freshGlass = thingById(world.things, "glass.You")!;
    expect(freshGlass.data.tip).not.toBe(true);
    expect(freshGlass.data.fill).toBe(0.5);
    expect(freshGlass.asleep).toBe(true);
    assertWorldInvariants(world, "after-new-night-init");
  });

  it("produces bit-exact identical state across two independent runs of a 300-tick deterministic grab/drop/throw fuzz stream", () => {
    const runFuzz = (seed: number) => {
      const { world, things, ctx, step } = makeWorld(seed);
      const top = deckCards(things).reverse().map(cardOfThing);
      const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => top[n * SEAT_NAMES.length + s])])) as Parameters<typeof dealHands>[1];
      step(dealHands(things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);

      const propIds = AUDIT_PROP_IDS(world);
      const rnd = ctx.random.stream("physics.fuzz.300");
      const between = (a: number, b: number) => a + (b - a) * rnd.next();

      type Action = { side: HandSide; id: string | null; start: number; duration: number; pos: Vec3; v: Vec3 };
      let active: Action | null = null;
      const rest: Record<HandSide, Vec3> = {
        left: [-0.2, TABLE.feltY + 0.25, 0.72],
        right: [0.2, TABLE.feltY + 0.25, 0.72],
      };

      const violations: string[] = [];
      for (let t = 0; t < 300; t++) {
        if (t % 10 === 0) {
          const mode = Math.floor(rnd.next() * 5);
          const side: HandSide = rnd.next() < 0.5 ? "left" : "right";
          const targetId = propIds[Math.floor(rnd.next() * propIds.length)];
          if (mode === 0) {
            // Grab and throw at high/extreme velocity
            const speed = between(4, 30);
            const ang = between(0, Math.PI * 2);
            const vy = between(-10, 8);
            active = {
              side,
              id: targetId,
              start: t,
              duration: 5,
              pos: [between(-0.45, 0.45), between(TABLE.feltY + 0.05, TABLE.feltY + 0.7), between(-0.45, 0.55)],
              v: [Math.cos(ang) * speed, vy, Math.sin(ang) * speed],
            };
          } else if (mode === 1) {
            // High/off-rail drop
            active = {
              side,
              id: targetId,
              start: t,
              duration: 4,
              pos: [between(-0.9, 0.9), between(TABLE.feltY + 0.02, TABLE.feltY + 1.1), between(-0.6, 0.9)],
              v: [0, 0, 0],
            };
          } else if (mode === 2) {
            // Direct extreme slam
            const target = thingById(things, targetId)!;
            if (isFree(target)) {
              target.p = keepOut([between(-0.5, 0.5), TABLE.feltY + between(0.05, 0.6), between(-0.5, 0.5)], halfOf(target), radiusOf(target));
              letFly(target, [between(-40, 40), -between(10, 80), between(-40, 40)], [between(-20, 20), between(-20, 20), between(-20, 20)]);
            }
            active = null;
          } else if (mode === 3) {
            // Empty-hand sweep push over felt
            active = {
              side,
              id: null,
              start: t,
              duration: 7,
              pos: [between(-0.35, 0.35), TABLE.feltY + 0.02, between(0.1, 0.45)],
              v: [between(-0.8, 0.8), 0, -between(0.4, 1.5)],
            };
          } else {
            // Knock on felt
            active = {
              side,
              id: null,
              start: t,
              duration: 6,
              pos: [between(-0.3, 0.3), TABLE.feltY + 0.14, between(-0.3, 0.3)],
              v: [0, -between(1.0, 2.8), 0],
            };
          }
        }

        for (const side of ["left", "right"] as const) {
          if (active && active.side === side) {
            const age = t - active.start;
            if (age < active.duration) {
              const p: Vec3 = [
                active.pos[0] + (active.v[0] * age) / clock.tickHz,
                active.pos[1] + (active.v[1] * age) / clock.tickHz,
                active.pos[2] + (active.v[2] * age) / clock.tickHz,
              ];
              setHand(world, side, p, active.id);
            } else if (age === active.duration) {
              const p: Vec3 = [
                active.pos[0] + (active.v[0] * age) / clock.tickHz,
                active.pos[1] + (active.v[1] * age) / clock.tickHz,
                active.pos[2] + (active.v[2] * age) / clock.tickHz,
              ];
              setHand(world, side, p, null);
            } else {
              setHand(world, side, rest[side], null);
            }
          } else {
            setHand(world, side, rest[side], null);
          }
        }

        step(1);
        scanWorldViolations(world, `fuzz-seed-${seed}-tick-${t}`, violations);
      }

      // Release hands and let the scene settle cleanly.
      setHand(world, "left", rest.left, null);
      setHand(world, "right", rest.right, null);
      step(180);
      scanWorldViolations(world, `fuzz-seed-${seed}-settled`, violations);
      expect(violations, `fuzz-seed-${seed}`).toEqual([]);

      return JSON.stringify(
        world.things.list.map((t) => ({
          id: t.id,
          p: t.p,
          q: t.q,
          v: t.v,
          w: t.w,
          asleep: t.asleep,
          where: t.where,
          heldBy: t.heldBy,
          data: t.data,
        })),
      );
    };

    const runA = runFuzz(2026);
    const runB = runFuzz(2026);
    expect(runA).toBe(runB);

    // Different seed produces a distinct trajectory.
    const runC = runFuzz(2027);
    expect(runC).not.toBe(runA);
  });
});
