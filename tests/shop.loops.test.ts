// THE SHOP'S LOOPS CARRY loop AND A KEY WHILE THEY RUN, AND A STOP ROW AT THE END (the lead's B3517 (5), Dec 8, 2026,
// by the sound's owner's finding of 3:40 AM MT: "ext.blast and tape.hiss are loops written with a key and no loop").
// sound/sounds.json names both of kind `loop`. A row of the sound's log without loop plays its file once and ends
// (src/core/world.ts, SoundEvent.loop: "True: it loops until a stop with the same key"), so a blast held longer than
// its file, or a tape longer than the hiss, went on in silence.
//
// The rows read the sound's log itself (world.sound.events), in a night: the use is given to the shop's engine as
// its system gives it (useItem), and the log is read after the tick has run.
import { describe, expect, it } from "vitest";
import { makeWorldTake, startNight } from "../src/capture/worldtake";
import { presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import type { ItemUseAction } from "../src/shop/items";
import { TUNING } from "../src/sound/tuning";

const RUN_TICKS = 60;
const ROWS: readonly (readonly [string, string, readonly ItemUseAction[], ItemUseAction])[] = [
  ["tape.hiss", "the boombox plays, and is stopped", [{ item: "boombox", kind: "play" }], { item: "boombox", kind: "stop" }],
  ["ext.blast", "the extinguisher's pin is pulled, it is squeezed, and let go", [{ item: "extinguisher", kind: "pull_pin" }, { item: "extinguisher", kind: "squeeze", men: [] }], { item: "extinguisher", kind: "release" }],
];

describe("the shop's loops in the sound's log (B3517 (5))", () => {
  it.each(ROWS)("%s (%s): one play row with loop and a key while it runs, a stop row under that key at the end, none left open", (id, _name, starts, end) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === id).map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `${id} ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || `no ${id} row`;
    for (const use of starts) shop.useItem(use);
    night.engine.step(RUN_TICKS);
    const running = rowsNow();
    const toldRunning = `${RUN_TICKS} ticks after it began, in the sound's log: ${tell(running)}`;
    console.log(`MEASURED ${toldRunning}`);
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    shop.useItem(end);
    night.engine.step(RUN_TICKS);
    const ended = rowsNow();
    const toldEnded = `${RUN_TICKS} ticks after it ended, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
    expect(ended[1]!.tick, toldEnded).toBeGreaterThan(ended[0]!.tick);
  });

  // THE FLARE'S BURN (the lead's B3537 (3): "what the list names a loop is one looped voice with a key, and a stop row
  // when its source stops"; sound/sounds.json, flare.burn: kind loop, "while the flare burns").
  const FLARE_ENDS = [
    ["it burns out (config.shop.flareBurnSeconds)", "out"],
    ["the extinguisher puts it out", "blast"],
    ["the night begins anew (the engine's onNewNight)", "night"],
  ] as const;
  it.each(FLARE_ENDS)("flare.burn: one play row with loop and a key while the flare burns, and a stop row under that key when %s", (_name, way) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === "flare.burn").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `flare.burn ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no flare.burn row";
    shop.useItem({ item: "flare", kind: "strike" });
    night.engine.step(RUN_TICKS);
    const running = rowsNow();
    const toldRunning = `${RUN_TICKS} ticks after the strike, in the sound's log: ${tell(running)}`;
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    const burnTicks = Math.round(night.engine.ctx.config.shop.flareBurnSeconds * night.engine.ctx.config.clock.tickHz);
    if (way === "out") night.engine.step(burnTicks);
    else if (way === "blast") {
      shop.useItem({ item: "extinguisher", kind: "pull_pin" });
      shop.useItem({ item: "extinguisher", kind: "squeeze", men: [] });
      shop.useItem({ item: "extinguisher", kind: "release" });
      night.engine.step(RUN_TICKS);
    } else {
      shop.onNewNight();
      night.engine.step(RUN_TICKS);
    }
    const ended = rowsNow();
    const toldEnded = `after ${way === "out" ? `${burnTicks} ticks more (the burn's whole time)` : way === "blast" ? "the extinguisher's squeeze" : "onNewNight"}, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED (${way}) ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
    if (way === "out") expect(ended[1]!.tick, `${toldEnded}; the burn's time is ${burnTicks} ticks`).toBeLessThanOrEqual(burnTicks + 2);
  });

  // THE SPRAY'S STREAM (B3537 (3); sound/sounds.json, spray.stream: kind loop, "while the nozzle is held down"). The
  // shop's use of the hairspray carries `stream` and no word for the nozzle let go, so "held down" is read as: the
  // stream is asked for again on every tick it is held. The voice begins at the first asking and ends on the first
  // tick with none, so it cannot outlive its source.
  it("spray.stream: one play row with loop and a key while the stream is asked for on every tick, and a stop row under that key on the first tick it is not", () => {
    const HELD_TICKS = 30;
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === "spray.stream").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `spray.stream ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no spray.stream row";
    for (let i = 0; i < HELD_TICKS; i++) {
      shop.useItem({ item: "hairspray", kind: "spray", men: [], stream: true });
      night.engine.step(1);
    }
    const running = rowsNow();
    const toldRunning = `the stream asked for on each of ${HELD_TICKS} ticks, in the sound's log: ${tell(running)}`;
    console.log(`MEASURED ${toldRunning}`);
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    night.engine.step(RUN_TICKS);
    const ended = rowsNow();
    const toldEnded = `${RUN_TICKS} ticks after the last asking, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
    expect(ended[1]!.tick, toldEnded).toBeLessThanOrEqual(HELD_TICKS + 2);
  });

  // A CUT ASKED OF CLIPPERS THAT DO NOT RUN (B3537 (1), (3)). The shop's use `cut` can be given with no switch-on
  // before it (a press, a row). Its voice is the list's loop all the same, and its source (running clippers in
  // hair) is not there: the stop row follows on the engine's next step.
  it("clip.cut asked of clippers that were never switched on: a play row with loop and a key, and a stop row under that key on the engine's next step", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    shop.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" });
    night.engine.step(RUN_TICKS);
    const rows = world.sound.events.slice(logBefore).filter((e) => e.id === "clip.cut").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const told = `${RUN_TICKS} ticks after a cut of Vince's hair with no switch-on, in the sound's log: ${rows.map((r) => `clip.cut ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no clip.cut row"}`;
    console.log(`MEASURED ${told}`);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[0]!.loop, told).toBe(true);
    expect(typeof rows[0]!.key, told).toBe("string");
    expect(rows[1]!.key, told).toBe(rows[0]!.key);
    expect(rows[1]!.tick - rows[0]!.tick, told).toBeLessThanOrEqual(2);
  });

  // NO LOOP OUTLIVES ITS NIGHT (the lead's B3553 (1), Dec 8, 2026: "At the night's last tick every loop of yours still
  // running gets a stop row whose cause reads night ended"). The world's row of the sound's log has no place for a
  // cause (src/core/world.ts, SoundEvent), so the cause is read on the shop's own hook of that row (engine.sounds).
  /** The shop's hooks that stop `id` and say their cause. */
  const causesOf = (shop: { readonly sounds: readonly object[] }, id: string): (string | undefined)[] =>
    (shop.sounds as readonly { id: string; action?: string; cause?: string }[]).filter((h) => h.id === id && h.action === "stop").map((h) => h.cause);
  const NIGHT_LOOPS: readonly (readonly [string, readonly ItemUseAction[]])[] = [
    ["tape.hiss", [{ item: "boombox", kind: "play" }]],
    ["ext.blast", [{ item: "extinguisher", kind: "pull_pin" }, { item: "extinguisher", kind: "squeeze", men: [] }]],
    ["flare.burn", [{ item: "flare", kind: "strike" }]],
  ];
  // The night ends as the game ends it: the player leaves (the move `leave`). From that tick the game's view says
  // the night is over (view.nightOver) and the shop takes no press and no use of the hands (its gate's nightOver,
  // src/shop/system.ts), so nothing the player does can stop a loop any more: that is the tick the shop ends them.
  // The happening night_ended is the dealer's, said later (MEASURED Dec 8, 2026, 4:35 AM MT: player_left on tick 91
  // of a leave scripted on tick 90, the view's nightOver true, and no night_ended in the 600 ticks after).
  it.each(NIGHT_LOOPS)("%s still running when the night is over (the player leaves; the game's view says nightOver): a stop row under its key on that tick, and the shop's hook says its cause: night ended (B3553 (1))", (id, starts) => {
    const LEAVE_TICK = 90;
    const night = startNight({ preset: "night.later", seed: 1987, script: [{ tick: LEAVE_TICK, moves: [{ do: "leave" }] }] });
    const world = night.engine.world;
    const tickBefore = world.tick;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    for (const use of starts) shop.useItem(use);
    let endedOn: number | null = null;
    for (let i = 0; i < 300; i++) {
      night.engine.step(1);
      if (endedOn === null && (world.game.over || world.game.view?.nightOver === true)) endedOn = world.tick - tickBefore;
    }
    const rows = world.sound.events.slice(logBefore).filter((e) => e.id === id).map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const causes = causesOf(shop, id);
    const told = `the player's leave scripted on tick ${LEAVE_TICK}; the game's view said the night was over from tick ${endedOn}; in the sound's log: ${rows.map((r) => `${id} ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || `no ${id} row`}; the causes on the shop's stop hooks: ${causes.join(", ") || "none"}`;
    console.log(`MEASURED ${told}`);
    expect(endedOn, told).not.toBeNull();
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[1]!.key, told).toBe(rows[0]!.key);
    expect(Math.abs(rows[1]!.tick - endedOn!), told).toBeLessThanOrEqual(1);
    expect(causes, told).toEqual(["night ended"]);
  });
  // The night of a gag has no night_ended: it is the gag's own length (SHOP_GAGS[name].seconds, the preset's
  // seconds), and it is played here as the sound's owner's row plays it (tests/livesound.looprows.test.ts).
  // THE BAR MOVED BY THE LEAD'S WORD (B3774 (4), Dec 8, 2026: "The boombox's stop row comes 3 ticks sooner"): the
  // row held the stop row on the night's last tick, not before it. The hiss's stop row now comes its own fade
  // before that tick (the row of B3774 (4) below holds the tick itself); this row holds that it is there, under
  // its key, no more than the fade before the night's last tick, and its cause.
  it("the gag use.boombox.play played for its own length: tape.hiss, still running, gets a stop row under its key no more than its fade before the night's last tick, and the shop's hook says its cause: night ended (B3553 (1), B3774 (4))", () => {
    const name = "use.boombox.play";
    const ticks = SHOP_GAGS[name]!.seconds * 60;
    const night = startNight({ preset: presetOfGag(name) });
    const world = night.engine.world;
    const tickBefore = world.tick;
    for (let t = 0; t < ticks; t++) night.engine.step(1);
    const rows = world.sound.events.filter((e) => e.id === "tape.hiss").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const causes = causesOf(night.set.shop.engine(), "tape.hiss");
    const told = `the gag's night is ${ticks} ticks; in the sound's log: ${rows.map((r) => `tape.hiss ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no tape.hiss row"}; the causes on the shop's stop hooks: ${causes.join(", ") || "none"}; world.shop.boomboxPlaying at the end: ${world.shop.boomboxPlaying}`;
    console.log(`MEASURED ${told}`);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[1]!.key, told).toBe(rows[0]!.key);
    // The row's own bar: no sooner than the stop's fade before the last tick (the tape is to be heard for as much
    // of the gag as the fade leaves), and not after the gag.
    const fade = Math.max(1, Math.round(TUNING.stopFadeSeconds * 60));
    expect(ticks - rows[1]!.tick, told).toBeGreaterThanOrEqual(0);
    expect(ticks - rows[1]!.tick, told).toBeLessThanOrEqual(1 + fade);
    expect(causes, told).toEqual(["night ended"]);
  });

  // NO LOOP VOICE IS ALIVE AT A GAG'S LAST TICK (the lead's B3774 (4), Dec 8, 2026: "The boombox's stop row comes 3
  // ticks sooner so that 0 of 24 loop voices are alive at the gag's last tick"). A stop row of the shop carries the
  // sound's own stop fade (B3593 (2)): max(1, round(TUNING.stopFadeSeconds x tickHz)) ticks, 3 at 0.05 s and 60
  // ticks, and the player ends the voice over those ticks. Written on the gag's last tick, the hiss's stop row left
  // its voice sounding 50 ms past the gag (MEASURED by the sound's owner through the real player over the 125 gags:
  // 1 of the 24 loop voices alive at its gag's last tick, use.boombox.play's tape.hiss). The row holds the log's own
  // numbers: the stop row's tick and its fade end on the gag's last stepped tick, and not before it (the tape is to
  // be heard for as much of the gag as the fade leaves).
  it("the gag use.boombox.play played for its own length: tape.hiss's stop row and its fade end on the gag's last stepped tick, the stop row its own fadeTicks sooner than that tick (B3774 (4))", () => {
    const name = "use.boombox.play";
    const ticks = SHOP_GAGS[name]!.seconds * 60;
    const night = startNight({ preset: presetOfGag(name) });
    const world = night.engine.world;
    for (let t = 0; t < ticks; t++) night.engine.step(1);
    const last = ticks - 1;
    const rows = world.sound.events.filter((e) => e.id === "tape.hiss").map((e) => ({ action: e.action, tick: e.tick - night.startTick, key: e.key, fadeTicks: e.fadeTicks }));
    const stop = rows.find((r) => r.action === "stop");
    const told = `the gag's night is ${ticks} ticks, its last stepped tick ${last} (counted from night.startTick); in the sound's log: ${rows.map((r) => `tape.hiss ${r.action} on tick ${r.tick}, key ${r.key}, fadeTicks ${r.fadeTicks}`).join("; ") || "no tape.hiss row"}; the stop row's fade ends on tick ${stop ? stop.tick + (stop.fadeTicks ?? 0) : "none"}, ${stop ? stop.tick + (stop.fadeTicks ?? 0) - last : "no"} ticks after the gag's last`;
    console.log(`MEASURED ${told}`);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(stop!.key, told).toBe(rows[0]!.key);
    expect(stop!.fadeTicks, told).toBe(Math.max(1, Math.round(TUNING.stopFadeSeconds * 60)));
    expect(stop!.tick + stop!.fadeTicks!, told).toBe(last);
  });

  // A TAKE NAMED LONGER THAN ITS GAG (the lead's B3586 (1), Dec 8, 2026). The shop ends its loops on the last tick of
  // a gag's own length because a gag's night says no end of its own (B3553 (1), B3554 (b)); the world does not tell
  // the shop how long a take is. A take of the gag's preset may be named longer than the gag (MEASURED Dec 8, 2026,
  // 5:15 AM MT, from the records committed under pipeline/look/bench: stills of the film tier of the preset
  // shop.lighter at tick 4,440, the gag buy.lighter being 1,140 ticks). In such a take the night goes on, and a
  // loop whose source still runs must sound on: it is asked for again on the tick after the gag's last, under the
  // same key, and what made it run is not changed (the tape plays on, the flare burns on).
  const PAST_THE_GAG_TICKS = 300;
  it.each([
    ["use.boombox.play", "tape.hiss", null],
    ["use.flare.strike", "flare.burn", { item: "flare", kind: "strike" }],
  // THE BAR MOVED FOR THE HISS BY THE LEAD'S WORD (B3774 (4)): its stop row comes its fade before the gag's last
  // tick, and it is asked for again on the first tick past the gag, not on the tick after its stop row (the three
  // ticks between are the gag's own: a voice asked for again there would be alive on the gag's last tick). The
  // flare's bar stands as it stood.
  ] as const)("the gag %s in a take named longer than the gag: %s, stopped at the gag's end (cause night ended; the hiss its fade before the last tick, the flare on it), is asked for again on the first tick past the gag under the same key, and is not stopped again while its source runs (B3586 (1), B3774 (4))", (name, id, lateUse) => {
    const ticks = SHOP_GAGS[name]!.seconds * 60;
    const night = startNight({ preset: presetOfGag(name) });
    const world = night.engine.world;
    const tickBefore = world.tick;
    const shop = night.set.shop.engine();
    // The flare of its own gag has burnt down before the gag's end (20 s of the gag's 40): it is struck again
    // 60 ticks before the gag's last tick, so that it burns across it.
    for (let t = 0; t < ticks; t++) {
      if (lateUse !== null && t === ticks - 60) shop.useItem(lateUse);
      night.engine.step(1);
    }
    const runsAtTheGagsEnd = id === "tape.hiss" ? world.shop.boomboxPlaying : shop.recovery.room.flareLitUntilTick !== null;
    for (let t = 0; t < PAST_THE_GAG_TICKS; t++) night.engine.step(1);
    const runsAfter = id === "tape.hiss" ? world.shop.boomboxPlaying : shop.recovery.room.flareLitUntilTick !== null;
    const all = world.sound.events.filter((e) => e.id === id).map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    // The rows from the last play row before the gag's end on.
    const from = all.map((r) => r.action === "play" && r.tick < ticks - 1).lastIndexOf(true);
    const rows = all.slice(Math.max(0, from));
    const told = `the gag's own length is ${ticks} ticks, the take ${ticks + PAST_THE_GAG_TICKS}; its source ran at the gag's end: ${runsAtTheGagsEnd}, and ${PAST_THE_GAG_TICKS} ticks after: ${runsAfter}; in the sound's log from its last play row before the gag's end: ${rows.map((r) => `${id} ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || `no ${id} row`}`;
    console.log(`MEASURED ${told}`);
    expect(runsAtTheGagsEnd, told).toBe(true);
    expect(runsAfter, `${told}; what made it run is to run on`).toBe(true);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop", "play"]);
    const ahead = id === "tape.hiss" ? Math.max(1, Math.round(TUNING.stopFadeSeconds * 60)) : 0;
    expect(ticks - rows[1]!.tick, told).toBeGreaterThanOrEqual(ahead);
    expect(ticks - rows[1]!.tick, told).toBeLessThanOrEqual(1 + ahead);
    expect(rows[2]!.tick - rows[1]!.tick, told).toBe(1 + ahead);
    expect(rows[2]!.loop, told).toBe(true);
    expect(rows[2]!.key, told).toBe(rows[0]!.key);
  });

  // A STOP ROW OF THE SHOP SAYS ITS FADE (the lead's B3593 (2), passed by the sound's owner Dec 8, 2026, 5:31 AM MT:
  // "his stop rows through quiet, 3 ticks, or fadeTicks on his hook ... so the log says what plays"). The sound's
  // own stop (quiet, src/sound/log.ts) writes max(1, round(TUNING.stopFadeSeconds x tickHz)) ticks: 3 at 0.05 s and
  // 60 ticks. The shop's stop rows are to carry the same, read from the sound's number, not written again here.
  // MEASURED by the sound's owner on a038994d over the 125 gags: every stop row of the shop held fadeTicks 0, so
  // the player ended each voice in 0 s.
  const STOPS: readonly (readonly [string, readonly ItemUseAction[], readonly ItemUseAction[]])[] = [
    ["tape.hiss", [{ item: "boombox", kind: "play" }], [{ item: "boombox", kind: "stop" }]],
    ["tape.music", [{ item: "boombox", kind: "play" }], [{ item: "boombox", kind: "stop" }]],
    ["ext.blast", [{ item: "extinguisher", kind: "pull_pin" }, { item: "extinguisher", kind: "squeeze", men: [] }], [{ item: "extinguisher", kind: "release" }]],
    ["clip.buzz", [{ item: "clippers", kind: "switch_on" }], [{ item: "clippers", kind: "switch_off" }]],
    ["clip.cut", [{ item: "clippers", kind: "switch_on" }, { item: "clippers", kind: "cut", man: "Vince", zone: "hair" }], [{ item: "clippers", kind: "left_hair" }]],
    ["flare.burn", [{ item: "flare", kind: "strike" }], [{ item: "extinguisher", kind: "pull_pin" }, { item: "extinguisher", kind: "squeeze", men: [] }, { item: "extinguisher", kind: "release" }]],
    ["spray.stream", [{ item: "hairspray", kind: "spray", men: [], stream: true }], []],
  ];
  it.each(STOPS)("%s: the stop row the shop writes carries the sound's own stop fade, max(1, round(TUNING.stopFadeSeconds x tickHz)) ticks, and no stop row of the shop is a cut in 0 ticks (B3593 (2))", (which, starts, ends) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const id = which === "tape.music" ? night.engine.ctx.config.music.tape.id : which;
    const want = Math.max(1, Math.round(TUNING.stopFadeSeconds * night.engine.ctx.config.clock.tickHz));
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    for (const use of starts) shop.useItem(use);
    night.engine.step(RUN_TICKS);
    for (const use of ends) shop.useItem(use);
    night.engine.step(RUN_TICKS);
    const stops = world.sound.events.slice(logBefore).filter((e) => e.id === id && e.action === "stop").map((e) => ({ tick: e.tick - tickBefore, key: e.key, fadeTicks: e.fadeTicks }));
    const told = `the sound's stop fade is ${TUNING.stopFadeSeconds} s, ${want} ticks; in the sound's log: ${stops.map((r) => `${id} stop on tick ${r.tick}, key ${r.key}, fadeTicks ${r.fadeTicks}`).join("; ") || `no stop row of ${id}`}`;
    console.log(`MEASURED (${which}) ${told}`);
    expect(stops.length, told).toBeGreaterThanOrEqual(1);
    for (const r of stops) expect(r.fadeTicks, told).toBe(want);
  });
  // The stop rows the night's end and a gag's last tick write carry it too.
  it("the stop rows written when the night is over and on a gag's last tick carry the sound's own stop fade (B3593 (2))", () => {
    const want = Math.max(1, Math.round(TUNING.stopFadeSeconds * 60));
    const left = startNight({ preset: "night.later", seed: 1987, script: [{ tick: 90, moves: [{ do: "leave" }] }] });
    left.engine.step(30);
    left.set.shop.engine().useItem({ item: "flare", kind: "strike" });
    left.engine.step(300);
    const name = "use.boombox.play";
    const gag = startNight({ preset: presetOfGag(name) });
    for (let t = 0; t < SHOP_GAGS[name]!.seconds * 60; t++) gag.engine.step(1);
    const stops = [...left.engine.world.sound.events.filter((e) => e.id === "flare.burn"), ...gag.engine.world.sound.events.filter((e) => e.id === "tape.hiss")].filter((e) => e.action === "stop").map((e) => ({ id: e.id, tick: e.tick, fadeTicks: e.fadeTicks }));
    const told = `the sound's stop fade is ${want} ticks; ${stops.map((r) => `${r.id} stop on tick ${r.tick}, fadeTicks ${r.fadeTicks}`).join("; ") || "no stop row"}`;
    console.log(`MEASURED ${told}`);
    expect(stops.map((r) => r.id), told).toEqual(["flare.burn", "tape.hiss"]);
    for (const r of stops) expect(r.fadeTicks, told).toBe(want);
  });

  // THE TAKE TELLS THE SHOP ITS LAST TICK (the lead's B3633, Dec 8, 2026; agreed with the engine's owner):
  // set.shop.takeEndsAt(lastTick). THE CONVENTION: lastTick is the LAST STEPPED tick of the take, inclusive, as the
  // world's tick: night.startTick + ticks - 1 for a take of `ticks` ticks (src/core/engine.ts: a step is given
  // tick = world.tick and world.tick is raised after it, so a take of 1,860 ticks from tick 0 steps ticks 0 to
  // 1859). night.startTick + ticks is one tick late: no step is ever given it. Told its take's last tick, the shop
  // writes its loops' stop rows there (cause night ended) and nothing at the gag's own length. A night that is told
  // nothing (live play, the headset) stays as the rows above have it.
  it.each([
    ["300 ticks longer than the gag", 300],
    ["as long as the gag", 0],
    ["660 ticks shorter than the gag", -660],
  ] as const)("the gag use.boombox.play in a night told its take's last tick, set.shop.takeEndsAt(night.startTick + ticks - 1), the take %s: tape.hiss gets one stop row, on that last stepped tick and under its key, cause night ended, and no row at the gag's length (B3633)", (_name, past) => {
    const name = "use.boombox.play";
    const gagTicks = SHOP_GAGS[name]!.seconds * 60;
    const ticks = gagTicks + past;
    const night = startNight({ preset: presetOfGag(name) });
    const world = night.engine.world;
    expect(world.tick, "the world stands on the night's start tick before the first step").toBe(night.startTick);
    night.set.shop.takeEndsAt(night.startTick + ticks - 1);
    for (let t = 0; t < ticks; t++) night.engine.step(1);
    const rows = world.sound.events.filter((e) => e.id === "tape.hiss").map((e) => ({ action: e.action, tick: e.tick - night.startTick, loop: e.loop, key: e.key, fadeTicks: e.fadeTicks }));
    const causes = causesOf(night.set.shop.engine(), "tape.hiss");
    const told = `the gag's own length is ${gagTicks} ticks, the take ${ticks}, its last stepped tick ${ticks - 1} (counted from night.startTick); in the sound's log: ${rows.map((r) => `tape.hiss ${r.action} on tick ${r.tick}, key ${r.key}, fadeTicks ${r.fadeTicks}`).join("; ") || "no tape.hiss row"}; the causes on the shop's stop hooks: ${causes.join(", ") || "none"}; world.shop.boomboxPlaying at the end: ${world.shop.boomboxPlaying}`;
    console.log(`MEASURED ${told}`);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[1]!.key, told).toBe(rows[0]!.key);
    expect(rows[1]!.tick, told).toBe(ticks - 1);
    expect(causes, told).toEqual(["night ended"]);
    // Nothing that sounds is changed: the tape is drawn playing on the take's last frame.
    expect(world.shop.boomboxPlaying, told).toBe(true);
  });

  it("a night with no gag told its take's last tick (set.shop.takeEndsAt): tape.hiss, still running, gets its stop row on that tick, cause night ended, and a tick told that is already past changes nothing (B3633)", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === "tape.hiss").map((e) => ({ action: e.action, tick: e.tick - tickBefore, key: e.key }));
    // A tick already stepped: no step is given it again, so nothing is written for it.
    night.set.shop.takeEndsAt(tickBefore - 1);
    shop.useItem({ item: "boombox", kind: "play" });
    night.engine.step(40);
    const before = rowsNow();
    night.set.shop.takeEndsAt(tickBefore + 59);
    night.engine.step(20);
    const rows = rowsNow();
    const causes = causesOf(shop, "tape.hiss");
    const told = `40 ticks with a past tick told: ${before.map((r) => `tape.hiss ${r.action} on tick ${r.tick}`).join("; ") || "no tape.hiss row"}; told tick ${59} and stepped to 60: ${rows.map((r) => `tape.hiss ${r.action} on tick ${r.tick}, key ${r.key}`).join("; ") || "no tape.hiss row"}; causes: ${causes.join(", ") || "none"}`;
    console.log(`MEASURED ${told}`);
    expect(before.map((r) => r.action), told).toEqual(["play"]);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[1]!.tick, told).toBe(59);
    expect(rows[1]!.key, told).toBe(rows[0]!.key);
    expect(causes, told).toEqual(["night ended"]);
  });

  // THE SEAM AT A GAG'S LENGTH: NOT MET, by name (the lead's B3605 (2), Dec 8, 2026: "one row, an expected fail by
  // name, that a take stepped past its gag writes no stop and play pair under one key at the gag's length"). The
  // shop cannot meet it alone: it is not told how long a take is, so it stops its loops on the gag's last tick and
  // asks for them again on the next (the rows of B3586 (1) above). The row goes through makeWorldTake, the one place
  // a take's length is known (the lead's B3633), so it is red on the exact seam. The cure is the engine's owner's:
  // makeWorldTake tells the shop the take's last stepped tick, set.shop.takeEndsAt(night.startTick + ticks - 1)
  // (src/capture/worldtake.ts, not the shop's); owed before Phase 7's takes. When that call lands this row passes
  // and the mark comes off. Its second bar keeps a false cure out (a shop that never stops its loops would write no
  // pair either): the hiss's last row is its stop on the take's last stepped tick.
  it.fails("the gag use.boombox.play in a take made by makeWorldTake 300 ticks longer than the gag: NOT MET (B3605 (2)): no stop row and play row of tape.hiss stand one tick apart under one key at the gag's length, and its one stop row is on the take's last stepped tick, startTick + ticks - 1", () => {
    const name = "use.boombox.play";
    const gagTicks = SHOP_GAGS[name]!.seconds * 60;
    const ticks = gagTicks + PAST_THE_GAG_TICKS;
    const take = makeWorldTake({ preset: presetOfGag(name), ticks });
    const rows = take.sound.filter((e) => e.id === "tape.hiss").map((e) => ({ action: e.action, tick: e.tick - take.startTick, key: e.key }));
    const pairs = rows.filter((r, i) => r.action === "stop" && rows[i + 1]?.action === "play" && rows[i + 1]!.key === r.key && rows[i + 1]!.tick - r.tick <= 1);
    const shopAtTheEnd = take.slices.shop[take.slices.shop.length - 1]![1] as { boomboxPlaying: boolean };
    const told = `the gag's own length is ${gagTicks} ticks, the take ${take.ticks}, its last stepped tick ${take.ticks - 1} (counted from the take's startTick ${take.startTick}); in the take's sound: ${rows.map((r) => `tape.hiss ${r.action} on tick ${r.tick}, key ${r.key}`).join("; ") || "no tape.hiss row"}; shop.boomboxPlaying in the take's last state: ${shopAtTheEnd.boomboxPlaying}`;
    console.log(`MEASURED ${told}`);
    // The tape is to play on, and its hiss with it.
    expect(take.ticks, told).toBe(ticks);
    expect(shopAtTheEnd.boomboxPlaying, told).toBe(true);
    expect(rows[0]?.action, told).toBe("play");
    expect(pairs, told).toEqual([]);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[1]!.tick, told).toBe(take.ticks - 1);
  });
});
