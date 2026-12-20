// Kit 13 §7. Two genuine floor returns and the same deal without a throw. No game press,
// forced hold or path edit. Read the seated skeleton only (no renderer, canvas or images).
import { createHash } from "node:crypto";
import { Vector3, type Object3D } from "three";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { BAR_MM, seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { stepPaths } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { comeBack } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const pos = (bone: Object3D) => bone.getWorldPosition(new Vector3());
const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
beforeAll(async () => { console.log((await readTheList()).said); }, 60_000);

function session() {
  const n = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const controls = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (t, world) => controls.at(t, world) } as InputSource);
  return { n, controls, w: n.engine.world };
}

function play(side: "left" | "right" | null, rig?: SeatedMen) {
  const { n, controls, w } = session();
  const man = side === "left" ? "Vince" : "Donnie";
  const body = rig?.men[man], wrist = rig?.bones[man].R, pad = body?.root.getObjectByName("index_3_R");
  const schedule: unknown[] = [], trace: unknown[] = [], changes: unknown[] = [];
  let first = -1, released = -1, taken = -1, landed = -1, id = "", held = false;
  let firstReach = -1, firstLook = -1, moves = 0, last = "", minGap = Infinity;
  let previous: Vector3 | undefined, worst = 0, worstAt = -1, seek: { world: World; at: Vector3 } | undefined;
  for (let i = 0; i < 1700; i++) {
    n.engine.step(1);
    const t = w.tick, v = w.game.view;
    if (!id && v?.stage === "before_draw" && v.potDollars > 0 &&
      w.things.list.filter(o => o.kind === "card" && o.owner === "You" && o.asleep && o.data.spot === "row" && !o.data.path).length === 5) {
      const pile = moneyOf(w.things, "You").filter(o => o.kind === "stack" && o.where === "table" && o.asleep && !o.data.path);
      if (!pile.length) continue;
      first = t;
      id = pile.reduce((a, b) => b.p[1] > a.p[1] ? b : a).id;
      if (side) controls.add([{ do: "take", hand: side, thing: id },
        { do: "toss", hand: side, toward: [side === "left" ? -1.4 : 1.4, 1.1] }, { do: "rest", hand: side }]);
    }
    if (!id) continue;
    const piece = w.things.list.find(o => o.id === id)!;
    if (side && piece.heldBy === side) held = true;
    else if (held && released < 0) released = t;
    for (const e of w.things.happened) if (e.id === id && e.what === "came_back") {
      expect(e.on).toBe(man);
      taken = t;
    }
    if (taken > 0 && landed < 0 && piece.asleep && piece.where === "table" && !piece.heldBy && !piece.data.path) landed = t;
    const s = w.men[man];
    schedule.push([v?.stage, v?.potDollars, v?.seats.You.dollars,
      ...[w.men.Sal, w.men.Vince, w.men.Donnie].map(a => [a.action, a.actionSince, a.variant, a.lineId, a.busyUntil])]);
    if (!side) {
      if (Object.values(w.men).some(m => Object.hasOwn(m, "handback"))) throw Error("phantom return");
      continue;
    }
    if (!held || released < 0 || (landed > 0 && t > landed + 80)) continue;
    const p = linePoseAt(w, man, t, k);
    const reaches = p?.id === "handback";
    if (reaches) {
      if (firstReach < 0) firstReach = t;
      moves++;
      if (s.action !== "idle" || s.lineId || s.gesture && !s.gesture.done) throw Error("return cut " + s.action + " at " + t);
      if (s.lookAt === id && firstLook < 0 && new Vector3(...s.lookPoint).distanceTo(new Vector3(...piece.p)) < 0.01) firstLook = t;
    }
    const phase = [piece.where, s.action, s.lineId, s.lookAt, v?.turn, w.game.pending?.actor, p?.id];
    if (String(phase) !== last) { last = String(phase); changes.push([t, ...phase]); }
    trace.push([piece.where, piece.p.slice(), s.handR, s.lookAt, s.lookPoint, p?.id, p?.R.share]);
    if (body && wrist && pad) {
      body.drawAt(w, t);
      const now = pos(wrist);
      const mm = previous ? previous.distanceTo(now) * 1000 : 0;
      if (mm > worst) { worst = mm; worstAt = t; }
      previous = now;
      if (piece.where === "man") {
        const d = pos(pad).distanceTo(new Vector3(...piece.p));
        if (d < minGap) { minGap = d; if (reaches) seek = { world: structuredClone(w), at: now }; }
      }
    }
  }
  const random = ["sal","vince","donnie"].flatMap(m => ["look","business"].map(label => n.engine.ctx.random.stream(m + "." + label).save()));
  const result = { side, id, first, released, taken, landed, firstReach, firstLook, moves, minGap, worst, worstAt,
    schedule: hash(schedule), random: hash(random), trace: hash(trace), changes };
  console.log("HANDBACK", JSON.stringify(result));
  if (seek && body && wrist) {
    const restored = JSON.parse(JSON.stringify(seek.world)) as World;
    const frozen = hash(restored.men[man]);
    expect(linePoseAt(restored, man, restored.tick, k)?.id).toBe("handback");
    body.drawAt(restored, restored.tick);
    expect(pos(wrist).distanceTo(seek.at)).toBeLessThan(0.00001);
    expect(hash(restored.men[man])).toBe(frozen);
    for (const action of ["sip", "deal", "push a bet", "answer", "take money"]) {
      restored.men[man].action = action;
      expect(linePoseAt(restored, man, restored.tick, k)?.id).not.toBe("handback");
    }
    restored.men[man].action = "idle";
    restored.men[man].carried.push({ what: "glass", hand: "R", from: [0, 1, 0] });
    expect(linePoseAt(restored, man, restored.tick, k)?.id).not.toBe("handback");
    restored.men[man].carried.pop();
    const piece = restored.things.list.find(o => o.id === id)!;
    piece.heldBy = "right";
    expect(linePoseAt(restored, man, restored.tick, k)?.id).not.toBe("handback");
    piece.heldBy = null;
    piece.data.pathT0 = restored.tick;
    expect(linePoseAt(restored, man, restored.tick, k)?.id).not.toBe("handback");
    const puppet = n.engine.systems.find(system => system.name === man.toLowerCase())!;
    puppet.step(restored, stillInputs(restored.tick, config), restored.tick, n.engine.ctx);
    expect(Object.hasOwn(restored.men[man], "handback")).toBe(false);
    puppet.init(seek.world, n.engine.ctx);
    expect(Object.hasOwn(seek.world.men[man], "handback")).toBe(false);
  }
  expect(Object.hasOwn(w.men[man], "handback")).toBe(false);
  return result;
}

it("hands an actual stray back, steps clear for poker and never borrows the other man's turn", async () => {
  const quiet = play(null);
  const rig = await seatThree("rough", false);
  try {
    const runs = [play("left", rig), play("right", rig)];
    for (const row of runs) {
      expect(row.taken).toBeGreaterThan(row.released);
      expect(row.landed - row.taken).toBe(config.clock.tickHz * config.shop.returnSeconds);
      expect(row.schedule).toBe(quiet.schedule);
      expect(row.moves).toBeGreaterThan(0);
      expect(row.firstLook).toBeGreaterThanOrEqual(row.taken);
      expect(row.minGap).toBeLessThan(0.015);
      expect(row.worst).toBeLessThanOrEqual(BAR_MM);
    }
    for (const row of runs) {
      // Moving the player's hands can itself draw a look. Compare identical inputs.
      const replay = play(row.side);
      expect([replay.trace, replay.random]).toEqual([row.trace, row.random]);
    }
  } finally { rig.leave(); }
}, 180_000);

// Use the table's actual path setter for simultaneous, explicitly attributed returns.
// Only the two men and the paths step here; there is no new player input or purchase.
it("shares one reach for two strays at the same hand, not across seats; guards and speech win immediately", () => {
  const { n, w } = session();
  n.engine.step(1184 - w.tick); // quiet moment just before the left-hand control's floor return
  const { ctx, systems } = n.engine;
  const men = systems.filter(sys => sys.name === "vince" || sys.name === "donnie");
  const step = (world: World) => {
    stepPaths(world.things, world.tick);
    for (const man of men) man.step(world, stillInputs(world.tick, config), world.tick, ctx);
    world.things.happened.length = 0;
    world.tick++;
  };
  const pose = (world: World, man: "Vince" | "Donnie") => linePoseAt(world, man, world.tick, k);
  for (const kind of ["ranking_card", "house_card", "card", "keys"]) {
    const world = structuredClone(w);
    const a = world.things.list.find(o => o.kind === kind && (kind !== "card" || o.owner === "You"))!;
    const others = moneyOf(world.things, "You").filter(o => o.kind === "stack" && !o.data.path);
    expect(comeBack(world.things, a, world.tick, ctx.clock, "Vince")).toBe(true);
    expect(comeBack(world.things, others[0]!, world.tick, ctx.clock, "Vince")).toBe(true);
    expect(comeBack(world.things, others[1]!, world.tick, ctx.clock, "Donnie")).toBe(true);
    for (let i = 0; i < k; i++) step(world);
    expect(pose(world, "Vince")?.id).toBe("handback");
    expect(world.men.Vince.lookAt).toBe(a.id);
    expect(pose(world, "Donnie")?.id).toBe("handback");
    expect(world.men.Donnie.lookAt).toBe(others[1]!.id);
    expect(Object.hasOwn(world.men.Sal, "handback")).toBe(false);
    const v = world.men.Vince;
    v.gesture = { id: "H1.05", cue: world.tick, until: world.tick + 50 };
    world.men.Donnie.lineId = "A6.08";
    for (const man of ["Vince", "Donnie"] as const) expect(pose(world, man)?.id).not.toBe("handback");
    step(world);
    for (const man of ["Vince", "Donnie"] as const) expect(Object.hasOwn(world.men[man], "handback")).toBe(false);
  }
}, 30_000);

it("lets the dealer finish his turn before reaching, then frees his hand ahead of the next turn", async () => {
  const { n, w } = session();
  n.engine.step(1184 - w.tick);
  const sal = n.engine.systems.find(sys => sys.name === "sal")!;
  const piece = w.things.list.find(o => o.kind === "keys")!;
  expect(w.men.Sal.action).toBe("turn to a man");
  expect(comeBack(w.things, piece, w.tick, n.engine.ctx.clock, "Sal")).toBe(true);
  const rig = await seatThree("rough", false);
  let moves = 0, worst = 0, before: Vector3 | undefined;
  try {
    while (w.tick < 1284) {
      stepPaths(w.things, w.tick);
      sal.step(w, stillInputs(w.tick, config), w.tick, n.engine.ctx);
      w.things.happened.length = 0;
      w.tick++;
      const reach = linePoseAt(w, "Sal", w.tick, k)?.id === "handback";
      if (reach) {
        moves++;
        expect(w.men.Sal.action).toBe("idle");
        expect(w.tick).toBeLessThan(w.game.nextStepTick!);
      }
      rig.men.Sal.drawAt(w, w.tick);
      const p = pos(rig.bones.Sal.R);
      if (before) worst = Math.max(worst, 1000 * p.distanceTo(before));
      before = p;
    }
    console.log("DEALER", { moves, worst });
    expect(moves).toBeGreaterThan(0);
    expect(worst).toBeLessThanOrEqual(BAR_MM);
    expect(Object.hasOwn(w.men.Sal, "handback")).toBe(false);
  } finally { rig.leave(); }
}, 30_000);
