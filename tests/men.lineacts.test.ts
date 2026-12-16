// Exercise the three running puppets, not just the table of directions. Use shipped take
// lengths and the game's actual cut and step clocks. No browser, microphone or wall clock.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SpokenLine, type Thing, type Vec3 } from "../src/core/world";
import { HEAD_NUMBERS_STATED, lookAtTick, lookFromNow } from "../src/faces";
import type { ManName } from "../src/game/events";
import { menSystems, playMenNight } from "../src/scenes/sal/puppet/night";
import { frameOf, MEN } from "../src/scenes/sal/puppet/pose";
import { seatedHead } from "../src/scenes/sal/puppet/rest";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { readTheList } from "../src/sound/testing/listread";
import { LINE } from "../src/talk/data";
import { sayLine } from "../src/talk/system";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";

const hz = config.clock.tickHz;
const step = hz / config.clock.puppetStepHz;
const seconds = lineSecondsFrom(readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest);
const seat = (man: ManName) => ({ eyes: seatedHead(man, config), forward: frameOf(man, config).f, up: [0, 1, 0] as Vec3 });
const thing = (id: string, kind: string, p: Vec3, where: Thing["where"] = "table"): Thing => ({
  id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where, owner: null, data: {},
});

function scene(id: string, cut = false) {
  const seed = 1987;
  const ctx: Ctx = { config, clock: clockNumbers(config), random: createRandom(seed) };
  const w = emptyWorld(config, seed);
  const men = menSystems({ places: false });
  w.hands.head.p = [0, 1.24, 0.88];
  w.hands.left.tracked = w.hands.right.tracked = true;
  w.hands.left.wrist.p = [-0.48, 1.14, 0.15];
  w.hands.right.wrist.p = [0.31, 0.86, 0.40];
  w.things.list.push(thing("glass.Vince", "glass", [-0.29, 0.79, 0.17]), thing("glass.Sal", "glass", [-0.13, 0.79, -0.31]),
    thing("peanut.1", "peanut", [0.33, 0.79, 0.04]), thing("peanut.2", "peanut", [-0.43, 0.81, 0.12]),
    thing("peanut.3", "peanut", [-0.71, 1.16, 0.04], "away"));
  for (const system of men) system.init(w, ctx);
  for (const m of MEN) w.men[m].nextBusinessAt = 2000;
  w.men.Donnie.headDrawn = { p: [0.77, 1.21, 0], q: [0, 0, 0, 1], halfM: [0.13, 0.15, 0.14], radiusM: 0.13, mouth: [0.61, 1.11, 0.02] };
  const speaker = LINE.get(id)!.speaker as ManName;
  const startTick = 60;
  const endTick = startTick + Math.round(seconds(id)! * hz);
  const l: SpokenLine = { lineId: id, speaker, what: "line", startTick, endTick, cutTick: null, momentId: null };
  const beats: { at: number; name: string | null; point: Vec3 }[] = [];
  let exchange = 0, dip = 0, after = 0;
  for (let t = 0; t < endTick; t++) {
    if (cut && t === startTick + 8) l.cutTick = t;
    w.talk.coming = t < startTick ? [l] : [];
    w.talk.speaking = t >= startTick ? [l] : [];
    const inputs = stillInputs(t, config);
    for (const system of men) system.step(w, inputs, t, ctx);
    w.tick = t + 1;
    const m = w.men[speaker];
    if (w.men.Vince.lookAt === "Sal" && w.men.Sal.lookAt === "Vince") exchange++;
    if (m.lineId !== id) continue;
    if (beats.at(-1)?.name !== m.lookAt) beats.push({ at: w.tick - startTick, name: m.lookAt, point: [...m.lookPoint] });
    const pitch = lookAtTick(w, speaker, w.tick, config, seat(speaker), HEAD_NUMBERS_STATED).head.pitch;
    if (m.lookAt === "your-chair") dip = Math.max(pitch, dip);
    else if (dip > 0) after = pitch;
  }
  expect(beats.length, id).toBeGreaterThan(0);
  return { beats, names: beats.map(b => b.name), exchange, dip, after };
}

describe("specific directions over a live line", () => {
  it("plays the stage directions through the talk queue, yielding to a live bet and then returning to the speaker's listener", async () => {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false });
    const w = engine.world;
    const say = (id: string, bet = false): string[] => {
      let quiet = 0;
      for (let n = 0; n < 40000 && quiet < 240; n++) {
        engine.step(1);
        const playing = w.talk.coming.some(l => l.cutTick === null) ||
          w.talk.speaking.some(l => l.cutTick === null && l.endTick > w.tick) ||
          MEN.some(m => w.men[m].actionUntil > w.tick && safeActionOf(w.men[m].action).kind === "game");
        quiet = playing ? 0 : quiet + 1;
      }
      expect(quiet, id).toBe(240);
      const man = LINE.get(id)!.speaker as ManName;
      const actor = w.men[man];
      actor.action = "idle";
      actor.actionUntil = w.tick;
      actor.nextBusinessAt = w.tick + 2000;
      if (bet) actor.inbox.push({ action: "push a bet", must: true });
      expect(sayLine(w, id), id).toBe(true);
      const beats: string[] = [];
      let started = false, owned = 0;
      for (let n = 0; n < 2400; n++) {
        engine.step(1);
        started ||= w.talk.started.some(l => l.lineId === id);
        if (!started) continue;
        if (actor.lineId !== id) {
          if (beats.length) break;
          continue;
        }
        if (bet && actor.action === "push a bet" && w.tick <= actor.actionUntil) {
          expect(actor.lookAt).toBe("pot");
          owned++;
        }
        if (actor.lookAt && actor.lookAt !== beats.at(-1)) beats.push(actor.lookAt);
      }
      expect(started, id).toBe(true);
      if (bet) expect(owned).toBeGreaterThan(0);
      return beats;
    };
    expect(say("C5.05")).toEqual(["study-glass", "You"]);
    expect(say("D1.19")).toEqual(["Sal", "You", "your-chair", "You"]);
    expect(say("D1.20")).toEqual(["Vince", "Donnie"]);
    const duringBet = say("C2.12", true);
    expect(duringBet[0]).toBe("pot");
    expect(duringBet.at(-1)).toBe("Vince");
  }, 60000);
  it("borrowing, the flat answer and the two halves of Donnie's boast", () => {
    expect(scene("A12.09").names).toEqual(["cards", "Vince", "cards"]);
    expect(scene("A13.04").names).toEqual(["cards"]);
    expect(scene("C2.12").names).toEqual(["You", "Sal", "Vince"]);
  });
  it("looks land on the moved glasses and nearest live peanut, then on the listener before the warning", () => {
    const v = scene("C5.05"), s = scene("C6.20"), p = scene("C6.07");
    expect(v.names).toEqual(["study-glass", "You"]);
    expect(v.beats[0].point).toEqual([-0.29, 0.835, 0.17]);
    expect(v.beats[1].at).toBeLessThan(0.848 * hz);
    expect(s.names).toEqual(["study-glass"]);
    expect(s.beats[0].point).toEqual([-0.13, 0.835, -0.31]);
    expect(p.names).toEqual(["peanut", "You"]);
    expect(p.beats[0].point).toEqual([-0.43, 0.81, 0.12]);
    expect(p.beats[1].at).toBeLessThan(2.01 * hz);
    expect(scene("C6.07", true).names).toEqual(["peanut"]);
  });
  it("the mustache is above Donnie's moving mouth; the two other men share the look", () => {
    const d = scene("D1.12");
    expect(d.names).toEqual(["mustache", "Donnie"]);
    expect(d.beats[0].point).toEqual([0.61, 1.128, 0.02]);
    const lou = scene("D1.20");
    expect(lou.names).toEqual(["Vince", "Donnie"]);
    expect(lou.exchange).toBeGreaterThanOrEqual(20);
    const chair = scene("D1.19");
    expect(chair.names).toEqual(["Sal", "You", "your-chair", "You"]);
    expect(chair.dip).toBeGreaterThan(chair.after + 0.03);
  });
  it("camera, spray and clippers turn the right man from the player's point of view", () => {
    const photo = scene("G3.14");
    expect(photo.names).toEqual(["You", "show-left", "show-right"]);
    expect(photo.beats[1].point[0]).toBeLessThan(0);
    expect(photo.beats[2].point[0]).toBeGreaterThan(0);
    expect(scene("G4.03").names).toEqual(["You", "show-left"]);
    expect(scene("G5.06").names).toEqual(["show-right"]);
  });
  it("Vince notices the player's nearer hand but won't meet their eyes after the hair touch", () => {
    const pat = scene("H1.08");
    expect(pat.names).toEqual(["your-hand", "You"]);
    expect(pat.beats[0].point).toEqual([-0.48, 1.14, 0.15]);
    expect(scene("H1.14").names).toEqual(["cards"]);
  });
});

describe("three turns in the live layer", () => {
  for (const man of MEN) for (const to of ["You", man === "Sal" ? "Vince" : "Sal"] as const) {
    it(man + " looks at " + to + " with a short lead, a coordinated turn or a long lead", () => {
      const w = emptyWorld(config, 1987);
      const m = w.men[man];
      const from = [0, 1.15, 0] as Vec3;
      const target = to === "You" ? [0, 1.23, 0.9] as Vec3 : seatedHead(to, config);
      const seen = new Set<string>();
      for (const variant of [0, 1, 2]) {
        Object.assign(m, { lookAt: to, lookVariant: variant, lookSince: 0, lookFromPoint: from, lookFromShoulders: from, lookFromEyes: from, lookPoint: target });
        const aims = lookFromNow(w, man, 2 * step, config);
        const face = lookAtTick(w, man, 2 * step, config, seat(man), HEAD_NUMBERS_STATED);
        seen.add(JSON.stringify([face.head, face.eyes, face.shoulders]));
        if (variant === 1) {
          expect(aims.eyes).toEqual(aims.head);
          expect(aims.shoulders).not.toEqual(from);
        } else {
          expect(aims.eyes).not.toEqual(aims.head);
          expect(aims.shoulders).toEqual(from);
          expect(aims.head.every((n, i) => n === from[i])).toBe(variant === 2);
        }
        const end = lookFromNow(w, man, 3 * hz, config);
        for (const p of [end.eyes, end.head, end.shoulders]) for (let i = 0; i < 3; i++) expect(p[i]).toBeCloseTo(target[i], 10);
        // A new target interrupts the current look with no jump in any of its three aim points.
        Object.assign(m, { lookAt: "cards", lookVariant: (variant + 1) % 3, lookSince: 2 * step,
          lookFromPoint: aims.head, lookFromEyes: aims.eyes, lookFromShoulders: aims.shoulders, lookPoint: [0, 0.8, 0] });
        expect(lookFromNow(w, man, 2 * step, config)).toEqual(aims);
      }
      expect(seen.size).toBe(3);
    });
  }
  it("the night actually selects each of the eighteen player and opponent turns", () => {
    const seen = new Set<string>();
    playMenNight({ seed: 1987, places: false, each(w) {
      if (w.tick % step !== 0) return;
      for (const name of MEN) {
        const m = w.men[name];
        if (w.tick !== m.lookSince + 2 * step || !m.lookAt) continue;
        const kind = m.lookAt === "You" ? "player" : MEN.includes(m.lookAt as ManName) && m.lookAt !== name ? "man" : null;
        if (!kind) continue;
        const turn = lookAtTick(w, name, w.tick, config, seat(name), HEAD_NUMBERS_STATED);
        if (Math.abs(turn.head.yaw) + Math.abs(turn.eyes.left.yaw) > 0.001) seen.add([name, kind, m.lookVariant].join(":"));
      }
    } });
    for (const name of MEN) for (const kind of ["player", "man"]) for (const v of [0, 1, 2]) expect(seen).toContain([name, kind, v].join(":"));
    console.log("MEASURED live turns:", [...seen].sort().join(" "));
  }, 60000);
});
