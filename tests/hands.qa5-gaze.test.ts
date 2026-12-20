// kit/09 #5: real room.v1 mouse gestures, from the unpaid ante. No supplied
// poses, activity events or talk triggers. All times below are engine ticks.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sub } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

function observe(action: "Sal" | "Donnie" | "Vince" | "pink" | "back" | "glance" | "wait") {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  if (action === "wait") {
    const hands = scriptedHands(config, tablePort, engine.ctx.random);
    n.setSource(hands);
    hands.add([{ do: "wait", seconds: 16 }]);
  } else {
    const { aim, from } = gameViews["room.v1"];
    const m = mouseHands(config, tablePort, {
      ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
    });
    n.setSource(m);
    const at = (tick: number, event: MouseEvent) => m.push(tick, event);
    if (action !== "back") {
      // Press empty space, drag upward and across for ten frames. For the
      // short glance drag down again before releasing the same button.
      const degrees = { Sal: 0, Donnie: 44, Vince: -33, pink: 19, glance: 0 }[action];
      const x = degrees > 0 ? -0.92 : 0.92;
      at(268, { type: "move", x, y: 0.28 });
      at(269, { type: "down" });
      for (let i = 1; i <= 10; i++) {
        const u = i / 10;
        at(269 + i, { type: "move", x: x + u * degrees / 60, y: 0.28 + u * 0.69 });
      }
      if (action === "glance") at(310, { type: "move", x, y: 0.28 });
      at(action === "glance" ? 311 : 280, { type: "up" });
    }
    // Vince is high at the seated pitch stop. Turn first, then sit back
    // so his moving face stays in the cone. This also earns Sal's C12.
    if (action === "Vince" || action === "back") {
      at(action === "back" ? 270 : 281, { type: "key", code: "KeyE", down: true, shift: true });
      if (action === "back") at(500, { type: "key", code: "KeyE", down: false });
    }
  }
  engine.step(268);
  const ante = { actor: "You", what: "ante" };
  expect(w.game.pending).toEqual(ante);
  const state = () => {
    const { handNumber, phase, stage, seats, potStacks } = w.game.view!;
    return structuredClone({ handNumber, phase, stage, seats, potStacks, step: w.game.stepNumber });
  };
  const before = state();
  const events: string[] = [], replies: string[] = [];
  while (w.tick < 850) {
    const tick = w.tick;
    engine.step(1);
    for (const move of w.hands.moves) expect(move.do).toBe("thing");
    if (w.game.stepNumber !== before.step) throw new Error("Poker advanced at " + tick);
    for (const h of w.game.happenings) {
      if (h.kind !== "thing_done" || !/^(stare\.|lean\.back|look\.pink_light)/.test(h.name)) continue;
      expect([h.happenedTick, h.tick]).toEqual([tick, tick]);
      expect(w.hands.moves).toContainEqual(expect.objectContaining({
        do: "thing", name: h.name, happenedTick: tick,
      }));
      events.push([tick, h.name, h.man].filter(Boolean).join(" "));
    }
    for (const l of w.talk.started) {
      if (!/^C1[12]\./.test(l.lineId)) continue;
      expect(l.startTick).toBe(tick);
      expect(l.notLoaded).not.toBe(true);
      expect(w.sound.events.filter(s => s.tick === tick && s.kind === "line" &&
        s.action === "play" && !s.silent && s.id === l.lineId)).toHaveLength(1);
      replies.push([l.setOffTick, l.startTick, l.speaker, l.momentId, l.lineId].join(" "));
    }
  }
  expect(w.game.pending).toEqual(ante);
  expect(state()).toEqual(before);
  expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  console.log(action, events, "trigger / start / speaker / moment / line", replies);
  return { events, replies };
}

it("Vince: only the uninterrupted five seconds count; his answer waits for the ante reminder", () => {
  expect(observe("Vince")).toEqual({
    events: ["296 stare.start Vince", "315 stare.end Vince", "316 stare.start Vince",
      "319 stare.end Vince", "320 stare.start Vince", "323 stare.end Vince",
      "324 stare.start Vince", "370 lean.back"],
    replies: ["370 382 Sal C12.m01 C12.01", "624 749 Vince C11.m02 C11.06"],
  });
});

it("Sal: five seconds after turning up from the table", () => {
  expect(observe("Sal")).toEqual({ events: ["271 stare.start Sal"], replies: ["571 571 Sal C11.m01 C11.01"] });
});

it("Donnie: a sustained turn to the right", () => {
  expect(observe("Donnie")).toEqual({ events: ["278 stare.start Donnie"], replies: ["578 578 Donnie C11.m03 C11.10"] });
});

it("Shift+E alone: Sal answers the physical lean once", () => {
  expect(observe("back")).toEqual({ events: ["360 lean.back"], replies: ["360 372 Sal C12.m01 C12.01"] });
});

it("pink light: passing Sal does not earn C11; Sal and Donnie answer the same look", () => {
  expect(observe("pink")).toEqual({
    events: ["270 stare.start Sal", "274 stare.end Sal", "395 look.pink_light"],
    replies: ["395 407 Sal C12.m02 C12.04", "395 530 Donnie C12.m02 C12.05"],
  });
});

it("a brief glance at Sal ends without a delayed answer", () => {
  expect(observe("glance")).toEqual({ events: ["271 stare.start Sal", "310 stare.end Sal"], replies: [] });
});

// Keep the no-action scripted control separate from deliberate gaze commands.
it("scriptedHands: waiting at the ante is not a stare or a lean", () => {
  expect(observe("wait")).toEqual({ events: [], replies: [] });
});
