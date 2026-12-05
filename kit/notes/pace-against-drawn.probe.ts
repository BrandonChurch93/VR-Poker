// THE PACE OF THE NIGHT ON PAPER AGAINST WHAT THE MEN'S BODIES DRAW (the lead's ruling B448, 3).
// A probe of the joiner, kept with the notes; it is no test of the game and is in no list of vite.config.ts.
// How it is run, from the repository's root, on a clean tree (the copy is taken away after):
//   cp kit/notes/pace-against-drawn.probe.ts tests/zz.pace.test.ts
//   SEEDS=2,5,9 npx vitest run --project unit tests/zz.pace.test.ts ; rm tests/zz.pace.test.ts
// It writes kit/notes/pace-against-drawn.json. No code of the game is changed; no paid call.
//
// What it does: plays whole nights in the engine as the joined game plays them (preset night.first, capture,
// autoplay: the made-up player by name), one tick at a time. For every wait of the game before a step
// (world.game.pending, world.game.waitingSince) it notes the step, whose it is and how long the wait was. For
// every action a man starts (world.men, on its first tick) it notes the action, its variant, the ticks it
// had (to its actionUntil, or to the tick another action cut it) and, by the scene's own rule
// (src/scenes/<man>/built/played.ts, performanceAt, and man.ts: one step of the body's file each puppet
// step, the last step held, the home pose when the action is over), the performance of the body's file that
// is drawn, how many of its steps were reached, and the file's own numbers (steps, and seconds as the file
// stores them: the time of its last key).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { paceSeconds } from "../src/game/gaps";
import type { ManState } from "../src/core/world";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import * as sal from "../src/scenes/sal/built/played";
import * as vince from "../src/scenes/vince/built/played";
import * as donnie from "../src/scenes/donnie/built/played";

type Clip = { steps: number; storedSeconds: number };
/** The performances of a body's file: its name, the time of its last key, and the puppet steps the scene makes of it (man.ts, clipsOf). */
const clipsOf = (file: string, stepHz: number): Map<string, Clip> => {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
  const out = new Map<string, Clip>();
  for (const a of json.animations ?? []) {
    let last = 0;
    for (const s of a.samplers) last = Math.max(last, json.accessors[s.input].max?.[0] ?? 0);
    out.set(a.name, { steps: Math.round(last * stepHz) + 1, storedSeconds: last });
  }
  return out;
};

const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const UNIT = { Sal: sal, Vince: vince, Donnie: donnie } as const;
const FILE = { Sal: "public/assets/men/sal-body.rough.glb", Vince: "public/assets/men/vince-body.rough.glb", Donnie: "public/assets/men/donnie-body.rough.glb" } as const;

/** The key of paceSeconds a step waits by (src/game/night.ts, waitBefore). A step of the player's waits by the made-up player's own numbers. */
const keyOf = (what: string, actor: string, afterDeal: boolean): string => {
  if (actor === "You" && ["ante", "turn", "draw", "show", "stake_keys"].includes(what)) return `(the player's ${what})`;
  switch (what) {
    case "start_hand": return "beforeAnteCall";
    case "ante": return "manAnte";
    case "match_keys": return "manMatchesKeys";
    case "shuffle": return "beforeShuffle";
    case "deal": return "shuffle";
    case "finish_deal": return "(none: 0)";
    case "open_round": return afterDeal ? "deal + beforeBetting" : "beforeBetting";
    case "turn": return "manMove";
    case "open_draw": return "beforeDraw";
    case "draw": return "manDraw";
    case "call_for_cards": return "beforeShowdown";
    case "show": return "manShows";
    case "name_pot": return "readingTheHands";
    case "push_pot": return "potPush";
    case "end_hand": return "gatherCards";
    case "end_night": return "goodNight";
    default: return `(no key: ${what})`;
  }
};

interface Wait { seed: number; key: string; what: string; actor: string; from: number; to: number; raised: string[] }
interface Act { seed: number; man: Man; action: string; variant: number; kind: string; args: string; since: number; until: number; cutAt: number | null; performance: string | null; why: string; clipSteps: number | null; storedSeconds: number | null; stepsReached: number | null }

it("the pace against what is drawn", () => {
  const seeds = (process.env.SEEDS ?? "2").split(",").map(Number);
  const waits: Wait[] = [];
  const acts: Act[] = [];
  let tickHz = 60;
  let stepHz = 15;
  const nights: { seed: number; ticks: number; hands: number; over: boolean }[] = [];
  for (const seed of seeds) {
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    tickHz = n.engine.ctx.config.clock.tickHz;
    stepHz = n.engine.ctx.config.clock.puppetStepHz;
    const k = tickHz / stepHz;
    const clips = Object.fromEntries(MEN.map((m) => [m, clipsOf(FILE[m], stepHz)])) as Record<Man, Map<string, Clip>>;
    const names = Object.fromEntries(MEN.map((m) => [m, new Set(clips[m].keys())])) as Record<Man, Set<string>>;
    const open: Partial<Record<Man, Act>> = {};
    let wait: Wait | null = null;
    let stepNumber = -1;
    let afterDeal = false;
    let hands = 0;
    const LIMIT = Number(process.env.LIMIT ?? 400000);
    let t = 0;
    for (; t < LIMIT && !world.game.over; t++) {
      n.engine.step(1);
      const tick = n.engine.clock.tick;
      const kinds = world.game.happenings.map((e) => e.kind);
      if (kinds.includes("hand_started")) hands += 1;
      if (kinds.includes("deal_done")) afterDeal = true;
      if (kinds.includes("betting_round_started")) afterDeal = false;
      // the game's waits
      const p = world.game.pending;
      if (world.game.stepNumber !== stepNumber) {
        if (wait) {
          wait.to = tick;
          wait.raised = kinds;
          waits.push(wait);
        }
        stepNumber = world.game.stepNumber;
        wait = p ? { seed, key: keyOf(p.what, p.actor, afterDeal), what: p.what, actor: p.actor, from: world.game.waitingSince, to: -1, raised: [] } : null;
      }
      // the men's actions
      for (const man of MEN) {
        const s = world.men[man] as ManState;
        const was = open[man];
        if (was && (s.actionSince !== was.since || s.action !== was.action)) {
          if (tick < was.until) was.cutAt = s.action === "idle" ? tick : s.actionSince;
          delete open[man];
        }
        if (was && s.actionSince === was.since && s.action === was.action) was.until = s.actionUntil;
        if (!open[man] && s.action !== "idle" && Number.isFinite(s.actionSince)) {
          const now = UNIT[man].performanceAt(s, s.actionSince, k, names[man]);
          const clip = now.as === "PLAYS" ? (clips[man].get(now.name) ?? null) : null;
          const a: Act = { seed, man, action: s.action, variant: s.variant, kind: ACTIONS[s.action]?.kind ?? "?", args: s.args.join(","), since: s.actionSince, until: s.actionUntil, cutAt: null, performance: now.as === "PLAYS" ? now.name : null, why: now.as === "PLAYS" ? "" : UNIT[man].playedFor(s.action, s.variant, names[man]).why, clipSteps: clip?.steps ?? null, storedSeconds: clip?.storedSeconds ?? null, stepsReached: null };
          open[man] = a;
          acts.push(a);
        }
      }
    }
    nights.push({ seed, ticks: t, hands, over: world.game.over });
  }
  const k = tickHz / stepHz;
  for (const a of acts) {
    const end = a.cutAt ?? a.until;
    // the steps of the file reached while the action was his: step = floor((tick - since) / k) for since <= tick < end, capped at the clip's last
    if (a.clipSteps !== null) a.stepsReached = Math.min(a.clipSteps, Math.max(0, Math.floor((end - 1 - a.since) / k) + 1));
  }
  const commit = execFileSync("git", ["rev-parse", "HEAD"]).toString().trim();
  const changes = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"]).toString().trim().split("\n").filter(Boolean).length;
  writeFileSync(
    "kit/notes/pace-against-drawn.json",
    JSON.stringify({ about: "Made by kit/notes/pace-against-drawn.probe.ts. Ticks are the night's; a puppet step is tickHz / stepHz ticks.", commit, changes, tickHz, stepHz, k, paceSeconds, seeds, nights, waits, acts }) + "\n",
  );
  console.log(`PACE nights ${JSON.stringify(nights)} waits ${waits.length} acts ${acts.length} commit ${commit} +${changes}`);
}, 600000);
