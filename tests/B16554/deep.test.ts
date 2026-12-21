import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import type { Quat, SoundEvent, Thing, Vec3 } from "../../src/core/world";
import { add, lerp3, norm, qAxis, qMul, rot, scale, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { litresOf, mouthPointOf, rimOf } from "../../src/scenes/table/pour";
import { handsPress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import { POUR, POUR_KEY } from "../../src/sound/things";

const spare = "bought.1", id = "bought.2", source = "thing:" + id;
const hz = clockNumbers().tickHz, hold = Math.round(POUR.holdSeconds * hz);
const ml = (b: Thing) => 1000 * (litresOf(b.kind) * Number(b.data.fill) + Number(b.data.neck ?? 0));

// Real engine log, not a synthetic emitter or a Web Audio recording.
// Use whiskey-source's two grips and B15689's sustained wrist tilt.
it("live: a flowing purchase taken by Vince ends once, never starts from his custody or the idle spare", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, keys = pokerKeys(), hands = scriptedHands(config, tablePort, n.engine.ctx.random);
  const thing = (uid: string) => w.things.list.find(t => t.id === uid)!;
  const presses: string[] = [], paid: string[] = [];
  const audio: SoundEvent[] = [], flow: number[] = [], freeFlow: number[] = [];
  const cues: { tick: number; cue: string; at: unknown; on: unknown }[] = [];
  let tilt: { from: number; to: Vec3 } | undefined;
  let deepen: { axis: Vec3; wrist: Quat; remaining: number } | undefined;
  let aim: { p: Vec3; q: Quat; share: number } | undefined;
  n.setSource({ name: "scripted", at(tick, world) {
    const frame = hands.at(tick, world), h = frame.hands.left;
    frame.presses.push(...presses.splice(0));
    if (tilt) {
      const k = tick - tilt.from, { p, q } = h.wrist;
      h.wrist = { p: lerp3(p, tilt.to, Math.min(1, (k + 1) / 40)),
        q: k < 100 ? q : qMul(q, qAxis(rot(q, [0, 0, -1]), 2 * Math.PI / 3)) };
      if (k >= 110) {
        // Deepen the same lean in room space, at 75 degrees/second.
        if (!deepen) {
          const up = rot(thing(id).q, [0, 1, 0]);
          const angle = Math.acos(Math.max(-1, Math.min(1, up[1])));
          deepen = { axis: norm([up[2], 0, -up[0]]), wrist: [...world.hands.left.wrist.q],
            remaining: Math.max(0, 80 * Math.PI / 180 - angle) };
        }
        const turn = Math.min(deepen.remaining, (k - 109) * 1.25 * Math.PI / 180);
        h.wrist.q = qMul(qAxis(deepen.axis, turn), deepen.wrist);
      }
    } else if (aim) {
      // As in sound.realhands, guide the wrist, never the vessel or its liquid.
      const rim = rimOf(thing("glass.You"));
      const d = sub([rim[0], rim[1] + .4 - .3 * aim.share, rim[2]], mouthPointOf(thing(id)));
      aim.p = add(aim.p, scale(d, Math.min(1, .02 / Math.max(1e-9, Math.hypot(...d)))));
      h.wrist = { p: [...aim.p], q: qMul(qAxis([0, 0, 1], -95 * Math.PI / 180 * aim.share), aim.q) };
      h.pinch = 1;
      h.curl = [1, 1, 1, 1, 1];
    }
    return frame;
  } });
  let taken = -1, away = -1, ended = -1, back = -1, watched = 0, guard = false;
  let lastState = "", cursor = 0, frozen = -1, custody = 0;
  const log = (what: string, data: unknown) => console.log(JSON.stringify({ t: w.tick - 1, what, data }));
  const step = () => {
    const t = w.tick;
    n.engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") paid.push(e.what);
      if (e.kind === "hand_ended") ended = t;
      if (["hand_ended", "pot_pushed", "money_spent", "move_refused"].includes(e.kind) ||
          (e.kind === "move" && e.seat === "You")) log("game", e);
    }
    for (; cursor < w.sound.events.length; cursor++) {
      const row = w.sound.events[cursor]!;
      if (/^(pour\.|liquid\.|bottle\.smash|glass\.smash)/.test(row.id)) {
        log("sound", row);
        audio.push(row);
      }
    }
    if (!guard) return;
    const b = thing(id), a = thing(spare);
    if (w.hands.right.holds !== spare || a.heldBy !== "right" || a.data.pourTick === t)
      throw Error("precondition: spare not held idle at " + t);
    watched++;
    const running = b.data.pourTick === t, held = b.heldBy === "left" && w.hands.left.holds === id;
    if (running) (held ? flow : freeFlow).push(t);
    const state = [b.where, b.heldBy, running, b.asleep, !!b.data.broken].join("/");
    if (state !== lastState) {
      log(state, { p: b.p, ml: ml(b), neck: b.data.neck, pourTick: b.data.pourTick, spare: ml(a) });
      lastState = state;
    }
    for (const e of w.things.happened) if (e.what === "activity" && e.id === id && e.cue?.startsWith("pour.")) {
      cues.push({ tick: t, cue: e.cue, at: e.at, on: e.on });
      log("table", e);
    }
    if (w.shop.taken?.length) {
      log("take", { taken: w.shop.taken, kept: w.shop.kept, held, running, neck: b.data.neck, ml: ml(b) });
      expect(w.shop.taken).toEqual([id]);
      expect(taken).toBe(-1);
      taken = t;
      frozen = ml(b);
      expect(held && running && Number(b.data.neck) > 0, "NOT TRIGGERED: no held stream at confiscation").toBe(true);
    }
    if (b.where === "away") {
      if (away < 0) away = t;
      if (running || ml(b) !== frozen) throw Error("physical flow in custody at " + t);
      custody++;
    }
    const rows = (w.shop as { back?: { id: string }[] }).back;
    if (rows?.some(r => r.id === id)) {
      back = t;
      log("return", rows);
    }
  };
  const wait = (count: number) => { for (let i = 0; i < count; i++) step(); };
  const through = (done: () => boolean, max: number, label: string) => {
    for (let i = 0; i < max && !done(); i++) step();
    expect(done(), "NOT TRIGGERED: " + label + " at " + w.tick + " " + JSON.stringify(w.game.pending)).toBe(true);
  };
  wait(30);
  for (const uid of [spare, id]) {
    presses.push("shop.buy:whiskey_bottle");
    through(() => w.shop.bought.some(r => r.uid === uid), 2400, uid);
    log("served", [uid, thing(uid).kind, ml(thing(uid))]);
  }
  expect(paid).toEqual(["whiskey_bottle", "whiskey_bottle"]);
  wait(60);
  hands.add([{ do: "take", hand: "right", thing: spare }]);
  wait(150);
  guard = true;
  presses.push(handsPress({ kind: "fist", man: "Vince" }));
  hands.add([{ do: "take", hand: "left", thing: id }]);
  wait(150);
  expect([w.shop.temper.Vince, w.hands.left.holds], "setup before tilt").toEqual([2, id]);
  const mid = w.men.Vince.headDrawn!.p;
  tilt = { from: w.tick, to: add(mid, scale(norm(sub(w.hands.head.p, mid)), .25)) };
  through(() => taken >= 0, 1050, "Vince taking bottle");
  tilt = undefined;
  wait(3);
  expect(w.shop.kept).toMatchObject([{ id, man: "Vince", away: true }]);
  hands.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
  wait(120);
  const loops = () => audio.filter(r => r.id === POUR_KEY || r.id === "pour.end")
    .map(r => [r.tick, r.action, r.id, r.action === "stop" ? r.key : r.source]);
  const run = (start: number, last: number) => [
    [start, "play", POUR_KEY, source], [last + hold, "stop", POUR_KEY, POUR_KEY],
    [last + hold, "play", "pour.end", source],
  ];
  const expected = run(flow[0]!, taken);
  log("first", { hz, hold, taken, away, flow, loops: loops() });
  expect(away).toBe(taken + 1);
  expect(flow.at(-1)).toBe(taken);
  expect(loops()).toEqual(expected);
  expect(audio.find(r => r.action === "stop" && r.id === POUR_KEY)?.fadeTicks).toBe(Math.round(hz * POUR.fadeSeconds));
  expect(audio.filter(r => r.id === "liquid.poured").map(r => r.source)).toEqual(["Vince"]);
  const key = (what: string, code: string) => {
    through(() => w.game.pending?.actor === "You" && w.game.pending.what === what, 5000, what);
    const p = keys.press(w, code);
    if (!p) throw Error("no live shortcut for " + what);
    presses.push(p);
    step();
  };
  key("ante", "a");
  key("turn", "x");
  through(() => back >= 0, 8000, "hand end and return");
  expect(ended).toBeGreaterThan(taken);
  expect(back).toBeGreaterThanOrEqual(ended);
  const b = thing(id);
  wait(1);
  for (let k = 0; k < 1600 && !b.asleep && !b.data.broken; k++) step();
  wait(hold + 1);
  log("custody and free return", { watched, custody, taken, ended, back, freeFlow, where: b.where, ml: ml(b), loops: loops() });
  expect(loops(), "ghost while kept or unheld").toEqual(expected);
  expect(audio.filter(r => r.id.startsWith("pour.") && r.id !== POUR_KEY && r.id !== "pour.end")).toEqual([]);
  expect(custody).toBeGreaterThan(hold);
  if (b.data.broken || !b.asleep || b.where === "away" || ml(b) <= 0) {
    log("second pour NOT TRIGGERED", [b.where, b.data.broken, b.asleep, ml(b)]);
    return;
  }
  const before = flow.length;
  hands.add([{ do: "take", hand: "left", thing: id }]);
  wait(200);
  log("pickup", [w.hands.left.holds, b.heldBy, ml(b)]);
  if (w.hands.left.holds !== id || b.heldBy !== "left") {
    log("second pour NOT TRIGGERED", "no sustained regrip");
    expect(loops()).toEqual(expected);
    return;
  }
  const wrist = w.hands.left.wrist;
  aim = { p: [...wrist.p], q: [...wrist.q], share: 0 };
  const tiltAgain = (ticks: number, to: number) => {
    const was = aim!.share;
    for (let i = 1; i <= ticks; i++) {
      aim!.share = was + (to - was) * i / ticks;
      step();
    }
  };
  tiltAgain(70, 0);
  tiltAgain(50, 1);
  tiltAgain(180, 1);
  tiltAgain(40, 0);
  wait(100);
  const next = flow.slice(before);
  log("second", { next, watched, ml: ml(b), spare: ml(thing(spare)), cues, loops: loops() });
  expect(next.length, "NOT TRIGGERED: regrip yielded no flow").toBeGreaterThan(0);
  expect(loops()).toEqual([...expected, ...run(next[0]!, next.at(-1)!)]);
  const atGlass = audio.filter(e => ["pour.glug", "pour.overflow", "pour.short"].includes(e.id));
  expect(atGlass.map(e => [e.tick, e.id, e.at])).toEqual(cues.map(c => [c.tick,
    c.cue === "pour.overfill" ? "pour.overflow" : c.cue === "pour.short" ? c.cue : "pour.glug", c.at]));
}, 220_000);
