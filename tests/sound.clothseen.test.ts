// A MAN'S CLOTH IS HEARD WHERE HIS DRAWN BODY MOVES (the lead's B8489 and B8494, Dec 16, 2026: "any existing recorded
// effects that can cover missing reactions faithfully without changing any script words"; "audit the current played
// gestures"; and his B8468: a sound stays only where "the actually selected body clip" shows it).
//
// WHAT WAS: MEASURED in whole nights of seeds 2 and 5 (the made-up player), nothing sounded when Donnie fixed his hair,
// when he played with his chain, or when Sal turned his body to the man or to the player whose turn began. The list
// (sound/sounds.json): cloth.satin, "Donnie's jacket", "Donnie moves"; cloth.wool, "Sal's suit", "Sal moves".
//
// WHAT IS ASKED: (1) the four rows; (2) by each man's own rule and his body's own numbers (src/scenes/donnie/built:
// played.ts and arms.json; src/scenes/sal/built: played.ts and record.seated.film.json; read, not changed), the
// performance each of these actions plays moves him, and the row's point falls before the move is at its most;
// (3) in two played nights (night.first, seeds 2 and 5, each to its end), tick by tick, each run of the four that
// lives to the row's point is one play of his cloth on that tick at his seat, and on that tick his own drawing plays
// (PLAYS, not held) a performance that moves him; a run cut before the point sounds nothing.
//
// ALSO MEASURED HERE AND PRINTED, NOT ASKED (a gap of the men's side, mailed to the lead): the older rows whose man is
// drawn still while the sound plays. Vince's two fidgets and Donnie's drumming play number 1 of idle-at-the-table,
// which moves no bone of the arms' chain; Sal's nudge and his breaking of a roll play nothing (he holds his home pose).
//
// WHAT THIS DOES NOT SHOW: the picture, a speaker, how it sounds. The record's pose names are STATED by the file.
// MEASURED in Node; a real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { ManState, World } from "../src/core/world";
import donnieArms from "../src/scenes/donnie/built/arms.json";
import * as donnie from "../src/scenes/donnie/built/played";
import * as sal from "../src/scenes/sal/built/played";
import salRecord from "../src/scenes/sal/built/record.seated.film.json";
import { ACTIONS, TURN_TO_MAN, TURN_TO_PLAYER } from "../src/scenes/sal/puppet/actions";
import { MEN } from "../src/scenes/sal/puppet/api";
import vinceArms from "../src/scenes/vince/built/arms.json";
import * as vince from "../src/scenes/vince/built/played";
import { SOUND } from "../src/sound/book";
import { MARK_SOUNDS, STEP_TICKS, type MarkSound } from "../src/sound/system";

const FOUR: MarkSound[] = [
  { action: "fix his hair", at: 0.1, id: "cloth.satin", man: "Donnie" },
  { action: "play with his chain", at: 0.1, id: "cloth.satin", man: "Donnie" },
  { action: TURN_TO_MAN, at: 0.05, id: "cloth.wool", man: "Sal" },
  { action: TURN_TO_PLAYER, at: 0.05, id: "cloth.wool", man: "Sal" },
];

type Arms = { parts: number; chain: { bones: string[]; parent: number[]; at: number[][]; hands: { parent: number; at: number[] }[] }; turns: Record<string, number[][]> };
type V3 = [number, number, number];
const turn = (q: number[], v: number[]): V3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const [a, b, c] = v as V3;
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
};
const times = (p: number[], q: number[]): number[] => {
  const [ax, ay, az, aw] = p as [number, number, number, number];
  const [bx, by, bz, bw] = q as [number, number, number, number];
  return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
};
/** The two wrists' places on every puppet step of a performance, metres, from the body's own table of the arms' turns. */
const wristsOf = (arms: Arms, name: string): { L: V3; R: V3 }[] =>
  (arms.turns[name] ?? []).map((row) => {
    const q: number[][] = [];
    const p: V3[] = [];
    arms.chain.bones.forEach((_bone, i) => {
      const own = row.slice(i * 4, i * 4 + 4).map((n) => n / arms.parts);
      const up = arms.chain.parent[i]!;
      if (up < 0) {
        q[i] = own;
        p[i] = arms.chain.at[i] as V3;
      } else {
        q[i] = times(q[up]!, own);
        const r = turn(q[up]!, arms.chain.at[i]!);
        p[i] = [p[up]![0] + r[0], p[up]![1] + r[1], p[up]![2] + r[2]];
      }
    });
    const [L, R] = arms.chain.hands.map((h): V3 => {
      const r = turn(q[h.parent]!, h.at);
      return [p[h.parent]![0] + r[0], p[h.parent]![1] + r[1], p[h.parent]![2] + r[2]];
    }) as [V3, V3];
    return { L, R };
  });
const far = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** How far off its first place a wrist stands on each step: the further of the two, metres. */
const wayOf = (arms: Arms, name: string): number[] => {
  const w = wristsOf(arms, name);
  return w.map((s) => Math.max(far(s.L, w[0]!.L), far(s.R, w[0]!.R)));
};
const salPerformances = (salRecord as unknown as { actions: { performances: { name: string; what: string; steps: number; held: number[]; heldNames: string[] }[] } }).actions.performances;
const salNames = new Set(salPerformances.map((p) => p.name));
const mm = (m: number) => Math.round(m * 1000);

describe("a man's cloth where his drawn body moves (B8489, B8494)", () => {
  it("the four rows stand last; each sound is on the list", () => {
    expect(MARK_SOUNDS.slice(25)).toEqual(FOUR);
    expect(SOUND.has("cloth.satin") && SOUND.has("cloth.wool")).toBe(true);
    expect(STEP_TICKS).toBe(4);
  });

  it("each of the four plays a performance that moves the man, and the row's point is before the move's most", () => {
    const said: string[] = [];
    // Donnie: his own rule names the performance; his arms' table gives the wrists.
    for (const [action, least] of [["fix his hair", 0.2], ["play with his chain", 0.05]] as const) {
      const row = FOUR.find((r) => r.action === action)!;
      for (let v = 0; v < ACTIONS[action]!.variants; v++) {
        const played = donnie.playedFor(action, v, donnie.CLIP_NAMES);
        expect(played.kind, `${action} ${v}`).toBe("PLAYS");
        const way = wayOf(donnieArms as unknown as Arms, played.name!);
        const most = Math.max(...way);
        expect(most, played.name!).toBeGreaterThan(least);
        // The row's point, in the performance's steps (the action lasts as long as the performance).
        const at = Math.floor(row.at! * way.length);
        expect(way[at]!, `${played.name} step ${at}`).toBeLessThan(most / 2);
        expect(way.indexOf(most)).toBeGreaterThan(at);
        if (v === 0) said.push(`Donnie, ${action}: ${played.name}, ${way.length} steps, a wrist ${mm(most)} mm off at step ${way.indexOf(most)}, ${mm(way[at]!)} mm at the row's step ${at}`);
      }
    }
    // Sal: his own rule names the performance of each way; his record names its poses and their steps.
    for (const action of [TURN_TO_MAN, TURN_TO_PLAYER]) {
      const row = FOUR.find((r) => r.action === action)!;
      const ways = ACTIONS[action]!.byArgs!;
      expect(ways).toBe(3);
      for (let v = 0; v < ways; v++) {
        const played = sal.playedFor(action, v, salNames);
        expect(played.kind, `${action} ${v}`).toBe("PLAYS");
        const p = salPerformances.find((x) => x.name === played.name)!;
        // He leaves home for a pose that is not home, reached at a step after the row's point.
        expect(p.heldNames[0]).toBe("home");
        expect(p.heldNames[1]).not.toBe("home");
        expect(p.held[1]!).toBeGreaterThan(Math.floor(row.at! * p.steps));
        said.push(`Sal, ${action} way ${v + 1}: ${p.name}, "${p.what}", pose ${p.heldNames[1]} at step ${p.held[1]} of ${p.steps}`);
      }
    }
    console.log(`MEASURED and STATED by the bodies' own files:\n  ${said.join("\n  ")}`);
    // The gap of the men's side, measured and printed: the performance these older rows' actions play moves no wrist.
    const still: string[] = [];
    for (const [man, book, arms, action] of [["Vince", vince, vinceArms, "smooth his jacket"], ["Vince", vince, vinceArms, "shoot his cuffs"], ["Donnie", donnie, donnieArms, "drum the rail"]] as const) {
      const played = book.playedFor(action, 0, book.CLIP_NAMES);
      const way = wayOf(arms as unknown as Arms, played.name ?? "");
      still.push(`${man}, ${action}: ${played.kind} ${played.name}, a wrist ${mm(Math.max(0, ...way))} mm off at most`);
    }
    for (const action of ["nudge", "break a roll"]) still.push(`Sal, ${action}: ${sal.playedFor(action, 0, salNames).kind}`);
    console.log(`MEASURED, a gap of the men's side (heard, the body still):\n  ${still.join("\n  ")}`);
  });

  it("in two played nights (seeds 2 and 5, to their ends) each run that lives to the row's point is one play of his cloth on that tick at his seat, while his drawn body plays the moving performance", { timeout: 300_000 }, () => {
    const got: Record<string, number> = Object.fromEntries(FOUR.map((r) => [r.action, 0]));
    for (const seed of [2, 5]) {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
      const world = night.engine.world as World;
      const want: { tick: number; id: string; source: string; why: string; drawn: string }[] = [];
      const cut: { since: number; due: number; id: string; source: string; why: string }[] = [];
      const open = new Map<string, { since: number; due: number; row: MarkSound; met: boolean }>();
      for (let n = 0; n < 130_000 && !world.game.over; n++) {
        const tick = world.tick;
        night.engine.step(1);
        for (const man of MEN) {
          const now = world.men[man] as ManState;
          const row = FOUR.find((r) => r.action === now.action && r.man === man);
          const was = open.get(man);
          if (was && (!row || now.actionSince !== was.since)) {
            if (!was.met) cut.push({ since: was.since, due: was.due, id: was.row.id, source: `seat:${man}`, why: was.row.action });
            open.delete(man);
          }
          if (!row) continue;
          const due = now.actionSince + Math.round(row.at! * (now.actionUntil - now.actionSince));
          const run = open.get(man) ?? { since: now.actionSince, due, row, met: false };
          open.set(man, run);
          if (tick !== due) continue;
          run.met = true;
          const drawn = man === "Donnie" ? donnie.ownDrawnAt(now, tick, STEP_TICKS) : sal.performanceAt(now, tick, STEP_TICKS, salNames);
          expect((drawn as { as?: string }).as, `seed ${seed}: ${man}, ${row.action} at tick ${tick}`).toBe("PLAYS");
          want.push({ tick, id: row.id, source: `seat:${man}`, why: row.action, drawn: String((drawn as { name?: string }).name) });
        }
      }
      expect(world.game.over).toBe(true);
      const plays = world.sound.events.filter((e) => e.action === "play");
      for (const w of want) {
        expect(plays.filter((e) => e.tick === w.tick && e.id === w.id && e.source === w.source).length, `seed ${seed}: ${w.why} at tick ${w.tick}`).toBe(1);
        // What his body draws on that tick is the action's own moving performance.
        expect(w.drawn, `seed ${seed}: ${w.why} at tick ${w.tick}`).toMatch(w.why === "fix his hair" ? /^donnie\.action\.idle-at-the-table\.2$/ : w.why === "play with his chain" ? /^donnie\.action\.idle-at-the-table\.3$/ : w.why === TURN_TO_MAN ? /^sal\.action\.look-at-another-man\.[123]$/ : /^sal\.action\.look-at-the-player\.[123]$/);
      }
      // A run left before its point sounds no cloth of its own between its start and that point.
      for (const c of cut) expect(plays.filter((e) => e.id === c.id && e.source === c.source && e.tick >= c.since && e.tick <= c.due).length, `seed ${seed}: ${c.why} from tick ${c.since}, cut`).toBe(0);
      // No cloth of the two at these seats but the rows' own: the count of the night is the count asked for, with the leans' rows.
      const here: Record<string, number> = Object.fromEntries(FOUR.map((r) => [r.action, want.filter((w) => w.why === r.action).length]));
      for (const k of Object.keys(got)) got[k]! += here[k]!;
      console.log(`MEASURED: seed ${seed}, ended tick ${world.tick}: ${JSON.stringify(here)}, cut before the point ${cut.length}; first ticks ${FOUR.map((r) => `${r.action} ${want.find((w) => w.why === r.action)?.tick ?? "none"}`).join(", ")}`);
    }
    for (const [k, n] of Object.entries(got)) expect(n, k).toBeGreaterThan(0);
  });
});
