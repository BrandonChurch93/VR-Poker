// THE 24 ROWS OF F1 THE REGISTER HOLDS AS STAND-INS, BY THEIR STABLE IDS (the lead's B8644 and B8690, Dec 16, 2026).
// parts/PARTS.json is READ here and never written: the rows `<man>.performance.F1.NN` of state "stand-in". What
// the register says of them is not counted. What the game's own code does is, by ticks, on real nights (capture,
// the list read from the disk, the engine alone):
//   "clip"     (2) F1.24, F1.26: a shipped clip of Vince's, made from his mouth and worn on his face
//              (src/faces/wordless.ts). Each on a path a person can play (the paths of tests/faces.wordless.test.ts).
//   "face"     (7) F1.10, F1.11, F1.12, F1.17, F1.21, F1.41, F1.42: no recording; src/faces/acts.ts adds the file's
//              brows, lids and nose to his live face. Counted only where a shape above the mouth CHANGES from one
//              tick to the next inside the act (a curve that stands still is not one). The row's own sound (the
//              throat, the cough, the breath, the groan, the gasp) is NOT made.
//   "thing"    (2) F1.13, F1.44: the row is a thing's sound; his body does it and the thing sounds on it
//              (cigar.draw at Sal's seat in his puff, table.fingertap at Donnie's in his drumming).
//   "business" (4) F1.14, F1.15, F1.28, F1.30: his body does the moment (Sal's sip, Sal's shuffle, Vince's
//              toothpick held still, Vince's sip); the row's own sound (the "ahh", the hum, the click, the swallow)
//              is NOT made and nothing of the row is played. Its file moves the jaw alone.
//   "none"     (9) F1.07, F1.09, F1.36 to F1.40, F1.43, F1.46: no moment in any code. Nothing is played.
// So 11 of the 24 are played in some part (2 with their clip, 7 a face with no voice, 2 as the thing) and 13 are
// not (4 beside a body's business, 9 with no moment). The sound's 11 rows with no moment of their own (B8690):
// the 9 of "none" and F1.14, F1.15.
// PRINTED, not barred: counts, ticks and the names of the changing shapes. Nothing here says a row is finished
// for the eye or the ear; a real headset is UNKNOWN.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { FACE_ACTS, PUFF_ACTION, aboveTheMouth, faceActsAt, forgetActFiles, giveActFile } from "../src/faces/acts";
import { faceAt } from "../src/faces/face";
import { isMouthShape } from "../src/faces/names";
import { readPerformance, valuesAt } from "../src/faces/performance";
import type { Face, FaceWorld, Performance } from "../src/faces/types";
import { ROWS as WORDLESS, rowOfHappening, wordlessCutOf, wordlessOf } from "../src/faces/wordless";
import type { ManName } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { readTheList } from "../src/sound/testing/listread";

type Group = "clip" | "face" | "thing" | "business" | "none";
interface Want {
  id: string;
  man: ManName;
  group: Group;
  /** His body's action that is the row's moment, and the tell held for it. */
  action?: string;
  tell?: string;
  /** The thing's own sound on that action, and where it sounds. */
  sound?: string;
  /** The game's files that play it, and the tests that already bar it (file, a piece of the test's name). */
  files: string[];
  tests: [string, string][];
}
const UNVOICED = "tests/faces.unvoiced.test.ts";
const WORDLESS_TEST = "tests/faces.wordless.test.ts";
const NIGHTS: [string, string] = [UNVOICED, "on the two nights: it is begun in play"];
const WANT: Want[] = [
  { id: "F1.07", man: "Sal", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.09", man: "Sal", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.10", man: "Sal", group: "face", files: ["src/faces/acts.ts", "src/faces/face.ts"], tests: [NIGHTS, [UNVOICED, "F1.10, F1.21 and F1.41 by what the game shows every seat"]] },
  { id: "F1.11", man: "Sal", group: "face", action: PUFF_ACTION, files: ["src/faces/acts.ts", "src/faces/face.ts"], tests: [NIGHTS, [UNVOICED, "F1.11 and F1.12 by the puff"]] },
  { id: "F1.12", man: "Sal", group: "face", action: PUFF_ACTION, files: ["src/faces/acts.ts", "src/faces/face.ts"], tests: [NIGHTS, [UNVOICED, "F1.12 by its ticks"]] },
  { id: "F1.13", man: "Sal", group: "thing", action: PUFF_ACTION, tell: "sal_puffs_faster", sound: "cigar.draw", files: ["src/scenes/sal/puppet/actions.ts", "src/sound/system.ts"], tests: [[UNVOICED, "the men's own business is done on the night"]] },
  { id: "F1.14", man: "Sal", group: "business", action: "sip", files: ["src/scenes/sal/puppet/actions.ts"], tests: [[UNVOICED, "the men's own business is done on the night"]] },
  { id: "F1.15", man: "Sal", group: "business", action: "shuffle", files: ["src/scenes/sal/puppet/actions.ts"], tests: [[UNVOICED, "the men's own business is done on the night"]] },
  { id: "F1.17", man: "Vince", group: "face", files: ["src/faces/acts.ts", "src/faces/silent-reaction.ts", "src/faces/face.ts"], tests: [NIGHTS, [UNVOICED, "F1.17 on the two nights"]] },
  { id: "F1.21", man: "Vince", group: "face", files: ["src/faces/acts.ts", "src/faces/face.ts"], tests: [NIGHTS, [UNVOICED, "F1.10, F1.21 and F1.41 by what the game shows every seat"]] },
  { id: "F1.24", man: "Vince", group: "clip", files: ["src/faces/wordless.ts", "src/scenes/sal/puppet/system.ts"], tests: [[WORDLESS_TEST, "F1.24 on a real path (seed 5)"]] },
  { id: "F1.26", man: "Vince", group: "clip", files: ["src/faces/wordless.ts", "src/scenes/sal/puppet/system.ts"], tests: [[WORDLESS_TEST, "F1.26 heard on a real path (seed 34)"]] },
  { id: "F1.28", man: "Vince", group: "business", tell: "vince_toothpick_stops", files: ["src/scenes/sal/puppet/system.ts"], tests: [[UNVOICED, "the men's own business is done on the night"]] },
  { id: "F1.30", man: "Vince", group: "business", action: "sip", files: ["src/scenes/sal/puppet/actions.ts"], tests: [[UNVOICED, "the men's own business is done on the night"]] },
  { id: "F1.36", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.37", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.38", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.39", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.40", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.41", man: "Donnie", group: "face", files: ["src/faces/acts.ts", "src/faces/face.ts"], tests: [NIGHTS, [UNVOICED, "F1.10, F1.21 and F1.41 by what the game shows every seat"]] },
  { id: "F1.42", man: "Donnie", group: "face", files: ["src/faces/acts.ts", "src/faces/face.ts"], tests: [[UNVOICED, "F1.42 on a night by the hands"]] },
  { id: "F1.43", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
  { id: "F1.44", man: "Donnie", group: "thing", action: "drum the rail", sound: "table.fingertap", files: ["src/scenes/sal/puppet/actions.ts", "src/sound/system.ts"], tests: [[UNVOICED, "the men's own business is done on the night"]] },
  { id: "F1.46", man: "Donnie", group: "none", files: [], tests: [[UNVOICED, "nothing is played for it"]] },
];
const IDS = WANT.map((r) => r.id);
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
/** The things' own sounds counted beside the rows, by the seat they sound at. */
const THING_SOUNDS = ["cigar.draw", "table.fingertap", "glass.down_felt", "cards.riffle"];
const root = process.cwd();
const json = (p: string) => JSON.parse(readFileSync(resolve(root, p), "utf8"));
const ticksOf = (seconds: number) => Math.max(1, Math.round(seconds * config.clock.tickHz));
const files = new Map<string, Performance | null>();
const fileOf = (id: string | null | undefined): Performance | null => {
  if (!id) return null;
  if (!files.has(id)) {
    const p = resolve(root, `public/faces/${id}.json`);
    files.set(id, existsSync(p) ? readPerformance(JSON.parse(readFileSync(p, "utf8")), () => {}) : null);
  }
  return files.get(id) ?? null;
};
/** His face as a drawer asks for it (the way of tests/faces.unvoiced.test.ts), and the same with no act file held. */
const face = (world: Readonly<FaceWorld>, man: ManName, tick: number): Face => {
  const w = faceRowWorld(world as never, man) as Readonly<FaceWorld>;
  return faceAt({ man, world: w, tick, config, performance: fileOf(w.men[man].lineId), lastPerformance: fileOf(w.men[man].lastLineId), stepped: false });
};
const giveAll = (): void => { for (const r of FACE_ACTS) giveActFile(fileOf(r.id)); };
const faceWithNoAct = (world: Readonly<FaceWorld>, man: ManName, tick: number): Face => {
  forgetActFiles();
  const f = face(world, man, tick);
  giveAll();
  return f;
};
/** The curves of a row's file that move at all, the mouth's and the ones above it (the eyes' aim is neither). */
const moving = (id: string, man: ManName): { mouth: string[]; above: string[] } => {
  const file = fileOf(id)!;
  const span = new Map<string, [number, number]>();
  const upper = new Set<string>();
  for (let f = 0; f < file.frames; f++) {
    const all = valuesAt(file, f);
    for (const n in aboveTheMouth(file, f, man, config)) upper.add(n);
    for (const n in all) { const s = span.get(n) ?? [all[n]!, all[n]!]; span.set(n, [Math.min(s[0], all[n]!), Math.max(s[1], all[n]!)]); }
  }
  const moved = [...span].filter(([, s]) => s[1] - s[0] > 1e-9).map(([n]) => n).sort();
  return { mouth: moved.filter((n) => isMouthShape(n, man, config)), above: moved.filter((n) => upper.has(n)) };
};

interface Seen {
  ticks: number;
  /** The sound's rows of a line that carry one of the 24 ids: played, stopped. */
  played: Record<string, { tick: number; source: string; key: string | null }[]>;
  stopped: Record<string, number[]>;
  /** Anything else that carries one of the 24 ids: a sound row of another kind, a line of the talk, a row of a man's body. */
  other: string[];
  /** The things' sounds, `id source`: all, and those his action was live on. */
  things: Record<string, number>;
  inAction: Record<string, number>;
  begun: Record<string, number[]>;
  tellTicks: Record<string, number>;
  /** Each face-only act: its first ticks, the shapes above the mouth that changed in it, the most it added, the mouth shapes it changed. */
  acts: Record<string, { since: number[]; changing: Set<string>; most: number; mouth: number }>;
  /** A clip's row on his face: the ticks worn and the shapes that changed in them. */
  worn: Record<string, { ticks: number; mouth: Set<string>; above: Set<string> }>;
  /** The game's happenings a wordless row is keyed to. */
  triggers: { id: string; tick: number }[];
}
const SEAT_OF: Record<string, ManName> = { "seat:Sal": "Sal", "seat:Vince": "Vince", "seat:Donnie": "Donnie" };
const ACTION_OF: Record<string, string> = { "cigar.draw": PUFF_ACTION, "table.fingertap": "drum the rail", "glass.down_felt": "sip", "cards.riffle": "shuffle" };
const watcher = (): { see: (world: World) => void; out: Seen } => {
  const out: Seen = { ticks: 0, played: {}, stopped: {}, other: [], things: {}, inAction: {}, begun: {}, tellTicks: {}, acts: {}, worn: {}, triggers: [] };
  let heard = 0;
  const on = new Set<string>();
  const last = new Map<string, Record<string, number>>();
  const lastWorn = new Map<string, { tick: number; shapes: Record<string, number> }>();
  const see = (world: World): void => {
    const tick = world.tick - 1;
    out.ticks = world.tick;
    for (; heard < world.sound.events.length; heard++) {
      const e = world.sound.events[heard]!;
      const id = IDS.find((i) => e.id === i || e.id.startsWith(`${i}.`) || (e.key ?? "").includes(i));
      if (id && e.kind === "line" && e.id === id && e.action === "play") (out.played[id] ??= []).push({ tick: e.tick, source: String(e.source), key: e.key ?? null });
      else if (id && e.kind === "line" && e.id === id && e.action === "stop") (out.stopped[id] ??= []).push(e.tick);
      else if (id) out.other.push(`sound ${e.tick} ${e.kind} ${e.action} ${e.id}`);
      if (THING_SOUNDS.includes(e.id) && e.action === "play") {
        const k = `${e.id} ${e.source}`;
        out.things[k] = (out.things[k] ?? 0) + 1;
        const m = SEAT_OF[String(e.source)];
        if (m && world.men[m].action === ACTION_OF[e.id]) out.inAction[k] = (out.inAction[k] ?? 0) + 1;
      }
    }
    for (const l of world.talk.started) if (IDS.includes(l.lineId)) out.other.push(`talk ${l.startTick} ${l.lineId}`);
    const view = world.game.view;
    const told = { inHand: (seat: string) => Boolean(view && view.seats[seat as "You"]?.inHand && !view.seats[seat as "You"]?.folded) };
    for (const e of world.game.happenings) for (const m of MEN) {
      const id = rowOfHappening(e, m, told as never);
      if (id && IDS.includes(id)) out.triggers.push({ id, tick: world.tick });
    }
    for (const m of MEN) {
      const s = world.men[m];
      if (s.lineId && IDS.includes(s.lineId)) out.other.push(`${m} body row ${tick} ${s.lineId}`);
      if (s.actionSince === tick && s.action !== "idle") (out.begun[`${m} ${s.action}`] ??= []).push(tick);
      for (const t of s.tells) out.tellTicks[t] = (out.tellTicks[t] ?? 0) + 1;
      // A clip's row on his face.
      const worn = s.faceLineId;
      if (worn && IDS.includes(worn)) {
        const w = (out.worn[worn] ??= { ticks: 0, mouth: new Set(), above: new Set() });
        w.ticks++;
        const f = face(world as never, m, tick);
        const before = lastWorn.get(`${m} ${worn}`);
        if (before && before.tick === tick - 1) for (const n of Object.keys({ ...f.shapes, ...before.shapes })) if ((f.shapes[n] ?? 0) !== (before.shapes[n] ?? 0)) (isMouthShape(n, m, config) ? w.mouth : w.above).add(n);
        lastWorn.set(`${m} ${worn}`, { tick, shapes: { ...f.shapes } });
      }
      // The face-only acts he is on.
      const acts = faceActsAt(world as never, m, tick, config);
      if (acts.length === 0) { last.delete(m); continue; }
      const f = face(world as never, m, tick);
      const none = faceWithNoAct(world as never, m, tick);
      const adds: Record<string, number> = {};
      let mouth = 0;
      for (const n of Object.keys({ ...f.shapes, ...none.shapes })) {
        const v = (f.shapes[n] ?? 0) - (none.shapes[n] ?? 0);
        if (v === 0) continue;
        if (isMouthShape(n, m, config)) mouth++;
        else adds[n] = v;
      }
      const before = last.get(m);
      for (const a of acts) {
        const st = (out.acts[a.id] ??= { since: [], changing: new Set(), most: 0, mouth: 0 });
        const key = `${m} ${a.id} ${a.since}`;
        if (!on.has(key)) { on.add(key); st.since.push(a.since); }
        st.mouth += mouth;
        for (const n of Object.keys({ ...adds, ...(before ?? {}) })) {
          st.most = Math.max(st.most, Math.abs(adds[n] ?? 0));
          if (before && (adds[n] ?? 0) !== (before[n] ?? 0)) st.changing.add(n);
        }
      }
      last.set(m, adds);
    }
  };
  return { see, out };
};

/**
 * A whole night of the made-up player (night.first, capture). `waitAtShow`: a person at his all in (from the
 * player's first all in his hands are still; when the showdown waits on his cards he turns them up that many
 * ticks into it; the walk stops `past` ticks after the all in). `bluff`: a player who bluffs and shows (every
 * move a legal move of his, 20 ticks into his step; each pot won with less than a pair, everyone folded, he
 * shows `bluff[i]` ticks after, below zero not). Both are the walks of tests/faces.wordless.test.ts: the bluff
 * script reads the men's cards to FIND a sequence a person can play; it is not a claim a person would know.
 */
const walk = (seed: number, more: { until?: number; waitAtShow?: number; past?: number; bluff?: number[] } = {}): { world: World; seen: Seen; allInAt: number; shows: number[] } => {
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true } as never);
  const world = night.engine.world as World;
  const { see, out } = watcher();
  const give: unknown[] = [];
  let allInAt = -1, showStepAt = -1, shownByHand = -1;
  let bluffStep = -1, bluffAt = -1, bluffMove: unknown = null, bluffBack = false;
  const bluffShows: { at: number; asked: boolean }[] = [];
  const shows: number[] = [];
  if (more.waitAtShow !== undefined || more.bluff) {
    night.setSource({ name: "scripted", at: (tick: number) => {
      const i = stillInputs(tick, config);
      for (const m of give.splice(0)) i.presses.push(`move:${JSON.stringify(m)}`);
      return i;
    } } as InputSource);
  }
  for (let n = 0; n < (more.until ?? 400000) && !world.game.over; n++) {
    if (more.waitAtShow !== undefined && allInAt >= 0) {
      if (shownByHand < 0) {
        world.hands.autoplay = false;
        const p = world.game.pending;
        if (p?.actor === "You" && p.what === "show") {
          if (showStepAt < 0) showStepAt = world.tick;
          if (world.tick === showStepAt + more.waitAtShow) { give.push({ do: "show" }); shownByHand = world.tick + 1; }
        }
      } else if (world.tick > shownByHand) world.hands.autoplay = true;
      if (more.past !== undefined && world.tick >= allInAt + more.past) break;
    }
    if (more.bluff) {
      const g = world.game, v = g.view;
      if (bluffBack && !(g.pending?.actor === "You" && g.stepNumber === bluffStep)) { world.hands.autoplay = true; bluffBack = false; }
      if (g.pending?.actor === "You" && g.stepNumber !== bluffStep && v) {
        bluffStep = g.stepNumber;
        bluffMove = null;
        const me = v.seats.You, what = g.pending.what;
        const allWeak = MEN.filter((m) => v.seats[m].inHand && !v.seats[m].folded).every((m) => v.seats[m].strength === "weak");
        if (what === "turn" || what === "draw") {
          if (allWeak && me.handKind === "pair") {
            const ranks = me.cards.map((c) => c.rank);
            bluffMove = what === "draw" ? { do: "cards_past_line", cards: [ranks.findIndex((r, k) => ranks.indexOf(r) !== k)] } : { do: "push_stacks", stacks: me.stacks };
          } else if (me.strength === "weak") {
            bluffMove = what === "draw" ? { do: "knock" } : allWeak ? { do: "push_stacks", stacks: me.stacks } : v.toCallStacks > 0 ? { do: "cards_past_line", cards: [] } : { do: "knock" };
          }
        }
        if (bluffMove) { bluffAt = world.tick + 20; world.hands.autoplay = false; }
      }
      if (bluffMove && world.tick === bluffAt) { give.push(bluffMove); bluffMove = null; bluffBack = true; }
      for (const w of bluffShows) if (!w.asked && world.tick === w.at) { give.push({ do: "show" }); w.asked = true; }
    }
    night.engine.step(1);
    if (allInAt < 0 && world.game.happenings.some((e) => e.kind === "player_all_in")) allInAt = world.tick;
    for (const e of world.game.happenings) if (e.kind === "player_showed_after_win") shows.push(world.tick);
    if (more.bluff) for (const e of world.game.happenings) if (e.kind === "pot_ended" && e.endedBy === "everyone_folded" && e.winners.length === 1 && e.winners[0] === "You" && world.game.view?.seats.You.strength === "weak" && bluffShows.length < more.bluff.length) bluffShows.push({ at: more.bluff[bluffShows.length]! < 0 ? -1 : world.tick + more.bluff[bluffShows.length]!, asked: false });
    see(world);
  }
  return { world, seen: out, allInAt, shows };
};

/** A night by the hands (night.later, seed 1987): two dice and a lighter taken and thrown at Donnie (the way of tests/faces.unvoiced.test.ts). */
const thrown = (): { seen: Seen; hits: { tick: number; id: string }[] } => {
  const n = startNight({ preset: "night.later" as never, seed: 1987 } as never);
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource(hands as never);
  n.engine.step(30);
  const eyes = tablePort.layout(world).menEyes.Donnie;
  hands.add([{ do: "take", hand: "left", thing: "dice.0" }, { do: "take", hand: "right", thing: "lighter" }]);
  n.engine.step(200);
  hands.add([{ do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "toss", hand: "right", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }, { do: "rest", hand: "right" }]);
  const { see, out } = watcher();
  const hits: { tick: number; id: string }[] = [];
  for (let i = 0; i < 300; i++) {
    n.engine.step(1);
    for (const h of world.things.happened) if (h.what === "hit" && h.on === "Donnie") hits.push({ tick: world.tick - 1, id: h.id });
    see(world);
  }
  return { seen: out, hits };
};

const SEED = 2;
let said = "";
let night: ReturnType<typeof walk>;
let allIn: ReturnType<typeof walk>;
let bluffs: ReturnType<typeof walk>;
let hit: ReturnType<typeof thrown>;
const BLUFF = [-1, 420, 420];
beforeAll(async () => {
  said = (await readTheList()) ? "the list read" : "SILENT LENGTHS";
  giveAll();
  night = walk(SEED);
  allIn = walk(5, { waitAtShow: 300, past: 1300 });
  bluffs = walk(34, { bluff: BLUFF, until: 80000 });
  hit = thrown();
}, 1_800_000);

describe("the 24 rows of F1 the register holds as stand-ins, by their stable ids", () => {
  const register = json("parts/PARTS.json").rows as { id: string; state: string; files: string[] }[];
  const held = register.filter((r) => /^(sal|vince|donnie)\.performance\.F1\.\d+$/.test(r.id) && r.state === "stand-in");
  const manifest = json("public/audio/manifest.json").items as Record<string, { kind: string; pieces: { file: string; seconds: number }[] }>;
  const script = json("script/lines.json") as { id: string; speaker: string; kind: string; text: string; spoken: string }[];
  const count = (g: Group) => WANT.filter((r) => r.group === g).length;

  it("are 24, read from the register and not written: the table here names the same ids, each once, each with its own face file", () => {
    expect(said).toBe("the list read");
    expect(held.map((r) => r.id).sort()).toEqual(WANT.map((r) => `${r.man.toLowerCase()}.performance.${r.id}`).sort());
    expect(new Set(IDS).size).toBe(24);
    for (const r of held) expect(r.files, r.id).toEqual([`public/faces/${r.id.split(".performance.")[1]}.json`]);
    expect([count("clip"), count("face"), count("thing"), count("business"), count("none")]).toEqual([2, 7, 2, 4, 9]);
    // The code's own tables are the same split: the face-only acts, and the wordless clips among the 24.
    expect(FACE_ACTS.map((r) => r.id).sort()).toEqual(WANT.filter((r) => r.group === "face").map((r) => r.id));
    expect(WORDLESS.map((r) => r.id).filter((id) => IDS.includes(id)).sort()).toEqual(WANT.filter((r) => r.group === "clip").map((r) => r.id));
    console.log(`[f1register] the 24: played with a clip ${count("clip")}, a face with no voice ${count("face")}, heard as the thing ${count("thing")} (11 played in some part); not played: beside a body's business ${count("business")}, with no moment ${count("none")} (13)`);
  });

  it.each(WANT)("$id ($man, $group): the script's row, the recording or none, the face file and the curves of it that move", (r) => {
    const row = script.find((x) => x.id === r.id)!;
    expect([row.speaker, row.kind, row.spoken]).toEqual([r.man, "sound", ""]);
    const file = fileOf(r.id)!;
    const raw = json(`public/faces/${r.id}.json`) as { man: string; silent?: boolean; seconds: number };
    expect(raw.man).toBe(r.man);
    const onDisk = existsSync(resolve(root, "public/audio/voice")) ? readdirSync(resolve(root, "public/audio/voice")).filter((f) => f.startsWith(`${r.id}.`)) : [];
    const m = moving(r.id, r.man);
    if (r.group === "clip") {
      expect(manifest[r.id]?.pieces[0]?.file).toBe(`voice/${r.id}`);
      expect(raw.silent ?? false).toBe(false);
      expect(m.mouth.length, "its mouth moves").toBeGreaterThan(0);
    } else {
      expect(manifest[r.id], "no item of the shipped list").toBeUndefined();
      expect(onDisk, "no file of a voice").toEqual([]);
      expect(raw.silent).toBe(true);
      // Only a face-only act has anything above the mouth to play; the others move the jaw alone.
      if (r.group === "face") expect(m.above.length, "moves above the mouth").toBeGreaterThan(0);
      else expect(m.above, "nothing above the mouth").toEqual([]);
    }
    for (const f of r.files) expect(existsSync(resolve(root, f)), f).toBe(true);
    for (const [f, name] of r.tests) expect(readFileSync(resolve(root, f), "utf8").includes(name), `${f}: ${name}`).toBe(true);
    console.log(`[f1register] ${r.id} ${r.man} "${row.text}": ${r.group}; recording ${manifest[r.id] ? `${manifest[r.id]!.pieces[0]!.file} ${manifest[r.id]!.pieces[0]!.seconds} s` : "none"}; face file ${file.frames} frames, moving curves: mouth ${m.mouth.length}, above the mouth ${m.above.length}${m.above.length ? ` (${m.above.join(", ")})` : ""}; game files ${r.files.join(", ") || "none"}; barred in ${r.tests.map(([f, n]) => `${f} "${n}"`).join("; ")}`);
  });

  it("F1.24 with its clip on a real path (seed 5, a person at his all in): once, whole, from Vince's mouth, worn on his face with the mouth moving", () => {
    const len = ticksOf(manifest["F1.24"]!.pieces[0]!.seconds);
    const made = wordlessOf(allIn.world).filter((m) => m.id === "F1.24");
    expect(made.map((m) => m.man)).toEqual(["Vince"]);
    const m = made[0]!;
    expect(allIn.seen.triggers.filter((t) => t.id === "F1.24").map((t) => t.tick)).toEqual([allIn.allInAt]);
    expect(m.tick).toBeGreaterThan(allIn.allInAt);
    expect(m.endTick - m.tick, "whole").toBe(len);
    expect(wordlessCutOf(allIn.world).filter((c) => c.id === "F1.24")).toEqual([]);
    expect(allIn.seen.played["F1.24"]).toEqual([{ tick: m.tick - 1, source: "Vince.mouth", key: "wordless:Vince" }]);
    expect(allIn.seen.stopped["F1.24"] ?? []).toEqual([]);
    const worn = allIn.seen.worn["F1.24"]!;
    expect(worn.ticks).toBeGreaterThanOrEqual(len - 4);
    expect(worn.mouth.size, "the mouth changes while it is worn").toBeGreaterThan(0);
    console.log(`[f1register] MEASURED F1.24 (night.first seed 5, ${allIn.seen.ticks} ticks, ${said}): the player's first all in at tick ${allIn.allInAt}; play row at ${m.tick - 1} from Vince.mouth, heard ${m.tick}..${m.endTick} (${len} ticks, whole); on his face ${worn.ticks} ticks, changing shapes: mouth ${worn.mouth.size}, above the mouth ${worn.above.size}`);
  });

  it("F1.26 with its clip on a real path (seed 34, the second shown bluff): once, whole, from Vince's mouth, worn on his face with the mouth moving", () => {
    const len = ticksOf(manifest["F1.26"]!.pieces[0]!.seconds);
    const made = wordlessOf(bluffs.world).filter((m) => m.id === "F1.26");
    expect(made.map((m) => m.man)).toEqual(["Vince"]);
    const m = made[0]!;
    expect(bluffs.shows.length, "two pots shown").toBe(2);
    expect(bluffs.seen.triggers.filter((t) => t.id === "F1.26").map((t) => t.tick)).toEqual(bluffs.shows);
    expect(m.tick).toBeGreaterThan(bluffs.shows[1]!);
    expect(m.endTick - m.tick, "whole").toBe(len);
    expect(bluffs.seen.played["F1.26"]).toEqual([{ tick: m.tick - 1, source: "Vince.mouth", key: "wordless:Vince" }]);
    expect(bluffs.seen.stopped["F1.26"] ?? []).toEqual([]);
    const worn = bluffs.seen.worn["F1.26"]!;
    expect(worn.ticks).toBeGreaterThanOrEqual(len - 4);
    expect(worn.mouth.size, "the mouth changes while it is worn").toBeGreaterThan(0);
    console.log(`[f1register] MEASURED F1.26 (night.first seed 34, ${bluffs.seen.ticks} ticks, a player who bluffs and shows ${JSON.stringify(BLUFF)}): shown at ticks ${bluffs.shows.join(", ")}; play row at ${m.tick - 1} from Vince.mouth, heard ${m.tick}..${m.endTick} (${len} ticks, whole); on his face ${worn.ticks} ticks, changing shapes: mouth ${worn.mouth.size}, above the mouth ${worn.above.size}`);
  });

  it("the made-up player's whole night (seed 2) makes neither clip: F1.24 and F1.26 need a person's own wait or show", () => {
    expect(night.seen.played["F1.24"] ?? []).toEqual([]);
    expect(night.seen.played["F1.26"] ?? []).toEqual([]);
    console.log(`[f1register] MEASURED night.first seed ${SEED}, ${night.seen.ticks} ticks, the made-up player: F1.24 and F1.26 played 0 times (their happenings: ${night.seen.triggers.length})`);
  });

  it.each(WANT.filter((r) => r.group !== "clip"))("$id ($group): no sound row of a line, no line of the talk and no row of a body carries it on any of the four nights", (r) => {
    for (const [name, s] of [["seed 2", night.seen], ["seed 5", allIn.seen], ["seed 34", bluffs.seen], ["by the hands", hit.seen]] as const) {
      expect(s.played[r.id] ?? [], name).toEqual([]);
      expect(s.stopped[r.id] ?? [], name).toEqual([]);
      expect(s.other.filter((o) => o.includes(r.id)), name).toEqual([]);
    }
  });

  it.each(WANT.filter((r) => r.group === "face"))("$id (face): begun in play, shapes above the mouth change from tick to tick in it, his mouth as with no act", (r) => {
    const s = r.id === "F1.42" ? hit.seen : night.seen;
    const a = s.acts[r.id];
    expect(a, "begun").toBeDefined();
    expect(a!.since.length).toBeGreaterThan(0);
    expect(a!.changing.size, "changing shapes above the mouth").toBeGreaterThan(0);
    expect([...a!.changing].filter((n) => isMouthShape(n, r.man, config))).toEqual([]);
    expect(a!.mouth, "shapes of the mouth the act changes").toBe(0);
    expect(a!.most).toBeGreaterThan(0.01);
    if (r.id === "F1.42") expect(hit.hits.length, "real hits on Donnie").toBeGreaterThan(0);
    console.log(`[f1register] MEASURED ${r.id} ${r.man} (${r.id === "F1.42" ? `night.later seed 1987 by the hands, hits ${hit.hits.map((h) => `${h.id} ${h.tick}`).join(", ")}` : `night.first seed ${SEED}`}): begun ${a!.since.length} times, first ticks ${a!.since.slice(0, 5).join(", ")}; ${a!.changing.size} changing shapes above the mouth (${[...a!.changing].sort().join(", ")}), most added ${a!.most.toFixed(4)}; mouth shapes changed 0; sound rows 0`);
  });

  it.each(WANT.filter((r) => r.group === "thing"))("$id (thing): his body does it on the night and the thing itself sounds at his seat while he does", (r) => {
    const begun = night.seen.begun[`${r.man} ${r.action}`] ?? [];
    const k = `${r.sound} seat:${r.man}`;
    expect(begun.length).toBeGreaterThan(0);
    expect(night.seen.things[k] ?? 0).toBeGreaterThan(0);
    expect(night.seen.inAction[k] ?? 0, "while the action is live").toBeGreaterThan(0);
    // Nowhere else: the thing sounds at no other seat.
    expect(Object.keys(night.seen.things).filter((x) => x.startsWith(`${r.sound} `))).toEqual([k]);
    if (r.tell) expect(night.seen.tellTicks[r.tell] ?? 0, r.tell).toBeGreaterThan(0);
    console.log(`[f1register] MEASURED ${r.id} ${r.man} (night.first seed ${SEED}): "${r.action}" begun ${begun.length} times, first ticks ${begun.slice(0, 5).join(", ")}; ${r.sound} at his seat ${night.seen.things[k]} (${night.seen.inAction[k]} with the action live)${r.tell ? `; tell ${r.tell} held ${night.seen.tellTicks[r.tell]} ticks` : ""}; no row of his voice`);
  });

  it.each(WANT.filter((r) => r.group === "business"))("$id (business): his body does the moment on the night; the row's own sound is not made and no face is added", (r) => {
    const begun = r.action ? night.seen.begun[`${r.man} ${r.action}`] ?? [] : [];
    if (r.action) expect(begun.length, r.action).toBeGreaterThan(0);
    if (r.tell) expect(night.seen.tellTicks[r.tell] ?? 0, r.tell).toBeGreaterThan(0);
    expect(FACE_ACTS.some((a) => a.id === r.id)).toBe(false);
    expect(WORDLESS.some((a) => a.id === r.id)).toBe(false);
    const beside = Object.entries(night.seen.things).filter(([x]) => x.endsWith(` seat:${r.man}`)).map(([x, n]) => `${x} ${n}`);
    console.log(`[f1register] MEASURED ${r.id} ${r.man} (night.first seed ${SEED}): ${r.action ? `"${r.action}" begun ${begun.length} times, first ticks ${begun.slice(0, 5).join(", ")}` : ""}${r.tell ? `tell ${r.tell} held ${night.seen.tellTicks[r.tell]} ticks` : ""}; NOT MADE: the row's own sound; things' sounds at his seat on the night: ${beside.join(", ") || "none"}`);
  });

  it.each(WANT.filter((r) => r.group === "none"))("$id (none): no act of the face and no wordless row names it; nothing is played", (r) => {
    expect(FACE_ACTS.some((a) => a.id === r.id)).toBe(false);
    expect(WORDLESS.some((a) => a.id === r.id)).toBe(false);
    for (const s of [night.seen, allIn.seen, bluffs.seen, hit.seen]) expect(s.acts[r.id]).toBeUndefined();
  });
});
