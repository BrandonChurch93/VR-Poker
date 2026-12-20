// The shop sees the cut and the flame. Only its handoff of cigar.light
// should start this exchange, irrespective of the later draw at the mouth.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { HandSide, SpokenLine, Thing, Vec3 } from "../../src/core/world";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { mouthOf } from "../../src/scenes/table/peanut";
import { cigarEndsOf } from "../../src/shop/cigar";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

function run() {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world;
  const things = (kind: string) => w.things.list.filter(t => t.kind === kind && t.where !== "away");
  const lines: SpokenLine[] = [], cuts: number[] = [], lights: number[] = [], given: number[] = [];
  let draw: number | null = null;
  function step(n: number) {
    for (let i = 0; i < n; i++) {
      const t = w.tick;
      night.engine.step(1);
      if (night.engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("Unexpected input " + t);
      for (const h of w.things.happened) if (h.what === "activity" && (h.cue === "cigar.cut" || h.cue === "cigar.light")) {
        expect(h.id).toBe(w.shop.cigar!.thing);
        const cut = h.cue === "cigar.cut";
        const tool = cut ? "cigar_cutter" : "lighter";
        expect([w.hands.left.holds, w.hands.right.holds]).toContain(tool);
        expect(w.shop.cigar!.cut).toBe(true);
        if (!cut) {
          expect(w.shop.lighterLit).toBe(true);
          expect(w.shop.cigar!.litTick).toBe(t);
        }
        (cut ? cuts : lights).push(t);
      }
      if (draw === null && w.shop.cigar?.drawTick != null) {
        draw = w.shop.cigar.drawTick;
        expect(draw).toBe(t);
        expect([w.hands.left.holds, w.hands.right.holds]).toContain(w.shop.cigar.thing);
      }
      for (const m of w.hands.moves) if (m.do === "thing" && m.name === "cigar.light") {
        expect(m.happenedTick).toBe(lights[0]);
        given.push(t);
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("C15.")) {
        lines.push({ ...l });
        expect(l.startTick).toBe(t);
        expect(l.notLoaded).not.toBe(true);
        expect(w.talk.speaking.some(s => s.lineId === l.lineId && s.speaker === l.speaker)).toBe(true);
      }
    }
  }
  function until(n: number, done: () => boolean) {
    for (let i = 0; i < n && !done(); i++) step(1);
    expect(done(), "at tick " + w.tick).toBe(true);
  }
  const shop = () => night.set.shop.dispatchedEvents().filter(e => e.event === "cigar.light");
  function verify() {
    expect(draw).not.toBeNull();
    until(3000, () => lines.length >= 3 && w.tick > lines[2].endTick);
    expect(cuts).toHaveLength(1);
    expect(lights).toHaveLength(1);
    expect(cuts[0]).toBeLessThan(lights[0]);
    expect(lights[0]).toBeLessThan(draw!);
    expect(given).toEqual([lights[0] + 1]);
    expect(shop()).toMatchObject([{ raisedTick: given[0], dispatchedTick: lights[0], givenTick: given[0] }]);
    expect(lines.map(l => [l.momentId, l.lineId, l.speaker, l.setOffTick])).toEqual([
      ["C15.m01", "C15.03", "Sal", lights[0]],
      ["C15.m01", "C15.04", "Donnie", lights[0]],
      ["C15.m01", "C15.05", "Sal", lights[0]],
    ]);
    // The last entry is an interruption, not a reply after Donnie stops.
    expect(lines[1].startTick).toBeGreaterThanOrEqual(lines[0].endTick);
    expect(lines[2].startTick).toBeGreaterThan(lines[1].startTick);
    expect(lines[2].startTick).toBeLessThan(lines[1].endTick);
    for (const l of lines) {
      expect(l.startTick).toBeGreaterThanOrEqual(given[0]);
      expect(w.sound.events.filter(e => e.id === l.lineId && e.action === "play" &&
        e.kind === "line" && e.tick === l.startTick && !e.silent)).toHaveLength(1);
    }
    for (const id of ["cigar.cut", "cigar.light"])
      expect(w.sound.events.filter(e => e.id === id && e.action === "play").map(e => e.tick))
        .toEqual(id === "cigar.cut" ? cuts : lights);
  }
  const report = () => console.log(JSON.stringify({ tick: w.tick, cuts, lights, given, draw, shop: shop(),
    held: [w.hands.left.holds, w.hands.right.holds], cigar: w.shop.cigar,
    lines: lines.map(l => [l.lineId, l.speaker, l.momentId, l.setOffTick, l.startTick, l.endTick]) }));
  return { night, w, step, until, things, verify, report };
}

// Finger paths from sound.cigarhands, with neither named presses nor explicit holds.
function fingers({ night, w, things, step }: ReturnType<typeof run>) {
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, [], { fingersOnly: true });
  let reach: { side: HandSide; from: Vec3; to: Vec3; since: number; close?: boolean } | undefined;
  let work = -100, box = true;
  night.setSource({ name: "scripted", at(t, world) {
    const a = hands.at(t, world);
    if (reach) {
      const h = a.hands[reach.side];
      h.wrist = { ...h.wrist, p: lerp3(reach.from, reach.to, Math.min(1, (t - reach.since + 1) / 60)) };
      if (reach.close !== undefined) {
        h.pinch = Number(reach.close);
        h.curl = box ? [0,0,0,0,0] : [h.pinch, h.pinch, h.pinch, h.pinch, h.pinch];
      }
    }
    if (t - work < 60) a.hands.left.pinch = Number(t - work < 40 && Math.floor((t - work) / 10) % 2 === 1);
    for (const side of ["left", "right"] as const) {
      const h = a.hands[side];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    return a;
  } });
  const go = (side: HandSide, to: Vec3, close?: boolean) => {
    reach = { side, from: [...w.hands[side].wrist.p], to, since: w.tick, close };
  };
  const take = (hand: HandSide, thing: string) => {
    hands.add([{ do: "take", hand, thing }]);
    step(150);
    expect(w.hands[hand].holds).toBe(thing);
  };
  step(120);
  expect(things("cigar")).toHaveLength(0);
  // Pinch near the lid without closing the whole fist around the box.
  go("right", add(things("cigar_box")[0].p, [-.12, .14, .04]), false);
  step(60);
  reach!.close = true;
  step(50);
  box = false;
  reach = undefined;
  expect(things("cigar")).toHaveLength(1);
  const cigar = things("cigar")[0];
  take("right", cigar.id);
  take("left", "cigar_cutter");
  const ends = () => cigarEndsOf(w, cigar)!;
  const tool = () => w.hands.more.left.thing!.p;
  go("left", add(w.hands.left.wrist.p, sub(ends().mouth, tool())));
  step(70);
  work = w.tick;
  step(90);
  expect(w.shop.cigar?.cut).toBe(true);
  reach = undefined;
  hands.add([{ do: "drop", hand: "left" }]);
  step(120);
  take("left", "lighter");
  work = w.tick;
  step(90);
  expect(w.shop.lighterLit).toBe(true);
  expect(w.shop.cigar?.lit).toBe(false);
  go("right", add(w.hands.right.wrist.p, sub(add(tool(), [0, .04, 0]), ends().foot)), true);
  step(95);
  expect(w.shop.cigar?.lit).toBe(true);
  expect(w.shop.cigar?.drawTick).toBeNull();
  go("right", add(w.hands.right.wrist.p, sub(mouthOf(w), ends().mouth)), true);
  step(95);
  expect(hands.skipped).toEqual([]);
}

// Use the page projection and the drag-to-look path of hands.mouse-cigar.
function mouse({ night, w, step, until, things }: ReturnType<typeof run>) {
  const v = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16/9),
    aspect: 16/9, ahead: sub(v.aim, v.from) });
  night.setSource(m);
  let x = 0, y = -.2;
  const move = (a: number, b: number, n: number) => {
    const ox = x, oy = y;
    for (let i = 1; i <= n; i++) {
      x = ox + (a - ox) * i/n;
      y = oy + (b - oy) * i/n;
      m.push(w.tick, { type: "move", x, y });
      step(1);
    }
  };
  const press = (type: "up" | "down", n: number) => { m.push(w.tick, { type }); step(n); };
  const key = (what: MouseDo, down: boolean) =>
    m.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0], down });
  const tap = (what: MouseDo, n: number) => { key(what, true); step(2); key(what, false); step(n); };
  const visible = (p: Vec3) => m.screenOf(p)?.every(c => Math.abs(c) < .85);
  function point(p: Vec3, n: number, look = true) {
    for (let j = 0; look && j < 6 && !visible(p); j++) {
      const [a,b] = m.screenOf(p)!;
      const dx = Math.abs(a) > .85 ? Math.sign(a) * .75 : 0;
      const dy = Math.abs(b) > .85 ? Math.sign(b) * .5 : 0;
      for (let k = 0; k < 3; k++) {
        move(-dx/2 + (k-1)*.1, (dy < 0 ? [.95,.9,.8] : dy > 0 ? [0,.1,-.1] : [.9,.95,.8])[k], 20);
        step(5);
        press("down", 2);
        if ((m.save() as { s: { looking: boolean } }).s.looking) {
          move(x + dx, y + dy, 40);
          step(5);
          press("up", 20);
          break;
        }
        press("up", 20);
      }
    }
    const [a,b] = m.screenOf(p)!;
    expect(Math.max(Math.abs(a), Math.abs(b))).toBeLessThanOrEqual(1);
    move(a,b,n);
  }
  const held = (t: Thing) => w.hands.left.holds === t.id || w.hands.right.holds === t.id;
  function take(t: Thing) {
    point(t.p, 24);
    step(10);
    key("lean", true);
    step(60);
    point(t.p, 10, false);
    step(5);
    press("down", 150);
    expect(held(t), t.id).toBe(true);
  }
  function lay(p: Vec3) {
    const off = !visible(p);
    if (off) { tap("switch", 10); press("up", 20); point(p, 0); tap("switch", 10); press("down", 10); }
    point(p, 60, false);
    step(60);
    press("up", 90);
  }
  step(120);
  const cutter = things("cigar_cutter")[0];
  expect(things("cigar")).toHaveLength(0);
  take(cutter);
  key("lean", false);
  lay([0, config.seat.tableHeightM, .4]);
  point(add(things("cigar_box")[0].p, [0, .025, 0]), 24);
  step(10);
  press("down", 1);
  until(300, () => things("cigar").some(held));
  const cigar = things("cigar")[0];
  step(40);
  lay([.2, config.seat.tableHeightM, .35]);
  take(cutter);
  tap("tip", 40);
  expect(w.shop.cigar?.cut).toBe(false);
  point(cigar.p, 40);
  step(60);
  key("tip", true);
  until(60, () => !!w.shop.cigar?.cut);
  key("tip", false);
  step(30);
  key("lean", false);
  press("up", 90);
  const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM/2 + .3];
  take(things("lighter").filter(t => t.where === "table").sort((a,b) => dist(a.p, eye) - dist(b.p, eye))[0]);
  tap("tip", 40);
  expect(w.shop.lighterLit).toBe(true);
  expect(w.shop.cigar?.lit).toBe(false);
  point(cigar.p, 40);
  until(120, () => !!w.shop.cigar?.lit);
  step(60);
  key("lean", false);
  press("up", 90);
  take(cigar);
  key("lean", false);
  expect(w.shop.cigar?.drawTick).toBeNull();
  tap("turn", 0);
  until(180, () => w.shop.cigar?.drawTick != null);
}

it.each([{ name: "finger samples", play: fingers }, { name: "mouse", play: mouse }])(
  "$name: C15 follows lighting the cut cigar, with a real first draw", ({ play }) => {
    const r = run();
    try {
      play(r);
      r.verify();
    } finally {
      r.report();
    }
  });
