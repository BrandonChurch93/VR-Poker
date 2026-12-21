// One paid bottle, two visits. No direct shop calls, forced actions or bench pose.
import { expect, it } from "vitest";
import { Quaternion, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { gameNumbers } from "../../src/game/numbers";
import { rot } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { readTheList } from "../../src/sound/testing/listread";

it("B16003: Sal under the second pour, then a single ante", async () => {
  const log = (what: string, row: unknown) => console.log(what, JSON.stringify(row));
  log("manifest", await readTheList());
  const seat = await seatThree("rough", true);
  try {
    const sal = seat.men.Sal as unknown as BuiltSal;
    const right = seat.bones.Sal.R;
    const grow = "use.tonic.grow.sal", whole = "use.tonic.nothing.sal";
    const clip = "sal.answer." + whole + ".1";
    const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
    const { engine } = night, w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    const path: { p: Vec3; pinch: number }[] = [];
    const presses: string[] = [];
    night.setSource({ name: "scripted", at(tick, world) {
      const input = hands.at(tick, world);
      const point = path.shift();
      if (point) {
        input.hands.right.wrist = { p: point.p, q: input.hands.right.wrist.q };
        input.hands.right.pinch = point.pinch;
      }
      const press = presses.shift();
      if (press) {
        log("input", { tick, press });
        input.presses.push(press);
      }
      return input;
    } });
    let ticks = 0, dispatched = 0, sound = 0, paid = 0, deal = -1;
    let uid = "", starts = 0, end = -1, exit = -1, previous = "", previousStep = -1;
    const drawn: number[] = [], done: string[] = [];
    const tonic = () => night.set.shop.dispatchedEvents().filter(e => e.event === grow || e.event === whole);
    const step = () => {
      if (++ticks > 6000) throw Error("6000 tick ceiling");
      engine.step(1);
      const t = w.tick, s = w.men.Sal;
      const all = night.set.shop.dispatchedEvents();
      for (; dispatched < all.length; dispatched++) {
        const e = all[dispatched]!;
        log("dispatch", { t, event: e.event, raised: e.raisedTick, man: e.man, moment: e.moment,
          held: w.hands.right.holds, bottle: w.hands.more?.right.thing?.p, head: s.headDrawn?.p, hair: w.shop.hair });
      }
      for (const h of w.game.happenings) {
        if (h.kind === "thing_done") {
          log("thing_done", { t, h });
          if (h.name === grow || h.name === whole) done.push(h.name);
        }
        if (h.kind === "ante_paid" || h.kind === "deal_started" || h.kind === "money_spent") {
          log("game", { t, step: w.game.stepNumber, h });
          if (h.kind === "ante_paid" && h.seat === "You") paid++;
          if (h.kind === "deal_started") deal = t;
        }
      }
      for (; sound < w.sound.events.length; sound++) {
        const e = w.sound.events[sound]!;
        if (e.action === "play" && (e.id.startsWith("tonic.") || e.kind === "line" || e.source?.startsWith("Sal"))) log("audio", e);
      }
      const now = sal.drawAt(w, t).now;
      const key = [s.actionSince, s.action, ...s.args].join("/");
      if (key !== previous) {
        log("action", { t, key, until: s.actionUntil, variant: s.variant, now });
        if (s.action === "answer" && s.args[0] === whole) {
          starts++;
          end = s.actionUntil;
        }
        previous = key;
      }
      if (now.name === clip && previousStep !== now.step) {
        drawn.push(now.step);
        sal.root.updateMatrixWorld(true);
        log("draw", { t, now, head: sal.root.getObjectByName("head")?.getWorldPosition(new Vector3()).toArray(),
          headDrawn: s.headDrawn?.p, right: right.getWorldPosition(new Vector3()).toArray(),
          q: right.getWorldQuaternion(new Quaternion()).toArray() });
      }
      if (drawn.length && exit < 0 && now.name !== clip) {
        exit = t;
        log("exit", { t, end, key, now, drawn });
      }
      previousStep = now.name === clip ? now.step : -1;
    };
    const advance = (n: number) => { for (let i = 0; i < n; i++) step(); };
    const wait = (n: number, ready: () => boolean, why: string) => {
      for (let i = 0; i < n && !ready(); i++) step();
      expect(ready(), why + " at " + w.tick).toBe(true);
    };
    advance(30);
    const before = new Set(w.things.list.map(x => x.id));
    presses.push("shop.buy:tonic");
    const served = () => w.things.list.find(x => !before.has(x.id) && x.kind === "tonic" && x.asleep);
    wait(2400, () => !!served(), "served");
    uid = served()!.id;
    log("served", { uid, t: w.tick, dollars: w.game.view?.seats.You.dollars });
    advance(120);
    hands.add([{ do: "take", hand: "right", thing: uid }]);
    advance(150);
    expect(w.hands.right.holds).toBe(uid);
    const home = [...w.hands.right.wrist.p] as Vec3;
    const lead = (legs: [Vec3, number][], open = false) => {
      let a = w.hands.right.wrist.p;
      for (const [b, n] of legs) {
        for (let k = 1; k <= n; k++) {
          const p = a.map((x, j) => x + (b[j]! - x) * k / n) as Vec3;
          path.push({ p, pinch: open && path.length >= 35 && path.length < 45 ? 1 : 0 });
        }
        a = b;
      }
      const count = path.length;
      for (let i = 0; i < count; i++) {
        step();
        expect(w.hands.right.holds).toBe(uid);
      }
    };
    const [x,y,z] = w.hands.head.p;
    const lap: Vec3 = [x + .15, y - .3, z - .3];
    lead([[lap, 30], [lap, 30]], true);
    advance(10);
    const pour = () => {
      const head = w.men.Sal.headDrawn!;
      const top = rot(head.q, [0, head.halfM[1], 0]).map((v,j) => v + head.p[j]!) as Vec3;
      log("visit", { t: w.tick, top, from: w.hands.more?.right.thing?.p, hair: w.shop.hair });
      lead([[top, 40], [top, 60], [home, 40]]);
      advance(30);
    };
    pour();
    expect(tonic().map(e => e.event)).toEqual([grow]);
    wait(600, () => w.men.Sal.action === "idle", "rest after first pour");
    expect(w.shop.hair).toMatchObject({ salBald: false, salNewHairCut: false, salSidesCut: false });
    pour();
    for (let i = 0; i < 600 && exit < 0; i++) step();
    wait(1500, () => w.game.pending?.actor === "You" && w.game.pending.what === "ante", "ante requested");
    const prior = w.game.stepNumber;
    log("pending", { t: w.tick, prior, pending: w.game.pending, dollars: w.game.view?.seats.You.dollars });
    presses.push("move:" + JSON.stringify({ do: "push_stacks", stacks: gameNumbers().anteStacks }));
    wait(2000, () => deal >= 0 && paid > 0 && w.game.stepNumber > prior, "ante and deal");
    const rows = tonic();
    const sounds = w.sound.events.filter(e => e.action === "play" && ["tonic.splash", "tonic.grow"].includes(e.id));
    log("result", { ticks, uid, starts, drawn, end, exit, done, paid, prior, next: w.game.stepNumber, deal, hair: w.shop.hair });
    expect(paid).toBe(1);
    expect(rows.map(e => e.event)).toEqual([grow, whole]);
    expect(rows[1]!.moment).toBeNull();
    expect(done).toEqual([grow, whole]);
    expect(sounds.map(e => [e.id, e.source, e.tick])).toEqual([
      ["tonic.splash", "Sal", rows[0]!.raisedTick], ["tonic.grow", "Sal", rows[0]!.raisedTick],
      ["tonic.splash", "Sal", rows[1]!.raisedTick],
    ]);
    expect(starts).toBe(1);
    expect(drawn).toEqual(Array.from({ length: 28 }, (_, i) => i));
    expect(exit).toBe(end);
    expect(deal).toBeGreaterThan(exit);
  } finally {
    seat.leave();
  }
}, 300000);
