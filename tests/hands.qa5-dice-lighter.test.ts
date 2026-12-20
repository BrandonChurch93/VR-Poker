// Product 5: use the room's own pair and lighter at a live player prompt.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import { sub } from "../src/hands/math";
import { jointsOf } from "../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz;

for (const mode of ["mouse", "scripted"] as const)
  it.each(["roll", "lay", "flick"] as const)("%s by " + mode + " at the player's first prompt", (action) => {
    const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
    const { engine } = night, w = engine.world;
    const view = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from) });
    const script = scriptedHands(config, tablePort, engine.ctx.random);
    let flickAt = Infinity;
    night.setSource(mode === "mouse" ? mouse : {
      name: "scripted",
      at(tick, world) {
        const input = script.at(tick, world);
        // The script holds the lighter; open and close the index on it, once.
        const t = tick - flickAt;
        if (t >= 0 && t < 30) {
          const h = input.hands.right;
          h.pinch = t >= 10 && t < 20 ? 1 : 0;
          h.joints = jointsOf("right", h.wrist, h.pinch, h.curl);
        }
        return input;
      },
    });
    while (w.tick < 120 * hz && w.game.pending?.actor !== "You") engine.step(1);
    expect(w.game.pending?.actor).toBe("You");
    const wager = () => JSON.stringify([w.game.pending, w.game.stepNumber, w.game.view!.seats.You.stacks, w.game.view!.potStacks]);
    const before = wager();
    const light = action === "flick";
    const id = light ? "lighter" : "dice.0";
    const item = (name: string) => w.things.list.find(t => t.id === name)!;
    const rests: { id: string; tick: number; on: string }[] = [], lit: number[] = [];
    const told: { name: string; cause?: number; tick: number }[] = [];
    const lines: SpokenLine[] = [];
    function step(n: number) {
      for (let i = 0; i < n; i++) {
        const tick = w.tick, was = w.shop.lighterLit;
        engine.step(1);
        if (wager() !== before || w.game.happenings.some(e => e.kind === "move" && e.seat === "You"))
          throw new Error("Wager or prompt changed at " + tick);
        if (!was && w.shop.lighterLit) {
          expect(w.shop.lighterThing).toBe("lighter");
          lit.push(tick);
        }
        for (const r of w.things.happened) if (r.what === "activity" && r.cue === "die.rest")
          rests.push({ id: r.id, tick, on: r.on });
        for (const e of w.game.happenings) if (e.kind === "thing_done" && (e.name.startsWith("dice.") || e.name === "lighter.flick"))
          told.push({ name: e.name, cause: e.happenedTick, tick });
        for (const l of w.talk.started) if (/^C[79]\./.test(l.lineId)) lines.push(l);
      }
    }
    const key = (what: MouseDo, down: boolean) =>
      mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
    let x = 0, y = -0.2;
    function point(p: Vec3, n: number) {
      const [a, b] = mouse.screenOf(p)!;
      expect(Math.max(Math.abs(a), Math.abs(b)), "in view: " + p).toBeLessThanOrEqual(1);
      const x0 = x, y0 = y;
      for (let i = 1; i <= n; i++) {
        x = x0 + (a - x0) * i / n;
        y = y0 + (b - y0) * i / n;
        mouse.push(w.tick, { type: "move", x, y });
        step(1);
      }
    }
    console.log(mode, action, "prompt", w.tick, before, id, item(id).p);
    if (mode === "mouse") {
      point(item(id).p, 24); step(10);
      key("lean", true); step(60);
      point(item(id).p, 18); step(10);
      point(item(id).p, 6); step(10);
      mouse.push(w.tick, { type: "down" });
      for (let i = 0; i < 120 && w.hands.right.holds !== id; i++) step(1);
      key("lean", false); step(90);
      if (!light) { point([0.05, 0.74, 0.3], 30); step(30); }
    } else {
      script.add([{ do: "take", hand: "right", thing: id }]);
      step(150);
    }
    console.log("held", w.tick, w.hands.right.holds, w.hands.left.holds, "lit", lit, "rests", rests);
    expect(w.hands.right.holds).toBe(id);
    if (!light) expect(item("dice.1").where).toBe("hand");
    // Negative: a settled grasp alone must neither flick nor roll.
    expect([rests, lit, told, lines]).toEqual([[], [], [], []]);
    const began = w.tick;
    if (mode === "mouse") {
      if (action === "lay") mouse.push(w.tick, { type: "up" });
      else { key("tip", true); step(light ? 2 : 19); key("tip", false); }
    } else if (light) flickAt = w.tick;
    else script.add([action === "lay" ? { do: "put", hand: "right", at: [0.05, 0.3] }
      : { do: "toss", hand: "right", toward: [0.03, 0.02] }]);
    step(6 * hz);
    const expected = light ? "C9.01" : "C7.02";
    if (action !== "lay") {
      for (let i = 0; i < 15 * hz && !lines.some(l => l.lineId === expected); i++) step(1);
      step(hz);
    }
    console.log(mode, action, began, { rests, lit, told }, lines.map(l => [l.lineId, l.speaker, l.setOffTick, l.startTick]));
    expect(script.skipped).toEqual([]);
    if (action === "lay") {
      expect([item(id).where, item("dice.1").where]).toEqual(["table", "table"]);
      expect([rests, lit, told, lines]).toEqual([[], [], [], []]);
      return;
    }
    if (light) {
      expect(lit).toHaveLength(1);
      expect(w.shop.lighterLit).toBe(true);
      expect(night.set.shop.heardByHands().filter(h => h.by === "work" && h.what === "lighter.flick").map(h => h.tick)).toEqual(lit);
    } else {
      expect(rests.map(r => r.id).sort()).toEqual(["dice.0", "dice.1"]);
      for (const r of rests) {
        expect(r.on).toBe("felt");
        expect(item(r.id).data.restTick).toBe(r.tick);
        expect([1, 2, 3, 4, 5, 6]).toContain(item(r.id).data.face);
      }
      expect(item(id).data.throwTick).toBeGreaterThanOrEqual(began);
      expect(item("dice.1").data.throwTick).toBe(item(id).data.throwTick);
    }
    const cause = light ? lit[0]! : rests[0]!.tick;
    expect(cause).toBeGreaterThanOrEqual(began);
    // The shop delivers a flick one tick after ignition; dice are read on the first rest.
    expect(told.filter(t => t.name !== "dice.seven")).toEqual([{ name: light ? "lighter.flick" : "dice.roll", cause, tick: cause + (light ? 1 : 0) }]);
    const replies = lines.filter(l => l.lineId === expected);
    expect(replies).toHaveLength(1);
    expect(replies[0]).toMatchObject({ what: "line", speaker: light ? "Donnie" : "Sal", momentId: light ? "C9.m01" : "C7.m01", setOffTick: cause });
    expect(replies[0]!.startTick).toBeGreaterThanOrEqual(cause);
  }, 60_000);
