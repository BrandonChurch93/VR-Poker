// The mouse half of QA5 C4. As in hands.qa5-beer-case, use the
// case, a lean, and an opener. Then actually take that same bottle back
// and drink. beer.drink is an activity, not a third dialogue trigger.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { litresOf } from "../../src/scenes/table";
import { readTheList } from "../../src/sound/testing/listread";
import { replies } from "./reply";

it("mouse: open a case beer and drink the same bottle", async () => {
  console.log((await readTheList()).said);
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  n.setSource(m);
  for (let i = 0; i < 7200 && w.game.pending?.actor !== "You"; i++) e.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const turn = w.game.stepNumber, answer = replies(w, "C4");
  const thing = (kind: string) => w.things.list.find(t => t.kind === kind && t.where !== "away");
  const crate = thing("beer_case")!, opener = thing("bottle_opener")!;
  const cues: [string, string, number][] = [];
  let x = 0, y = -.2;
  function step(count: number, stop = () => false) {
    for (let i = 0; i < count && !stop(); i++) {
      const t = w.tick;
      e.step(1);
      if (w.hands.autoplay || e.lastInputs!.presses.length || w.game.stepNumber !== turn)
        throw Error("Non-mouse input or changed turn at " + t);
      answer.sample();
      for (const a of w.things.happened) if (a.what === "activity" && a.cue?.startsWith("beer.")) {
        if (a.cue === "beer.drink") {
          expect(a.on).toBe("You");
          expect([w.hands.left.holds, w.hands.right.holds]).toContain(a.id);
        }
        cues.push([a.cue, a.id, t]);
      }
    }
  }
  function move(u: number, v: number, ticks: number) {
    const a = x, b = y;
    for (let i = 1; i <= ticks; i++) {
      x = a + (u - a) * i / ticks; y = b + (v - b) * i / ticks;
      m.push(w.tick, { type: "move", x, y }); step(1);
    }
  }
  const key = (code: string, down: boolean) => m.push(w.tick, { type: "key", code, down });
  const tap = (code: string) => { key(code, true); step(2); key(code, false); step(10); };
  const button = (type: "down" | "up") => m.push(w.tick, { type });
  function point(p: Vec3, ticks: number) {
    const [a, b] = m.screenOf(p)!;
    expect(Math.max(Math.abs(a), Math.abs(b))).toBeLessThanOrEqual(1);
    move(a, b, ticks);
  }
  const visible = (p: Vec3) => m.screenOf(p)?.every(v => Math.abs(v) < .85);
  function look(p: Vec3) {
    for (let i = 0; i < 6 && !visible(p); i++) {
      const [a, b] = m.screenOf(p)!;
      const u = Math.abs(a) > .85 ? Math.sign(a) * .75 : 0;
      const v = Math.abs(b) > .85 ? Math.sign(b) * .5 : 0;
      for (let j = 0; j < 3; j++) {
        move(-u / 2 + (j - 1) * .1, (v < 0 ? [.95, .9, .8] : v > 0 ? [0, .1, -.1] : [.9, .95, .8])[j], 20);
        step(5); button("down"); step(2);
        const dragging = (m.save() as { s?: { looking?: boolean } }).s?.looking;
        if (dragging) { move(x + u, y + v, 40); step(5); }
        button("up"); step(20);
        if (dragging) break;
      }
    }
  }
  function take(p: Vec3) {
    look(p); point(p, 24); step(10); key("KeyE", true); step(60);
    point(p, 10); step(5); button("down");
  }
  function carry(p: Vec3, ticks: number) {
    if (!visible(p)) {
      tap("Tab"); button("up"); step(20); look(p); tap("Tab"); button("down"); step(10);
    }
    point(p, ticks);
  }
  const [cx, cy, cz] = crate.p, dz = config.seat.tableDiameterM / 2 + .3 - cz;
  const scale = .07 / Math.hypot(cx, dz);
  const top: Vec3 = [cx - scale * cx, cy + tablePort.shape(w, crate.id)!.halfHeight, cz + scale * dz];
  let ml = 0;
  try {
    tap("Tab"); take(top);
    step(240, () => !!w.hands.left.holds);
    const beer = thing("beer_bottle")!;
    expect(w.hands.left.holds).toBe(beer.id);
    expect(beer.data.sealed).toBe(true);
    step(40); key("KeyE", false); step(60);
    carry([-.15, tablePort.layout(w).feltY, .38], 60); step(60); button("up"); step(120);
    expect(beer.where).toBe("table");
    take(opener.p); step(150);
    expect(opener.heldBy).toBeTruthy();
    key("KeyE", false); step(60); carry(beer.p, 40); step(600);
    expect(beer.data.sealed).toBe(false);
    expect(beer.data.from).toBe(crate.id);
    expect(opener.heldBy).toBeTruthy();
    carry([-.32, tablePort.layout(w).feltY, .24], 60); step(60); button("up"); step(120);
    expect(opener.heldBy).toBeNull();
    const start = Number(beer.data.fill);
    look(beer.p); point(beer.p, 30); step(15); button("down"); step(140);
    expect(beer.heldBy).toBeTruthy();
    tap("KeyF"); step(90);
    expect(beer.data.fill).toBe(start);
    key("KeyT", true); step(90); key("KeyT", false); step(100);
    ml = (start - Number(beer.data.fill)) * litresOf(beer.kind) * 1000;
    expect(ml).toBeGreaterThan(0);
    expect(cues.map(([cue, id]) => [cue, id])).toEqual(["beer.take", "beer.pop", "beer.drink"].map(c => [c, beer.id]));
    expect(cues[2][2]).toBeGreaterThan(cues[1][2]);
    expect(answer.lines.map(l => l.lineId)).toEqual(["C4.03", "C4.05"]);
    answer.verify("C4.03", cues[0][2]);
    answer.verify("C4.05", cues[1][2]);
  } finally {
    console.log(JSON.stringify({ tick: w.tick, cues, ml, hands: [w.hands.left.holds, w.hands.right.holds],
      beer: thing("beer_bottle")?.p, opener: opener.p, answers: answer.report() }));
  }
}, 60_000);
