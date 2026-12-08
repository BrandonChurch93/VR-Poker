// AN ACT IS LAID ONCE (the lead's B3888 (2), Dec 8, 2026).
//
// The lead: "A row with it, red on 8e0e19e5 and green on the mend: over the three nights no said laugh of the game
// starts Vince's laugh again (0 of the 8; variant and since unchanged), and Vince's slice equals the state before on
// every tick of seeds 2 and 3 (0 of 71,632 and 0 of 102,170)."
//
// WHAT WAS FOUND: Vince's act for D2.r04 (src/scenes/vince/parts.ts) lays his laugh under the script's cue for his
// laugh sound. D2.r04 is also the row his laugh of the GAME says. The puppet's step (src/scenes/sal/puppet/system.ts)
// gives a line's act on the step his slice first shows the line, which is one step after the game began the laugh
// and said the row; so the act began the same laugh a second time, one drawn step in, at another variant, and his
// night ran otherwise from there. The mend (the lead's B3924, the narrower condition): no act when that action of
// his began with this line (he is in the action, and its `actionSince` is at or after the line's start). An action
// of that name begun BEFORE the line is not the line's, and the act is laid: C6.21 said into a running laugh of
// the game keeps its own performance, as it did before the act of D2.r04 was written.
//
// THE BARS, the lead's, said before the mend and not tuned toward:
// (a) over a whole night, of his lines with an act whose action began with that line (he is in the act's action
//     under the line, and its `actionSince` is at or after the line's start tick), the count whose action is begun
//     again under the line (its `actionSince` or its `variant` other than where it first began with the line) is 0;
// (b) seeds 2 and 3: his slice with the act of D2.r04 and his slice without it are the same on every tick (0 differ);
//     these are the nights on which the game laughs under every D2.r04 of his;
// (c) seed 1987, where the script's cue is said once with no laugh of the game under it: no tick of his slice differs
//     before that line's first tick;
// (d) the lead's B3924 (1), "so no later change takes it away unseen": C6.21 said at tick 33,330 of night.first seed 2
//     into the running laugh of the game (variant 2 since 33,280) names the act's own performance
//     (vince.act.C6.21.1) and begins the laugh anew at tick 33,332, as the read of the state before gave it.
//
// "Without it" is this tree with the one entry taken out of his acts for the length of a walk and put back; it is the
// state before the act as far as his acts go, and it is not a kept number.
//
// The read: night.first, seeds 1987, 2 and 3, the sound's list read, stepped whole to the night's end; nothing is
// drawn. His slice on a tick is all of world.men.Vince, as JSON.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { actFor } from "../src/scenes/vince/built/played";
import { VINCE_FLAGS } from "../src/scenes/vince/parts";
import { readTheList } from "../src/sound/testing/listread";
import { sayLine } from "../src/talk/system";

const SEEDS = [1987, 2, 3] as const;
const SAME_SEEDS = [2, 3] as const;
const THE_ACT = "D2.r04";
const AGAIN_MOST = 0;
const DIFFER_MOST = 0;
const D_SEED = 2;
const D_LINE = "C6.21";
const D_SAID_AT = 33330;
const D_ANEW_AT = 33332;
const D_NAME = "vince.act.C6.21.1";
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));

type Slice = { action: string; variant: number; actionSince: number; actionUntil: number };
/** `with`: the tick on which his action first stood begun with the line (null: never under it); `since` and `variant` are of that tick. */
type Said = { id: string; start: number; first: number; with: number | null; since: number; variant: number; again: number | null; ticks: number; inAct: number };
type Walk = { tick: number; sums: string[]; short: string[]; said: Said[] };

const acts = VINCE_FLAGS.acts as Record<string, { action: string; flag(): string }>;
const walks = new Map<string, Walk>();
const walk = async (seed: number, withAct: boolean): Promise<Walk> => {
  const key = `${seed} ${withAct}`;
  const had = walks.get(key);
  if (had) return had;
  await readTheList();
  // Nothing below waits: the entry is out for this walk alone and is back before any other code runs.
  const kept = acts[THE_ACT];
  if (!withAct) delete acts[THE_ACT];
  try {
    const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
    const out: Walk = { tick: 0, sums: [], short: [], said: [] };
    const open = new Map<string, Said>();
    for (let n = 0; n < 400000 && !(night.engine.world as World).game.over; n++) {
      night.engine.step(1);
      const w = night.engine.world as World;
      const s = w.men.Vince as unknown as Slice;
      out.sums.push(createHash("sha1").update(JSON.stringify(w.men.Vince)).digest("hex").slice(0, 16));
      out.short.push(`${s.action} variant ${s.variant} since ${s.actionSince} until ${s.actionUntil}`);
      for (const l of w.talk.speaking) {
        if (l.speaker !== "Vince") continue;
        const act = (kept && l.lineId === THE_ACT ? kept : acts[l.lineId]) as { action: string } | undefined;
        if (!act) continue;
        if (w.tick < l.startTick || w.tick >= l.endTick || (l.cutTick !== null && w.tick >= l.cutTick)) continue;
        const k = `${l.lineId} ${l.startTick}`;
        const running = s.action === act.action && w.tick < s.actionUntil;
        let r = open.get(k);
        if (!r) {
          r = { id: l.lineId, start: l.startTick, first: w.tick, with: null, since: 0, variant: 0, again: null, ticks: 0, inAct: 0 };
          open.set(k, r);
          out.said.push(r);
        }
        r.ticks++;
        if (running) r.inAct++;
        if (running && s.actionSince >= l.startTick) {
          if (r.with === null) {
            r.with = w.tick;
            r.since = s.actionSince;
            r.variant = s.variant;
          } else if (r.again === null && (s.actionSince !== r.since || s.variant !== r.variant)) r.again = w.tick;
        }
      }
    }
    out.tick = (night.engine.world as World).tick;
    walks.set(key, out);
    return out;
  } finally {
    if (!withAct && kept) acts[THE_ACT] = kept;
  }
};

const differ = (a: Walk, b: Walk): { n: number; first: number | null } => {
  let n = 0;
  let first: number | null = null;
  const len = Math.max(a.sums.length, b.sums.length);
  for (let i = 0; i < len; i++) {
    if (a.sums[i] === b.sums[i]) continue;
    n++;
    if (first === null) first = i;
  }
  return { n, first };
};

describe("B3888 (2): an act of Vince's is laid once (night.first, the whole night, every tick, nothing drawn)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: his lines with an act whose action began with that line: the action begun again under the line on no more than ${AGAIN_MOST}`, async () => {
      const n = await walk(seed, true);
      const began = n.said.filter((r) => r.with !== null);
      const again = began.filter((r) => r.again !== null);
      console.log(
        `MEASURED seed ${seed} (the night's end at tick ${n.tick}) Vince: lines with an act said ${n.said.length}; the act's action began with the line under ${began.length}, of them begun again under the line ${again.length}; never begun with the line ${n.said.length - began.length}\n` +
          n.said.map((r) => `  ${r.id} from tick ${r.start}: ${r.ticks} ticks, in the act's action on ${r.inAct}; ${r.with !== null ? `begun with the line (variant ${r.variant} since ${r.since}, seen at tick ${r.with})` : "the action never began with the line"}${r.again !== null ? `; BEGUN AGAIN by tick ${r.again}: ${n.short[r.again - 1]}` : ""}`).join("\n"),
      );
      expect(again.map((r) => `${r.id} from tick ${r.start}: begun again by tick ${r.again}`)).toEqual([]);
      expect(again.length).toBeLessThanOrEqual(AGAIN_MOST);
    }, 240_000);
  }
  for (const seed of SAME_SEEDS) {
    it(`seed ${seed}: his slice with the act of ${THE_ACT} is his slice without it on every tick: no more than ${DIFFER_MOST} differ`, async () => {
      const a = await walk(seed, true);
      const b = await walk(seed, false);
      const d = differ(a, b);
      console.log(
        `MEASURED seed ${seed} Vince: ticks of his slice that differ with the act of ${THE_ACT} against without it: ${d.n} of ${a.sums.length} (without: ${b.sums.length} ticks)` +
          (d.first !== null ? `; the first at tick ${d.first + 1}: with "${a.short[d.first]}", without "${b.short[d.first]}"` : "") +
          `; the whole night's slices in one sum: with ${createHash("sha1").update(a.sums.join("")).digest("hex").slice(0, 16)}, without ${createHash("sha1").update(b.sums.join("")).digest("hex").slice(0, 16)}`,
      );
      expect(a.sums.length).toBe(b.sums.length);
      expect(d.n).toBeLessThanOrEqual(DIFFER_MOST);
    }, 240_000);
  }
  it(`seed 1987: no tick of his slice differs before the first tick of a ${THE_ACT} said with no laugh of the game under it`, async () => {
    const a = await walk(1987, true);
    const b = await walk(1987, false);
    const d = differ(a, b);
    // A cue with no laugh of the game under it: in the walk without the act he is in the laugh on none of its ticks.
    const cue = b.said.filter((r) => r.id === THE_ACT && r.inAct === 0).map((r) => r.first);
    const firstCue = cue.length > 0 ? Math.min(...cue) : null;
    console.log(
      `MEASURED seed 1987 Vince: ticks of his slice that differ with the act of ${THE_ACT} against without it: ${d.n} of ${a.sums.length}` +
        (d.first !== null ? `; the first at tick ${d.first + 1}: with "${a.short[d.first]}", without "${b.short[d.first]}"` : "") +
        `; ${THE_ACT} said with no laugh of the game under it: ${cue.length}, the first seen at tick ${firstCue}` +
        `; the whole night's slices in one sum: with ${createHash("sha1").update(a.sums.join("")).digest("hex").slice(0, 16)}, without ${createHash("sha1").update(b.sums.join("")).digest("hex").slice(0, 16)}`,
    );
    expect(a.sums.length).toBe(b.sums.length);
    if (d.first !== null) {
      expect(firstCue).not.toBeNull();
      expect(d.first + 1).toBeGreaterThanOrEqual(firstCue as number);
    }
  }, 240_000);
  it(`seed ${D_SEED}: ${D_LINE} said at tick ${D_SAID_AT} into the running laugh of the game names ${D_NAME} and begins the laugh anew at tick ${D_ANEW_AT}`, async () => {
    await readTheList();
    const night = startNight({ preset: "night.first" as never, seed: D_SEED, mode: "capture", autoplay: true });
    const names = new Set([D_NAME]);
    type Full = Slice & { lineId: string | null; lineSince: number };
    let taken: boolean | null = null;
    let before: Full | null = null;
    let anew: number | null = null;
    let named = 0;
    let firstNamed: number | null = null;
    const out: string[] = [];
    let last = "";
    for (let n = 0; n < 400000 && (night.engine.world as World).tick < D_SAID_AT + 140; n++) {
      night.engine.step(1);
      const w = night.engine.world as World;
      const s = w.men.Vince as unknown as Full;
      if (w.tick === D_SAID_AT) {
        before = { ...s };
        taken = sayLine(w, D_LINE);
      }
      if (w.tick < D_SAID_AT - 8) continue;
      const name = actFor(s as never, K, names);
      if (w.tick > D_SAID_AT && s.lineId === D_LINE) {
        if (anew === null && s.action === acts[D_LINE].action && s.actionSince > D_SAID_AT) anew = s.actionSince;
        if (name === D_NAME) {
          named++;
          if (firstNamed === null) firstNamed = w.tick;
        }
      }
      const line = `${s.action} variant ${s.variant} since ${s.actionSince} until ${s.actionUntil}, line ${s.lineId} since ${s.lineSince}, the act's performance ${name}`;
      if (line !== last) out.push(`  tick ${w.tick}: ${line}`);
      last = line;
    }
    console.log(
      `MEASURED seed ${D_SEED} Vince, ${D_LINE} said at tick ${D_SAID_AT}: taken by the talk ${taken}; at that tick he was in "${before?.action}" variant ${before?.variant} since ${before?.actionSince} until ${before?.actionUntil}; the laugh begun anew at tick ${anew} (bar ${D_ANEW_AT}); ticks on which the act's performance is named ${named}, the first ${firstNamed}\n${out.join("\n")}`,
    );
    expect(taken).toBe(true);
    // The case itself: a laugh of his is running, begun before the line.
    expect(before?.action).toBe(acts[D_LINE].action);
    expect((before as Full).actionSince).toBeLessThan(D_SAID_AT);
    expect((before as Full).actionUntil).toBeGreaterThan(D_SAID_AT);
    expect(anew).toBe(D_ANEW_AT);
    expect(named).toBeGreaterThan(0);
  }, 240_000);
});
