// The original guest's mouse samples, not scripted moves. Measure the offers
// before ownership changes, independently of the sound reader and its IDs.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import samples from "../fixtures/gather-mouse.json";

it("places the guest's one push per accepted offer at the paid stacks, through the four-ten raise", async () => {
  console.log((await readTheList()).said);
  const night = startNight({ mode: "live", preset: "night.first", seed: 5, byHands: true, autoplay: false });
  const w = night.engine.world, view = gameViews["room.v1"], aspect = 1024 / 576;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(view.aim, view.from), fovDegrees: eyesFovDegrees(config, aspect) });
  night.setSource(mouse);
  let index = 0, single = false, raised = false;
  while (w.tick <= 12120) {
    const tick = w.tick;
    while (samples[index]?.[0] === tick) {
      const [, action, x, y] = samples[index++];
      if (action === "keydown" || action === "keyup") mouse.push(tick, { type: "key", code: String(x), down: action === "keydown" });
      else {
        mouse.push(tick, { type: "move", x: Number(x) / 512 - 1, y: 1 - Number(y) / 288 });
        if (action === "pointerdown") mouse.push(tick, { type: "down" });
        if (action === "pointerup") mouse.push(tick, { type: "up" });
      }
    }
    const due = w.hands.reading.some(r => r.input.do === "push_stacks" && r.commitTick === tick);
    const offered = due ? tablePort.pastTheLine(w).money.map(({ id }) => {
      const t = w.things.list.find(t => t.id === id)!;
      return { id, p: [...t.p], owner: t.owner };
    }) : [];
    const first = w.sound.events.length;
    night.engine.step(1);
    for (const e of w.game.happenings) {
      if ((e.kind !== "move" && e.kind !== "ante_paid") || e.seat !== "You" || !e.stacks) continue;
      const paid = offered.filter(({ id }) => w.things.list.some(t => t.id === id && t.owner === null && t.data.spot === "pot"));
      const rows = w.sound.events.slice(first).filter(s => s.id === "money.push" && s.source === "seat:You");
      const center = [0, 1, 2].map(axis => paid.reduce((sum, t) => sum + t.p[axis], 0) / paid.length);
      const reader = w.hands.more.reader, early = w.things.shownEarly;
      console.log(JSON.stringify({ tick, e, paid, center, rows, seen: reader.seenStacks, told: reader.toldStacks,
        early: [early?.tick, early?.n], batch: w.game.happenings.map(h => h.kind), moves: w.hands.moves }));
      expect(paid).toHaveLength(e.stacks);
      expect(paid.every(t => t.owner === "You")).toBe(true);
      expect(rows).toMatchObject([{ tick, action: "play" }]);
      expect(rows[0].at).not.toBeNull();
      for (const axis of [0, 1, 2]) expect.soft(rows[0].at![axis], "paid center at " + tick).toBeCloseTo(center[axis], 10);
      if (e.stacks === 1) single = true;
      if (e.kind === "move" && e.move === "raise" && e.dollars === 40 && e.stacks === 4 && tick === 12120) raised = true;
    }
  }
  expect({ single, raised }).toEqual({ single: true, raised: true });
}, 175_000);
