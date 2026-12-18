// DONNIE'S F1.45 AFTER THE PLAYER'S REAL HAND POURS FOR HIM (the lead's B11473 and B11489, Dec 18, 2026: "a legal,
// deterministic first-night PLAYER action sequence for the Donnie pour and F1.45 ... do not directly dispatch an
// event or alter a trigger"; "assertions for target, no other speech cut, exact receipt of all 67 ticks, and paid
// sound playback where available. Keep the original seed 8 night for the other lines").
//
// THE NIGHT. night.first, seed 8, the list read, the made-up player playing the poker, mode "capture": the start
// of tests/sound.wordlessmore.test.ts. One thing more: from tick FROM the player's right hand pours a short drink
// for Donnie while Sal deals (tests/talk.pourforhand.ts: the hands' scripted source and led wrists; no move, no
// press, no event handed to anything). The made-up night of seed 8 is not this night and is asked nothing here.
// WHY THIS NIGHT. MEASURED Dec 18, 2026, 32 made-up nights: the made-up player pours only as a man's turn begins,
// that turn's lines fill the want's window, and F1.45 is never said (package 62). A short pour in the deal is said.
//
// NOTHING IS PINNED BUT THE ACTION: FROM and HOLD are the hand's (when the player reaches, how long he leans the
// bottle). Every tick asked below is read off the night's own rows (the table's cue, the game's happening, the
// faces' row, the sound's row) and printed as a measure. The length asked is the faces' own row's.
// This checks the world's log and, where the page's wants are in the tree, the page's player on a made-up audio
// device. It does not check speakers or how anything sounds. Headset: UNKNOWN.
import { existsSync, statSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { ROWS, SETTLE_SECONDS, wordlessCutOf, wordlessHeldOf, wordlessOf } from "../src/faces/wordless";
import { readTheList } from "../src/sound/testing/listread";
import { POUR_HAND, pourForByHand } from "./talk.pourforhand";

/** THE ACTION, the only numbers of this file: the tick the hand starts for the bottle (Sal's deal of hand 1 begins on 4,114 in this night) and the ticks the lean is held. */
const SEED = 8;
const FROM = 4108;
const HOLD = 35;

const hz = config.clock.tickHz;
const row = ROWS.find((r) => r.id === "F1.45")!;
const LEN = Math.max(1, Math.round(row.seconds * hz));
const SETTLE = Math.max(1, Math.round(SETTLE_SECONDS * hz));
const WITHIN = Math.round((row as unknown as { withinSeconds: number }).withinSeconds * hz);
const KEY = `wordless:${row.man}`;

interface Seen {
  cues: string[];
  pours: string[];
  moves: string[];
  lines: string[];
  cutLines: string[];
  face: string[];
  liveTicks: number;
  plays: string[];
  stops: string[];
  held: string[];
  cut: string[];
  hand: { tookOn: number | null; putFrom: number | null; letGoOn: number | null };
  bottle: string;
  pouredOn: number | null;
  lastTick: number;
}

/** The night with the hand, stepped tick by tick till the want's window and the sound's length are over and the hand has let the bottle go. */
const play = (): Seen => {
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  const did = pourForByHand(night, { man: "Donnie", fromTick: FROM, holdTicks: HOLD });
  const w = night.engine.world as World;
  const seenE = new Set<unknown>();
  const seenL = new Map<string, { lineId: string; speaker: string; startTick: number; endTick: number; cutTick: number | null }>();
  const s: Seen = { cues: [], pours: [], moves: [], lines: [], cutLines: [], face: [], liveTicks: 0, plays: [], stops: [], held: [], cut: [], hand: { tookOn: null, putFrom: null, letGoOn: null }, bottle: "", pouredOn: null, lastTick: 0 };
  let end = Infinity;
  for (let n = 0; n < 40000 && !w.game.over && (w.tick < end || did.letGoOn === null); n++) {
    night.engine.step(1);
    const T = w.tick;
    // No move is handed to the game by anything but the made-up player and the table's own pour: no press at all.
    for (const p of night.engine.lastInputs?.presses ?? []) s.moves.push(`${p}@${T}`);
    for (const e of w.game.happenings as unknown as Array<{ kind: string; man?: string }>) {
      if (seenE.has(e)) continue;
      seenE.add(e);
      if (e.kind !== "drink_poured_for") continue;
      s.pours.push(`${e.man}@${T}`);
      if (s.pouredOn === null && e.man === "Donnie") {
        s.pouredOn = T;
        end = T + SETTLE + WITHIN + LEN + 2;
      }
    }
    if (T >= FROM) for (const l of [...w.talk.started, ...w.talk.speaking]) seenL.set(`${l.lineId}@${l.startTick}`, l);
    // "Exact receipt": the faces' row is counted on every tick it is live with its whole length still on it.
    if (wordlessOf(w).some((r) => r.id === row.id && r.man === row.man && r.tick <= T && T < r.endTick && r.endTick - r.tick === LEN)) s.liveTicks++;
  }
  s.cues = did.cues;
  s.hand = { tookOn: did.tookOn, putFrom: did.putFrom, letGoOn: did.letGoOn };
  const lines = [...seenL.values()].sort((a, b) => a.startTick - b.startTick);
  s.lines = lines.map((l) => `${l.lineId} ${l.speaker} ${l.startTick}..${l.endTick}`);
  s.cutLines = lines.filter((l) => l.cutTick !== null).map((l) => `${l.lineId} ${l.speaker} cut on ${l.cutTick}`);
  s.face = wordlessOf(w).filter((r) => r.id === row.id).map((r) => `${r.man} ${r.tick}..${r.endTick}`);
  s.plays = w.sound.events.filter((e) => e.id === row.id && e.action === "play").map((e) => `${e.tick} ${e.kind} ${e.source} ${e.key}`);
  s.stops = w.sound.events.filter((e) => e.action === "stop" && e.kind === "line" && e.tick >= FROM).map((e) => `${e.id} ${e.key}@${e.tick}`);
  s.held = wordlessHeldOf(w).filter((r) => r.id === row.id).map((r) => `${r.tick} by ${r.by} due ${r.dueTick}`);
  s.cut = wordlessCutOf(w).filter((r) => r.id === row.id).map((r) => `${r.tick} for a line on ${r.lineTick}`);
  const b = w.things.list.find((t) => t.id === POUR_HAND.bottle);
  s.bottle = `${b?.where} held by ${b?.heldBy}`;
  s.lastTick = w.tick;
  return s;
};

describe("Donnie's F1.45 after the player's real hand pours a short drink for him in the deal (night.first, seed 8)", () => {
  // The shipped list is read before either row, so each row is the same night run alone or after the other (a
  // night without the list has no file for F1.45 and no F1.45: MEASURED Dec 18, 2026, 5:32 AM MT, the page row
  // run alone before this line was here).
  let timed = "";
  beforeAll(async () => {
    timed = (await readTheList()).timed;
  });

  it("the hand pours and nothing else does; C2.12 answers; F1.45 is said once, its whole length, from his mouth, uncut; no line of anyone is cut; the same night twice", () => {
    expect(timed, "the shipped list was read").toBe("the list read");
    const a = play();
    console.log(`MEASURED seed ${SEED}, hand from ${FROM}, lean held ${HOLD}: bottle in hand ${a.hand.tookOn}, put begun ${a.hand.putFrom}, let go ${a.hand.letGoOn}; table: ${a.cues.join("; ")}; game: ${a.pours.join(" ")}; lines: ${a.lines.join("; ")}; F1.45: face ${a.face.join(", ")}, sound ${a.plays.join(", ")}, live ${a.liveTicks} ticks; held ${a.held.join(", ") || "no row"}; line stops from the hand's start: ${a.stops.join(", ") || "none"}; played to ${a.lastTick}`);

    // THE HAND, and nothing but the hand.
    expect(a.hand.tookOn, "the right hand took the bottle").not.toBeNull();
    expect(a.moves, "no press and no move was handed to the night").toEqual([]);
    const cues = a.cues.map((c) => c.slice(0, c.indexOf("@")));
    expect(cues.filter((c) => c.startsWith("pour.")), "the table said one pour, for Donnie, and no overfill").toEqual(["pour.for on Donnie"]);
    expect(a.pours.length, "the game's pours in the stretch played: one").toBe(1);
    expect(a.pours[0]!.startsWith("Donnie@"), "it is Donnie's").toBe(true);
    // The game's happening follows the table's cue (the cue is read one tick after its step), not the other way.
    const cueTick = Number(a.cues.find((c) => c.startsWith("pour.for on Donnie@"))!.split("@")[1]);
    expect(Math.abs(a.pouredOn! - cueTick), "the game's pour is the table's pour").toBeLessThanOrEqual(1);
    expect(a.hand.letGoOn, "the hand let the bottle go again").not.toBeNull();
    expect(a.bottle, "the bottle is back on the table, in no hand").toBe("table held by null");

    // THE TARGET: one F1.45, Donnie's, in the want's window, its whole length.
    expect(a.face.length, "the faces' log holds one F1.45").toBe(1);
    const [man, span] = a.face[0]!.split(" ");
    const [t0, t1] = span!.split("..").map(Number) as [number, number];
    expect(man).toBe("Donnie");
    expect(t1 - t0, "the row's whole length").toBe(LEN);
    expect(t0, "not before the settle").toBeGreaterThanOrEqual(a.pouredOn! + SETTLE);
    expect(t0, "inside the want's window").toBeLessThanOrEqual(a.pouredOn! + SETTLE + WITHIN);
    expect(a.liveTicks, "received: live on every one of its ticks, its length never shortened").toBe(LEN);
    expect(a.plays, "one play row, from his mouth, under his key, on the tick before the face's").toEqual([`${t0 - 1} line Donnie.mouth ${KEY}`]);
    expect(a.cut, "the faces' cut log").toEqual([]);
    expect(a.stops.filter((x) => x.includes(` ${KEY}@`)), "no stop row of his wordless key").toEqual([]);

    // NO OTHER SPEECH CUT, from the hand's start to the end of what was played.
    expect(a.cutLines, "lines cut").toEqual([]);
    expect(a.stops, "stop rows of any line").toEqual([]);
    expect(a.lines.some((l) => l.startsWith("C2.12 Donnie ")), "Donnie's own answer to the pour is said").toBe(true);
    // The faces' own rule (src/faces/wordless.ts: the voice is counted live while a line's endTick is past the tick,
    // and the want starts once the tick is a settle past the last such tick): the last live tick of the last line
    // before it, endTick - 1, is at least a settle behind F1.45's first tick.
    const before = a.lines.map((l) => Number(l.split("..")[1])).filter((e) => e <= t0);
    expect(before.length, "lines over before F1.45").toBeGreaterThan(0);
    expect(t0 - (Math.max(...before) - 1), "F1.45 starts a settle or more after the last line's last live tick").toBeGreaterThanOrEqual(SETTLE);
    expect(a.lines.filter((l) => { const [x, y] = l.split(" ")[2]!.split("..").map(Number) as [number, number]; return x < t1 && y > t0; }), "no line of the talk is live under F1.45").toEqual([]);

    // THE FILES of the row (bought before; nothing is bought here): on disk and not empty.
    for (const f of [`public/audio/mp3/voice/${row.id}.mp3`, `public/audio/opus/voice/${row.id}.ogg`]) {
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size, f).toBeGreaterThan(1000);
    }

    // THE SAME NIGHT TWICE: the same seed and the same hand give the same rows.
    expect(play(), "the second playing").toEqual(a);
  }, 240000);

  // THE PAGE'S PLAYER. The harness of tests/livesound.heldlines.test.ts (pipeline/sound/lib/heldnight.mjs) with the
  // page's own wants (src/sound/wants.ts), on its own whole night with the hand laid on it and nothing else changed.
  // Where src/sound/wants.ts is not in the tree these rows are SKIPPED and say so in the report: they never pass by
  // not running. The night is played once for both rows.
  const page = existsSync("src/sound/wants.ts");
  interface PageRun { r: Record<string, any>; did: ReturnType<typeof pourForByHand>; nights: number; mine: Array<Record<string, any>>; poured: number }
  let run: Promise<PageRun> | null = null;
  const pageNight = (): Promise<PageRun> => {
    run ??= (async () => {
      const { heldNight } = await import("../pipeline/sound/lib/heldnight.mjs" as string);
      const { createLoader } = await import("../src/sound/loader");
      const { createPlayer } = await import("../src/sound/player");
      const { FakeAudio, settle } = await import("../src/sound/testing/fake-audio");
      const { pageWants } = await import("../src/sound/wants" as string);
      const { linesSetOff } = (await import("../src/talk/system")) as unknown as { linesSetOff: unknown };
      // The faces' reader of the wordless sounds that wait (B11507), handed in as the page's own night hands it
      // in (src/core/systems.ts). A tree without the reader hands none, and the ON TIME row below says so.
      const { wordlessWanted } = (await import("../src/faces/wordless")) as unknown as { wordlessWanted?: unknown };
      let did: ReturnType<typeof pourForByHand> | null = null;
      let nights = 0;
      const withHand = (o: Parameters<typeof startNight>[0]) => {
        const night = startNight(o);
        nights++;
        did = pourForByHand(night, { man: "Donnie", fromTick: FROM, holdTicks: HOLD });
        return night;
      };
      const [r] = (await heldNight({ startNight: withHand, createLoader, createPlayer, FakeAudio, settle, config, clock: clockNumbers(config), pageWants, linesSetOff, ...(typeof wordlessWanted === "function" ? { soundsWanted: wordlessWanted } : {}) }, SEED, [1])) as Array<Record<string, any>>;
      const pourCue = did!.cues.find((c) => c.startsWith("pour.for on Donnie@"));
      const poured = pourCue ? Number(pourCue.split("@")[1]) : NaN;
      const lines = r!.lines as Array<Record<string, any>>;
      const mine = lines.filter((l) => l.id === row.id && l.tick >= poured && l.tick <= poured + SETTLE + WITHIN);
      // A measure, asked of nothing: how every wordless sound of this night fared in the page's player.
      const wordless = lines.filter((l) => String(l.key).startsWith("wordless:"));
      console.log(`MEASURED page, seed ${SEED}, x1, wants ${r!.wants}: whole night ${r!.ticks} ticks; poured (cue read) ${poured}; F1.45 rows after it: ${mine.map((l) => `row ${l.tick} read ${l.readAt} file ${l.state} started ${l.startedAt} held ${l.heldTicks} into ${l.intoSeconds} stopAt ${l.stopAt} file seconds ${l.seconds}`).join("; ")}; player: notLoaded ${r!.stats?.notLoaded}, skipped ${r!.stats?.skipped?.length}, late ${r!.stats?.late}; never started ${r!.never.length}; lines held ${r!.held.length} of ${lines.length}; wordless sounds of the night ${wordless.length}: ${wordless.map((l) => `${l.id}@${l.tick} ${l.state} held ${l.heldTicks}`).join(", ")}`);
      return { r: r!, did: did!, nights, mine, poured };
    })();
    return run;
  };

  it.skipIf(!page)("the page's player plays F1.45's file on that night: once, from the file's start, its whole length, never told to stop; no row skipped, no line never started", async () => {
    expect(timed, "the shipped list was read").toBe("the list read");
    const { r, did, nights, mine } = await pageNight();
    expect(r.wants).toBe("the page's");
    expect(nights, "the harness started one night, and the hand is on it").toBe(1);
    expect(did.cues.filter((c) => c.startsWith("pour.")).map((c) => c.slice(0, c.indexOf("@"))), "the table said one pour the whole night, for Donnie, and no overfill").toEqual(["pour.for on Donnie"]);
    expect(did.letGoOn, "the hand let the bottle go again").not.toBeNull();
    expect(mine.length, "one F1.45 row in the want's window after the hand's pour").toBe(1);
    const l = mine[0]!;
    expect(l.key).toBe(KEY);
    expect(["loaded", "fetched"], "its file's bytes were here when its row was read").toContain(l.state);
    expect(l.startedAt, "the player started it").not.toBeNull();
    expect(Math.abs(l.intoSeconds), "from the file's start: nothing of it is left out").toBeLessThan(1 / hz);
    expect(l.stopAt, "and never told it to stop").toBeNull();
    expect(Math.round(l.seconds * hz), "the file is the row's length, to a tick").toBeGreaterThanOrEqual(LEN - 1);
    expect((r.rows as Array<Record<string, any>>).filter((x) => x.stop && x.key === KEY && x.tick >= l.tick && x.tick <= l.tick + LEN + 1), "no stop row of his key inside it").toEqual([]);
    expect({ notLoaded: r.stats?.notLoaded, skipped: r.stats?.skipped?.length }, "rows skipped for a file not loaded, the whole night").toEqual({ notLoaded: 0, skipped: 0 });
    expect((r.never as Array<{ id: string }>).map((x) => x.id), "lines never started, the whole night").toEqual([]);
  }, 600000);

  // F1.45 used to be fetched but undecoded at its cue. Preload wordless reactions too:
  // arriving one tick after the cue must fail this check even if nothing is skipped.
  it.skipIf(!page)("ON TIME: F1.45's file is loaded when its row is read and the player starts it on that tick", async () => {
    const { mine } = await pageNight();
    expect(mine.length, "one F1.45 row in the want's window after the hand's pour").toBe(1);
    const l = mine[0]!;
    expect({ state: l.state, heldTicks: l.heldTicks, startedAfterRead: l.startedAt === null ? null : l.startedAt - l.readAt }, "loaded, not held, started on the tick it was read").toEqual({ state: "loaded", heldTicks: 0, startedAfterRead: 0 });
  }, 600000);
});
