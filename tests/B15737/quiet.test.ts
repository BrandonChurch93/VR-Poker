// M69: the quiet clock, not a flag in a test. Feed an early hand's events
// into the joined talk and read Vince's row as his puppet does. No night run.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { createNight } from "../../src/game/night";
import { lineSecondsFrom, readManifest } from "../../src/sound/manifest";
import { sirenDue, sirensOf, sirenStartTick, talkJoin } from "../../src/talk/system";
import { hisRow, wordlessOf, wordlessWanted } from "../../src/faces/wordless";

const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const seconds = lineSecondsFrom(readManifest(raw).manifest);
const span = raw.record.sfx.find((r: { id: string }) => r.id === "street.siren_pass").sounding;
const id = "F1.23";
const length = Math.round(seconds(id)! * config.clock.tickHz);

function table() {
  const w = emptyWorld(config, 2);
  w.talk.memory.nightsPlayed = 1;
  w.men.Vince.nextBusinessAt = Number.MAX_SAFE_INTEGER;
  const view = createNight({ seed: w.seed, player: null }).game.view();
  const ctx = { config, clock: clockNumbers(), random: createRandom(w.seed) };
  const join = talkJoin({ lineSeconds: seconds, soundingSpan: name => name === "street.siren_pass" ? span : null });
  join.hook(w, ctx);
  join.system.init(w, ctx);
  const night = join.talk()!;
  function tick(event?: GameEvent) {
    const t = w.tick;
    w.game.happenings = event ? [event] : [];
    if (event) night.tell(event, view);
    night.step(t, view);
    const own = w.talk.speaking.find(l => l.speaker === "Vince" && l.cutTick === null && l.endTick > t + 1);
    const row = hisRow(w, "Vince", t + 1, ctx, own);
    join.system.step(w, stillInputs(t, config), t, ctx);
    ++w.tick;
    return row;
  }
  function advance(n: number) { for (let i = 0; i < n; ++i) tick(); }
  function clear() {
    for (let i = 0; i < 1800; ++i) {
      tick();
      if (night.talk.calm() && !w.talk.speaking.length && night.talk.nextLineTick() === null) return;
    }
    throw Error("no calm interval");
  }
  tick({ kind: "night_started", seed: w.seed, tick: 0, hand: 0, nightNumber: 2, lastNightBust: false, startDollars: view.seats.You.dollars });
  clear();
  tick({ kind: "ante_called", tick: w.tick, hand: 1, stacks: 1, dollars: config.game.stackValue });
  clear();
  advance(60);
  const siren = () => {
    expect(sirenDue(w)).toBe(true);
    const row = tick();
    expect(sirensOf(w)[0]).toMatchObject({ phase: "early", setOff: false, quietEndTick: null });
    expect(sirenStartTick(w)).not.toBeNull();
    return row;
  };
  const refuse = () => {
    tick({ kind: "move_refused", tick: w.tick, hand: 1, tried: "call", reason: "too_few", words: "Too few" });
    expect(wordlessWanted(w)).toContain(id);
  };
  const rows = () => w.sound.events.filter(e => e.id === id);
  return { w, tick, advance, siren, refuse, rows, join };
}

it("the same refusal in a clear gap starts Vince's shipped tsk at settle and never enters talk", () => {
  const a = table();
  a.tick();
  a.refuse();
  const at = a.w.tick;
  a.advance(50);
  expect(a.rows()).toHaveLength(0);
  expect(a.tick()).toMatchObject({ lineId: id, startTick: at + 51, what: "sound" });
  expect(a.rows()).toMatchObject([{ action: "play", source: "Vince.mouth", key: "wordless:Vince" }]);
  expect(a.w.talk.speaking).toHaveLength(0);
});

it("no new discretionary mouth or sound starts in real siren quiet without an exchange", () => {
  const a = table();
  a.siren();
  a.refuse();
  a.advance(50);
  const row = a.tick();
  expect(sirenStartTick(a.w)).not.toBeNull();
  expect(a.w.talk.speaking).toHaveLength(0);
  expect({ row: row?.lineId, played: a.rows().length, logged: wordlessOf(a.w).length })
    .toEqual({ row: undefined, played: 0, logged: 0 });
});

it("a tsk already playing finishes through the start of quiet", () => {
  const a = table();
  a.refuse();
  a.advance(51);
  expect(a.siren()?.lineId).toBe(id);
  a.advance(length - 2);
  expect(a.tick()).toBeUndefined();
  expect(a.rows().map(r => r.action)).toEqual(["play"]);
  const r = wordlessOf(a.w)[0]!;
  expect(r.endTick - r.tick).toBe(length);
});

it("Vince's requested spoken line keeps its own start, duration and priority during quiet", () => {
  const a = table();
  a.siren();
  a.refuse();
  a.advance(49);
  const start = a.w.tick;
  expect(a.join.sayLine(a.w, "A4.07")).toBe(true);
  a.tick();
  const spoken = a.w.talk.started[0]!;
  expect(spoken).toMatchObject({ lineId: "A4.07", what: "line", startTick: start,
    endTick: start + Math.round(seconds("A4.07")! * config.clock.tickHz) });
  expect(a.tick()).toBe(spoken);
  expect(a.rows()).toHaveLength(0);
  expect(sirenStartTick(a.w)).not.toBeNull();
});

it("an expired tsk does not catch up or consume spacing; a fresh refusal after quiet plays", () => {
  const a = table();
  a.siren();
  const end = sirensOf(a.w)[0]!.soundEndTick;
  a.refuse();
  a.advance(113);
  expect(wordlessWanted(a.w)).not.toContain(id);
  expect(sirenStartTick(a.w)).not.toBeNull();
  a.advance(end - a.w.tick + 2);
  expect(sirenStartTick(a.w)).toBeNull();
  expect(a.rows()).toHaveLength(0);
  a.refuse();
  a.advance(51);
  expect(a.rows().map(r => r.action)).toEqual(["play"]);
});
