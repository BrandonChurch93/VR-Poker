// SAL'S BODY TURNS TO THE SEAT WHOSE TURN BEGINS (the register's rows sal.action.look-at-the-player and
// sal.action.look-at-another-man; the lead's B8028, Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so: the file holds three performances of a look at the player and three of a look at another man. One
// of the six was reachable (number 1 of the first, by "lean in") and it was drawn on no tick of four whole nights;
// in his rest his body held one pose while his head and eyes went to the seat whose turn began.
//
// Now: when the player's turn begins, and when a man's turn begins with no bet before him, the dealer's body
// turns with his eyes: a reaction of his own that rides his rest (`inRest`; src/scenes/sal/puppet/system.ts,
// `ridesForTest`), picked by the seat, the hand and the round with no stream read, and as long as the
// performance. It is begun only where nothing of his is going; while it goes every rule of his step reads the
// rest he is in, so his business, his looks, his laughs and what the game asks of him come on the ticks and with
// the draws they came with, and cut the turn; a turn that runs out leaves his rest as it was. The last row
// steps the same night with the turns and without and holds that nothing else of it moves. The same carries the
// steps his call of the ante has left when the game's seconds end it (`rideSteps`; tests/men.salante.test.ts),
// and the last row holds it of them too.
//
// The rows read ticks and steps only; seconds are printed, never asserted against a wall clock.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { performanceAt, playedFor } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS, TURN_MAN_WAYS, TURN_PLAYER_WAYS, TURN_TO_MAN, TURN_TO_PLAYER } from "../src/scenes/sal/puppet/actions";
import { RESPONSES } from "../src/scenes/sal/puppet/respond";
import { ridesForTest } from "../src/scenes/sal/puppet/system";
import { MARK_SOUNDS, SAL_ANTE_RAP } from "../src/sound/system";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const STEPS = seconds.steps as Readonly<Record<string, number>>;
const NAMES = new Set(Object.keys(STEPS));
const playerClip = (way: number): string => `sal.action.look-at-the-player.${way + 1}`;
const manClip = (way: number): string => `sal.action.look-at-another-man.${way + 1}`;
const clipOf = (action: string, way: number): string => (action === TURN_TO_PLAYER ? playerClip(way) : manClip(way));
const ROUNDS = ["before_draw", "after_draw"] as const;

describe("Sal's body turns to the seat whose turn begins", () => {
  it("is two reactions that ride his rest, their performance picked by the seat, the hand and the round", () => {
    for (const name of [TURN_TO_PLAYER, TURN_TO_MAN]) {
      const def = ACTIONS[name]!;
      expect(def.kind, name).toBe("react");
      expect(def.inRest, name).toBe(true);
      expect(def.variants, name).toBe(1);
      expect(def.byArgs, name).toBe(3);
      // No look of its own (the look it comes with is the look the seat's turn always had) and the stand-in rests.
      expect(def.look, name).toBeUndefined();
      expect(def.keys(0, [], {} as never), name).toEqual([]);
    }
    expect([TURN_PLAYER_WAYS, TURN_MAN_WAYS]).toEqual([3, 3]);
    // No other action of the table rides his rest.
    expect(Object.entries(ACTIONS).filter(([, d]) => d.inRest).map(([name]) => name).sort()).toEqual([TURN_TO_MAN, TURN_TO_PLAYER].sort());
    // The player: the one after the one he last did, whatever the hand and the round; the first where he did none.
    const player = ACTIONS[TURN_TO_PLAYER]!;
    expect(player.variantOf!(["You", 7, "after_draw"])).toBe(0);
    expect([0, 1, 2].map((last) => player.variantOf!(["You", 7, "after_draw"], last))).toEqual([1, 2, 0]);
    for (const last of [Number.NaN, -1, 5, 2.9]) expect([0, 1, 2]).toContain(player.variantOf!(["You", 1, "before_draw"], last));
    // A man: the one turned to his left for Donnie; the two turned to his right for Vince, in turn.
    const man = ACTIONS[TURN_TO_MAN]!;
    const vince: number[] = [];
    for (let hand = 1; hand <= 9; hand += 1)
      for (const round of ROUNDS) {
        expect(man.variantOf!(["Donnie", hand, round])).toBe(0);
        vince.push(man.variantOf!(["Vince", hand, round]));
      }
    expect(vince.slice(0, 4)).toEqual([1, 2, 1, 2]);
    // Arguments that are none: the first of the seat's.
    expect(man.variantOf!([])).toBe(0);
    expect(man.variantOf!(["Vince"])).toBe(1);
    // Each plays the file's performance of that number and lasts its steps.
    for (const [name, def] of [[TURN_TO_PLAYER, player], [TURN_TO_MAN, man]] as const)
      for (let way = 0; way < 3; way += 1) {
        const played = playedFor(name, way, NAMES);
        expect(played.kind).toBe("PLAYS");
        expect(played.name).toBe(clipOf(name, way));
        const args = name === TURN_TO_PLAYER ? ["You", 1, ROUNDS[0]] : way === 0 ? ["Donnie", 1, ROUNDS[0]] : ["Vince", 1, ROUNDS[way - 1]!];
        expect(def.variantOf!(args, name === TURN_TO_PLAYER ? (way + 2) % 3 : undefined), `${name} ${way}`).toBe(way);
        expect(Math.round(def.seconds(args, { unit: "sal", variant: way }) * config.clock.puppetStepHz), `${name} ${way}`).toBe(STEPS[clipOf(name, way)]);
      }
    expect([0, 1, 2].map((w) => STEPS[playerClip(w)])).toEqual([36, 34, 37]);
    expect([0, 1, 2].map((w) => STEPS[manClip(w)])).toEqual([36, 36, 38]);
  });

  it("is asked for by the dealer alone: at the player's turn, and at a man's when no bet stands before him", () => {
    const told = { seatsIn: [] } as never;
    const turn = (seat: string, toCallStacks: number, round = "before_draw") => ({ kind: "turn_started", tick: 100, hand: 4, seat, round, toCallStacks, toCallDollars: toCallStacks * 5, mayCheck: toCallStacks === 0, mayBet: toCallStacks === 0, mayRaise: toCallStacks > 0 }) as never;
    expect(RESPONSES.turn_started(turn("You", 0), "Sal", told, config)).toEqual([{ action: TURN_TO_PLAYER, args: ["You", 4, "before_draw"], look: "You" }]);
    expect(RESPONSES.turn_started(turn("You", 3, "after_draw"), "Sal", told, config)).toEqual([{ action: TURN_TO_PLAYER, args: ["You", 4, "after_draw"], look: "You" }]);
    expect(RESPONSES.turn_started(turn("Vince", 0), "Sal", told, config)).toEqual([{ action: TURN_TO_MAN, args: ["Vince", 4, "before_draw"], look: "Vince" }]);
    expect(RESPONSES.turn_started(turn("Donnie", 0, "after_draw"), "Sal", told, config)).toEqual([{ action: TURN_TO_MAN, args: ["Donnie", 4, "after_draw"], look: "Donnie" }]);
    // A bet before the man: a look, as before. His own turn: his cards. The other men: a look, as before.
    expect(RESPONSES.turn_started(turn("Vince", 2), "Sal", told, config)).toEqual([{ look: "Vince" }]);
    expect(RESPONSES.turn_started(turn("Sal", 0), "Sal", told, config)).toEqual([{ look: "cards" }]);
    for (const me of ["Vince", "Donnie"] as const) {
      expect(RESPONSES.turn_started(turn("You", 0), me, told, config)).toEqual([{ look: "You" }]);
      expect(RESPONSES.turn_started(turn("Sal", 0), me, told, config)).toEqual([{ look: "Sal" }]);
      expect(RESPONSES.turn_started(turn(me, 0), me, told, config)).toEqual([{ look: "cards" }]);
    }
  });

  it("in a night: each turn of his body begins in his rest within a puppet step of the seat's turn, is drawn step by step, holds no game and cuts nothing of his", async () => {
    ridesForTest.enabled = true;
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    type Turn = { at: number; action: string; seat: string; way: number; until: number; ended: number; by: string };
    const turns: Turn[] = [];
    const asked: { at: number; seat: string; going: boolean }[] = [];
    let was = { since: -1, action: "idle", until: 0 };
    let open: Turn | null = null;
    let lost = 0;
    for (let i = 0; i < 24000; i += 1) {
      night.engine.step(1);
      const s = world.men.Sal;
      const T = world.tick;
      for (const e of world.game.happenings) if (e.kind === "turn_started" && e.seat !== "Sal" && (e.seat === "You" || e.toCallStacks === 0)) asked.push({ at: T, seat: e.seat, going: false });
      if (open && T < open.until && s.actionSince === open.at) {
        // Every tick of it: the performance of that way, at the step the ticks give.
        expect(performanceAt(s, T, k, NAMES)).toEqual({ name: clipOf(open.action, open.way), step: Math.floor((T - open.at) / k), as: "PLAYS" });
      }
      if (s.actionSince === was.since) continue;
      const before = was;
      was = { since: s.actionSince, action: s.action, until: s.actionUntil };
      if (open) {
        open.ended = T;
        open.by = s.action;
        open = null;
      }
      if (s.action !== TURN_TO_PLAYER && s.action !== TURN_TO_MAN) continue;
      // It began in his rest: what was before it was his rest, or had run out.
      expect(before.action === "idle" || before.until <= T, `tick ${T} over ${before.action}`).toBe(true);
      // The game's turn of that seat began within one puppet step before it.
      const seat = String(s.args[0]);
      const ask = asked.filter((a) => a.seat === seat && T - a.at >= 0 && T - a.at <= k);
      expect(ask.length, `tick ${T} to ${seat}`).toBeGreaterThanOrEqual(1);
      expect(s.action).toBe(seat === "You" ? TURN_TO_PLAYER : TURN_TO_MAN);
      // No game waits for it: what the game reads of him is his rest's.
      expect(s.busyUntil === null || s.busyUntil <= T, `tick ${T}: busyUntil ${s.busyUntil}`).toBe(true);
      expect(s.cut).toBe(false);
      expect(s.actionUntil - T).toBe(STEPS[clipOf(s.action, s.variant)]! * k);
      open = { at: T, action: s.action, seat, way: s.variant, until: s.actionUntil, ended: -1, by: "" };
      turns.push(open);
    }
    lost = asked.length - turns.length;
    // The three seats are turned to, and the player and Vince more ways than one.
    for (const seat of ["You", "Vince", "Donnie"]) expect(turns.filter((t) => t.seat === seat).length, seat).toBeGreaterThanOrEqual(1);
    // To the player: the file's three in turn from the first, no two running the same.
    const toYou = turns.filter((t) => t.seat === "You").map((t) => t.way);
    expect(toYou.length).toBeGreaterThanOrEqual(3);
    expect(toYou).toEqual(toYou.map((_w, i) => i % 3));
    expect(new Set(turns.filter((t) => t.seat === "Donnie").map((t) => t.way))).toEqual(new Set([0]));
    for (const t of turns.filter((x) => x.seat === "Vince")) expect([1, 2]).toContain(t.way);
    // Each runs out at its last step (his rest as it was, or a business of his begun on that very step), or is
    // ended sooner by a start of his that is no turn of his body.
    for (const t of turns) {
      if (t.ended === -1) continue;
      expect(t.ended).toBeLessThanOrEqual(t.until);
      if (t.ended === t.until) expect(["rest", "business"], t.by).toContain(ACTIONS[t.by]!.kind);
      else expect([TURN_TO_PLAYER, TURN_TO_MAN]).not.toContain(t.by);
    }
    const whole = turns.filter((t) => t.ended === t.until).length;
    console.log(`24,000 ticks of seed 1987: ${asked.length} turns the rule is for, his body turned at ${turns.length} (${lost} came while something of his was going); to their last step ${whole}; to You/Vince/Donnie ${["You", "Vince", "Donnie"].map((x) => turns.filter((t) => t.seat === x).length).join("/")}`);
  }, 180_000);

  it("the same night with what rides his rest and without (his turns; the end of his call of the ante; seed 1987, 28,000 ticks): the other men, the game, the talk, the things and everything of his but the ride itself are the same on every tick; the sounds are the same rows in the same order, with the ride's own between them: one cloth.wool at his seat at the mark of each turn, one table.knock at the rap of each call it carries", async () => {
    await readTheList();
    const fnv = (t: string): number => {
      let h = 2166136261;
      for (let i = 0; i < t.length; i += 1) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
      return h >>> 0;
    };
    // What a start writes of him (the action and what was before it); `lastVariant` gains the turns' own two keys.
    const START = ["action", "variant", "args", "actionSince", "actionUntil", "from", "carried", "cutOf", "cut", "before", "befores", "beforesLong", "lineAtStart", "lineSinceAtStart", "homing"];
    const HEAD = START.slice(0, 5);
    const TICKS = 28_000;
    type Row = { others: number; rest: number; head: number; whole: number; action: string; variant: number; since: number; until: number };
    const run = (on: boolean): { rows: Row[]; sounds: SoundEvent[] } => {
      ridesForTest.enabled = on;
      const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
      const w = night.engine.world as World;
      const rows: Row[] = [];
      // The sound's log, row by row as it is written (a copy of each: nothing later can change what is compared).
      const sounds: SoundEvent[] = [];
      for (let i = 0; i < TICKS; i += 1) {
        night.engine.step(1);
        for (let n = sounds.length; n < w.sound.events.length; n += 1) sounds.push(JSON.parse(JSON.stringify(w.sound.events[n])) as SoundEvent);
        const s = w.men.Sal as unknown as Record<string, unknown>;
        const { lastVariant: _own, ...slice } = s;
        rows.push({
          others: fnv(JSON.stringify([w.men.Vince, w.men.Donnie, w.game.happenings, w.game.view, w.talk, w.things.happened, w.things.list.length, w.shop.temper])),
          rest: fnv(JSON.stringify(Object.entries(slice).filter(([key]) => !START.includes(key)))),
          head: fnv(JSON.stringify(HEAD.map((key) => s[key]))),
          whole: fnv(JSON.stringify(slice)),
          action: String(s.action),
          variant: Number(s.variant),
          since: Number(s.actionSince),
          until: Number(s.actionUntil),
        });
      }
      // The log is never cut in the night: the copies are the whole of it.
      expect(sounds.length).toBe(w.sound.events.length);
      return { rows, sounds };
    };
    let off: Row[];
    let on: Row[];
    let heardOff: SoundEvent[];
    let heardOn: SoundEvent[];
    try {
      ({ rows: off, sounds: heardOff } = run(false));
      ({ rows: on, sounds: heardOn } = run(true));
    } finally {
      ridesForTest.enabled = true;
    }
    const TURNS = [TURN_TO_PLAYER, TURN_TO_MAN];
    const ANTE = "call the ante";
    expect(off.some((r) => TURNS.includes(r.action))).toBe(false);
    // A ride: a tick his slice names a turn, or names the call of the ante where the night without names his rest.
    const rides = (i: number): boolean => TURNS.includes(on[i]!.action) || (on[i]!.action === ANTE && off[i]!.action === "idle");
    const differ = { others: 0, rest: 0, head: 0, wholeAfterOne: 0 };
    const count = { turns: 0, antes: 0, ranOut: 0, ended: 0 };
    let clean = true;
    for (let i = 0; i < TICKS; i += 1) {
      const a = off[i]!;
      const b = on[i]!;
      if (a.others !== b.others) differ.others += 1;
      if (a.rest !== b.rest) differ.rest += 1;
      if (rides(i)) {
        if (i === 0 || !rides(i - 1) || on[i - 1]!.since !== b.since) count[TURNS.includes(b.action) ? "turns" : "antes"] += 1;
        continue;
      }
      // Outside a ride: what he is doing, since when and until when.
      if (a.head !== b.head) differ.head += 1;
      if (i === 0 || !rides(i - 1)) continue;
      if (i + 1 === on[i - 1]!.until) {
        // One that ran out, with none ended sooner before it in the night: his whole slice is the one it was.
        count.ranOut += 1;
        if (clean && a.whole !== b.whole) differ.wholeAfterOne += 1;
      } else {
        count.ended += 1;
        clean = false;
      }
    }
    console.log(`MEASURED seed 1987, ${TICKS} ticks, with what rides his rest and without: ${JSON.stringify(count)} (turns of his body; ends of his call of the ante; run out; ended sooner by a start of his); ticks that differ: ${JSON.stringify(differ)}`);
    expect(count.turns).toBeGreaterThanOrEqual(10);
    expect(count.antes).toBeGreaterThanOrEqual(3);
    expect(count.ranOut).toBeGreaterThanOrEqual(1);
    expect(count.ended).toBeGreaterThanOrEqual(1);
    expect(differ).toEqual({ others: 0, rest: 0, head: 0, wholeAfterOne: 0 });

    // THE SOUNDS (the lead's B10211, Dec 17, 2026: a turn's own cloth.wool is meant; src/sound/system.ts, MARK_SOUNDS,
    // and src/sound/SEED2-ROWS-ON-D.md). What a ride is heard as is the sound's own two rules and nothing else:
    //   a turn of his body      cloth.wool at his seat on since + round(at x length), `at` the row's own (0.05), if the turn is still going
    //   the call's carried end  table.knock at his seat on since + SAL_ANTE_RAP.step puppet steps, its second way alone
    //                           (without the ride he is at rest before that step: the knuckles never come down)
    // Every other row of the night with the rides is the night's without, one for one, in order.
    const WOOL = MARK_SOUNDS.filter((row) => TURNS.includes(row.action));
    expect(WOOL).toEqual([
      { action: TURN_TO_MAN, at: 0.05, id: "cloth.wool", man: "Sal" },
      { action: TURN_TO_PLAYER, at: 0.05, id: "cloth.wool", man: "Sal" },
    ]);
    expect([SAL_ANTE_RAP.action, SAL_ANTE_RAP.id]).toEqual([ANTE, "table.knock"]);
    // A row of the log is written on the world's tick before its step ends: after step i that is tick i.
    const due: { tick: number; id: string }[] = [];
    for (let i = 0; i < TICKS; i += 1) {
      const b = on[i]!;
      if (!rides(i)) continue;
      if (TURNS.includes(b.action)) {
        const row = WOOL.find((x) => x.action === b.action)!;
        if (i === b.since + Math.round(row.at! * (b.until - b.since))) due.push({ tick: i, id: row.id });
      } else if (b.variant === SAL_ANTE_RAP.variant && i === b.since + SAL_ANTE_RAP.step * k) due.push({ tick: i, id: SAL_ANTE_RAP.id });
    }
    const AT_SAL = "seat:Sal";
    const isDue = (e: SoundEvent): boolean => e.action === "play" && e.source === AT_SAL && due.some((d) => d.tick === e.tick && d.id === e.id);
    // The night without has no such row on any of those ticks (so which rows are the ride's own is not a choice).
    expect(heardOff.filter(isDue)).toEqual([]);
    const own = heardOn.filter(isDue);
    const others = heardOn.filter((e) => !isDue(e));
    // Exactly one each, at its mark, in the order of the night; whole rows but the two numbers the piece is drawn by.
    const place = heardOn.find((e) => e.source === AT_SAL)?.at ?? null;
    expect(own.map(({ gain: _g, take: _t, ...row }) => row)).toEqual(
      due.map((d) => ({ tick: d.tick, action: "play", id: d.id, kind: "sound", at: place, source: AT_SAL, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0 })),
    );
    expect(due.filter((d) => d.id === "cloth.wool").length).toBe(count.turns);
    expect(due.filter((d) => d.id === SAL_ANTE_RAP.id).length).toBeGreaterThanOrEqual(1);
    // The other rows: the same count, and each the night's without in its place. `gain` and `take` are drawn a row
    // at a time from the id's own two streams (src/sound/log.ts, `sounding`: sound.piece.<id> and sound.level.<id>),
    // so a ride's row takes the draw the id's next row would have had: MEASURED on Q0 and Q5, the later rows of
    // cloth.wool and table.knock, and of no other id, differ in those two numbers and in nothing else.
    const bare = ({ gain: _g, take: _t, ...row }: SoundEvent): string => JSON.stringify(row);
    expect(others.length).toBe(heardOff.length);
    const moved: number[] = [];
    const drawn: string[] = [];
    for (let n = 0; n < heardOff.length; n += 1) {
      if (bare(others[n]!) !== bare(heardOff[n]!)) moved.push(n);
      else if (others[n]!.gain !== heardOff[n]!.gain || others[n]!.take !== heardOff[n]!.take) drawn.push(others[n]!.id);
    }
    expect(moved, "rows of the other sounds that are not the night's without (their place in the list)").toEqual([]);
    expect([...new Set(drawn)].sort()).toEqual([...new Set(due.map((d) => d.id))].sort());
    // And those two numbers are not new ones: the n-th row of an id has the n-th draw of that id in both nights.
    const draws = (rows: readonly SoundEvent[]): Map<string, string[]> => {
      const by = new Map<string, string[]>();
      for (const e of rows) by.set(e.id, [...(by.get(e.id) ?? []), `${e.gain}/${e.take}`]);
      return by;
    };
    const drawsOn = draws(heardOn);
    for (const [id, list] of draws(heardOff)) expect(drawsOn.get(id)?.slice(0, list.length), `the draws of ${id}`).toEqual(list);
    console.log(`MEASURED the sounds of the two nights: ${heardOff.length} rows without, ${heardOn.length} with; the ride's own ${own.length} (cloth.wool at ${due.filter((d) => d.id === "cloth.wool").map((d) => d.tick).join(", ")}; ${SAL_ANTE_RAP.id} at ${due.filter((d) => d.id === SAL_ANTE_RAP.id).map((d) => d.tick).join(", ")}); the other ${others.length} in order, ${moved.length} not the same row; ${drawn.length} of them with the id's next draw of gain and take (${[...new Set(drawn)].sort().join(", ")})`);
  }, 300_000);
});
