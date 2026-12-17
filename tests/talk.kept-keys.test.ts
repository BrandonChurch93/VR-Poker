// B9464. With six paid orders and the real line lengths, Donnie may still be answering
// Sal when the hold runs out. The 20-second choice ends on time. The night must not
// close on an unrelated purchase remark while Sal's one good night is still waiting.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import type { SpokenLine } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";

it("the keys kept after six purchases: the offer and Sal's goodbye both finish before the dark", async () => {
  const read = await readTheList();
  const night = startNight({ mode: "live", seed: 1, byHands: true, captions: true });
  const w = night.engine.world;
  const orders = ["boombox", "camera", "extinguisher", "clippers", "tonic", "lighter"];
  night.setSource(scriptedSource(orders.map((item, i) => ({
    tick: i === orders.length - 1 ? 1598 : 200 + i,
    presses: ["shop.buy:" + item],
  })), config));
  const spent: string[] = [];
  const lines: SpokenLine[] = [];
  const captions: string[] = [];
  const events: string[] = [];
  let offer = -1, kept = -1, end = -1;
  // Also step the fade after night_ended. Nothing else should start on the
  // blackout tick, or start late as the previous line leaves the screen.
  for (let i = 0; i < 12000 && (end < 0 || w.tick < end + config.clock.tickHz); i++) {
    night.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent" && h.to === "house") spent.push(h.what);
      if (h.kind === "keys_offered") offer = h.tick;
      if (h.kind === "keys_kept") kept = h.tick;
      if (h.kind === "night_ended") end = h.tick;
      if (h.kind.startsWith("keys_") || h.kind === "night_ended" || h.kind === "player_left") events.push(h.kind);
    }
    // Keep the actual line objects: an interruption stamps cutTick after the start.
    lines.push(...w.talk.started.filter(l => l.what === "line"));
    for (const c of w.ui.captions) if (captions.at(-1) !== c.lineId) captions.push(c.lineId);
  }
  const closing = lines.filter(l => l.momentId === "B12.m01" || l.momentId === "B12.m05");
  const trace = lines.filter(l => l.endTick >= offer).map(l =>
    l.lineId + "@" + l.startTick + ":" + l.endTick + (l.cutTick === null ? "" : " cut " + l.cutTick)).join(", ");
  const voices = w.sound.events.filter(e => e.kind === "line" && e.action === "play");
  const lastVoice = voices.at(-1);
  console.log("MEASURED", read.said, { offer, kept, end, trace, lastCaption: captions.at(-1), lastVoice: lastVoice?.id });
  expect(spent).toEqual(orders);
  expect(events).toEqual(["keys_offered", "keys_kept", "night_ended"]);
  expect(offer).toBeGreaterThan(0);
  expect(kept - offer).toBe(Math.round(config.game.keysHoldSeconds * config.clock.tickHz));
  expect(closing.map(l => l.lineId), trace).toEqual(["B12.04", "B12.05", "B12.06", "B12.07", "B12.08", "B12.19"]);
  expect(closing.every(l => l.cutTick === null)).toBe(true);
  const answer = closing[4], goodbye = closing[5];
  expect(answer.speaker).toBe("Donnie");
  expect(goodbye.speaker).toBe("Sal");
  expect(goodbye.setOffTick).toBe(kept);
  expect(goodbye.startTick).toBeGreaterThanOrEqual(Math.max(kept, answer.endTick));
  expect(goodbye.endTick).toBeLessThanOrEqual(end);
  expect(lines.at(-1)?.lineId, trace).toBe(goodbye.lineId);
  expect(captions.at(-1)).toBe(goodbye.lineId);
  expect(lastVoice).toMatchObject({ id: goodbye.lineId, tick: goodbye.startTick });
  expect(w.sound.events.some(e => e.action === "stop" && e.id === goodbye.lineId)).toBe(false);
  expect(w.game.view?.nightEndReason).toBe("kept_keys");
  expect(w.game.view?.seats.You.dollars).toBe(0);
  expect(w.ui.screen).toBe("over");
  expect(w.talk.memory.lastNightBust).toBe(true);
}, 120_000);
