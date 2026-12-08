// THE LAUGH LAID OVER AN ACTION, AND THE LAUGH'S END (the lead's B1581 (2) and (3), Dec 6, 2026).
//
// (2) "The laugh becomes an overlay: the spine, the shoulders and the head take the laugh's beats while the
//     hands and arms keep the action they are in (the shuffle, the deal). Test first: those three rows read on
//     the beats ... and in those rows the hands' points stay within 2 mm of where the action alone puts them."
// (3) "The body's laugh ends 4 to 7 ticks after the last beat while F1.03 sounds 20 ticks more and F1.04 35
//     with the body at rest: the overlay eases out to the row's last sounding tick, its size falling evenly to
//     0 there. Test first on F1.03 and F1.04." (Donnie's row with the longest end, F1.32, is held with them.)
//
// Unit rows, no night walked: the puppet of a night that waits for the player's move, Sal's rough body and
// head from the disk. The three line rows of the nights (D2.10 at seed 7 under a shuffle; D2.38 at seed 3 under
// a shuffle and at seed 4 under a deal) are made here by writing the game's action on Sal's slice for the whole
// row and saying the row to him; Donnie's row with words (D2.78) the same way under his look at his cards.
// Vince's one row with beats in the table (src/scenes/men/laughbeats.json) is D2.r04, his one breath out through
// the nose, in it since the lead's B4018 (1), Dec 8, 2026; his drawer lays the laugh over his action since the same
// ruling. It is made here the same way under his look at his cards. The row has ONE beat (tick 11 of 44): by
// src/scenes/men/laughs.ts its overlay is whole on the one step it begins on and falls evenly to the row's end.
// Held on it: the two bars that were the lead's for a row laid over (read on the beats, the hands within 2 mm).
// His head's travel from the action alone has a STATED floor of 10 mm, like Sal's (the lead's B4027 (4), Dec 8,
// 2026: "floor 10 mm, a STATED floor like Sal's (your measured travel: 26.0 mm over the look at his cards, 74.1 mm
// at rest), written as STATED in the row"). How it reads is UNKNOWN until the lead has looked (B4018 (5): "whether
// a breath wants a smaller strength than a laugh is my word after that look").
//
// The bars held:
//   on the beats      `laughWholeAt` (his action is the laugh, or the laugh is laid over his action whole) is
//                     true from no later than 12 ticks after the row's first beat to no sooner than 12 ticks
//                     before its last, and never after its last letter (the sound's tool's bar for a row with words);
//   the hands         every bone from the wrist out, both hands, within 2 mm of where `drawAt` with
//                     `laughOver: false` (the action alone) has it, on every tick of the row;
//   the trunk laughs  the bone `head` stands 10 mm or more (Donnie: 5 mm) from where the action alone has it on
//                     some tick of the row (STATED floors: Sal's laugh clips carry the head up to 100 mm,
//                     Donnie's up to 45 mm, MEASURED on the rough bodies; Vince: 10 mm, STATED by B4027 (4), see above);
//   the end           on F1.03 and F1.04 said to Sal at rest: the rule's size falls by one even step a puppet
//                     step from the step the laugh stops on to 0 at the row's last sounding tick, a laugh is
//                     drawn laid over on every step between them once the going-over out of the laugh has
//                     given it room, and on the row's last tick nothing is laid over.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { gameSystem } from "../src/game/system";
import type { BeatRow } from "../src/scenes/men/laughbeats.tool";
import { laidSizeOf } from "../src/scenes/men/laughover";
import { laughOverOf, laughOverTicks, laughWholeAt } from "../src/scenes/men/laughs";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { seatMen, type Seated } from "./men.reach.helpers";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

const WITHIN = 12;
const HANDS_MM = 2;
const HEAD_LEAST_MM = 10;
const HEAD_LEAST_DONNIE_MM = 5;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const TABLE = JSON.parse(readFileSync("src/scenes/men/laughbeats.json", "utf8")) as { rows: Record<string, BeatRow> };
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);

const night = () => {
  const talk = talkJoin({ lineSeconds: manifestSeconds });
  const game = gameSystem({ hook: talk.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: false });
  const w = engine.world;
  const rest = (): void => {
    let still = 0;
    for (let i = 0; i < 40_000 && still < 180; i++) {
      engine.step(1);
      const T = w.tick;
      const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || w.talk.coming.some((l) => l.cutTick === null) || (["Sal", "Vince", "Donnie"] as const).some((m) => safeActionOf(w.men[m].action).kind === "game");
      still = busy ? 0 : still + 1;
    }
    expect(still, "the night came to rest").toBe(180);
  };
  return { engine, w, rest };
};

type Laugher = "Sal" | "Donnie" | "Vince";
let sal: BuiltSal;
let men: Seated;
const handBonesOf: Record<string, THREE.Object3D[]> = { Sal: [], Donnie: [], Vince: [] };
const headBoneOf: Record<string, THREE.Object3D> = {};
const rootOf = (man: Laugher): THREE.Object3D => (man === "Sal" ? sal.root : men.men[man].root);
// The size laid by the drawing (src/scenes/men/laughover.ts, `laidSizeOf`); undefined: none.
const draw = (man: Laugher, w: Parameters<BuiltSal["drawAt"]>[0], tick: number, alone: boolean): { laughOver?: number } => {
  // (Read through a plain shape: the test stands before the drawers know the option.)
  if (man === "Sal") (sal as unknown as { drawAt: (w: unknown, t: number, o: object) => unknown }).drawAt(w, tick, alone ? { laughOver: false } : {});
  else (men.men[man] as unknown as { drawAt: (w: unknown, t: number, o: object) => unknown }).drawAt(w, tick, alone ? { laughOver: false } : {});
  const size = laidSizeOf(rootOf(man));
  return size > 0 ? { laughOver: size } : {};
};
const places = (bones: readonly THREE.Object3D[]): THREE.Vector3[] => bones.map((b) => b.getWorldPosition(new THREE.Vector3()));

beforeAll(async () => {
  sal = await joinFromDisk("rough");
  seatSal(sal, config);
  men = await seatMen("rough");
  men.leave();
  for (const man of ["Sal", "Donnie", "Vince"] as const) {
    for (const side of ["L", "R"]) rootOf(man).getObjectByName(`hand_${side}`)!.traverse((o) => void ((o as THREE.Bone).isBone && handBonesOf[man]!.push(o)));
    headBoneOf[man] = rootOf(man).getObjectByName("head")!;
  }
}, 120_000);

describe("the laugh laid over an action (B1581 (2))", () => {
  for (const [id, man, action] of [["D2.10", "Sal", "shuffle"], ["D2.38", "Sal", "shuffle"], ["D2.38", "Sal", "deal"], ["D2.78", "Donnie", "look at his cards"], ["D2.r04", "Vince", "look at his cards"]] as const) {
    it(`${id} said while ${man}'s action is ${action}: read on the beats, the hands within ${HANDS_MM} mm of the action alone, ${man === "Vince" ? "the head carried 10 mm or more (a STATED floor, B4027 (4))" : "the head carried"}`, () => {
      const row = TABLE.rows[id]!;
      const handBones = handBonesOf[man]!, headBone = headBoneOf[man]!;
      // Vince: 10 mm, STATED (the lead's B4027 (4); the head of this file).
      const HEAD_LEAST = man === "Donnie" ? HEAD_LEAST_DONNIE_MM : HEAD_LEAST_MM;
      expect(handBones.length, "the bones from the wrists out").toBeGreaterThanOrEqual(30);
      const { engine, w, rest } = night();
      rest();
      const m = w.men[man];
      // The game's action holds him for the whole row (the nights' own shuffle and deal last 68 ticks of it; held longer here so every beat falls under it).
      m.action = action;
      m.actionSince = Math.ceil((w.tick + 1) / K) * K;
      m.actionUntil = m.actionSince + row.end + 120;
      expect(sayLine(w, id), `${id} is said`).toBe(true);
      let start: number | null = null, from: number | null = null, to: number | null = null, laidTicks = 0, gameTicks = 0;
      let handsMost = 0, headMost = 0, short = 0, least = 1;
      for (let i = 0; i < row.end + 60; i++) {
        engine.step(1);
        for (const l of w.talk.started) if (l.lineId === id) start = l.startTick;
        if (start === null || m.lineId !== id) continue;
        const t = w.tick - start;
        if (safeActionOf(m.action).kind === "game") gameTicks++;
        if (laughWholeAt(m, w.tick, K)) { if (from === null) from = t; to = t; }
        draw(man, w, w.tick, true);
        const aloneHands = places(handBones), aloneHead = places([headBone])[0]!;
        const shown = draw(man, w, w.tick, false);
        const rule = laughOverOf(m, w.tick, K);
        if (shown.laughOver) laidTicks++;
        expect(shown.laughOver !== undefined, `tick ${t}: drawn laid over where the rule lays it`).toBe(rule !== null);
        if (rule && shown.laughOver !== undefined && shown.laughOver < rule.size - 1e-9) { short++; least = Math.min(least, shown.laughOver / rule.size); }
        places(handBones).forEach((p, j) => (handsMost = Math.max(handsMost, p.distanceTo(aloneHands[j]!) * 1000)));
        headMost = Math.max(headMost, places([headBone])[0]!.distanceTo(aloneHead) * 1000);
      }
      console.log(`MEASURED ${id} under ${action}: the body's laugh whole from tick ${from} to ${to} of the row (beats ${row.beats[0]} to ${row.beats[row.beats.length - 1]}, last letter ${row.letters}); laid over on ${laidTicks} ticks, the game's action on ${gameTicks}; the hands' bones (${handBones.length}) at most ${handsMost.toFixed(3)} mm from the action alone; the head at most ${headMost.toFixed(1)} mm from it; on ${short} ticks an arm did not reach under the whole size and less was laid, at the least ${least.toFixed(2)} of the rule's size`);
      expect(start, `${id} sounded`).not.toBeNull();
      expect(gameTicks, "the game's action held him through the row").toBeGreaterThanOrEqual(row.beats[row.beats.length - 1]!);
      expect(from, "read from").not.toBeNull();
      expect(from!).toBeLessThanOrEqual(row.beats[0]! + WITHIN);
      expect(to!).toBeGreaterThanOrEqual(row.beats[row.beats.length - 1]! - WITHIN);
      expect(to!).toBeLessThanOrEqual(row.letters ?? row.end);
      expect(handsMost).toBeLessThanOrEqual(HANDS_MM);
      expect(headMost).toBeGreaterThanOrEqual(HEAD_LEAST);
    }, 120_000);
  }
});

describe("the laugh's end (B1581 (3))", () => {
  for (const [id, man] of [["F1.03", "Sal"], ["F1.04", "Sal"], ["F1.32", "Donnie"]] as const) {
    it(`${id} said to ${man} at rest: after the laugh stops its size falls evenly to 0 on the row's last sounding tick`, () => {
      const row = TABLE.rows[id]!;
      const headBone = headBoneOf[man]!;
      const { engine, w, rest } = night();
      rest();
      const m = w.men[man];
      m.action = "idle";
      m.actionUntil = w.tick;
      expect(sayLine(w, id), `${id} is said`).toBe(true);
      let start: number | null = null, lastLaugh: number | null = null;
      const sizes: { t: number; rule: number | null; drawn: number | undefined; headMm: number; stepMm: number; laughing: boolean }[] = [];
      let headWas: THREE.Vector3 | null = null;
      for (let i = 0; i < row.end + 60; i++) {
        engine.step(1);
        for (const l of w.talk.started) if (l.lineId === id) start = l.startTick;
        if (start === null) continue;
        const t = w.tick - start;
        if (m.action === "laugh" && m.lineId === id) lastLaugh = t;
        if (w.tick % K !== 0) continue;
        draw(man, w, w.tick, true);
        const aloneHead = places([headBone])[0]!;
        const shown = draw(man, w, w.tick, false);
        const headNow = places([headBone])[0]!;
        sizes.push({ t, rule: m.lineId === id ? (laughOverOf(m, w.tick, K)?.size ?? null) : null, drawn: shown.laughOver, headMm: headNow.distanceTo(aloneHead) * 1000, stepMm: headWas ? headNow.distanceTo(headWas) * 1000 : 0, laughing: m.action === "laugh" });
        headWas = headNow;
      }
      expect(start, `${id} sounded`).not.toBeNull();
      const at = laughOverTicks(id, start!, K)!;
      const stop = at.stop - start!, end = at.end - start!;
      const falling = sizes.filter((s) => s.t >= stop && s.t < end);
      const after = sizes.filter((s) => s.t >= end);
      const drawnFrom = falling.find((s) => s.drawn !== undefined)?.t ?? null;
      console.log(`MEASURED ${id}: the action laugh's last tick ${lastLaugh} of the row, the last beat ${row.beats[row.beats.length - 1]}, the sound's end ${row.end}; the rule falls from tick ${stop} to 0 on tick ${end} over ${falling.length} puppet steps (sizes ${falling.map((s) => (s.rule ?? 0).toFixed(2)).join(" ")}); drawn laid over from tick ${drawnFrom} (sizes ${falling.map((s) => (s.drawn ?? 0).toFixed(2)).join(" ")}); the head's way from the action alone, mm: ${falling.map((s) => s.headMm.toFixed(1)).join(" ")}; after the end ${after.filter((s) => s.drawn !== undefined || s.headMm > 0.001).length} steps of ${after.length} with anything laid; the head's longest step, mm: ${Math.max(...sizes.filter((s) => s.laughing).map((s) => s.stepMm)).toFixed(1)} while his action is the laugh, ${Math.max(...falling.map((s) => s.stepMm)).toFixed(1)} on the falling steps, ${Math.max(...after.map((s) => s.stepMm)).toFixed(1)} after the end (the first step after it ${after[0]?.stepMm.toFixed(1)})`);
      // The row's last sounding tick is where the size is 0.
      expect(end).toBeGreaterThanOrEqual(row.end - K);
      expect(end).toBeLessThanOrEqual(row.end);
      expect(falling.length).toBeGreaterThanOrEqual(3);
      // Evenly: each puppet step takes the same share off, and the step after the last would be 0.
      const per = K / (at.end - at.stop);
      falling.forEach((s, j) => expect(s.rule!, `the rule's size on tick ${s.t}`).toBeCloseTo(1 - j * per - ((falling[0]!.t - stop) / (end - stop)), 9));
      for (let j = 1; j < falling.length; j++) expect(falling[j]!.rule!).toBeLessThan(falling[j - 1]!.rule!);
      // Drawn: once it is drawn it is drawn on every step to the end, and never over the rule's size.
      expect(drawnFrom, "a laugh is drawn laid over after the laugh's stop").not.toBeNull();
      for (const s of falling) {
        if (s.t >= drawnFrom!) expect(s.drawn, `tick ${s.t}: drawn laid over`).toBeGreaterThan(0);
        if (s.drawn !== undefined) expect(s.drawn).toBeLessThanOrEqual(s.rule! + 1e-9);
      }
      // Nothing after the end.
      for (const s of after) {
        expect(s.drawn, `tick ${s.t}: nothing laid over after the row's end`).toBeUndefined();
        expect(s.headMm).toBeLessThan(0.001);
      }
    }, 120_000);
  }
});

// A laugh the game cut under its own line (MEASURED Dec 6, the night seed 1987, silent lengths: Sal under D2.38
// plays the line's own act `sal.act.D2.38.1` from tick 51684; the game cut it for idle on 51744 and the laugh
// was laid over from another clip at size 1: his head went 0.3897 rad in one puppet step, bar 0.30).
const HEAD_STEP_MOST_RAD = 0.3;
describe("a laugh cut under its own line goes on from the pose he left", () => {
  // The step of the laugh the cut is written on: inside the laugh as the puppet runs it at rest (MEASURED Dec 6: Sal's runs 24 steps, the line ends on its step 16; Donnie's puppet leaves his on its step 10).
  for (const [id, man, act, steps] of [["D2.38", "Sal", "sal.act.D2.38.1", 8], ["D2.78", "Donnie", "donnie.act.D2.78.1", 5]] as const) {
    it(`${id} said to ${man} at rest, his laugh cut for idle part way: the head turns no more than ${HEAD_STEP_MOST_RAD} rad in any puppet step to the line's end`, () => {
      // His built head's own root where he has one (what tests/scene.sal.b707-sip-look.test.ts reads), the head bone where not.
      const headBone = (man === "Sal" ? (sal as unknown as { head?: { root?: THREE.Object3D } }).head?.root : undefined) ?? headBoneOf[man]!;
      const { engine, w, rest } = night();
      rest();
      const m = w.men[man];
      m.action = "idle";
      m.actionUntil = w.tick;
      expect(sayLine(w, id), `${id} is said`).toBe(true);
      for (let i = 0; i < 400 && !(m.action === "laugh" && m.lineId === id); i++) engine.step(1);
      expect(m.action === "laugh" && m.lineId === id, `${man} laughs under ${id}`).toBe(true);
      expect(m.actionSince - m.lineSince, "the laugh began with the line (the line's own act plays)").toBeLessThan(2 * K);
      const cut = m.actionSince + steps * K;
      expect(cut, "the cut falls inside the line").toBeLessThan(m.lineUntil - K);
      while (w.tick < cut - K) engine.step(1);
      expect(m.action === "laugh" && m.lineId === id, `still laughing a step before the cut (${m.action} since ${m.actionSince} until ${m.actionUntil}; the line ${m.lineId} ${m.lineSince} to ${m.lineUntil}; the cut ${cut}; now ${w.tick})`).toBe(true);
      const turnOf = (): THREE.Quaternion => headBone.getWorldQuaternion(new THREE.Quaternion());
      const shownOf = (alone: boolean): { now?: { name: string } } => ((man === "Sal" ? sal : men.men.Donnie) as unknown as { drawAt: (w: unknown, t: number, o: object) => { now?: { name: string } } }).drawAt(w, w.tick, alone ? { laughOver: false } : {});
      expect(shownOf(false).now?.name, "what he plays before the cut").toBe(act);
      let was = { over: turnOf(), alone: (draw(man, w, w.tick, true), turnOf()) };
      // The cut, written as the puppet writes a start: the laugh goes to `before`, idle begins on the cut's tick.
      const laughUntil = m.actionUntil;
      const before = { action: m.action, variant: m.variant, since: m.actionSince, line: m.lineId, lineSince: m.lineSince };
      m.before = before;
      m.befores = [before, ...m.befores].slice(0, 4);
      m.action = "idle";
      m.variant = 0;
      m.actionSince = cut;
      m.actionUntil = cut + 4 * K;
      const rows: string[] = [];
      let most = 0, mostAlone = 0, laidSteps = 0;
      for (let t = cut; t < m.lineUntil + 3 * K; t += K) {
        if (t >= m.lineUntil) m.lineId = null;
        draw(man, w, t, true);
        const alone = turnOf();
        const laid = draw(man, w, t, false).laughOver;
        const over = turnOf();
        const a = was.over.angleTo(over), b = was.alone.angleTo(alone);
        most = Math.max(most, a);
        mostAlone = Math.max(mostAlone, b);
        if (laid !== undefined) laidSteps++;
        rows.push(`+${t - cut}: ${a.toFixed(4)} (alone ${b.toFixed(4)}, size ${(laid ?? 0).toFixed(2)})`);
        was = { over, alone };
      }
      console.log(`MEASURED ${id} ${man} (rough), the laugh ${act} cut for idle on its step ${steps} (the laugh ${before.since} to ${m.before === before ? laughUntil : 0}, the line ${m.lineSince} to ${m.lineUntil}), ${(m.lineUntil - cut) / K} puppet steps before the line's end: the head's largest turn in one puppet step ${most.toFixed(4)} rad with the laugh laid over, ${mostAlone.toFixed(4)} rad with the action alone; laid on ${laidSteps} steps; by step from the cut: ${rows.join("; ")}`);
      expect(laidSteps, "the laugh is laid over after the cut").toBeGreaterThan(0);
      expect(most).toBeLessThanOrEqual(HEAD_STEP_MOST_RAD);
    }, 120_000);
  }
});
