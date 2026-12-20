import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";

afterEach(() => { vi.restoreAllMocks(); });

// Replay at the settled hand boundary, not a claim about seated headset reach.
// Both paid pairs use the real switch, drawn-head zones, effects and world sound rows.
const rig = () => {
  const w = emptyWorld(config, 1987), system = shopSystem({ config });
  const ctx = { config, random: createRandom(1987), clock: clockNumbers() };
  system.init(w, ctx);
  const shop = system.engine();
  const actions = vi.spyOn(shop, "useItem");
  const sequence = (side: HandSide) => actions.mock.calls.flatMap(([use, held]) =>
    use.item === "clippers" && held?.uid === pair[side].id ? [use.kind === "cut" ? use.zone : use.kind] : []);
  const before = shop.availableDollars;
  for (let n = 0; n < 2; n++) {
    shop.buyDirect("clippers");
    shop.advanceTicks(10 * config.clock.tickHz);
  }
  expect(shop.availableDollars).toBe(before - 60);
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual([["bought.1", "clippers"], ["bought.2", "clippers"]]);
  const sides = ["left", "right"] as const;
  const tool = (side: HandSide) => {
    const id = w.shop.bought[side === "left" ? 0 : 1].uid;
    const t = makeThing(w.things, "clippers", [side === "left" ? -.3 : .3, .92, .3], { id, owner: "You", data: { bought: id } });
    t.where = "hand";
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    return t;
  };
  const pair = { left: tool("left"), right: tool("right") };
  const head = (man: "Sal" | "Vince", p: Vec3) => {
    w.men[man].head = p;
    w.men[man].headDrawn = { p, q: [0, 0, 0, 1], halfM: [.1643, .2429, .1821], radiusM: .1643 };
  };
  head("Sal", [-.4, 1.3, -.25]);
  head("Vince", [.4, 1.3, -.25]);
  const at = (side: HandSide, where: "hair" | "skin" | "away") => {
    const t = pair[side];
    t.p = where === "away" ? [side === "left" ? -.3 : .3, .92, .3] :
      where === "skin" ? [side === "left" ? -.4 : .4, 1.3, -.04] :
      side === "left" ? [-.535, 1.36, -.395] : [.4, 1.56, -.25];
    w.hands.more[side].thing = { p: t.p, q: t.q };
    w.hands.more[side].real.p = [...t.p];
  };
  const drop = (side: HandSide) => {
    const t = pair[side];
    t.where = "air";
    t.heldBy = null;
    w.hands[side].holds = null;
    w.hands.more[side].thing = null;
  };
  const step = (...pinched: HandSide[]) => {
    const input = stillInputs(w.tick, config);
    for (const side of sides) {
      input.hands[side].pinch = pinched.includes(side) ? 1 : 0;
      input.hands[side].tracked = w.hands[side].tracked;
    }
    system.step(w, input, w.tick, ctx);
    return w.tick++;
  };
  const rows = (id: string) => w.sound.events.filter(s => s.id === id);
  const voices = (running: boolean, cutting: boolean) => {
    for (const [id, on] of [["clip.buzz", running], ["clip.cut", cutting]] as const) {
      const actual = rows(id).map(s => [s.action, s.key, s.loop]);
      const want = on ? [["play", id, true]] : [["play", id, true], ["stop", id, false]];
      expect(actual, id).toEqual(want);
    }
    expect(shop.recovery.room.clippersRunning).toBe(running);
    expect(shop.recovery.room.clippersCutting).toBe(cutting);
  };
  const both = () => {
    for (const s of sides) at(s, "hair");
    const start = step("left", "right");
    step();
    expect(w.shop.hair).toMatchObject({ salSidesCut: true, vinceHairCut: true });
    expect(sequence("left")).toEqual(["switch_on", "sides"]);
    expect(sequence("right")).toEqual(["switch_on", "hair"]);
    expect(rows("clip.on").map(s => s.tick)).toEqual([start, start]);
    for (const id of ["clip.buzz", "clip.cut"]) expect(rows(id).map(s => s.tick)).toEqual([start]);
    voices(true, true);
  };
  for (const s of sides) at(s, "away");
  step();
  const lose = (side: HandSide) => {
    // hands/system.ts releases the held thing before the shop reads a lost hand.
    w.hands[side].tracked = false;
    drop(side);
  };
  const nextNight = () => {
    drop("left");
    drop("right");
    w.game.over = false;
    w.game.happenings = [{ kind: "night_started", tick: w.tick, hand: 0, seed: 1987, nightNumber: 2,
      lastNightBust: false, startDollars: before }];
    step();
    w.game.happenings = [];
    step();
    expect(w.shop.hair).toMatchObject({ salSidesCut: false, vinceHairCut: false });
    expect(w.shop.bought).toEqual([]);
  };
  const endNight = () => {
    w.game.over = true;
    const end = step();
    step();
    for (const id of ["clip.buzz", "clip.cut"]) {
      expect(rows(id).at(-1)?.tick).toBe(end);
      expect(shop.sounds.filter(s => s.id === id && s.action === "stop").map(s => s.cause)).toEqual(["night ended"]);
    }
  };
  return { at, drop, step, rows, voices, both, nextNight, sequence, lose, endNight };
};

for (const side of ["left", "right"] as const) {
  const other = side === "left" ? "right" : "left";
  it(`tracking loss on ${side} and then the other hand leaves neither a phantom buzz nor a click`, () => {
    const r = rig();
    r.both();
    r.lose(side);
    r.step(side);
    r.voices(true, true);
    r.lose(other);
    const end = r.step("left", "right");
    r.step();
    r.voices(false, false);
    for (const id of ["clip.buzz", "clip.cut"]) expect(r.rows(id).at(-1)?.tick).toBe(end);
    for (const s of [side, other] as const) expect(r.sequence(s).at(-1)).toBe("let_go");
    expect(r.rows("clip.off")).toHaveLength(0);
    expect(r.rows("clip.on")).toHaveLength(2);
  });
  for (const how of ["drop", "toggle"] as const) it(`${how} ${side}: the other paid pair keeps cutting, then buzzes on skin`, () => {
    const r = rig();
    r.both();
    if (how === "drop") r.drop(side);
    const change = how === "drop" ? r.step() : r.step(side);
    r.voices(true, true);
    expect(r.sequence(side).at(-1)).toBe(how === "toggle" ? "switch_off" : "let_go");
    expect(r.rows("clip.off").map(s => s.tick)).toEqual(how === "toggle" ? [change] : []);
    r.at(other, "skin");
    const skin = r.step();
    r.voices(true, false);
    expect(r.rows("clip.cut").at(-1)?.tick).toBe(skin);
    expect(r.sequence(other).at(-1)).toBe("left_hair");
    r.drop(other);
    const end = r.step();
    r.voices(false, false);
    expect(r.rows("clip.buzz").at(-1)?.tick).toBe(end);
    expect(r.rows("clip.off")).toHaveLength(how === "toggle" ? 1 : 0);
  });
  it(`leaving hair on the ${side} does not end the other cut`, () => {
    const r = rig();
    r.both();
    r.at(side, "skin");
    r.step();
    r.voices(true, true);
    r.at(other, "away");
    r.step();
    r.voices(true, false);
    r.step("left", "right");
    r.voices(false, false);
    expect(r.rows("clip.off")).toHaveLength(2);
  });
  it(`switch from ${side} to the other cutting pair on the same tick without restarting either loop`, () => {
    const r = rig();
    r.at(side, "hair");
    const start = r.step(side);
    r.step();
    r.voices(true, true);
    r.at(other, "hair");
    const change = r.step("left", "right");
    r.voices(true, true);
    expect(r.rows("clip.on").map(s => s.tick)).toEqual([start, change]);
    expect(r.rows("clip.off").map(s => s.tick)).toEqual([change]);
    expect(r.sequence(side)).toEqual(["switch_on", side === "left" ? "sides" : "hair", "switch_off"]);
    expect(r.sequence(other)).toEqual(["switch_on", other === "left" ? "sides" : "hair"]);
    r.drop(other);
    r.step();
    r.voices(false, false);
  });
  it(`a fresh switch-on over already cut hair on the ${side} cannot inherit the other cut`, () => {
    const r = rig();
    r.both();
    const off = r.step(side);
    r.step();
    r.voices(true, true);
    const on = r.step(side);
    r.voices(true, true);
    expect(r.rows("clip.off").map(s => s.tick)).toEqual([off]);
    expect(r.rows("clip.on")).toHaveLength(3);
    expect(r.rows("clip.on").at(-1)?.tick).toBe(on);
    r.drop(other);
    const end = r.step();
    r.voices(true, false);
    expect(r.rows("clip.cut").at(-1)?.tick).toBe(end);
    r.drop(side);
    r.step();
    r.voices(false, false);
  });
}

it("both dropped together stop once without clicks", () => {
  const r = rig();
  r.both();
  r.drop("left");
  r.drop("right");
  r.step();
  r.step();
  r.voices(false, false);
  expect(r.rows("clip.off")).toHaveLength(0);
});

it("new night ends both shared voices once", () => {
  const r = rig();
  r.both();
  r.nextNight();
  r.voices(false, false);
});

it("a still-held survivor stops at night end, not again on the next tick or the next night", () => {
  const r = rig();
  r.both();
  r.drop("right");
  r.step();
  r.voices(true, true);
  r.endNight();
  r.voices(false, false);
  r.nextNight();
  r.voices(false, false);
  expect(r.rows("clip.off")).toHaveLength(0);
});
