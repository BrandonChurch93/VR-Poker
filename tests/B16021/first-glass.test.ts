// Install under tests/B16021 only on the authorized joined candidate.
// Scripted one-hand attempt. Measure a hold anchor, not contact with rendered skin.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { gameNumbers } from "../../src/game/numbers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { readTheList } from "../../src/sound/testing/listread";

it("B16021: first left-hand attempt on Sal's glass through return to the deal", async () => {
  const log = (kind: string, data: unknown) => console.log(kind, JSON.stringify(data));
  log("manifest", await readTheList());
  const seat = await seatThree("rough", true);
  try {
    const sal = seat.men.Sal as unknown as BuiltSal;
    const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
    const e = night.engine, w = e.world;
    const hands = scriptedHands(config, tablePort, e.ctx.random, []);
    const presses: string[] = [];
    night.setSource({ name: "scripted", at(tick, world) {
      const input = hands.at(tick, world);
      const press = presses.shift();
      if (press) {
        log("input", { tick, press });
        input.presses.push(press);
      }
      return input;
    } });
    const id = "glass.Sal", event = "hands.grab.glass.sal", clip = "sal.answer." + event + ".1";
    const glass = () => w.things.list.find(t => t.id === id)!;
    const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    const grabs: number[] = [], cues: number[] = [], steps: number[] = [], changes: number[] = [];
    const replies: string[] = [], turns: string[] = [], moments: (string | null)[] = [];
    let seen = 0, sound = 0, temper = 0, lost = 0, starts = 0, due = -1, exit = -1;
    let nearest = Infinity, nearestTick = -1, priorKey = "", paid = 0, deal = -1, count = 0;
    let anchor: Vec3 | undefined;
    const step = () => {
      if (++count > 4000) throw Error("4000 tick cap");
      const tick = w.tick;
      e.step(1);
      const read = w.tick, s = w.men.Sal, g = glass();
      if (g.owner !== "Sal" || w.hands.left.holds === id || w.hands.right.holds === id) lost++;
      const now = sal.drawAt(w, read).now;
      const key = [s.actionSince, s.action, ...s.args].join("/");
      if (key !== priorKey) {
        log("action", { read, key, until: s.actionUntil, now });
        if (s.action === "answer" && s.args[0] === event) {
          starts++;
          due = s.actionUntil;
        }
        priorKey = key;
      }
      for (const h of w.things.happened) if (h.what === "grabbed" && h.id === id) {
        grabs.push(tick);
        anchor = [...h.at];
        log("grabbed", { tick, read, h, owner: g.owner, where: g.where, p: g.p,
          wrist: w.hands.left.wrist.p, holds: w.hands.left.holds });
      }
      const events = night.set.shop.dispatchedEvents();
      for (; seen < events.length; seen++) {
        const r = events[seen]!;
        log("dispatch", { read, event: r.event, man: r.man, moment: r.moment, raised: r.raisedTick });
        if (r.event === event) moments.push(r.moment);
        if (r.man === "Sal" || r.event.startsWith("temper.")) turns.push(r.event);
      }
      for (const h of w.game.happenings) {
        if (h.kind === "thing_done") {
          log("thing_done", { read, h });
          if (h.name === event) cues.push(h.happenedTick!);
        }
        if (h.kind === "ante_paid" && h.seat === "You") { paid++; log("ante", h); }
        if (h.kind === "deal_started") { deal = h.tick; log("deal", h); }
      }
      if (w.shop.temper.Sal !== temper) {
        temper = w.shop.temper.Sal;
        log("temper", { tick, temper });
        changes.push(temper);
      }
      for (const l of w.talk.started) {
        log("speech", { read, speaker: l.speaker, line: l.lineId, moment: l.momentId, cue: l.setOffTick });
        if (l.momentId?.startsWith("H2.") || (l.setOffTick !== undefined && grabs.includes(l.setOffTick))) replies.push(l.lineId);
      }
      for (; sound < w.sound.events.length; sound++) {
        const a = w.sound.events[sound]!;
        if (a.action === "play" && (a.kind === "line" || a.tick === grabs[0])) log("sound", a);
      }
      if (tick === grabs[0] || now.name === clip) {
        sal.root.updateMatrixWorld(true);
        const hold = sal.body.holds.L.getWorldPosition(new Vector3()).toArray() as Vec3;
        const mm = 1000 * dist(hold, g.p);
        if (now.name === clip && mm < nearest) { nearest = mm; nearestTick = read; }
        if (tick === grabs[0] || steps.at(-1) !== now.step) {
          log("pose", { read, now, hold, centre: g.p, owner: g.owner, where: g.where, mm,
            fromContactMm: anchor && 1000 * dist(hold, anchor) });
          if (now.name === clip) steps.push(now.step);
        }
      }
      if (steps.length && exit < 0 && now.name !== clip) {
        exit = read;
        log("exit", { read, due, key, now, steps });
      }
    };
    for (let i = 0; i < 30; i++) step();
    log("before", { tick: w.tick, owner: glass().owner, p: glass().p, temper: w.shop.temper.Sal });
    expect(w.shop.temper.Sal).toBe(0);
    hands.add([{ do: "take", hand: "left", thing: id }, { do: "rest", hand: "left" }]);
    for (let i = 0; i < 420; i++) step();
    const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
    for (let i = 0; i < 1500 && !ready(); i++) step();
    expect(ready()).toBe(true);
    const prior = w.game.stepNumber;
    log("pre-ante", { tick: w.tick, prior, held: w.hands.left.holds, grabs, turns, cues, starts, due, exit, steps });
    presses.push("move:" + JSON.stringify({ do: "push_stacks", stacks: gameNumbers().anteStacks }));
    for (let i = 0; i < 1900 && deal < 0; i++) step();
    log("result", { count, grabs, turns, cues, changes, replies, lost, starts, steps, due, exit,
      nearest, nearestTick, paid, prior, next: w.game.stepNumber, deal, held: w.hands.left.holds });
    expect(grabs).toHaveLength(1);
    expect(turns).toEqual([event]);
    expect(moments).toEqual([null]);
    expect(cues).toEqual(grabs);
    expect(changes).toEqual([1]);
    expect(replies).toEqual([]);
    expect(lost).toBe(0);
    expect(w.hands.left.holds).toBeNull();
    expect(paid).toBe(1);
    expect(w.game.stepNumber).toBeGreaterThan(prior);
    expect(deal).toBeGreaterThan(grabs[0]!);
    expect(starts).toBe(1);
    expect(steps).toEqual(Array.from({ length: 31 }, (_, i) => i));
    expect(exit).toBe(due);
    expect(deal).toBeGreaterThan(exit);
  } finally {
    seat.leave();
  }
}, 90000);
