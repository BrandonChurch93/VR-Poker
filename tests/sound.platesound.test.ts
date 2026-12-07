// The plate against the sound (the lead's B2080 (3), Dec 6, 2026): for every spoken row of a stretch of a night,
// the tick its sound begins, the tick its plate first shows, the tick its sound ends, the tick its plate goes,
// and three counts. pipeline/sound/platesound.mjs reads the page's state; it sets no bar and mends nothing
// (B2080 (5)). How anything sounds is not in it and stays UNKNOWN (nobody in the build can hear).
import { describe, expect, it } from "vitest";
// @ts-expect-error pipeline/sound/platesound.mjs is plain ESM without a .d.ts file
import { RULE, countsOf, newNote, noteTick, rowsOf, stateOfNote, stateOfTake, worstOf } from "../pipeline/sound/platesound.mjs";

const HZ = 60;
const play = (tick: number, id: string, man: string, more: object = {}) => ({ tick, action: "play", id, kind: "line", key: `line:${man}`, rate: 1, offsetTicks: 0, ...more });
const plate = (lineId: string, firstTick: number, goesTick: number | null, cards = 1) => ({ lineId, firstTick, goesTick, cards });
/** A row's file: its length, where it first and last sounds, where its first word begins, all in seconds. */
const file = (seconds: number, from = 0.03, firstWord: number | null = 0.1, to = seconds - 0.1, speaker = "Sal") => ({ speaker, seconds, soundingFromSeconds: from, soundingToSeconds: to, firstWordSeconds: firstWord });

describe("rowsOf: one row for every spoken row the page played, in the order they began", () => {
  const state = {
    tickHz: HZ,
    plays: [play(0, "E1.01", "Donnie"), play(251, "E1.02", "Sal"), play(360, "E1.03", "Donnie")],
    plates: [plate("E1.01", 7, 240, 2), plate("E1.02", 253, 316), plate("E1.03", 371, 534)],
  };
  const files: Record<string, ReturnType<typeof file>> = { "E1.01": file(3.99, 0.06, 0.1, 3.82, "Donnie"), "E1.02": file(1.07), "E1.03": file(2.89, 0.05, 0.161, 2.75, "Donnie") };
  const rows = rowsOf(state, (id: string) => files[id] ?? null);

  it("gives the four ticks the lead asked for, and says where each is read from", () => {
    expect(rows.map((r: { id: string }) => r.id)).toEqual(["E1.01", "E1.02", "E1.03"]);
    expect(rows[0]).toMatchObject({ n: 1, id: "E1.01", man: "Donnie", soundBeginsTick: 0, plateShowsTick: 7, soundEndsTick: 239.4, plateGoesTick: 240, plateCards: 2 });
    expect(rows[0].plateAfterSoundBeginsTicks).toBe(7);
    expect(rows[0].firstWordTick).toBe(6);
    expect(rows[0].plateAfterFirstWordTicks).toBe(1);
    expect(rows[0].soundingFromTick).toBe(3.6);
    expect(rows[0].plateAfterSoundingTicks).toBe(3.4);
    expect(rows[0].readFrom).toMatchObject({ soundBeginsTick: expect.stringMatching(/page's state/), plateShowsTick: expect.stringMatching(/page's state/), soundEndsTick: expect.stringMatching(/row's file/) });
  });

  it("a plate 2 ticks after the sound begins is not late; 3 ticks is (the lead's 'more than 2 ticks')", () => {
    expect(RULE.lateTicks).toBe(2);
    expect(rows[1].plateAfterSoundBeginsTicks).toBe(2);
    expect(rows[1].plateLate).toBe(false);
    expect(rows[0].plateLate).toBe(true);
    expect(rows[2].plateAfterSoundBeginsTicks).toBe(11);
    const c = countsOf(rows);
    expect(c).toMatchObject({ rows: 3, plateMoreThan2TicksAfterSoundBegins: 2, plateStandsWhenNextSoundBegins: 0, soundAndNoPlate: 0 });
    expect(c.plateMoreThan2TicksAfterFirstWord).toBe(0);
  });

  it("the worst by name: the longest wait first, ties in the order they were said", () => {
    expect(worstOf(rows, 2).map((r: { id: string; plateAfterSoundBeginsTicks: number }) => [r.id, r.plateAfterSoundBeginsTicks])).toEqual([["E1.03", 11], ["E1.01", 7]]);
  });
});

describe("rowsOf: the three counts", () => {
  it("a plate that still stands on the tick the next row's sound begins is counted, with how many ticks", () => {
    const rows = rowsOf(
      { tickHz: HZ, plays: [play(3140, "E1.23", "Sal"), play(3220, "E2.01", "Sal")], plates: [plate("E1.23", 3146, 3221), plate("E2.01", 3228, 3509)] },
      () => file(1.33),
    );
    expect(rows[0].plateStandsIntoNextSoundTicks).toBe(1);
    expect(rows[1].plateStandsIntoNextSoundTicks).toBeNull(); // no next row in the stretch: not known, not 0
    expect(countsOf(rows).plateStandsWhenNextSoundBegins).toBe(1);
  });

  it("a plate that goes on the tick the next sound begins does not stand into it", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(0, "A1.01", "Sal"), play(100, "A1.02", "Vince")], plates: [plate("A1.01", 3, 100), plate("A1.02", 103, 200)] }, () => file(1.5));
    expect(rows[0].plateStandsIntoNextSoundTicks).toBe(0);
    expect(countsOf(rows).plateStandsWhenNextSoundBegins).toBe(0);
  });

  it("B2097 (3): a plate that still stands when the next row's FIRST WORD sounds is counted apart from one that stands only into its sound", () => {
    const files: Record<string, ReturnType<typeof file>> = { "A1.01": file(2), "A1.02": file(2, 0.03, 0.1), "A1.03": file(2, 0.03, 0.5), "A1.04": file(2, 0.03, null) };
    const rows = rowsOf(
      {
        tickHz: HZ,
        plays: [play(0, "A1.01", "Sal"), play(100, "A1.02", "Vince"), play(300, "A1.03", "Donnie"), play(500, "A1.04", "Sal")],
        plates: [plate("A1.01", 7, 110), plate("A1.02", 107, 310), plate("A1.03", 331, 505)],
      },
      (id: string) => files[id],
    );
    // A1.01's plate goes on 110: 10 ticks into A1.02's sound (100), 4 ticks past its first word (106).
    expect(rows[0]).toMatchObject({ plateStandsIntoNextSoundTicks: 10, plateStandsIntoNextFirstWordTicks: 4 });
    // A1.02's plate goes on 310: 10 into A1.03's sound (300), and before its first word (330).
    expect(rows[1]).toMatchObject({ plateStandsIntoNextSoundTicks: 10, plateStandsIntoNextFirstWordTicks: 0 });
    // A1.03's plate goes on 505: 5 into A1.04's sound, and A1.04 has no word: not known, never 0.
    expect(rows[2]).toMatchObject({ plateStandsIntoNextSoundTicks: 5, plateStandsIntoNextFirstWordTicks: null });
    const c = countsOf(rows);
    expect(c.plateStandsWhenNextSoundBegins).toBe(3);
    expect(c.plateStandsWhenNextFirstWordSounds).toBe(1);
    expect(c.plateStandsWhenNextFirstWordSoundsRows).toEqual(["A1.01 (4 past the first word of A1.02)"]);
    expect(c.plateStandsIntoANextRowWithNoWord).toBe(1);
  });

  it("B2097 (3): a plate that comes after its own first word is counted, by any part of a tick and by more than 2 ticks", () => {
    const files: Record<string, ReturnType<typeof file>> = { "A1.01": file(2, 0.03, 0.1), "A1.02": file(2, 0.03, 0.1), "A1.03": file(2, 0.03, 0.1), "A1.04": file(2, 0.03, null) };
    const rows = rowsOf(
      { tickHz: HZ, plays: [play(0, "A1.01", "Sal"), play(200, "A1.02", "Vince"), play(400, "A1.03", "Donnie"), play(600, "A1.04", "Sal")], plates: [plate("A1.01", 7, 121), plate("A1.02", 201, 321), plate("A1.03", 410, 521)] },
      (id: string) => files[id],
    );
    expect(rows.map((r: { plateAfterFirstWordTicks: number | null }) => r.plateAfterFirstWordTicks)).toEqual([1, -5, 4, null]);
    const c = countsOf(rows);
    expect(c.plateAfterItsOwnFirstWord).toBe(2);
    expect(c.plateMoreThan2TicksAfterFirstWord).toBe(1);
    expect(c.plateBeforeItsOwnFirstWord).toBe(1);
    expect(c.plateAfterItsOwnFirstWordRowsOverTwoTicks).toEqual(["A1.03 (+4)"]);
  });

  it("a row with sound and no plate is counted and named; its plate's ticks are null, never 0", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(0, "A1.01", "Sal"), play(200, "A1.02", "Vince")], plates: [plate("A1.02", 203, 290)] }, () => file(1.5));
    expect(rows[0]).toMatchObject({ plateShowsTick: null, plateGoesTick: null, plateAfterSoundBeginsTicks: null, plateLate: null });
    const c = countsOf(rows);
    expect(c.soundAndNoPlate).toBe(1);
    expect(c.soundAndNoPlateRows).toEqual(["A1.01"]);
    expect(c.plateMoreThan2TicksAfterSoundBegins).toBe(1);
  });

  it("a plate still standing at the stretch's end has no tick it goes on: UNKNOWN, and it is not counted as standing", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(0, "A1.01", "Sal")], plates: [plate("A1.01", 4, null)] }, () => file(9));
    expect(rows[0].plateGoesTick).toBeNull();
    expect(rows[0].plateStandsIntoNextSoundTicks).toBeNull();
  });
});

describe("rowsOf: rows said twice, rows cut short, rows whose file is not there", () => {
  it("a row said twice in a night gets its own plate each time", () => {
    const rows = rowsOf(
      { tickHz: HZ, plays: [play(0, "B1.01", "Sal"), play(500, "B2.01", "Vince"), play(1000, "B1.01", "Sal")], plates: [plate("B1.01", 3, 95), plate("B2.01", 506, 600), plate("B1.01", 1009, 1100)] },
      () => file(1.5),
    );
    expect(rows.map((r: { plateShowsTick: number }) => r.plateShowsTick)).toEqual([3, 506, 1009]);
    expect(rows[2].plateAfterSoundBeginsTicks).toBe(9);
  });

  it("a row cut by the next row on the same man's key ends on that row's tick, and says so", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(0, "C1.01", "Sal"), play(60, "C1.02", "Sal")], plates: [plate("C1.01", 3, 61), plate("C1.02", 63, 200)] }, () => file(2));
    expect(rows[0].soundEndsTick).toBe(60);
    expect(rows[0].cutByTheNextOnHisKey).toBe(true);
    expect(rows[1].cutByTheNextOnHisKey).toBe(false);
    expect(rows[1].soundEndsTick).toBe(180);
  });

  it("a stop on the man's key ends the row there", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(0, "C1.01", "Sal")], stops: [{ tick: 45, key: "line:Sal" }], plates: [plate("C1.01", 3, 46)] }, () => file(2));
    expect(rows[0].soundEndsTick).toBe(45);
    expect(rows[0].stoppedOnHisKey).toBe(true);
  });

  it("a row begun part way into its file, or played at another rate, is laid on the ticks as the mixer lays it", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(100, "D1.01", "Sal", { offsetTicks: 30, rate: 1 })], plates: [] }, () => file(2, 0.03, 1.0, 1.9));
    expect(rows[0].soundEndsTick).toBe(190); // 2 s less the 0.5 s skipped = 90 ticks
    expect(rows[0].firstWordTick).toBe(130);
  });

  it("with no file for a row its sound's end, first sounding and first word are null and the row says why", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(0, "Z9.99", "Sal")], plates: [plate("Z9.99", 5, 80)] }, () => null);
    expect(rows[0]).toMatchObject({ soundEndsTick: null, soundingFromTick: null, firstWordTick: null, plateAfterSoundBeginsTicks: 5, man: "Sal" });
    expect(rows[0].unknown).toMatch(/UNKNOWN: no file/);
  });
});

describe("stateOfTake: the same state out of a take, tick by tick as the take wrote it down", () => {
  const cap = (lineId: string, fromTick: number, place: object | null = { p: [0, 0, 0] }) => ({ lineId, speaker: "Sal", text: "x", fromTick, toTick: fromTick + 50, place });
  const take = {
    format: "vr-poker-world-take",
    startTick: 0,
    ticks: 400,
    clock: { tickHz: HZ },
    sound: [{ tick: 0, action: "play", id: "bed.room_tone", kind: "sound", key: "bed.room_tone", rate: 1, offsetTicks: 0 }, play(0, "E1.01", "Donnie"), play(251, "E1.02", "Sal"), { tick: 300, action: "stop", key: "line:Sal", kind: "line" }],
    slices: {
      ui: [
        [0, { captions: [] }],
        [7, { captions: [cap("E1.01", 6)] }],
        [74, { captions: [cap("E1.01", 73)] }], // the row's second card: the same plate goes on
        [240, { captions: [] }],
        [254, { captions: [cap("E1.02", 253)] }],
      ],
    },
  };
  it("keeps the spoken rows only, and a plate from the tick it is first drawn with to the tick it is gone", () => {
    const s = stateOfTake(take);
    expect(s.tickHz).toBe(HZ);
    expect(s.plays.map((p: { id: string }) => p.id)).toEqual(["E1.01", "E1.02"]);
    expect(s.stops).toEqual([{ tick: 300, key: "line:Sal" }]);
    expect(s.plates).toEqual([
      { lineId: "E1.01", firstTick: 7, goesTick: 240, cards: 2 },
      { lineId: "E1.02", firstTick: 254, goesTick: null, cards: 1 },
    ]);
    expect(s.ticks).toBe(400);
  });
  it("a caption with no place in the room is not a plate", () => {
    const s = stateOfTake({ ...take, slices: { ui: [[0, { captions: [] }], [5, { captions: [cap("E1.01", 4, null)] }], [60, { captions: [] }]] } });
    expect(s.plates).toEqual([]);
  });
});

describe("noteTick: the reader that runs in the page, one tick at a time, keeping only the talk's sound and the plates", () => {
  const world = (tick: number, captions: object[], events: object[]) => ({ tick, ui: { captions }, sound: { events }, game: { over: false } });
  const c = (lineId: string, fromTick: number, place: object | null = {}) => ({ lineId, speaker: "Sal", text: "x", fromTick, toTick: fromTick + 9, place });
  it("reads the same state as a take of the same ticks would hold", () => {
    const ev: object[] = [{ tick: 0, action: "play", id: "bed.neon", kind: "sound", key: "bed.neon", rate: 1, offsetTicks: 0 }, play(0, "E1.01", "Donnie")];
    const note = newNote(HZ);
    noteTick(note, world(0, [], ev));
    for (let t = 1; t < 7; t++) noteTick(note, world(t, [], ev));
    noteTick(note, world(7, [c("E1.01", 6)], ev));
    noteTick(note, world(8, [c("E1.01", 6)], ev));
    noteTick(note, world(9, [c("E1.01", 8)], ev));
    ev.push(play(9, "E1.02", "Sal"));
    noteTick(note, world(10, [], ev));
    noteTick(note, world(11, [c("E1.02", 10, null)], ev));
    noteTick(note, world(12, [c("E1.02", 10)], ev));
    const s = stateOfNote(note);
    expect(s.plays.map((p: { id: string; tick: number }) => [p.id, p.tick])).toEqual([["E1.01", 0], ["E1.02", 9]]);
    expect(s.plates).toEqual([
      { lineId: "E1.01", firstTick: 7, goesTick: 10, cards: 2 },
      { lineId: "E1.02", firstTick: 12, goesTick: null, cards: 1 },
    ]);
    expect(s.ticks).toBe(12);
    expect(s.mostPlatesAtOnce).toBe(1);
  });
  it("fails loudly if the page's list of sounds grows shorter, or a tick is missed", () => {
    const note = newNote(HZ);
    noteTick(note, world(0, [], [play(0, "E1.01", "Donnie")]));
    expect(() => noteTick(note, world(1, [], []))).toThrow(/shorter/);
    const other = newNote(HZ);
    noteTick(other, world(0, [], []));
    expect(() => noteTick(other, world(2, [], []))).toThrow(/tick/);
  });
});

// The mouth against the sound over a night (the lead's B2080 (4), B2097 (3)): the page gives a head's shapes only
// after a frame is drawn, and only the jaw (window.vrPoker.info().mouths), so a small frame is drawn on the even
// ticks around each row's start and nowhere else. THE JAW'S CHANNEL only (B1981 (5)): with the vowels' shapes
// the lips can part while this channel is at rest. How a mouth looks: UNKNOWN.
// @ts-expect-error pipeline/sound/platesound.mjs is plain ESM without a .d.ts file
import { MOUTH, mouthPlanOf, mouthStartsOf, mouthWants, newMouthNote, noteMouths, worstMouthsOf } from "../pipeline/sound/platesound.mjs";

describe("mouthPlanOf: which ticks to draw for each row", () => {
  const rows = rowsOf({ tickHz: HZ, plays: [play(0, "E1.01", "Donnie"), play(251, "E1.02", "Sal"), play(360, "Z9.99", "Donnie")], plates: [] }, (id: string) => (id === "Z9.99" ? null : file(id === "E1.01" ? 3.99 : 1.07, 0.03, 0.1, 1, id === "E1.01" ? "Donnie" : "Sal")));
  const plan = mouthPlanOf(rows);
  it("begins on the last even tick before the row's sound (the frame before it), never before tick 0, and ends with the row's sound", () => {
    expect(plan[0]).toMatchObject({ n: 1, id: "E1.01", man: "Donnie", fromTick: 0, toTick: 238 });
    expect(plan[1]).toMatchObject({ id: "E1.02", man: "Sal", fromTick: 250, toTick: 314 });
  });
  it("a row with no file is drawn for a fixed stretch and says so", () => {
    expect(plan[2]).toMatchObject({ id: "Z9.99", fromTick: 358, toTick: 358 + MOUTH.noFileTicks });
  });
  it("a row cut short stops where its sound stops; frames are only on even ticks", () => {
    const cut = mouthPlanOf(rowsOf({ tickHz: HZ, plays: [play(101, "C1.01", "Sal"), play(160, "C1.02", "Sal")], plates: [] }, () => file(2)));
    expect(cut[0]).toMatchObject({ fromTick: 100, toTick: 160 });
    for (const p of cut) expect(p.fromTick % 2 + p.toTick % 2).toBe(0);
  });
});

describe("mouthStartsOf: the tick the speaker's jaw first leaves rest against the tick the sound begins", () => {
  const rows = rowsOf(
    { tickHz: HZ, plays: [play(251, "E1.02", "Sal"), play(360, "E1.03", "Donnie"), play(545, "E1.04", "Sal"), play(700, "E1.05", "Vince"), play(900, "E1.06", "Sal")], plates: [] },
    (id: string) => file(1.07, 0.03, 0.04, 0.9, id === "E1.03" ? "Donnie" : id === "E1.05" ? "Vince" : "Sal"),
  );
  const f = (tick: number, jaw: Record<string, number>) => ({ tick, jaw });
  const drawn = [
    f(250, { Sal: 0, Donnie: 0, Vince: 0.01 }), f(252, { Sal: 0, Donnie: 0, Vince: 0.01 }), f(254, { Sal: 0.019, Donnie: 0, Vince: 0.01 }), f(256, { Sal: 0.1255, Donnie: 0, Vince: 0.01 }),
    f(358, { Sal: 0, Donnie: 0.3, Vince: 0.01 }), f(360, { Sal: 0, Donnie: 0.3, Vince: 0.01 }), f(362, { Sal: 0, Donnie: 0.31, Vince: 0.01 }),
    f(544, { Sal: 0 }), f(546, { Sal: 0 }), f(548, { Sal: 0.01 }), f(550, { Sal: 0.0 }),
    f(698, { Sal: 0, Donnie: 0 }), f(700, { Sal: 0, Donnie: 0 }),
  ];
  const starts = mouthStartsOf(rows, drawn);
  it("the rest band is mouthsound's: 5 of 255 over the man's lowest drawn jaw", () => {
    expect(MOUTH.restBand).toBeCloseTo(5 / 255, 6);
    expect(starts[0]).toMatchObject({ id: "E1.02", man: "Sal", soundBeginsTick: 251, jawRest: 0, jawLeavesRestTick: 256, afterSoundBeginsTicks: 5, offRestBeforeTheRow: false, framesRead: 3 });
    expect(starts[0].afterSoundingTicks).toBe(3.2);
    expect(starts[0].afterFirstWordTicks).toBe(2.6);
    expect(starts[0].readFrom).toMatch(/frames/);
  });
  it("a jaw already off rest in the frame before the row says so, and its first tick is the row's first frame", () => {
    expect(starts[1]).toMatchObject({ id: "E1.03", offRestBeforeTheRow: true, jawLeavesRestTick: 360, afterSoundBeginsTicks: 0 });
  });
  it("a jaw that never leaves rest in the frames read is not given a tick: it says how far it was read", () => {
    expect(starts[2]).toMatchObject({ id: "E1.04", jawLeavesRestTick: null, afterSoundBeginsTicks: null, framesRead: 3 });
    expect(starts[2].unknown).toMatch(/at rest in all 3 frames read, ticks 546 to 550/);
  });
  it("a head the tool read no jaw for, and a row with no frame drawn, are UNKNOWN and never 0", () => {
    expect(starts[3]).toMatchObject({ id: "E1.05", jawLeavesRestTick: null, framesRead: 0 });
    expect(starts[3].unknown).toMatch(/UNKNOWN: the tool read no jaw for Vince/);
    expect(starts[4]).toMatchObject({ id: "E1.06", jawLeavesRestTick: null, framesRead: 0 });
    expect(starts[4].unknown).toMatch(/UNKNOWN: no frame of the row was drawn/);
  });
  it("the worst by name: the longest wait first; rows with no tick are not in it", () => {
    expect(worstMouthsOf(starts, 10).map((r: { id: string }) => r.id)).toEqual(["E1.02", "E1.03"]);
  });
});

describe("the page's side of the mouths' read: which ticks get a frame, and when a row needs no more", () => {
  const plan = [
    { n: 1, id: "E1.02", man: "Sal", fromTick: 250, toTick: 314 },
    { n: 2, id: "E1.03", man: "Donnie", fromTick: 258, toTick: 270 },
  ];
  const m = (sal: number, donnie: number) => [{ man: "Sal", jawOpen: sal }, { man: "Donnie", jawOpen: donnie }];
  it("wants a frame only on even ticks inside a row's stretch", () => {
    const note = newMouthNote(plan, { stopAfterOffRestFrames: 0 });
    expect([248, 249, 250, 251, 252, 314, 315, 316].map((t) => mouthWants(note, t))).toEqual([false, false, true, false, true, true, false, false]);
  });
  it("keeps the tick and every man's jaw of each frame, two rows on one frame once", () => {
    const note = newMouthNote(plan, { stopAfterOffRestFrames: 0 });
    for (const t of [250, 252, 258, 260]) if (mouthWants(note, t)) noteMouths(note, t, m(0, 0.1));
    expect(note.frames).toEqual([250, 252, 258, 260].map((tick) => ({ tick, jaw: { Sal: 0, Donnie: 0.1 } })));
  });
  it("with a stop after 2 frames off rest, a row's stretch ends there and the other row's goes on", () => {
    const note = newMouthNote(plan, { stopAfterOffRestFrames: 2 });
    const jaws: Record<number, [number, number]> = { 250: [0, 0], 252: [0, 0], 254: [0.2, 0], 256: [0.3, 0], 258: [0.3, 0], 260: [0.3, 0], 262: [0.3, 0.2], 264: [0.3, 0.2], 266: [0.3, 0.2] };
    const drawn: number[] = [];
    for (let t = 248; t <= 320; t++) if (mouthWants(note, t)) { drawn.push(t); noteMouths(note, t, m(...(jaws[t] ?? [0, 0]))); }
    expect(drawn).toEqual([250, 252, 254, 256, 258, 260, 262, 264]);
    expect(note.stopped).toEqual({ 1: 256, 2: 264 });
  });
  it("a frame that holds no jaw for the man does not stop his row", () => {
    const note = newMouthNote([plan[0]], { stopAfterOffRestFrames: 1 });
    noteMouths(note, 250, [{ man: "Donnie", jawOpen: 0.4 }]);
    expect(mouthWants(note, 252)).toBe(true);
  });
});

// B2104 (2) and the correction of 9:46 PM MT, Dec 6: a row's sound is what the PAGE plays, and the page plays
// only what is in the game's list (public/audio/manifest.json). A cut under audio/voice/cuts that is held out of
// the list (E2.05, B3.05) is not sound in the night: the row has a plate and no sound.
// @ts-expect-error pipeline/sound/platesound.mjs is plain ESM without a .d.ts file
import { inTheList } from "../pipeline/sound/platesound.mjs";

describe("B2104: the sound is read through the game's list; a plate against its row's last sounding", () => {
  it("a row is in the game's list only if the list holds a piece for it", () => {
    const list = { items: { "E1.02": { kind: "line", pieces: [{ file: "voice/E1.02" }] }, "X1.01": { kind: "line", pieces: [] } } };
    expect([inTheList(list, "E1.02"), inTheList(list, "X1.01"), inTheList(list, "E2.05"), inTheList(null, "E1.02")]).toEqual([true, false, false, false]);
  });
  it("a row that is not in the game's list has a plate and no sound: no sound ticks, and it says so", () => {
    const state = { tickHz: HZ, plays: [play(100, "E2.05", "Sal"), play(500, "A6.53", "Vince"), play(900, "E1.02", "Sal")], plates: [plate("E2.05", 101, 337), plate("A6.53", 501, 573), plate("E1.02", 903, 965)] };
    const rows = rowsOf(state, (id: string) => (id === "E2.05" ? { notPlayed: true, speaker: "Sal", cut: true } : id === "A6.53" ? null : file(1.07)));
    expect(rows[0]).toMatchObject({ id: "E2.05", man: "Sal", plateShowsTick: 101, plateGoesTick: 337, soundEndsTick: null, soundingFromTick: null, firstWordTick: null, lastSoundingTick: null, plateGoesAfterLastSoundingTicks: null });
    expect(rows[0].noSound).toMatch(/the page plays no file for E2\.05: it is not in the game's list.*a cut of it stands under audio\/voice\/cuts, held out/);
    expect(rows[1].noSound).toMatch(/the page plays no file for A6\.53: it is not in the game's list.*there is no cut of it/);
    expect(rows[2].noSound).toBeUndefined();
    const c = countsOf(rows);
    expect(c).toMatchObject({ plateAndNoSound: 2, plateAndNoSoundRows: ["E2.05", "A6.53"], soundAndNoPlate: 0 });
  });
  it("a row with no sound and no plate is not a sound with no plate", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(100, "A6.53", "Vince")], plates: [] }, () => null);
    expect(countsOf(rows)).toMatchObject({ soundAndNoPlate: 0, plateAndNoSound: 0, noSoundAndNoPlate: 1 });
  });
  it("the tick a row last sounds is its file's last sounding laid on its begin tick, and never past where the row is cut", () => {
    const rows = rowsOf({ tickHz: HZ, plays: [play(100, "C1.01", "Sal"), play(160, "C1.02", "Sal")], plates: [plate("C1.01", 103, 160), plate("C1.02", 163, 281)] }, () => file(2, 0.03, 0.1, 1.5));
    expect(rows[0].lastSoundingTick).toBe(160);
    expect(rows[1].lastSoundingTick).toBe(250);
    expect(rows[1].plateGoesAfterLastSoundingTicks).toBe(31);
    expect(rows[1].readFrom.lastSoundingTick).toMatch(/row's file/);
  });
  it("a plate that goes before its row's last sounding by more than the give is counted and named; within the give it is not", () => {
    expect(RULE.tailGiveTicks).toBe(1);
    const rows = rowsOf(
      { tickHz: HZ, plays: [play(100, "C1.01", "Sal"), play(400, "C1.02", "Donnie"), play(700, "C1.03", "Vince")], plates: [plate("C1.01", 103, 180), plate("C1.02", 403, 489), plate("C1.03", 703, 821)] },
      () => file(2, 0.03, 0.1, 1.5),
    );
    expect(rows.map((r: { plateGoesAfterLastSoundingTicks: number }) => r.plateGoesAfterLastSoundingTicks)).toEqual([-10, -1, 31]);
    const c = countsOf(rows);
    expect(c.plateGoesBeforeItsLastSounding).toBe(1);
    expect(c.plateGoesBeforeItsLastSoundingRows).toEqual(["C1.01 (10 before)"]);
    expect(c.plateGoesSoonestAfterItsLastSounding).toMatchObject({ id: "C1.01", ticks: -10 });
  });
});

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error pipeline/sound/platesound.mjs is plain ESM without a .d.ts file
import { fileReaderOf } from "../pipeline/sound/platesound.mjs";

describe("B2110: a row's first word is read from the game's list, wherever the list's file for the row lies", () => {
  /** A wav of 0.5 s, 48 kHz, one channel, 16 bit: a tone from 0.1 s to 0.4 s, silence around it. */
  const wavOf = () => {
    const n = 24000;
    const b = Buffer.alloc(44 + n * 2);
    b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28);
    b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
    for (let i = 4800; i < 19200; i++) b.writeInt16LE(Math.round(12000 * Math.sin((2 * Math.PI * 220 * i) / 48000)), 44 + i * 2);
    return b;
  };
  it("a row whose listed file lies in another folder than its .json keeps its first word, and its sound is the listed file's", () => {
    const dir = mkdtempSync(join(tmpdir(), "platesound-list-"));
    try {
      mkdirSync(join(dir, "levelled"));
      writeFileSync(join(dir, "levelled", "X1.01.wav"), wavOf());
      writeFileSync(join(dir, "X1.01.json"), JSON.stringify({ speaker: "Sal", wordTimes: [{ w: "Pal.", start: 0.12, end: 0.3 }] }));
      const list = { items: { "X1.01": { kind: "line", pieces: [{ source: join(dir, "levelled", "X1.01.wav") }], timing: { passed: true, words: [{ w: "Pal.", start: 0.12, end: 0.3 }] } } } };
      const got = fileReaderOf(dir, list)("X1.01");
      expect(got.firstWordSeconds).toBe(0.12);
      expect(got.speaker).toBe("Sal");
      expect([got.seconds, got.soundingFromSeconds, got.soundingToSeconds]).toEqual([0.5, 0.1, 0.4]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it("with no list the first word is the first of wordTimes in the .json beside the file, as before", () => {
    const dir = mkdtempSync(join(tmpdir(), "platesound-list-"));
    try {
      writeFileSync(join(dir, "X1.02.wav"), wavOf());
      writeFileSync(join(dir, "X1.02.json"), JSON.stringify({ speaker: "Vince", wordTimes: [{ w: "No.", start: 0.11, end: 0.3 }] }));
      expect(fileReaderOf(dir)("X1.02").firstWordSeconds).toBe(0.11);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
