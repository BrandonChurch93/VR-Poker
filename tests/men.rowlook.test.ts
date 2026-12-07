// WHILE A MAN'S OWN ROW SOUNDS HIS LOOK IS ON THE ONE THE ROW IS SAID TO (the lead's B1512 (3), B1520 (2), (4),
// B1524 (2), (3), B1533, Dec 6, 2026).
//
// The bars are the lead's, as the sound's owner's tool counts them over whole nights (looks.mjs):
//   (b) a row said to you with the body idle: the look is on the seat in at least 60 percent of the row's ticks;
//   (c) a row said to the table with the body idle, longer than 120 ticks: the look visits the seat and at least
//       one other man, and is on a thing in at most 40 percent of the ticks;
//   (d) a row said to you or to a man during an action that takes the hands and not the head (shuffle, deal,
//       push the pot): one glance of at least 30 ticks at that one inside the row's first 120 ticks;
//   B1520 (4): on a laugh row the speaking man's look stands on the man of B1520 (2) from the first step to the
//       last unless an action of his own takes the head.
// The numbers 60, 120, 40, 30 are the bars' own; nothing is tuned toward them (the rule gives 72-tick parts
// and a 40-tick glance).
//
// Held: 1. whom a row is said to, case by case (B1520 (2), B1524 (2), B1533); 2. the table's round and the
// glance by the rule alone, on every length and every place of the step; 3. in the puppet, a night that waits
// for the player's move: rows said to an idle man, a row said under a shuffle, and every laugh row the tree
// can play.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManName } from "../src/game/events";
import { gameSystem } from "../src/game/system";
import { ROWS as LAUGH_ROWS } from "../src/scenes/men/laughbeats.tool";
import { glanceOf, GLANCE_TICKS, lastSpokeOf, noteBegan, saidToOf, tableLookOf } from "../src/scenes/men/saidto";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
interface Row { id: string; speaker: string; kind: string; to?: string }
const SCRIPT = JSON.parse(readFileSync("script/lines.json", "utf8")) as Row[];
const ROW = new Map(SCRIPT.map((r) => [r.id, r]));
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);
const kindOfLook = (l: string | null): "man" | "seat" | "thing" => (l !== null && (MEN as readonly string[]).includes(l) ? "man" : l === "You" ? "seat" : "thing");

describe("whom a row is said to", () => {
  const lineTo = (speaker: ManName, to: string): string => SCRIPT.find((r) => r.kind === "line" && r.speaker === speaker && r.to === to)!.id;

  it("a row with a field to: the seat, the man, the table; a row said to himself is left to the old rule", () => {
    const w = {};
    expect(saidToOf(w, "Sal", lineTo("Sal", "you"), 100)).toBe("You");
    expect(saidToOf(w, "Sal", lineTo("Sal", "Donnie"), 100)).toBe("Donnie");
    expect(saidToOf(w, "Vince", lineTo("Vince", "the table"), 100)).toBe("table");
    const himself = SCRIPT.find((r) => r.to === "himself")!;
    expect(saidToOf(w, himself.speaker as ManName, himself.id, 100)).toBeNull();
    expect(saidToOf(w, "Sal", "no such row", 100)).toBeNull();
  });

  it("B1520 (2), B1524 (2): a row with no field to takes the to of his nearest line before it; the table or none: the man who began to speak 180 ticks or fewer before it; else the seat", () => {
    const sound = "F1.33"; // Donnie's, no field to
    expect(ROW.get(sound)!.to).toBeUndefined();
    // Nobody spoke: you.
    expect(saidToOf({}, "Donnie", sound, 1000)).toBe("You");
    // His nearest line before it was said to Sal.
    let w = {};
    noteBegan(w, "Donnie", lineTo("Donnie", "you"), 100);
    noteBegan(w, "Donnie", lineTo("Donnie", "Sal"), 400);
    expect(saidToOf(w, "Donnie", sound, 1000)).toBe("Sal");
    // A line of his after the row does not count; neither does the row itself.
    noteBegan(w, "Donnie", sound, 1000);
    noteBegan(w, "Donnie", lineTo("Donnie", "Vince"), 1300);
    expect(saidToOf(w, "Donnie", sound, 1000)).toBe("Sal");
    // His nearest line was said to the table: the man who spoke last, 180 ticks before the row; 181: the seat.
    w = {};
    noteBegan(w, "Donnie", lineTo("Donnie", "the table"), 400);
    noteBegan(w, "Sal", lineTo("Sal", "you"), 700);
    noteBegan(w, "Vince", lineTo("Vince", "you"), 820);
    expect(lastSpokeOf(w, "Donnie", 1000)).toBe("Vince");
    expect(saidToOf(w, "Donnie", sound, 1000)).toBe("Vince");
    expect(saidToOf(w, "Donnie", sound, 1001)).toBe("You");
    // No line of his at all, a man spoke 60 ticks before: that man.
    w = {};
    noteBegan(w, "Sal", lineTo("Sal", "the table"), 940);
    expect(saidToOf(w, "Donnie", sound, 1000)).toBe("Sal");
    // A man who begins to speak inside the row does not change it.
    noteBegan(w, "Vince", lineTo("Vince", "you"), 1010);
    expect(saidToOf(w, "Donnie", sound, 1000)).toBe("Sal");
  });

  it("B1533: D2.106, Sal's short laugh in Vince's story, is said to Vince whatever Sal said before", () => {
    const w = {};
    noteBegan(w, "Sal", lineTo("Sal", "you"), 400);
    expect(saidToOf(w, "Sal", "D2.106", 1000)).toBe("Vince");
  });

  it("no row with no field to is left without one of the three answers, and none is said to a thing", () => {
    const rows = SCRIPT.filter((r) => r.to === undefined);
    // 58 where 59 stood (the lead's B2010 (1)). No row left script/lines.json (657 rows before and after): row
    // F1.27 (Vince, the sound "a long slow breath out") was given a field `to` (Donnie) by the sound's 77f493cb,
    // which came in with next19 ac150967, and so left this count.
    expect(rows.length).toBe(58);
    for (const r of rows) expect(["You", "Sal", "Vince", "Donnie"], r.id).toContain(saidToOf({}, r.speaker as ManName, r.id, 1000));
  });
});

describe("the table's round and the glance, by the rule alone", () => {
  it("B1524 (3)(c): on a row said to the table longer than 120 ticks he looks at the seat and at another man, 30 ticks or more each, and at no thing", () => {
    const bad: string[] = [];
    let cases = 0, least = Infinity;
    for (const me of MEN) for (const spoke of [null, ...MEN.filter((m) => m !== me)]) for (const start of [1000, 1004]) for (let ticks = 121; ticks <= 720; ticks++) for (let phase = 1; phase <= K; phase++) {
      const w = {};
      if (spoke) noteBegan(w, spoke, "A1.01", start - 100);
      const on: Record<string, number> = {};
      let now: string | null = null, run = 0;
      for (let t = phase; t < ticks; t += K) {
        const one = tableLookOf(w, me, start, t, ticks);
        if (one !== now) { if (now !== null) least = Math.min(least, run); now = one; run = 0; }
        const n = Math.min(K, ticks - t);
        run += n;
        on[one] = (on[one] ?? 0) + n;
      }
      cases++;
      const seat = on["You"] ?? 0, man = Math.max(0, ...MEN.filter((m) => m !== me).map((m) => on[m] ?? 0));
      if (seat < 30 || man < 30 || on[me] !== undefined) bad.push(`${me} after ${spoke ?? "nobody"}, ${ticks} ticks, place ${phase}: seat ${seat}, a man ${man}`);
    }
    console.log(`MEASURED the table's round: ${cases} cases (3 men x who spoke before x 2 first ticks x rows of 121 to 720 ticks x ${K} places of the step), ${bad.length} off the bar; the shortest stay on one before a change ${least} ticks`);
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("B1524 (3)(d): under an action of the hands, one unbroken glance of 30 ticks or more inside the row's first 120 ticks, whatever the age of the look before", () => {
    const bad: string[] = [];
    let cases = 0, least = Infinity, latest = 0;
    for (const ticks of [34, 40, 60, 73, 80, 100, 120, 200, 360]) for (let age = 0; age <= 240; age += 1) for (let phase = 1; phase <= K; phase++) {
      // His look is on the action's own thing, begun `age` ticks before the row's first tick; the row is `ticks` long.
      let onOne = false, lookSince = -age, best = 0, run = 0, first: number | null = null, after = false;
      for (let t = phase; t < ticks; t += K) {
        const g = glanceOf(t, ticks - t, onOne, t - lookSince, after);
        if (g === "glance") { onOne = true; lookSince = t; first ??= t; }
        else if (g === "back") { onOne = false; lookSince = t; after = true; }
        for (let u = t; u < Math.min(t + K, ticks); u++) { run = onOne && u < 120 ? run + 1 : 0; best = Math.max(best, run); }
      }
      cases++;
      least = Math.min(least, best);
      latest = Math.max(latest, first ?? Infinity);
      if (best < 30) bad.push(`a row of ${ticks} ticks, look before ${age} ticks old, place ${phase}: longest glance inside 120 ticks ${best}`);
    }
    console.log(`MEASURED the glance: ${cases} cases, ${bad.length} off the bar; the shortest longest-glance inside the first 120 ticks ${least} ticks (the glance is ${GLANCE_TICKS}); the latest first glance begins on tick ${latest}`);
    expect(bad.slice(0, 5)).toEqual([]);
  });
});

describe("in the puppet, a night that waits for the player's move", () => {
  const talk = talkJoin({ lineSeconds: manifestSeconds });
  const game = gameSystem({ hook: talk.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: false });
  const w = engine.world;
  const rest = (id: string): void => {
    let still = 0;
    for (let i = 0; i < 40_000 && still < 240; i++) {
      engine.step(1);
      const T = w.tick;
      const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || w.talk.coming.some((l) => l.cutTick === null) || MEN.some((m) => safeActionOf(w.men[m].action).kind === "game" && T < w.men[m].actionUntil);
      still = busy ? 0 : still + 1;
    }
    expect(still, `${id}: the night came to rest`).toBe(240);
  };
  /** Says one row and reads the speaker's look and action on every tick his row is set: runs of [look, action, ticks]. */
  const say = (id: string, before?: () => void): { runs: [string | null, string, number][]; ticks: number; first: number } => {
    rest(id);
    const man = ROW.get(id)!.speaker as ManName;
    w.men[man].action = "idle";
    w.men[man].actionUntil = w.tick;
    before?.();
    expect(sayLine(w, id), `${id} is said`).toBe(true);
    let startTick: number | null = null, endTick = 0, first = -1;
    const runs: [string | null, string, number][] = [];
    for (let i = 0; i < 2400; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.lineId === id) { startTick = l.startTick; endTick = l.endTick; }
      const m = w.men[man];
      if (startTick === null) continue;
      if (m.lineId === id) {
        if (first < 0) first = w.tick - startTick;
        const last = runs[runs.length - 1];
        if (last && last[0] === m.lookAt && last[1] === m.action) last[2]++;
        else runs.push([m.lookAt, m.action, 1]);
      } else if (first >= 0) break;
    }
    expect(startTick, `${id} sounded`).not.toBeNull();
    return { runs, ticks: endTick - (startTick ?? 0), first };
  };
  const share = (runs: [string | null, string, number][], p: (r: [string | null, string, number]) => boolean): number => runs.filter(p).reduce((a, r) => a + r[2], 0) / Math.max(1, runs.reduce((a, r) => a + r[2], 0));
  const playable = (r: Row): boolean => manifestSeconds(r.id) !== undefined;
  const firstOf = (p: (r: Row) => boolean, n: number): Row[] => MEN.flatMap((man) => SCRIPT.filter((r) => r.speaker === man && playable(r) && p(r)).slice(0, n));

  it("(b) a row said to you with the body idle: the look is on the seat in at least 60 percent of its ticks, and a happening of the game does not take it", () => {
    const rows = firstOf((r) => r.kind === "line" && r.to === "you", 4);
    expect(rows.length).toBe(12);
    const bad: string[] = [];
    let least = 1;
    for (const r of rows) {
      const man = r.speaker as ManName;
      const got = say(r.id, () => { w.men[man].inbox.push({ look: "pot" }); });
      const seat = share(got.runs, (x) => x[0] === "You"), idle = share(got.runs, (x) => x[1] === "idle");
      least = Math.min(least, seat);
      if (idle >= 0.9 && seat < 0.6) bad.push(`${r.id} ${man}: seat ${(seat * 100).toFixed(0)}% of ${got.ticks} ticks: ${JSON.stringify(got.runs)}`);
    }
    console.log(`MEASURED (b): ${rows.length} rows said to you (${rows.map((r) => r.id).join(", ")}), ${bad.length} off the bar of 60%; the least share on the seat ${(least * 100).toFixed(0)}%`);
    expect(bad).toEqual([]);
  });

  it("(c) a row said to the table with the body idle, longer than 120 ticks: the look visits the seat and another man, a thing in at most 40 percent of its ticks", () => {
    const rows = firstOf((r) => r.kind === "line" && r.to === "the table" && (manifestSeconds(r.id) ?? 0) * 60 > 125, 4);
    expect(rows.length).toBeGreaterThanOrEqual(9);
    const bad: string[] = [];
    let most = 0;
    for (const r of rows) {
      const man = r.speaker as ManName;
      const got = say(r.id);
      const seat = got.runs.some((x) => x[0] === "You"), other = got.runs.some((x) => kindOfLook(x[0]) === "man" && x[0] !== man), thing = share(got.runs, (x) => kindOfLook(x[0]) === "thing");
      const idle = share(got.runs, (x) => x[1] === "idle");
      most = Math.max(most, thing);
      if (idle >= 0.9 && got.ticks > 120 && !(seat && other && thing <= 0.4)) bad.push(`${r.id} ${man}: ${got.ticks} ticks, seat ${seat}, another man ${other}, a thing ${(thing * 100).toFixed(0)}%: ${JSON.stringify(got.runs)}`);
    }
    console.log(`MEASURED (c): ${rows.length} rows said to the table (${rows.map((r) => r.id).join(", ")}), ${bad.length} off the bar; the largest share on a thing ${(most * 100).toFixed(0)}%`);
    expect(bad).toEqual([]);
  });

  it("(d) a row said to you or to a man while he shuffles: one glance of at least 30 ticks at that one inside the row's first 120 ticks", () => {
    const rows = [...SCRIPT.filter((r) => r.speaker === "Sal" && r.kind === "line" && r.to === "you" && playable(r)).slice(0, 3), ...SCRIPT.filter((r) => r.speaker === "Sal" && r.kind === "line" && (r.to === "Vince" || r.to === "Donnie") && playable(r)).slice(0, 3)];
    expect(rows.length).toBe(6);
    const bad: string[] = [];
    let least = Infinity, judged = 0;
    for (const r of rows) {
      const one = r.to === "you" ? "You" : r.to!;
      const got = say(r.id, () => { w.men.Sal.inbox.push({ action: "shuffle", must: true }); });
      let t = got.first, run = 0, best = 0;
      for (const [look, , n] of got.runs) for (let i = 0; i < n; i++, t++) { run = look === one && t < 120 ? run + 1 : 0; best = Math.max(best, run); }
      if (got.runs[0]?.[1] !== "shuffle") { bad.push(`${r.id}: the row did not begin inside a shuffle: ${JSON.stringify(got.runs)}`); continue; }
      judged++;
      least = Math.min(least, best);
      if (best < 30) bad.push(`${r.id} to ${one}: longest glance inside the first 120 ticks ${best}: ${JSON.stringify(got.runs)}`);
    }
    console.log(`MEASURED (d): ${judged} rows of Sal's begun inside a shuffle (${rows.map((r) => `${r.id} to ${r.to}`).join(", ")}), ${bad.length} off the bar of 30 ticks; the shortest longest-glance ${least} ticks`);
    expect(bad).toEqual([]);
  });

  /** The shortest row of kind line of his this tree can play, said to `to`. */
  const ownLine = (man: ManName, to: string): Row => SCRIPT.filter((r) => r.kind === "line" && r.speaker === man && r.to === to && playable(r)).sort((a, b) => manifestSeconds(a.id)! - manifestSeconds(b.id)!)[0]!;
  /**
   * Says his own line `own` to its end, then (where `lead`) another man's line to the table, then the laugh row
   * `id` inside 180 ticks of that line's beginning; reads his look on every tick the laugh row is set.
   */
  const laughAfter = (id: string, own: Row, lead: Row | null): { on: number; off: number; seen: string[]; late: number; want: string } => {
    const man = ROW.get(id)!.speaker as ManName;
    say(own.id);
    let began: number | null = null;
    if (lead) {
      rest(id);
      expect(sayLine(w, lead.id)).toBe(true);
      for (let i = 0; i < 600 && (began === null || w.talk.speaking.some((l) => l.lineId === lead.id && l.endTick > w.tick)); i++) { engine.step(1); for (const l of w.talk.started) if (l.lineId === lead.id) began = l.startTick; }
      expect(began, `${lead.id} sounded`).not.toBeNull();
    } else rest(id);
    // B1520 (2), B1524 (2), B1533, said here again and not read from the code.
    const want = id === "D2.106" ? "Vince" : own.to === "you" ? "You" : own.to !== "the table" ? own.to! : lead ? lead.speaker : "You";
    w.men[man].action = "idle";
    w.men[man].actionUntil = w.tick;
    expect(sayLine(w, id)).toBe(true);
    let startTick: number | null = null, on = 0, off = 0;
    const seen = new Set<string>();
    for (let i = 0; i < 900; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.lineId === id) startTick = l.startTick;
      const m = w.men[man];
      if (startTick === null) continue;
      if (m.lineId === id) { seen.add(`${m.lookAt}/${m.action}`); if (m.lookAt === want || (m.action !== "idle" && safeActionOf(m.action).look)) on++; else off++; }
      else if (on + off > 0) break;
    }
    return { on, off, seen: [...seen], late: startTick !== null && began !== null ? startTick - began : -1, want };
  };
  const leadOf = (man: ManName): Row => {
    const other = MEN.find((m) => m !== man && m !== "Vince") ?? "Donnie";
    return SCRIPT.find((x) => x.speaker === other && x.kind === "line" && x.to === "the table" && playable(x) && (manifestSeconds(x.id) ?? 9) * 60 < 170)!;
  };

  it("B1520 (4): on every laugh row the tree can play, said after his own line to the table and another man's line, the speaking man's look stands on that man (D2.106: on Vince) from the first step to the last", () => {
    const rows = LAUGH_ROWS.map((id) => ROW.get(id)!).filter((r) => playable(r) && r.to === undefined);
    const bad: string[] = [], said: string[] = [];
    for (const r of rows) {
      const man = r.speaker as ManName, lead = leadOf(man);
      const got = laughAfter(r.id, ownLine(man, "the table"), lead);
      said.push(`${r.id} ${man} to ${got.want} (${got.late} ticks after ${lead.id} began): ${got.seen.join(" ")}`);
      if (got.late > 180) bad.push(`${r.id}: the test's own lead began ${got.late} ticks before it, over 180`);
      if (got.off > 0 || got.on === 0) bad.push(`${r.id} ${man}: the look off ${got.want} on ${got.off} of ${got.on + got.off} ticks: ${got.seen.join(" ")}`);
    }
    console.log(`MEASURED B1520 (4): ${rows.length} laugh rows said (${said.join("; ")}), ${bad.length} off`);
    expect(bad).toEqual([]);
    expect(rows.length).toBeGreaterThanOrEqual(3);
  });

  it("B1520 (4): nine beginnings of one laugh row: after his own line to you, to each other man, to the table with and without a man speaking before it", () => {
    const id = playable(ROW.get("F1.33")!) ? "F1.33" : LAUGH_ROWS.find((x) => playable(ROW.get(x)!) && ROW.get(x)!.to === undefined && x !== "D2.106")!;
    const man = ROW.get(id)!.speaker as ManName, others = MEN.filter((m) => m !== man), lead = leadOf(man);
    const cases: [Row, Row | null][] = [
      [ownLine(man, "you"), null], [ownLine(man, "you"), lead],
      [ownLine(man, others[0]!), null], [ownLine(man, others[0]!), lead],
      [ownLine(man, others[1]!), null], [ownLine(man, others[1]!), lead],
      [ownLine(man, "the table"), null], [ownLine(man, "the table"), lead], [ownLine(man, "the table"), lead],
    ];
    const bad: string[] = [], said: string[] = [];
    for (const [own, ld] of cases) {
      const got = laughAfter(id, own, ld);
      said.push(`after ${own.id} to ${own.to}${ld ? ` and ${ld.speaker}'s ${ld.id}` : ""}: ${got.want}, ${got.seen.join(" ")}`);
      if (got.off > 0 || got.on === 0) bad.push(`${id} after ${own.id} to ${own.to}${ld ? ` and ${ld.id}` : ""}: the look off ${got.want} on ${got.off} of ${got.on + got.off} ticks: ${got.seen.join(" ")}`);
    }
    console.log(`MEASURED B1520 (4), nine beginnings of ${id} (${man}): ${said.join("; ")}; ${bad.length} off`);
    expect(bad).toEqual([]);
  });
});
