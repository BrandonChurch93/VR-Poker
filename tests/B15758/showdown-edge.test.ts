// Single-hand game + talk slices, not a puppet, playback or full-night run.
// Deal cards, not outcomes. Observe the real talk separately from a clear
// observer control, where a busy actor cannot conceal a missing cue.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type World } from "../../src/core/world";
import { freshDeck } from "../../src/game/cards";
import type { SeatName, ManName } from "../../src/game/events";
import { createNight } from "../../src/game/night";
import { gameNumbers } from "../../src/game/numbers";
import type { NightPlayer } from "../../src/game/player";
import { ACT_SECONDS, faceActsAt } from "../../src/faces/acts";
import { stepWitness } from "../../src/faces/witness";
import { hisRow, SETTLE_SECONDS, wordlessOf, wordlessWanted } from "../../src/faces/wordless";
import { lineSecondsFrom, readManifest } from "../../src/sound/manifest";
import { talkJoin } from "../../src/talk/system";

const seconds = lineSecondsFrom(readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest);
const targets = ["F1.09", "F1.21", "F1.37", "F1.38", "F1.41"];
const people = ["Sal", "Vince", "Donnie"] as const;
const base = gameNumbers();
// As in game.rules: no random bluffs or loose calls by weak hands.
const tight = (m: ManName) => ({ ...base.men[m], looseness: 0, bluff: 0 });
const numbers = { ...base, men: { Sal: tight("Sal"), Vince: tight("Vince"), Donnie: tight("Donnie") } };
const player: NightPlayer = {
  meanwhile: () => null, leavesNow: () => false,
  plan(step, view) {
    const stacks = step.what === "ante" ? base.anteStacks : step.what === "turn" ? view.toCallStacks : 0;
    return { waitSeconds: 1, why: "call, stand pat and show",
      input: step.what === "show" ? { do: "show" } : stacks ? { do: "push_stacks", stacks } : { do: "knock" } };
  },
};

function deal(hands: Record<SeatName, string>) {
  const deck = freshDeck();
  const top = [0, 1, 2, 3, 4].flatMap(i => base.order.map(seat => {
    const name = hands[seat].split(" ")[i];
    const at = deck.findIndex(c => String(c.rank) + c.suit === name);
    if (at < 0) throw Error("invalid or repeated card " + name);
    return deck.splice(at, 1)[0]!;
  }));
  return top.concat(deck);
}
const plain = { Sal: "3d 5h 7s 9c 13d", Donnie: "2c 4d 6h 8s 10c" };
const strong = "4c 5s 6c 7d 8h", best = "10h 11h 12h 13h 14h";
const hands = [
  { label: "bad beat", cards: { ...plain, You: best, Vince: strong }, expected: ["F1.09", "F1.37"] },
  { label: "strong win", cards: { ...plain, You: "9d 9h 3c 11s 14c", Vince: strong }, expected: ["F1.09", "F1.38"] },
  { label: "shown losses", cards: { You: best, Sal: strong, Vince: "2d 4h 6s 8c 12d", Donnie: "2s 3s 7s 9s 11s" },
    expected: ["F1.21", "F1.41"] },
];
const ctx = (w: World) => ({ config, clock: clockNumbers(), random: createRandom(w.seed) });
const span = Math.round(ACT_SECONDS * config.clock.tickHz);
const settle = Math.round(SETTLE_SECONDS * config.clock.tickHz);

function observe(w: World, tick: number, context: ReturnType<typeof ctx>) {
  const fresh: string[] = [];
  for (const m of people) {
    const mine = w.talk.speaking.find(l => l.speaker === m && (l.cutTick === null || l.cutTick > tick) && l.endTick > tick);
    hisRow(w, m, tick, context, mine);
    stepWitness(w, m, tick, config);
    const marker = w.men[m].witness;
    if (marker?.since === tick) fresh.push(marker.id);
    for (const a of faceActsAt(w, m, tick, config)) if (a.since === tick) fresh.push(a.id);
  }
  return fresh.filter(id => targets.includes(id)).sort();
}

for (const { label, cards, expected } of hands) it(label + ": first public push wait only", () => {
  const w = emptyWorld(config, 2), context = ctx(w);
  const join = talkJoin({ lineSeconds: seconds });
  const night = createNight({ seed: w.seed, numbers, player, forReader: false,
    stackedDeck: () => deal(cards), hook: join.hook(w, context) ?? undefined });
  join.system.init(w, context);
  const clear = emptyWorld(config, w.seed), quiet = ctx(clear);
  talkJoin({ lineSeconds: seconds }).hook(clear, quiet);
  for (const m of people) clear.men[m].nextBusinessAt = Number.MAX_SAFE_INTEGER;
  const lines = new Map<string, number[]>();
  let shown = 0, since = -1, push = -1, lastSpeech = -Infinity, possible = 0;
  const live: string[] = [], forbidden: string[] = [];
  const check = (id: string) => { if (targets.includes(id)) forbidden.push(id); };
  for (const id of targets) expect(seconds(id)).toBeUndefined();
  expect(seconds("F1.06")).toBeGreaterThan(0);
  while (!night.over && night.tick < 20_000) {
    const t = night.tick, T = t + 1;
    w.tick = t;
    night.step();
    const g = w.game;
    g.happenings = night.events.slice(shown);
    shown = night.events.length;
    g.view = night.game.view();
    g.pending = night.pending();
    g.waitingSince = night.waitingSince;
    g.nextStepTick = night.nextStepTick;
    g.nextNudgeTick = night.nextNudgeTick;
    const ended = g.happenings.find(e => e.kind === "pot_ended");
    if (ended) {
      expect(ended).toMatchObject({ tick: t, endedBy: "showdown" });
      expect(g.pending?.what).toBe("push_pot");
      expect(g.waitingSince).toBe(t);
      since = T;
    }
    if (g.happenings.some(e => e.kind === "pot_pushed")) push = T;
    if ([...w.talk.speaking, ...w.talk.started].some(l => l.cutTick === null && l.endTick > T)) lastSpeech = T;
    if (since >= 0) {
      const ids = observe(w, T, context);
      if (T === since) live.push(...ids);
      else expect(ids).toEqual([]);
      // Same game events/view, separate idle actors: no invented event,
      // no replacement speech, no media. F1.06 is a real request control.
      clear.tick = t;
      Object.assign(clear.game, g);
      expect(observe(clear, T, quiet)).toEqual(T === since ? expected : []);
      for (const world of [w, clear]) {
        const wants = wordlessWanted(world);
        wants.forEach(check);
        if (T === since) expect(wants.includes("F1.06")).toBe(ended?.kind === "pot_ended" && ended.lostAtTheEnd.includes("Sal"));
      }
      if (T === since + settle - 1 && expected.includes("F1.41"))
        expect(wordlessWanted(clear)).toContain("F1.06");
    }
    join.system.step(w, stillInputs(t, config), t, context);
    for (const l of w.talk.started) check(l.lineId);
    for (const l of w.talk.speaking) {
      if (since < 0 || T >= since + span) continue;
      const key = l.speaker + ":" + l.lineId;
      const range = lines.get(key) ?? [T, T];
      range[1] = T;
      lines.set(key, range);
    }
    if (since >= 0 && T >= since + settle && T < since + span && T - lastSpeech >= settle && !w.talk.speaking.length) possible++;
    if (push >= 0 && T >= Math.max(push + 1, since + span)) break;
  }
  expect(since).toBeGreaterThan(0);
  expect(push).toBeGreaterThan(since);
  for (const world of [w, clear]) {
    wordlessOf(world).forEach(r => check(r.id));
    world.sound.events.forEach(e => check(e.id));
  }
  expect(forbidden).toEqual([]);
  console.log(JSON.stringify({ label, since, push, clear: expected, live, lines: Object.fromEntries(lines),
    gestureEndExclusive: since + span, settle, possibleBeforeBodyAndBookingChecks: possible }));
});
