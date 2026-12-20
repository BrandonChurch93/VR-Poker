// Product 5 / C6. Same stock bowl, unpaid ante and cause -> line contract for both sources.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import { add, lerp3, sub } from "../src/hands/math";
import { jointsOf } from "../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { mouthOf } from "../src/scenes/table/peanut";
import { gripPointOf } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const replies = {
  eat: [["C6.01", "Donnie"], ["C6.02", "Sal"]],
  Sal: [["C6.03", "Sal"], ["C6.04", "Donnie"]],
  Vince: [["C6.07", "Vince"]], // first hit; .09 and .10 are later hits
  Donnie: [["C6.11", "Donnie"]],
};
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
const hz = config.clock.tickHz;
for (const mode of ["mouse", "scripted"] as const)
  it.each(["lay", "eat", "Sal", "Vince", "Donnie"] as const)("C6 " + mode + ": %s, ante still due", (target) => {
    const n = startNight({ preset: "night.later", seed: 1987, autoplay: false, byHands: true });
    const { engine } = n, w = engine.world;
    const v = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from) });
    const script = scriptedHands(config, tablePort, engine.ctx.random);
    // The script has no bowl or mouth verb. Guide its wrist in input space; never assign a peanut.
    let path: { start: number; to: Vec3; via?: Vec3; ticks: number; hold: number } | undefined;
    n.setSource(mode === "mouse" ? mouse : {
      name: "scripted",
      at(tick, world) {
        const frame = script.at(tick, world);
        if (!path) return frame;
        const { start, to, via, ticks, hold } = path, t = tick - start;
        const u = Math.min(1, (t + 1) / ticks, (2 * ticks + hold - t - 1) / ticks);
        const h = frame.hands.right, from = h.wrist.p;
        const p = via ? (u <= 0.5 ? lerp3(from, via, u * 2) : lerp3(via, to, u * 2 - 1)) : lerp3(from, to, u);
        if (via && t >= ticks && t < ticks + hold) { h.curl = [1, 1, 1, 1, 1]; h.pinch = 1; }
        h.wrist = { p, q: h.wrist.q };
        h.joints = jointsOf("right", h.wrist, h.pinch, h.curl);
        return frame;
      },
    });
    while (w.tick < 120 * hz && w.game.pending?.actor !== "You") engine.step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
    const account = () => JSON.stringify([w.game.pending, w.game.stepNumber, ...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks]);
    const before = account();
    const checkCash = () => {
      for (const s of seats) expect(worthOf(moneyOf(w.things, s)), s).toBe(w.game.view!.seats[s].stacks);
      expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
      expect(tablePort.pastTheLine(w).money).toEqual([]);
    };
    const physical: { id: string; tick: number; what: string; on: string }[] = [];
    const given: { event: string; man: string | null; cause?: number; tick: number }[] = [];
    const lines: SpokenLine[] = [];
    let id = "", held = false;
    function step(count: number) {
      for (let i = 0; i < count; i++) {
        const tick = w.tick;
        engine.step(1);
        if (account() !== before || w.game.happenings.some(e => e.kind === "move" || e.kind === "ante_paid"))
          throw new Error("Payment or turn changed at " + tick + ": " + account());
        for (const h of [w.hands.left, w.hands.right]) if (h.holds && h.holds === id) held = true;
        for (const r of w.things.happened) if (r.id === id && (r.what === "eaten" || (r.what === "hit" && seats.some(s => s === r.on))))
          physical.push({ id, tick, what: r.what, on: r.on });
        for (const e of w.game.happenings) if (e.kind === "thing_done" && e.name.includes("peanut"))
          given.push({ event: e.name, man: e.man, cause: e.happenedTick, tick });
        for (const line of w.talk.started) if (line.lineId.startsWith("C6.")) lines.push(line);
      }
    }
    step(120); // let the other seats' antes settle on the table
    checkCash();
    const bowl = w.things.list.find(t => t.kind === "peanut_bowl" && t.where === "table")!;
    const old = new Set(w.things.list.map(t => t.id));
    const nut = () => w.things.list.find(t => t.kind === "peanut" && !old.has(t.id));
    const at = () => w.things.list.find(t => t.id === id)!;
    const felt: Vec3 = [0.18, tablePort.layout(w).feltY, 0.4];
    const key = (what: MouseDo, down: boolean) => mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
    const button = (type: "down" | "up") => mouse.push(w.tick, { type });
    let x = 0, y = -0.2;
    function move(a: number, b: number, count: number) {
      const x0 = x, y0 = y;
      for (let i = 1; i <= count; i++) {
        x = x0 + (a - x0) * i / count;
        y = y0 + (b - y0) * i / count;
        mouse.push(w.tick, { type: "move", x, y }); step(1);
      }
    }
    function point(p: Vec3, ticks: number) {
      const [a, b] = mouse.screenOf(p)!;
      expect(Math.max(Math.abs(a), Math.abs(b)), "aim " + p).toBeLessThanOrEqual(1);
      move(a, b, ticks);
    }
    function look(dx: number) {
      const a = -dx / 2 - 0.1;
      move(a, 0.9, 20); step(5); button("down"); step(2);
      move(a + dx, 0.9, 40); step(5); button("up"); step(20);
    }
    console.log(mode, target, before, "bowl", w.tick, bowl.id);
    if (mode === "mouse") {
      look(0.75);
      const top = add(bowl.p, [0, 0.03, 0]);
      point(top, 24); step(10); key("lean", true); step(60);
      point(top, 12); step(10); button("down");
      for (let i = 0; i < 240 && nut()?.where !== "hand"; i++) step(1);
      key("lean", false); step(60);
    } else {
      const wrist = w.hands.right.wrist;
      const to = add(sub(wrist.p, gripPointOf(wrist)), add(bowl.p, [0, 0.02, 0]));
      path = { start: w.tick, to, via: add(to, [0, 0.25, 0]), ticks: 50, hold: 40 };
      step(140); path = undefined; step(120);
    }
    expect(nut()?.data.from).toBe(bowl.id);
    id = nut()!.id;
    console.log("from bowl", id, at().where, at().data.madeAt, "at", w.tick);
    if (mode === "mouse") {
      expect(at().where).toBe("hand");
      // Vince is outside the bowl view. Lay, look back, then take the SAME nut.
      if (target === "Vince" || target === "lay") {
        point(felt, 30); step(30); button("up"); step(120);
        expect(at().where).toBe("table");
        expect([physical, given, lines]).toEqual([[], [], []]);
        if (target === "Vince") {
          look(-0.75); point(at().p, 24); step(10); button("down");
          for (let i = 0; i < 120 && at().where !== "hand"; i++) step(1);
          step(40); expect(at().where).toBe("hand");
        }
      }
      if (target === "eat") {
        key("turn", true); step(2); key("turn", false); step(60);
        key("tip", true); step(90); key("tip", false);
      } else if (target !== "lay") {
        point([...w.men[target].headDrawn!.p], 30); step(20); button("up");
      }
    } else if (target === "eat") {
      script.add([{ do: "take", hand: "right", thing: id }]); step(180);
      expect(w.hands.right.holds).toBe(id);
      const to = add(w.hands.right.wrist.p, sub(mouthOf(w), at().p));
      path = { start: w.tick, to, ticks: 40, hold: 20 };
      step(100); path = undefined;
    } else {
      script.add([{ do: "take", hand: "left", thing: id }]);
      if (target === "lay") script.add([{ do: "put", hand: "left", at: [felt[0], felt[2]] }]);
      else {
        const eyes = tablePort.layout(w).menEyes[target];
        script.add([{ do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }]);
      }
    }
    step(6 * hz);
    if (target !== "lay") for (let k = 0; k < 18 * hz && lines.length < replies[target].length; k++) step(1);
    step(hz);
    console.log(mode, target, { held, physical, given }, lines.map(l => [l.lineId, l.speaker, l.setOffTick, l.startTick]));
    checkCash();
    expect(script.skipped).toEqual([]);
    expect(held).toBe(true);
    if (target === "lay") {
      expect(at().where).toBe("table");
      expect([physical, given, lines]).toEqual([[], [], []]);
      return;
    }
    const eat = target === "eat", man = eat ? null : target;
    const event = eat ? "peanut.eat" : "hands.peanut." + target.toLowerCase();
    expect(physical[0]).toMatchObject({ id, what: eat ? "eaten" : "hit", on: man ?? "You" });
    const cause = physical[0]!.tick;
    expect(n.set.shop.heardByHands().filter(h => h.by === (eat ? "eat" : "throw")).map(h => h.tick)).toEqual([cause]);
    expect(given).toEqual([{ event, man, cause, tick: cause + 1 }]);
    expect(lines.map(l => [l.lineId, l.speaker])).toEqual(replies[target]);
    for (const l of lines) {
      expect(l.what).toBe("line");
      expect(l.setOffTick).toBe(cause);
      expect(l.startTick).toBeGreaterThanOrEqual(cause + 1);
    }
  }, 60_000);
