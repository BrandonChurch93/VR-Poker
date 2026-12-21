import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { pathAt } from "../../src/scenes/table/cards";
import { placeOf } from "../../src/sound/places";
import { soundOfHappening } from "../../src/sound/system";
import { readTheList } from "../../src/sound/testing/listread";

// No DOM or rendering. Exercise the page's key arbitration and production
// shortcut handler. No event, position, reader state or offer is injected.
it("characterizes Y's fallback on first-hand desktop payments without a physical offer", async () => {
  console.log((await readTheList()).said);
  const n = startNight({ preset: "night.first", mode: "live", seed: 5, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, keys = pokerKeys(), queue: string[] = [];
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource({ name: "mouse", at(tick, world) {
    const a = mouse.at(tick, world);
    return queue.length ? { ...a, presses: [...a.presses, ...queue.splice(0)] } : a;
  } });
  const paid: string[] = [];
  for (const key of ["A", "B", "A"]) {
    while (!w.game.over && w.game.pending?.actor !== "You" && w.tick < 10000) engine.step();
    assert.equal(w.game.pending?.actor, "You");
    const prompt = w.game.pending!.what;
    if (paid.length === 2 && (prompt !== "turn" || !w.game.view!.toCallStacks)) break;
    assert.equal(prompt, paid.length ? "turn" : "ante");
    assert.equal(mouseTakesKey(w, "Key" + key, false), false);
    const stamp = keys.press(w, key);
    assert(stamp);
    const keyTick = w.tick, start = w.sound.events.length;
    queue.push(stamp);
    for (let wait = 0; wait < 300; wait++) {
      const tick = w.tick;
      const own = new Map(w.things.list.filter(t => t.kind === "stack" && t.owner === "You")
        .map(t => [t.id, { p: [...t.p], spot: t.data.spot, held: t.heldBy, path: t.data.path }]));
      engine.step();
      const e = w.game.happenings.find(h => (h.kind === "ante_paid" || h.kind === "move") && h.seat === "You");
      if (!e || (e.kind !== "ante_paid" && e.kind !== "move")) continue;
      const r = w.hands.more.reader;
      const rows = w.sound.events.slice(start).filter(s => s.id === "money.push" && s.source === "seat:You" && s.action === "play");
      const batch = w.things.list.filter(t => own.has(t.id) && t.owner === null && t.data.spot === "pot")
        .map(t => {
          const t0 = Number(t.data.pathT0);
          return { id: t.id, before: own.get(t.id), atPayment: [...t.p], path: t.data.path, t0,
            from: [t.data.fromX, t.data.fromY, t.data.fromZ], start: pathAt(w.things.list, t, t0).p };
        });
      const center = [0, 1, 2].map(i => batch.reduce((a, t) => a + t.start[i], 0) / batch.length);
      const deltaMm = 1000 * Math.hypot(...center.map((v, i) => v - (rows[0]?.at?.[i] ?? NaN)));
      const rule = soundOfHappening(e);
      console.log(JSON.stringify({ key, keyTick, stamp, tick, published: w.tick, e, moves: w.hands.moves,
        seen: r.seenStacks, told: r.toldStacks, receipt: r.shortcutPaymentTick, early: w.things.shownEarly,
        rule, batch, center, deltaMm, rows }));
      assert.equal(e.tick, tick);
      assert.equal(r.toldStacks, 0);
      assert(!r.seenStacks);
      assert.equal(rows.length, 1);
      assert.equal(rows[0].tick, tick);
      assert.deepEqual(rows[0].at, placeOf("seat:You", w, config));
      assert.equal(rule?.force, Math.min(1, e.stacks / 8));
      assert(e.stacks > 0 && batch.length === e.stacks && new Set(batch.map(t => t.id)).size === e.stacks);
      assert(batch.every(t => t.path && Number.isFinite(t.t0) && t.start.every(Number.isFinite)));
      assert(Number.isFinite(deltaMm) && deltaMm > 0);
      paid.push(key);
      break;
    }
    assert.equal(paid.at(-1), key);
  }
  assert.deepEqual(paid.slice(0, 2), ["A", "B"]);
}, 60_000);
