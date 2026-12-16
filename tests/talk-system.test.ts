// The talk's own system (slot "talk"), the list of line ids, one line on request, and what the sound
// gives the talk: `lineSeconds` and `lineReady`. Nothing here waits on wall time: every tick is stepped.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Mode, SpokenLine, World } from "../src/core/world";
import { runNight } from "../src/game/night";
import { gameSystem } from "../src/game/system";
import { ASKED_WHY, isLineId, LINE_IDS, sayLine, silentSeconds, talkJoin, type TalkJoinOptions } from "../src/talk";
import { createBench } from "../src/talk/bench";
import { brokenRules } from "../src/talk/check";
import { LINE, LINES, MOMENT, MOMENT_OF_ENTRY } from "../src/talk/data";
import type { Happening, Said } from "../src/talk/facts";
import { nightHook } from "../src/talk/hook";
import { playPaperNight } from "../src/talk/paper-night";
import { TUNING } from "../src/talk/tuning";

// Some tests here step whole nights through the engine's real table, men, room, sound and ui. They wait on
// nothing, but that is many ticks of work, so the file has its own limit in place of vitest's 5 seconds.
vi.setConfig({ testTimeout: 180000 });

const hz = config.clock.tickHz;
const sec = (s: number) => Math.round(s * hz);
const text = (v: unknown) => JSON.stringify(v);
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const silentTicks = (id: string) => Math.max(1, sec(silentSeconds(id)));

/** A night in the engine with the talk's own system in the slot "talk" and its hook in the game. Every other system is the engine's own. */
const night = (seed: number, options: TalkJoinOptions = {}, mode: Mode = "capture") => {
  const join = talkJoin(options);
  const game = gameSystem({ hook: join.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? join.system : s));
  const engine = createEngine({ seed, mode, preset: "night.first", config, systems, autoplay: true });
  return { join, game, engine, world: engine.world };
};

describe("the line ids (for the address's `line` and the review menu)", () => {
  const rows = JSON.parse(readFileSync("script/lines.json", "utf8")) as { id: string }[];
  test("LINE_IDS is every row id of script/lines.json, in the file's order, each once", () => {
    expect(LINE_IDS).toEqual(rows.map((r) => r.id));
    expect(LINE_IDS.length).toBeGreaterThan(0);
    expect(new Set(LINE_IDS).size).toBe(LINE_IDS.length);
    expect(Object.isFrozen(LINE_IDS)).toBe(true);
  });
  test("isLineId is true for every id of the file and false for anything else", () => {
    for (const r of rows) expect(isLineId(r.id)).toBe(true);
    const first = rows[0].id;
    for (const bad of ["Z9.99", "", ` ${first}`, `${first} `, first.toLowerCase() === first ? first.toUpperCase() : first.toLowerCase(), `${first}x`, "toString", "constructor", null, undefined, 5, {}, [first]]) expect(isLineId(bad)).toBe(false);
  });
  test("the ids are read from the data: no file of src/talk that lists them names a row id in its code", () => {
    const code = readFileSync("src/talk/ids.ts", "utf8");
    for (const r of rows) expect(code.includes(`"${r.id}"`)).toBe(false);
  });
});

describe("the talk's own system (src/talk/system.ts)", () => {
  test("without men, a night in the engine with this system is the night on paper, line for line, and world.talk holds it tick by tick", () => {
    const seed = 2;
    const join = talkJoin({});
    const game = gameSystem({ hook: join.hook });
    const systems = makeSystems()
      .systems.filter((s) => s.slot !== "men")
      .map((s) => (s.name === "game" ? game : s.slot === "talk" ? join.system : s));
    const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems, autoplay: true });
    const world = engine.world;
    const started: SpokenLine[] = [];
    let ticks = 0;
    while (!world.game.over && ticks++ < 400000) {
      engine.step(1);
      const tick = world.tick - 1;
      for (const line of world.talk.started) {
        started.push(line);
        expect(line.startTick).toBeLessThanOrEqual(tick);
        expect(world.talk.speaking).toContain(line);
      }
      for (const line of world.talk.speaking) expect(line.endTick).toBeGreaterThan(tick);
      for (const line of world.talk.coming) expect(line.startTick).toBeGreaterThan(tick);
    }
    expect(world.game.over).toBe(true);
    const paper = runNight({ seed, hook: nightHook(seed) }).events.filter((e) => e.kind === "line_said") as unknown as { line: { lineId: string; speaker: string; startTick?: number } }[];
    const inEngine = (game.night()!.events.filter((e) => e.kind === "line_said") as unknown as typeof paper).map((e) => [e.line.lineId, e.line.speaker, e.line.startTick]);
    expect(inEngine).toEqual(paper.map((e) => [e.line.lineId, e.line.speaker, e.line.startTick]));
    expect(world.talk.said).toBe(paper.length);
    expect(started.length).toBe(paper.length);
    const key = (id: string, who: string, at: number | undefined) => `${id}|${who}|${at}`;
    expect(started.map((l) => key(l.lineId, l.speaker, l.startTick)).sort()).toEqual(paper.map((e) => key(e.line.lineId, e.line.speaker, e.line.startTick)).sort());
    for (const l of started) expect(l.endTick - l.startTick).toBe(silentTicks(l.lineId));
    expect(world.talk.memory.nightsPlayed).toBe(1);
    expect(world.talk.memory).toEqual(join.talk()!.memory());
  });

  test("with men in the full engine, every extra wait has a physical cause, ready steps are not held extra, order and speakers match paper, and world.talk holds tick by tick", () => {
    const seed = 2;
    const join = talkJoin({});
    let talkBlockedOnTick = -1;
    const game = gameSystem({
      hook: (w, ctx) => {
        const inner = join.hook(w, ctx);
        if (!inner || typeof inner === "function") return inner;
        return {
          ...inner,
          mayMove: (seat, tick, v) => {
            const ok = inner.mayMove ? inner.mayMove(seat, tick, v) : true;
            if (!ok) talkBlockedOnTick = tick;
            return ok;
          },
        };
      },
    });
    const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? join.system : s));
    const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems, autoplay: true });
    const world = engine.world;
    const started: SpokenLine[] = [];
    let heldByPhysicalPush = 0;
    let lastPushBusy: number | null = null;
    const potReadyChecks: Array<{ tick: number; busyUntil: number }> = [];
    let ticks = 0;
    while (!world.game.over && ticks++ < 400000) {
      const preTick = world.tick;
      const due = world.game.nextStepTick;
      const salAct = world.men.Sal.action;
      const salBusy = world.men.Sal.busyUntil;
      if (salAct === "push the pot" && salBusy !== null) lastPushBusy = salBusy;
      engine.step(1);
      const tick = world.tick - 1;
      if (world.game.happenings.some((e) => e.kind === "hand_ended")) {
        if (lastPushBusy !== null && due != null && lastPushBusy > due) {
          potReadyChecks.push({ tick, busyUntil: lastPushBusy });
          expect(tick).toBe(lastPushBusy);
        }
        lastPushBusy = null;
      }
      if (due != null && preTick >= due && world.game.nextStepTick === due && world.game.happenings.length === 0) {
        if (talkBlockedOnTick !== preTick) {
          expect(salAct).toBe("push the pot");
          expect(salBusy).not.toBeNull();
          expect(preTick).toBeLessThan(salBusy!);
          heldByPhysicalPush++;
        }
      }
      for (const line of world.talk.started) {
        started.push(line);
        expect(line.startTick).toBeLessThanOrEqual(tick);
        expect(world.talk.speaking).toContain(line);
      }
      for (const line of world.talk.speaking) expect(line.endTick).toBeGreaterThan(tick);
      for (const line of world.talk.coming) expect(line.startTick).toBeGreaterThan(tick);
    }
    expect(world.game.over).toBe(true);
    expect(heldByPhysicalPush).toBeGreaterThan(0);
    expect(potReadyChecks.length).toBeGreaterThan(0);
    const paper = runNight({ seed, hook: nightHook(seed) }).events.filter((e) => e.kind === "line_said") as unknown as { line: { lineId: string; speaker: string; startTick?: number } }[];
    const engineLines = game.night()!.events.filter((e) => e.kind === "line_said") as unknown as typeof paper;
    expect(engineLines.map((e) => [e.line.lineId, e.line.speaker])).toEqual(paper.map((e) => [e.line.lineId, e.line.speaker]));
    expect(world.talk.said).toBe(paper.length);
    expect(started.length).toBe(paper.length);
    const key = (id: string, who: string, at: number | undefined) => `${id}|${who}|${at}`;
    expect(started.map((l) => key(l.lineId, l.speaker, l.startTick)).sort()).toEqual(engineLines.map((e) => key(e.line.lineId, e.line.speaker, e.line.startTick)).sort());
    for (const l of started) expect(l.endTick - l.startTick).toBe(silentTicks(l.lineId));
    expect(world.talk.memory.nightsPlayed).toBe(1);
    expect(world.talk.memory).toEqual(join.talk()!.memory());
  });

  test("the same seed gives the same world twice, tick for tick", () => {
    const a = night(3);
    const b = night(3);
    for (let i = 0; i < 40; i++) {
      a.engine.step(250);
      b.engine.step(250);
      expect(text(b.world)).toBe(text(a.world));
    }
    expect(a.world.talk.said).toBeGreaterThan(0);
  });
});

describe("what the sound gives: lineSeconds", () => {
  // A made-up list of voice lengths: every spoken line of block A has one, nothing else has.
  const voiced = (id: string) => (LINE.get(id)?.kind === "line" && id.startsWith("A") ? 0.75 + (id.length % 3) * 0.5 : undefined);
  test("a line with a voice file lasts the file's length, and a line with none lasts its silent length, in the engine's answers and in world.talk", () => {
    const paper = playPaperNight({ seed: 4, hands: 6, lineSeconds: voiced });
    const said = voices(paper.said);
    expect(said.some((s) => voiced(s.lineId as string) !== undefined)).toBe(true);
    expect(said.some((s) => voiced(s.lineId as string) === undefined)).toBe(true);
    for (const s of said) expect(s.endTick - s.tick).toBe(voiced(s.lineId as string) !== undefined ? sec(voiced(s.lineId as string) as number) : silentTicks(s.lineId as string));
    const { engine, world } = night(2, { lineSeconds: voiced });
    let seen = 0;
    for (let i = 0; i < 12000; i++) {
      engine.step(1);
      for (const l of world.talk.started) {
        seen++;
        expect(l.endTick - l.startTick).toBe(voiced(l.lineId) !== undefined ? sec(voiced(l.lineId) as number) : silentTicks(l.lineId));
      }
    }
    expect(seen).toBeGreaterThan(10);
  });
  test("a length is read in one place: nothing in src/talk but the engine's lengthTicks calls silentSeconds", () => {
    const callers = readdirSync("src/talk")
      .filter((f) => f.endsWith(".ts"))
      .filter((f) => (readFileSync(`src/talk/${f}`, "utf8").match(/silentSeconds\(/g) ?? []).length > 0);
    // src/talk/captions.ts holds the rule itself; the engine's lengthTicks is its one caller.
    expect(callers).toEqual(["engine.ts"]);
    expect((readFileSync("src/talk/engine.ts", "utf8").match(/silentSeconds\(/g) ?? []).length).toBe(1);
  });
});

describe("what the sound gives: lineReady (kit/02-SUBJECT.md, Progressive loading; kit/11-TALK.md, section 6)", () => {
  // Sal's prompt when there is no bet: a moment with two plain lines, said at the player's turn.
  const prompt = (options: Parameters<typeof createBench>[0]) => {
    const b = createBench({ seed: 5, ...options });
    b.dealHand(1);
    b.tell("turn.start", { who: "You", toCall: 0 });
    b.run(8);
    const said = voices(b.said).find((s) => s.moment === "A3.m01") as Said;
    expect(said).toBeDefined();
    return { b, said, notes: b.talk.takeNotes() };
  };
  const lines = (MOMENT.get("A3.m01") as NonNullable<ReturnType<typeof MOMENT.get>>).entries.map((e) => e.id);

  test("where the line picked is not loaded, another line of the same moment is said, whole and with its own length", () => {
    expect(lines.length).toBe(2);
    const plain = prompt({ lineSeconds: () => 5 });
    const picked = plain.said.lineId as string;
    const other = lines.find((id) => id !== picked) as string;
    const asked: string[] = [];
    const { said, notes } = prompt({
      lineSeconds: () => 5,
      lineReady: (id) => {
        asked.push(id);
        return id !== picked;
      },
    });
    expect(said.lineId).toBe(other);
    expect(said.notLoaded).toBeUndefined();
    expect(said.endTick - said.tick).toBe(sec(5));
    expect(said.tick).toBe(plain.said.tick);
    expect(asked).toContain(picked);
    expect(notes.some((n) => n.moment === "A3.m01" && n.note.startsWith("passed over, not loaded yet") && n.note.includes(picked))).toBe(true);
  });

  test("where no line of the moment is loaded, the line is picked as always and said silent with its caption, for its silent length", () => {
    const plain = prompt({ lineSeconds: () => 5 });
    expect(plain.said.endTick - plain.said.tick).toBe(sec(5));
    const { said, notes } = prompt({ lineSeconds: () => 5, lineReady: (id) => !lines.includes(id) });
    expect(said.lineId).toBe(plain.said.lineId);
    expect(said.tick).toBe(plain.said.tick);
    expect(said.what).toBe("line");
    expect(said.notLoaded).toBe(true);
    // Not the five seconds of the file that has not arrived: the length of kit/11, section 6.
    expect(said.endTick - said.tick).toBe(silentTicks(said.lineId as string));
    expect(silentTicks(said.lineId as string)).not.toBe(sec(5));
    expect(notes.some((n) => n.note.includes("said silent with its caption"))).toBe(true);
  });

  test("a story or exchange with a line that is not loaded is passed over for one that is whole", () => {
    // Every line of the stories (block D2) is still on the way; everything else has arrived.
    const story = (id: string) => MOMENT_OF_ENTRY.get(id)?.block === "D2";
    let storiesWithout = 0;
    let storiesWith = 0;
    let exchangesWith = 0;
    for (const seed of [1, 2, 3, 4]) {
      storiesWithout += voices(playPaperNight({ seed, hands: 20 }).said).filter((s) => story(s.lineId as string)).length;
      const loading = playPaperNight({ seed, hands: 20, lineReady: (id) => !story(id) });
      storiesWith += voices(loading.said).filter((s) => story(s.lineId as string) && !s.notLoaded).length;
      exchangesWith += new Set(voices(loading.said).filter((s) => MOMENT.get(s.moment)?.block === "D1").map((s) => s.moment)).size;
      // A story line that is said all the same was called with nothing loaded to say in its place, and is marked.
      for (const s of voices(loading.said)) if (story(s.lineId as string)) expect(s.notLoaded).toBe(true);
    }
    expect(storiesWithout).toBeGreaterThan(0);
    expect(storiesWith).toBe(0);
    expect(exchangesWith).toBeGreaterThan(0);
  });

  test("a lineReady that always answers true changes nothing: the same talk, word for word and draw for draw", () => {
    for (const seed of [1, 2, 3]) {
      const without = playPaperNight({ seed, hands: 20 });
      let asked = 0;
      const withIt = playPaperNight({
        seed,
        hands: 20,
        lineReady: () => {
          asked++;
          return true;
        },
      });
      expect(asked).toBeGreaterThan(0);
      expect(text(withIt.said)).toBe(text(without.said));
      expect(text(withIt.notes)).toBe(text(without.notes));
      expect(text(withIt.memory)).toBe(text(without.memory));
    }
  });

  test("a take is the same with and without a lineReady that always answers true, and in a capture the question is never asked", () => {
    const voiced = (id: string) => (id.startsWith("A") ? 1.25 : undefined);
    let askedInCapture = 0;
    const plain = night(2, { lineSeconds: voiced });
    const alwaysTrue = night(2, { lineSeconds: voiced, lineReady: () => true });
    // Even a sound that says nothing is loaded changes no take: a capture does not ask.
    const neverReady = night(2, {
      lineSeconds: voiced,
      lineReady: () => {
        askedInCapture++;
        return false;
      },
    });
    for (let i = 0; i < 30; i++) {
      for (const n of [plain, alwaysTrue, neverReady]) n.engine.step(500);
      const want = text(plain.world);
      expect(text(alwaysTrue.world)).toBe(want);
      expect(text(neverReady.world)).toBe(want);
    }
    expect(plain.world.talk.said).toBeGreaterThan(20);
    expect(askedInCapture).toBe(0);
    // Outside a capture the question is asked, and "always true" still changes nothing.
    let askedLive = 0;
    const live = night(2, { lineSeconds: voiced }, "live");
    const liveTrue = night(
      2,
      {
        lineSeconds: voiced,
        lineReady: () => {
          askedLive++;
          return true;
        },
      },
      "live",
    );
    for (let i = 0; i < 30; i++) {
      live.engine.step(500);
      liveTrue.engine.step(500);
      expect(text(liveTrue.world.talk)).toBe(text(live.world.talk));
      expect(text(liveTrue.world.game)).toBe(text(live.world.game));
    }
    expect(askedLive).toBeGreaterThan(0);
  });
});

describe("a waiting moment that has gone stale (kit/11-TALK.md, section 4, rule 1; the lead's ruling B462)", () => {
  // The longest spoken line of the script, asked for by its id: it is said whole and holds the floor, so a
  // moment raised under it has to wait for its end. The player spilt earlier, so his picking the bottle up
  // again raises E5.m01, a moment of level 3.
  const FLOOR = LINES.filter((r) => r.kind === "line").reduce((best, r) => (silentSeconds(r.id) > silentSeconds(best.id) ? r : best)).id;
  const STALE = sec(TUNING.staleSeconds);
  // The line asked for is said at once, whatever was said before it (it is no line of the night), so the
  // rules are read over everything but it.
  const rulesBroken = (b: ReturnType<typeof createBench>) => brokenRules(b.said.filter((x) => !x.asked), b.happenings);
  /** What the player does `before` seconds before the end of the line that has the floor, and the 40 seconds after. */
  const under = (kind: Happening["kind"], before: number) => {
    const b = createBench({ seed: 7 });
    b.dealHand(1);
    b.run(1);
    b.settle();
    b.tell("glass.over");
    b.run(30);
    b.settle();
    for (let i = 0; i < 4000 && b.talk.saying().length; i++) b.run(0.05);
    expect(b.talk.saying()).toEqual([]);
    const asked = b.talk.sayLine(FLOOR, b.tick());
    b.said.push(...asked.said);
    const end = asked.said[0].endTick;
    b.run((end - b.tick()) / hz - before);
    const at = b.tick();
    b.talk.takeNotes();
    b.tell(kind);
    b.run(40);
    return { b, at, end, notes: b.talk.takeNotes() };
  };

  test("the floor is held longer than a moment may wait: the script has a line longer than TUNING.staleSeconds", () => {
    expect(MOMENT.get("E5.m01")?.level).toBe(3);
    expect(MOMENT.get("C8.m01")?.level).toBe(2);
    expect(silentSeconds(FLOOR)).toBeGreaterThan(TUNING.staleSeconds + 1);
  });

  test("a level 3 moment that has waited less than TUNING.staleSeconds is said as the floor comes free", () => {
    const { b, at, end } = under("bottle.pickup", TUNING.staleSeconds - 1);
    const said = voices(b.said).filter((s) => s.moment === "E5.m01");
    expect(said.map((s) => s.lineId)).toEqual(["E5.01", "E5.02"]);
    expect(said[0].tick).toBe(end);
    expect(said[0].tick - at).toBeLessThanOrEqual(STALE);
    expect(rulesBroken(b)).toEqual([]);
  });

  test("a level 3 moment that has waited longer is dropped on the tick after TUNING.staleSeconds, with a note, and is not said late", () => {
    const { b, at, end, notes } = under("bottle.pickup", TUNING.staleSeconds + 1);
    expect(at + STALE).toBeLessThan(end);
    expect(voices(b.said).filter((s) => s.moment === "E5.m01")).toEqual([]);
    const mine = notes.filter((n) => n.moment === "E5.m01");
    expect(mine.map((n) => n.note)).toEqual(["waited too long, went stale and was dropped (rule 1)"]);
    expect(mine[0].tick).toBe(at + STALE + 1);
    // Nothing of any level 3 or 4 moment raised under the line is said in the 40 seconds after it.
    expect(voices(b.said).filter((s) => s.setOffTick === at)).toEqual([]);
    expect(rulesBroken(b)).toEqual([]);
    console.log(`MEASURED ${FLOOR} (${silentSeconds(FLOOR).toFixed(2)} s) ends at tick ${end}; the bottle is picked up at ${at}; E5.m01 is dropped at ${mine[0].tick}, ${((mine[0].tick - at) / hz).toFixed(2)} s after it was raised`);
  });

  test("a level 2 moment is never stale: after the same wait it is said whole as the floor comes free", () => {
    const { b, at, end, notes } = under("lamp.out", TUNING.staleSeconds + 1);
    const said = voices(b.said).filter((s) => s.moment === "C8.m01");
    expect(said.map((s) => s.lineId)).toEqual(["C8.01", "C8.02", "C8.03"]);
    expect(said[0].tick).toBe(end);
    expect(said[0].tick - at).toBeGreaterThan(STALE);
    expect(notes.filter((n) => n.note.includes("stale"))).toEqual([]);
  });
});

describe("one line on request (the address's `line`, the review menu)", () => {
  // A quiet table in the middle of a hand, on a night after the first.
  const quiet = (options: Parameters<typeof createBench>[0] = {}) => {
    const b = createBench({ seed: 7, ...options });
    b.dealHand(1);
    b.run(1);
    b.settle();
    for (let i = 0; i < 2000 && b.talk.saying().length; i++) b.run(0.05);
    expect(b.talk.saying()).toEqual([]);
    return b;
  };
  const ask = (b: ReturnType<typeof createBench>, id: string) => {
    const answer = b.talk.sayLine(id, b.tick());
    b.said.push(...answer.said);
    return answer;
  };

  test("the line is said at once by its own speaker, as one answer of the shape of any line, with its act and its length", () => {
    const b = quiet({ lineSeconds: (id) => (id === "E2.02" ? 3 : undefined) });
    const now = b.tick();
    const { ok, said } = ask(b, "E2.02");
    expect(ok).toBe(true);
    expect(said.length).toBe(1);
    const entry = MOMENT_OF_ENTRY.get("E2.02")!.entries.find((e) => e.id === "E2.02")!;
    expect(said[0]).toMatchObject({ what: "line", lineId: "E2.02", speaker: LINE.get("E2.02")!.speaker, tick: now, endTick: now + sec(3), moment: "", level: 1, reason: ASKED_WHY, asked: true });
    expect(said[0].act).toBe([entry.act, entry.detail].filter((x, i, both) => x && both.indexOf(x) === i).join(": "));
    expect(b.talk.saying()).toEqual([{ lineId: "E2.02", speaker: "Sal", startTick: now, endTick: now + sec(3), level: 1 }]);
    // A wordless sound and a cue can be asked for too, each by its own man, for its silent length.
    for (const kind of ["sound", "cue"]) {
      const row = [...LINE.values()].find((r) => r.kind === kind)!;
      const c = quiet();
      const got = ask(c, row.id).said[0];
      expect(got).toMatchObject({ what: kind, lineId: row.id, speaker: row.speaker, asked: true });
      expect(got.endTick - got.tick).toBe(silentTicks(row.id));
    }
  });

  test("an id that is no row of the script is refused and nothing is done", () => {
    const b = quiet();
    const before = text([b.talk.saying(), b.talk.memory(), b.talk.calm()]);
    for (const bad of ["Z9.99", "", "e2.02", "E2.02 "]) expect(ask(b, bad)).toEqual({ ok: false, said: [] });
    expect(text([b.talk.saying(), b.talk.memory(), b.talk.calm()])).toBe(before);
  });

  test("it is said whole and holds the floor: the table is not calm, the men do not move, and the game's own call waits for its end", () => {
    const b = quiet();
    const start = b.tick();
    const asked = ask(b, "E2.02").said[0];
    expect(b.talk.calm()).toBe(false);
    for (const seat of ["Sal", "Vince", "Donnie"] as const) expect(b.talk.mayMove(seat, false)).toBe(false);
    b.run(0.5);
    // The player knocks: Sal's call of it is a line of level 1 and comes due while the asked line is being said.
    b.tell("turn.start", { who: "You", toCall: 0 });
    b.tell("move", { who: "You", move: "check" });
    b.run(20);
    const call = voices(b.said).find((s) => s.moment === "B1.m01") as Said;
    expect(call).toBeDefined();
    expect(call.tick).toBeGreaterThanOrEqual(asked.endTick);
    // Rule 7: a line of another cause starts talk.betweenCausesSeconds after it at the earliest.
    for (const s of voices(b.said)) if (s.tick > start && !s.asked) expect(s.tick - start).toBeGreaterThanOrEqual(sec(config.talk.betweenCausesSeconds));
    expect(b.said.some((s) => s.what === "stop" && s.lineId === "E2.02")).toBe(false);
    expect(b.talk.calm() || b.talk.saying().every((v) => v.lineId !== "E2.02")).toBe(true);
  });

  test("it changes no memory: asked for long before, the night that follows is the same night, word for word", () => {
    // Asked for before the night starts, twice running, with a line that is `once` a night and one that names Lou.
    const once = MOMENT.get("B1.m01")!.entries.find((e) => e.repeat === "once")!.id;
    const play = (askFirst: boolean) => {
      const b = createBench({ seed: 9, startNight: false });
      if (askFirst) {
        for (const id of [once, once, "D1.19", "C6.21"]) {
          const a = ask(b, id);
          expect(a.ok).toBe(true);
          expect(a.said.filter((s) => s.asked).length).toBe(1);
          b.run(12);
        }
      } else b.run(48);
      const from = b.said.length;
      const memoryBefore = text(b.talk.memory());
      b.tell("night.start", { nightNumber: 2, lastNightBust: false });
      b.run(1);
      b.settle();
      for (let hand = 1; hand <= 6; hand++) {
        b.dealHand(hand);
        b.tell("turn.start", { who: "You", toCall: 0 });
        b.run(25);
        b.tell("move", { who: "You", move: "check" });
        b.run(6);
        b.endHand({ winners: ["Sal"], by: "fold" });
      }
      return { rest: b.said.slice(from), memoryBefore, memory: text(b.talk.memory()), notes: text(b.talk.takeNotes()) };
    };
    const without = play(false);
    const withIt = play(true);
    expect(text(withIt.rest)).toBe(text(without.rest));
    expect(withIt.memoryBefore).toBe(without.memoryBefore);
    expect(withIt.memory).toBe(without.memory);
    expect(withIt.notes).toBe(without.notes);
    // The `once` line was asked for twice and is still said tonight by the rule of its own moment.
    expect(voices(without.rest).some((s) => s.lineId === once)).toBe(voices(withIt.rest).some((s) => s.lineId === once));
  });

  test("inside a night it starts no lockout and is not the line just said: the same line is still said next by its own moment", () => {
    const lines = MOMENT.get("A3.m01")!.entries.map((e) => e.id);
    const turn = (askIt: boolean) => {
      const b = quiet({ seed: 5 });
      if (askIt) {
        // Both lines of Sal's prompt are asked for, one after the other.
        for (const id of lines) {
          ask(b, id);
          b.run(6);
        }
      } else b.run(12);
      b.tell("turn.start", { who: "You", toCall: 0 });
      b.run(8);
      return voices(b.said).filter((s) => s.moment === "A3.m01");
    };
    const without = turn(false);
    const withIt = turn(true);
    expect(without.length).toBe(1);
    expect(withIt.map((s) => s.lineId)).toEqual(without.map((s) => s.lineId));
  });

  test("a line being said is stopped on that tick for it; by the rule of Interruption an exchange it was part of is dropped for the night", () => {
    let b: ReturnType<typeof createBench> | null = null;
    for (let seed = 1; seed <= 40 && !b; seed++) {
      const c = createBench({ seed });
      c.dealHand(1);
      c.tell("turn.start", { who: "You", toCall: 0 });
      for (let i = 0; i < 400 && !b; i++) {
        c.run(0.05);
        const v = c.talk.saying().find((x) => x.level >= 3);
        if (v && v.endTick - c.tick() >= sec(0.5) && c.tick() - v.startTick >= sec(0.3) && MOMENT.get(c.said[c.said.length - 1].moment)?.block === "D1") b = c;
      }
    }
    expect(b).not.toBeNull();
    const bench = b as ReturnType<typeof createBench>;
    const low = bench.talk.saying().find((v) => v.level >= 3)!;
    const cutMoment = bench.said[bench.said.length - 1].moment;
    const now = bench.tick();
    const { said } = ask(bench, "E2.02");
    expect(said.map((s) => [s.what, s.lineId, s.tick])).toEqual([
      ["stop", low.lineId, now],
      ["line", "E2.02", now],
    ]);
    expect(bench.talk.saying().map((v) => v.lineId)).toEqual(["E2.02"]);
    bench.run(30);
    for (let hand = 2; hand <= 5; hand++) {
      bench.endHand({ winners: ["Sal"], by: "fold" });
      bench.dealHand(hand);
      bench.tell("turn.start", { who: "You", toCall: 0 });
      bench.run(30);
      bench.tell("move", { who: "You", move: "check" });
    }
    expect(voices(bench.said).filter((s) => s.moment === cutMoment && s.tick > now)).toEqual([]);
    // No two lines were ever being said at once, the asked line among them.
    const all = voices(bench.said).filter((s) => s.lands !== "under the line");
    const stops = new Map(bench.said.filter((s) => s.what === "stop").map((s) => [`${s.lineId}|${s.speaker}`, s.tick]));
    const asked = all.find((s) => s.asked) as Said;
    for (const s of all) if (s !== asked && s.tick < asked.endTick && Math.min(s.endTick, stops.get(`${s.lineId}|${s.speaker}`) ?? s.endTick) > asked.tick) expect(`${s.lineId} overlaps the asked line`).toBe("");
  });

  test("a line of level 1 being said is stopped for it too, and the rest of the game's talk goes on", () => {
    const b = quiet({ seed: 5 });
    b.tell("turn.start", { who: "You", toCall: 0 });
    for (let i = 0; i < 400 && !b.talk.saying().some((v) => v.level === 1); i++) b.run(0.05);
    const call = b.talk.saying().find((v) => v.level === 1)!;
    expect(call).toBeDefined();
    const now = b.tick();
    const { said } = ask(b, "E2.02");
    expect(said[0]).toMatchObject({ what: "stop", lineId: call.lineId, tick: now, level: 1 });
    expect(said[1]).toMatchObject({ what: "line", lineId: "E2.02", tick: now, asked: true });
    b.tell("move", { who: "You", move: "check" });
    b.run(20);
    expect(voices(b.said).some((s) => s.moment === "B1.m01" && s.tick >= said[1].endTick)).toBe(true);
  });

  test("where its sound is not loaded it is said silent with its caption, for its silent length", () => {
    const b = quiet({ lineSeconds: () => 9, lineReady: (id) => id !== "E2.02" });
    const got = ask(b, "E2.02").said[0];
    expect(got.notLoaded).toBe(true);
    expect(got.endTick - got.tick).toBe(silentTicks("E2.02"));
  });

  test("through the system: the line is in world.talk on the tick it is asked for, with its sound row, its caption and the man's acting", () => {
    const { engine, world, join, game } = night(11);
    // Step to a tick on which a man is in the middle of a line, so the stop is seen too.
    let guard = 0;
    while (guard++ < 20000 && !world.talk.speaking.some((l) => l.what === "line" && l.endTick - world.tick > 30 && world.tick - l.startTick > 10)) engine.step(1);
    const interrupted = world.talk.speaking.find((l) => l.what === "line")!;
    expect(interrupted).toBeDefined();
    const saidBefore = world.talk.said;
    const memoryBefore = text(join.talk()!.memory());
    expect(join.say(world, engine.ctx, "Z9.99")).toBe(false);
    expect(sayLine(world, "Z9.99")).toBe(false);
    expect(sayLine(world, "E2.02")).toBe(true);
    const tick = world.tick;
    engine.step(1);
    const line = world.talk.started.find((l) => l.lineId === "E2.02")!;
    expect(line).toMatchObject({ lineId: "E2.02", speaker: "Sal", what: "line", startTick: tick, endTick: tick + silentTicks("E2.02"), cutTick: null, momentId: null });
    expect(world.talk.speaking.filter((l) => l.what === "line")).toEqual([line]);
    expect(interrupted.cutTick).toBe(tick);
    expect(world.talk.said).toBe(saidBefore + 1);
    expect(world.sound.events.some((e) => e.kind === "line" && e.id === "E2.02" && e.tick === tick)).toBe(true);
    expect(world.ui.captions.some((cap) => cap.lineId === "E2.02" && cap.text.length > 0)).toBe(true);
    // A man takes a line up on a step of his puppet (clock.puppetStepHz times a second), from world.talk as it
    // stood a tick before: one whole puppet step and a tick is the longest that can take.
    engine.step(config.clock.tickHz / config.clock.puppetStepHz + 1);
    expect(world.men.Sal.lineId).toBe("E2.02");
    expect(world.men.Sal.lineSince).toBe(line.startTick);
    expect(text(join.talk()!.memory())).toBe(memoryBefore);
    // It runs to its end and the night goes on to its own end.
    engine.step(line.endTick - world.tick + 1);
    expect(world.talk.speaking.includes(line)).toBe(false);
    let ticks = 0;
    while (!world.game.over && ticks++ < 400000) engine.step(1);
    expect(world.game.over).toBe(true);
    // The night's own list of lines said holds it too, once.
    const printed = (game.night()!.events.filter((e) => e.kind === "line_said") as unknown as { line: { lineId: string; startTick?: number } }[]).filter((e) => e.line.lineId === "E2.02" && e.line.startTick === tick);
    expect(printed.length).toBe(1);
  });

  test("sayLine(world, id) answers false for a world no talk system was started on", () => {
    const other = { tick: 0 } as unknown as World;
    expect(sayLine(other, "E2.02")).toBe(false);
  });
});
