// A closing hand, not a forced shop event. The card is where it is drawn
// on this tick. The jacket and toothpick belong to bones, not loose things.
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { InputSource, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { gestureAt, gestureFree } from "../src/scenes/men/gesture";
import { guardPoseAt } from "../src/scenes/men/guardplay";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { gripPointOf } from "../src/scenes/table/queries";
import { ownPlacesOf } from "../src/shop/hears";
import { guardBones } from "./helpers/guardbones";

const clock = clockNumbers(config);
const k = clock.tickHz / clock.puppetStepHz;
const rows = [
  ["Vince", "jacket", "hands.jacket.vince", "C14.07"],
  ["Vince", "toothpick", "hands.grab.toothpick.vince", "toothpick.vince"],
  ["Donnie", "fan", "hands.grab.cards.donnie", "B8.06"],
] as const;

const fanOf = (w: Readonly<World>) => w.things.list.filter(t =>
  t.kind === "card" && t.data.seat === "Donnie" && t.data.spot === "fan" &&
  t.where === "man" && t.owner === "Donnie" && !t.data.path && !t.heldBy)
  .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));

for (const [man, thing, event, id] of rows) describe(event, () => {
  const held = thing === "fan";
  const bones = guardBones(id, k, man);
  const play = (mute: boolean) => {
    const n = startNight({ preset: held ? "hand.deal" : "night.later", seed: held ? 2 : 1987, autoplay: held });
    const w = n.engine.world;
    if (held) {
      for (let i = 0; i < 9000; i++) {
        if (w.game.pending?.actor === "You" && w.game.pending.what === "turn" && fanOf(w).length === 5) break;
        n.engine.step(1);
      }
      w.hands.autoplay = false;
      expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
      expect(fanOf(w)).toHaveLength(5);
    }
    const base = scriptedHands(config, tablePort, n.engine.ctx.random);
    n.setSource(base);
    if (!held) n.engine.step(30);
    const start = w.tick;
    const own = ownPlacesOf(w).find(o => o.man === man && o.thing === thing);
    if (!held) expect(own?.byBone).toBe(true);
    const ids = fanOf(w).map(t => t.id);
    const bet = structuredClone(w.game.pending);
    const before = n.set.shop.dispatchedEvents().length;
    const source: InputSource = {
      name: "scripted",
      at(tick, world) {
        const input = base.at(tick, world);
        const h = input.hands.right;
        const d = tick - start;
        if (d >= 140) return input;
        let to: Vec3;
        if (held) {
          const middle = world.things.list.find(t => t.id === ids[2])!;
          const shown = fanAimIn(world, tick)(middle)!;
          const off = gripPointOf({ p: [0, 0, 0], q: h.wrist.q });
          to = [shown[0] - off[0], shown[1] - off[1], shown[2] - off[2]];
          delete h.holds;
          h.tracked = true;
        } else to = own!.p;
        const u = Math.min(1, (d + 1) / 50, (139 - d) / 50);
        const p = h.wrist.p;
        h.wrist = { p: [p[0] + (to[0] - p[0]) * u, p[1] + (to[1] - p[1]) * u, p[2] + (to[2] - p[2]) * u], q: h.wrist.q };
        if (d >= 50 && d < 90) {
          h.pinch = 1;
          h.curl = [1, 1, 1, 1, 1];
        }
        return input;
      },
    };
    n.setSource(source);
    const stamps: number[] = [], starts = new Set<number>(), shares: number[] = [];
    const spoken: string[] = [], touched: number[] = [], grabs: string[] = [];
    let first = -1, last = -1, taken = 0, lost = 0, heard = 0;
    for (let i = 0; i < 720; ++i) {
      if (mute) {
        w.talk.coming = w.talk.coming.filter(l => l.lineId !== id);
        w.talk.speaking = w.talk.speaking.filter(l => l.lineId !== id);
      }
      n.engine.step(1);
      const s = w.men[man];
      if (s.lineId === id) ++heard;
      if (w.hands.right.holds != null || w.hands.left.holds != null) ++taken;
      if (held && fanOf(w).map(t => t.id).join("/") !== ids.join("/")) ++lost;
      for (const a of w.things.happened) if (a.what === "grabbed") grabs.push(a.id);
      for (const e of w.game.happenings) if (e.kind === "thing_done" && e.name === event) stamps.push(e.happenedTick!);
      for (const l of w.talk.started) if (l.lineId === id) spoken.push(l.speaker);
      const g = gestureAt(s, w.tick, k);
      const p = guardPoseAt(w, man, w.tick, k);
      if (!mute) bones.step(w, p);
      if (g?.id !== id) continue;
      expect(s.gesture?.event).toBe(event);
      starts.add(s.gesture!.since!);
      if (g.share === 0) continue;
      if (first < 0) first = w.tick;
      last = w.tick;
      shares.push(g.share);
      expect(gestureFree(s, w.tick)).toBe(true);
      expect(linePoseAt(w, man, w.tick, k)?.id).toBe(id);
      expect(p?.L).toBeUndefined();
      if (g.share !== 1) continue;
      const target = held ? fanAimIn(w, w.tick)(fanOf(w)[2]!)! : s.own![thing]!;
      expect(dist(p!.R.at, target)).toBeLessThan(0.03);
      touched.push(w.tick);
    }
    const events = n.set.shop.dispatchedEvents().slice(before).map(e => e.event);
    console.log("MEASURED", event, { mute, start, events, stamps, starts: [...starts], first, last, spoken, taken, lost, contactTicks: touched.length });
    expect(events.filter(e => e === event || e === "hands.pat.vince")).toEqual([event]);
    expect(stamps).toHaveLength(1);
    expect([...starts]).toEqual([first - k]);
    expect(first).toBeGreaterThan(stamps[0]!);
    expect(touched.length).toBeGreaterThanOrEqual(7 * k);
    expect(shares.length).toBe(last - first + 1);
    expect(shares[0]).toBeLessThan(0.1);
    expect(shares.at(-1)).toBeLessThan(0.1);
    expect(taken).toBe(0);
    if (held) {
      expect(grabs).toHaveLength(1);
      expect(ids).toContain(grabs[0]);
      expect(lost).toBe(0);
      expect(w.game.pending).toEqual(bet);
    }
    if (mute || thing === "toothpick") expect(heard).toBe(0);
    else expect(spoken).toEqual([man]);
    return { stamps, first, last, shares, touched };
  };
  test("he holds on, without taking the bet or repeating a delayed reply", () => {
    const live = play(false);
    if (thing !== "toothpick") expect(play(true)).toEqual(live);
  }, 120_000);
  bones.check();
});
