// kit/09 #4 + #5, kit/02 B6. The short stack stays out through all
// three reminders. Only the player's second drag can complete the call.
import { expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

it("mouse B6: a short call survives 12, 25 and 45 seconds; one more stack pays both", async () => {
  const timing = await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 23, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, room = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(room.aim, room.from),
  });
  night.setSource(mouse);
  const lines: SpokenLine[] = [], events: GameEvent[] = [], inputs: string[] = [];
  const acted = new Set<string>();
  const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const cash = () => [w.game.view!.seats.You.stacks, w.game.view!.potStacks];
  const past = () => tablePort.pastTheLine(w).money;
  function step(n = 1) {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      if (w.hands.autoplay || w.mode !== "live") throw Error("not mouse live play");
      events.push(...w.game.happenings);
      for (const m of w.hands.moves) inputs.push(m.do);
      lines.push(...w.talk.started);
      for (const l of w.talk.speaking) {
        const body = w.men[l.speaker];
        if (body.lineId === l.lineId && body.lineSince === l.startTick) acted.add(l.lineId + ":" + l.startTick);
      }
    }
  }
  function until(ok: () => boolean, limit = 5000) {
    while (!ok() && limit-- > 0) step();
    expect(ok(), JSON.stringify([w.tick, w.game.pending, inputs, cash()])).toBe(true);
  }
  let x = 0, y = -.2;
  function point(p: Vec3) {
    const xy = mouse.screenOf(p);
    if (!xy || xy.some(v => Math.abs(v) > 1)) throw Error("offscreen " + p);
    const x0 = x, y0 = y;
    for (let i = 1; i <= 28; i++) {
      x = x0 + (xy[0] - x0) * i / 28;
      y = y0 + (xy[1] - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
    step(18);
  }
  function drag(id: string, dx = -.04) {
    const t = moneyOf(w.things, "You").find(a => a.id === id)!;
    const before = inputs.length;
    point(t.p);
    mouse.push(w.tick, { type: "down" });
    step(90);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(id);
    point([dx, tablePort.layout(w).feltY, .09]);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(id);
    mouse.push(w.tick, { type: "up" });
    until(() => inputs.length > before, 480);
    expect(inputs.slice(before)).toEqual(["push_stacks"]);
    return w.tick - 1;
  }
  until(() => mine("ante"));
  step(120);
  const ante = drag("stack.You.14");
  expect(events.filter(e => e.tick === ante && e.kind === "ante_paid")).toMatchObject([{ seat: "You", stacks: 1 }]);
  until(() => mine("turn"));
  step(60);
  mouse.push(w.tick, { type: "key", code: "Space", down: true });
  step(2);
  mouse.push(w.tick, { type: "key", code: "Space", down: false });
  until(() => inputs.includes("knock"), 240);
  until(() => mine("turn"));
  step(30);
  expect(w.game.view!.toCallStacks).toBe(2);
  const due = [12, 25, 45].map(s => w.game.waitingSince + s * config.clock.tickHz);
  const before = cash(), prompt = w.game.stepNumber;
  const short = drag("stack.You.12");
  expect(short).toBeLessThan(due[0]);
  expect(events.filter(e => e.kind === "move_refused")).toMatchObject([{ tick: short, reason: "too_few" }]);
  expect(past()).toEqual([{ id: "stack.You.12", units: 1 }]);
  while (w.tick <= due[2] + 4 * config.clock.tickHz) {
    step();
    const laid = past();
    if (!mine("turn") || w.game.stepNumber !== prompt || w.hands.moves.length ||
        w.game.view!.seats.You.stacks !== before[0] || w.game.view!.potStacks !== before[1] ||
        w.game.view!.player.stacksPastTheLine !== 1 || laid.length !== 1 || laid[0].id !== "stack.You.12")
      throw Error("short call changed during wait at " + w.tick);
  }
  const nudges = events.filter(e => e.kind === "nudge_due");
  const replies = lines.filter(l => l.lineId.startsWith("B6."));
  console.log(JSON.stringify({ timing: timing.timed, source: "mouse", short, due, nudges, replies }));
  expect(nudges).toMatchObject(due.map((tick, i) => ({ tick, about: "turn", which: i + 1 })));
  expect(lines.filter(l => l.setOffTick === short)).toEqual([]);
  expect(replies.map(l => [l.setOffTick, l.momentId, l.speaker, l.lineId, l.what])).toEqual([
    [due[0], "B6.m01", "Sal", "B6.01", "line"],
    [due[1], "B6.m02", "Sal", "B6.04", "line"],
    [due[2], "B6.m03", "Sal", "B6.08", "line"],
    [due[2], "B6.m03", "Donnie", "B6.r01", "cue"],
  ]);
  const call = drag("stack.You.13", .04);
  expect(events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([
    { move: "check" }, { tick: call, move: "call", stacks: 2, stacksSlidBack: 0 },
  ]);
  expect(cash()).toEqual([before[0] - 2, before[1] + 2]);
  until(() => mine("draw"));
  step(30);
  expect(inputs).toEqual(["push_stacks", "knock", "push_stacks", "push_stacks"]);
  expect(past()).toEqual([]);
  expect([worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))]).toEqual(cash());
  const answer = lines.filter(l => l.setOffTick === call);
  expect(answer).toMatchObject([{ lineId: "B1.07", speaker: "Sal" }]);
  for (const l of [...replies, ...answer]) {
    expect(l.notLoaded).not.toBe(true);
    expect(acted.has(l.lineId + ":" + l.startTick), l.lineId).toBe(true);
    expect(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
      s.id === l.lineId && s.tick === l.startTick && !s.silent), l.lineId).toHaveLength(1);
  }
  console.log(JSON.stringify({ call, answer, inputs, cash: cash(), next: w.game.pending }));
}, 30_000);
