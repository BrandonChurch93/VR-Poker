// Drive the real activity reader, not a synthetic lean. Only the "must" control
// inserts an order (as in scene.sal.keys-take); the hands and game run as usual.
import { beforeAll, describe, expect, it } from "vitest";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs } from "../../src/core/world";
import { norm, qNorm, sub } from "../../src/hands/math";
import { KEYS_ACTION } from "../../src/scenes/sal/built/keys";
import { marksOf } from "../../src/scenes/sal/puppet/api";
import { readTheList } from "../../src/sound/testing/listread";
import { LOSE_H1, shortBrokeConfig } from "../helpers/keys-decks";

type When = "none" | "push" | "reach" | "carry";
function play(when: When, order = false) {
  const cfg = shortBrokeConfig();
  const { systems } = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => LOSE_H1 });
  let stake = -1, gaze = -1, lost = -1, since = -1, until = -1, grab = -1;
  const engine = createEngine({
    seed: 7, mode: "live", config: cfg, systems, autoplay: true,
    source: { name: "scripted", at(t, w) {
      const input = stillInputs(t, cfg);
      if (t === stake) input.presses.push('move:{"do":"stake_keys"}');
      if (gaze >= 0 && t >= gaze && t < gaze + 5) {
        const m = w.men.Sal;
        const [x, y, z] = norm(sub(m.headDrawn?.next?.p ?? m.headDrawn?.p ?? m.head!, input.head.p));
        input.head.q = qNorm([y, -x, 0, 1 - z]);
      }
      return input;
    } },
  });
  const w = engine.world, ring = w.things.list.find(t => t.kind === "keys")!;
  const edges: string[] = [], changes: string[] = [];
  let stamped = false, cut = false, busy = false, moved = -1;
  let from: number[] = [];
  while (!w.game.over && w.tick < 30_000) {
    if (order && w.tick === gaze) w.men.Sal.inbox.push({ action: "nod", must: true });
    engine.step();
    const sal = w.men.Sal;
    for (const e of w.game.happenings) {
      if (e.kind === "keys_offered") {
        w.hands.autoplay = false;
        stake = w.tick + 10;
      }
      if (e.kind === "keys_staked") w.hands.autoplay = true;
      if (e.kind === "keys_lost") {
        lost = w.tick;
        from = [...ring.p];
        if (when === "push") gaze = lost + 10;
      }
      if (lost >= 0 && e.kind === "thing_done" && e.man === "Sal" && e.name.startsWith("stare.")) edges.push(e.name);
    }
    if (lost < 0) continue;
    if (since < 0 && sal.action === KEYS_ACTION) {
      since = sal.actionSince;
      until = sal.actionUntil;
      grab = marksOf(sal, "Sal").find(m => m.mark === "grab")!.tick;
      if (when === "reach") gaze = since + 3;
      if (when === "carry") gaze = grab + 1;
    }
    if (since < 0) continue;
    if (sal.action === KEYS_ACTION && sal.busyUntil !== null) busy = true;
    if (sal.actionSince === w.tick && sal.action !== KEYS_ACTION &&
        (w.tick < until || sal.action === "lean in")) changes.push(sal.action);
    if (moved < 0 && ring.p.some((p, j) => Math.abs(p - from[j]) > 1e-6)) moved = w.tick;
    stamped ||= ring.data.mvKind === "keys";
    // The stamp also records an ordinary change of action after the take.
    cut ||= typeof ring.data.mvCut === "number" && ring.data.mvCut < until;
  }
  expect(w.game.over).toBe(true);
  expect(since).toBeGreaterThan(lost);
  expect(grab).toBeGreaterThan(since);
  expect(edges).toEqual(when === "none" ? [] : ["stare.start", "stare.end"]);
  expect(busy).toBe(false);
  expect([ring.owner, ring.where, ring.asleep]).toEqual(["Sal", "table", true]);
  const cues = w.sound.events.filter(e => e.action === "play" && e.id === "keys.handle" && e.tick >= lost).map(e => e.tick);
  return { changes, stamped, cut, cues, timing: { lost, since, grab, until, moved, end: w.tick }, point: ring.p };
}

describe("Sal picks up lost keys despite a glance", () => {
  let control: ReturnType<typeof play>;
  beforeAll(async () => {
    await readTheList();
    control = play("none");
    expect(control.changes).toEqual([]);
    expect(control.stamped).toBe(true);
    expect(control.cut).toBe(false);
    expect(control.timing.moved).toBe(control.timing.grab);
    expect(control.cues).toEqual([control.timing.grab]);
  }, 120_000);

  for (const when of ["reach", "carry", "push"] as const) {
    it(`a brief stare during the ${when} neither cuts the take nor plays later`, () => {
      expect(play(when)).toEqual(control);
    }, 120_000);
  }

  for (const when of ["reach", "carry"] as const) {
    it(`a true order during the ${when} still cuts it and the ring goes on alone`, () => {
      const r = play(when, true);
      expect(r.changes[0]).toBe("nod");
      expect(r.stamped).toBe(when === "carry");
      expect(r.cut).toBe(when === "carry");
      expect(r.cues).toEqual(when === "carry" ? [r.timing.grab] : []);
      expect(r.point).toEqual(control.point);
    }, 120_000);
  }
});
