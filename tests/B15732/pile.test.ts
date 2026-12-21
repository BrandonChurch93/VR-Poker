// B15732: a player's own pile is not pot.take. Exercise the actual grip and
// sound readers, not a night or the renderer. No audio is decoded here.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, noTurn, type Ctx, type Thing, type Vec3 } from "../../src/core/world";
import { sayTaken } from "../../src/scenes/table/acts";
import { makeMoney } from "../../src/scenes/table/money";
import { hold, release } from "../../src/scenes/table/queries";
import { useBook } from "../../src/sound/log";
import { bookFromManifest, readManifest } from "../../src/sound/manifest";
import { stepActivities, stepTaken } from "../../src/sound/things";

const id = "money.handle";
const clock = clockNumbers();
const gap = Math.round(clock.tickHz * 0.5);
const manifest = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest;
beforeAll(() => {
  expect(manifest.items[id]?.kind).toBe("sound");
  expect(manifest.items[id]?.pieces).toHaveLength(3);
  useBook(bookFromManifest(manifest));
});
afterAll(() => useBook(null));

function table() {
  const w = emptyWorld(config, 15732);
  const ctx: Ctx = { config, clock, random: createRandom(15732) };
  const t = w.things;
  makeMoney(t, "You", 2, 1);
  makeMoney(t, "Vince", 1, 0);
  const get = (key: string) => t.list.find(x => x.id === key)!;
  const a = get("stack.You.0"), b = get("stack.You.1");
  const hear = () => {
    // As in src/sound/system.ts: the physical state first, the receipts second.
    stepTaken(w, ctx);
    stepActivities(w, ctx);
    t.happened.length = 0;
    w.tick++;
  };
  const wait = (n: number) => { for (let i = 0; i < n; i++) hear(); };
  const lift = (x: Thing, side: "left" | "right"): Vec3 => {
    expect(hold(t, x.id, side, { p: [x.p[0], x.p[1] + 0.06, x.p[2]], q: noTurn() })).toBe(true);
    expect([x.where, x.heldBy, x.data.path]).toEqual(["hand", side, false]);
    sayTaken(t, x.id, w.tick);
    return [x.p[0], x.p[1], x.p[2]];
  };
  const drop = (x: Thing) => {
    release(t, x.id, [0, 0, 0]);
    expect(x.heldBy).toBeNull();
  };
  const heard = () => w.sound.events.filter(e => e.id === id && e.action === "play").map(e => {
    expect(e.kind).toBe("sound");
    expect(e.source).toBeNull();
    expect(e.gain).toBeGreaterThan(0);
    expect([0, 1, 2]).toContain(e.take);
    return [e.tick, e.at];
  });
  hear();
  expect(heard()).toEqual([]);
  return { w, a, b, lift, drop, hear, wait, heard, get };
}

for (const side of ["left", "right"] as const) {
  it(side + ": one placed row on actual pile lift, quiet while held, new row on regrip", () => {
    const { w, a, lift, drop, hear, wait, heard } = table();
    const first = [w.tick, lift(a, side)];
    expect(w.things.happened).toEqual([]);
    wait(gap + 2);
    drop(a);
    hear();
    const second = [w.tick, lift(a, side)];
    hear();
    expect(heard()).toEqual([first, second]);
  });
}

it("two hand lifts together coalesce, with no late second hit", () => {
  const { w, a, b, lift, wait, heard } = table();
  const tick = w.tick;
  const left = lift(a, "left"), right = lift(b, "right");
  wait(gap + 2);
  expect(heard()).toHaveLength(1);
  expect([[tick, left], [tick, right]]).toContainEqual(heard()[0]);
});

it("a regrip just inside half a second is consumed, never deferred", () => {
  const { w, a, lift, drop, hear, wait, heard } = table();
  const first = [w.tick, lift(a, "left")];
  hear();
  drop(a);
  wait(gap - 2);
  lift(a, "right");
  wait(gap + 2);
  expect(heard()).toEqual([first]);
});

it("the pot receipt retains its own place even with a simultaneous pile lift", () => {
  const { w, a, b, lift, wait, heard } = table();
  b.owner = null;
  b.data.spot = "pot";
  lift(a, "left");
  const pot = [w.tick, lift(b, "right")];
  expect(w.things.happened).toMatchObject([{ what: "activity", cue: "pot.take", id: b.id }]);
  wait(gap + 2);
  expect(heard()).toEqual([pot]);
});

it("pot alone plays once; becoming the player's stack in the same grip is not a lift", () => {
  const { w, a, lift, wait, heard } = table();
  a.owner = null;
  a.data.spot = "pot";
  const pot = [w.tick, lift(a, "left")];
  wait(gap + 1);
  a.owner = "You";
  a.data.spot = "pile";
  wait(gap + 1);
  expect(heard()).toEqual([pot]);
});

it("a hand claim without physical grip, a roll, foreign stack and path are silent", () => {
  const { w, a, b, get, lift, drop, wait, hear, heard } = table();
  w.hands.left.holds = a.id; // a lent or queued hand alone has not taken the thing
  hear();
  w.hands.left.holds = null;
  const roll = get("roll.You.0");
  lift(roll, "left");
  hear();
  drop(roll);
  const foreign = get("stack.Vince.0");
  // Negative controls for transient state, not a request to take a man's pile.
  foreign.heldBy = "right";
  foreign.where = "hand";
  b.heldBy = "left";
  b.where = "hand";
  b.data.path = true;
  wait(gap + 1);
  expect(heard()).toEqual([]);
});
