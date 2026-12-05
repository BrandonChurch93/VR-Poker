// A MEASURE of the engine's ninth owner (Dec 2, 2026). Not read by the game or by any test.
// npx tsx src/capture/testing/stepmove.ts [seeds] [review] [--json]: each man's largest move in one puppet step (hands, head, glass).
//
// THE LARGEST MOVE IN ONE STEP OF THE MEN (the manager's M60: "the largest move of the glass and of each hand
// in one tick, before and after"). A whole night with `startNight`, or the review hand; nothing is drawn.
//
// The men change pose only on a puppet step (clock.puppetStepHz, 15 a second, 4 ticks), so "one tick" here is
// one puppet step. On every puppet step, for each man: his left hand, his right hand, his head and his glass,
// two ways. DRAWN is `poseOf`, the function the stand-in's drawer draws from. WRITTEN is his slice
// (world.men.<man>.handL, handR, head), which a take keeps; it stands still while he only idles.
// The glass is at the hand that holds it (the pose's `holdsL`, `holdsR`), at `carried` while a cut carries it
// home (only where the tree has that field), and else at its own place on the felt.
// A step is "cut" when an action began on it over one that had not run out, and "after cut" for the 9 steps
// after it (the eased move's longest, 0.6 s). This is counted here, so it reads the same on a tree without
// the slice's own `cut`.
//
//   npx tsx src/capture/testing/stepmove.ts                the nights of seeds 2, 3 and 1987 and the review hand
//   npx tsx src/capture/testing/stepmove.ts 2 review       the nights or the review hand named
//   npx tsx src/capture/testing/stepmove.ts --json         one line of JSON a night in place of the words
//
// MEASURED: 15 s for the night of seed 2. It reads the game and changes nothing.
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import type { ManName } from "../../game/events";
import { CHARACTERS, MEN } from "../../scenes/sal/puppet/api";
import { frameOf, pointOf, poseOf, sizesOf, trunkAtRest } from "../../scenes/sal/puppet/pose";

type V = readonly [number, number, number];
const k = config.clock.tickHz / config.clock.puppetStepHz;
const AFTER_CUT_STEPS = 9;
const MOST_TICKS = 400_000;
const PARTS = ["handL", "handR", "head", "glass", "glassInHand"] as const;
type Part = (typeof PARTS)[number];
const WAYS = ["drawn", "written"] as const;
const KINDS = ["any", "cut", "afterCut", "noCut"] as const;
type Kind = (typeof KINDS)[number];

export interface Most {
  m: number;
  tick: number;
  from: string;
  to: string;
  /** Ticks since the action of the later row began. */
  into: number;
  kind: Kind;
  /** The slice's own `cut` on the later row, where the tree has it. */
  sliceCut: boolean | null;
  hand: string;
}
const none = (): Most => ({ m: 0, tick: -1, from: "", to: "", into: 0, kind: "any", sliceCut: null, hand: "" });
export type Table = Record<ManName, Record<(typeof WAYS)[number], Record<Part, Record<Kind, Most>>>>;

const dist = (a: V, b: V): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const nameOf = (action: string, variant: number, args: readonly (string | number)[]): string => `${action}${args.length ? `(${args.join(",")})` : ""}#${variant}`;

export const stepMoves = (seedOrReview: number | "review"): { name: string; seed: number; firstTick: number; lastTick: number; steps: number; glassSteps: Record<ManName, number>; table: Table } => {
  const review = seedOrReview === "review";
  const night = review ? startNight({ preset: "review.hand", mode: "capture" }) : startNight({ preset: "night.first", seed: seedOrReview, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const firstTick = world.tick;
  const endTick = review ? firstTick + 160 * config.clock.tickHz : MOST_TICKS;
  const table = {} as Table;
  const prev = {} as Record<ManName, { drawn: Record<string, V>; written: Record<string, V>; held: string; action: string; label: string; since: number; until: number; cutAt: number } | null>;
  const glassSteps = {} as Record<ManName, number>;
  for (const man of MEN) {
    table[man] = { drawn: {}, written: {} } as Table[ManName];
    for (const w of WAYS) for (const p of PARTS) table[man][w][p] = { any: none(), cut: none(), afterCut: none(), noCut: none() };
    prev[man] = null;
    glassSteps[man] = 0;
  }
  let steps = 0;
  while (!world.game.over && world.tick < endTick) {
    night.engine.step(1);
    if (world.tick % k !== 0) continue;
    steps++;
    for (const man of MEN) {
      const s = world.men[man];
      const ch = CHARACTERS[man];
      const pose = poseOf(s, world.tick, world.seed, ch, config);
      const home = pointOf("glass", ch, frameOf(man, config), sizesOf(ch, config), trunkAtRest(ch, config)) as V;
      const carried = (pose as unknown as { carried?: { what: string; at: V }[] }).carried ?? [];
      const held = pose.holdsR === "glass" ? "R" : pose.holdsL === "glass" ? "L" : carried.some((c) => c.what === "glass") ? "carried" : "";
      const glass: V = held === "R" ? pose.handR : held === "L" ? pose.handL : (carried.find((c) => c.what === "glass")?.at ?? home);
      const drawn: Record<string, V> = { handL: pose.handL, handR: pose.handR, head: pose.head, glass };
      const written: Record<string, V> = { handL: s.handL as V, handR: s.handR as V, head: s.head as V };
      const was = prev[man];
      let cutAt = was?.cutAt ?? -1e9;
      const started = s.actionSince === world.tick && was !== null && (s.action !== was.action || s.actionSince !== was.since);
      if (started && was !== null && was.action !== "idle" && world.tick < was.until) cutAt = world.tick;
      if (was) {
        const kind: Kind = cutAt === world.tick ? "cut" : world.tick - cutAt <= AFTER_CUT_STEPS * k ? "afterCut" : "noCut";
        const sliceCut = (s as unknown as { cut?: boolean }).cut ?? null;
        const note = (way: (typeof WAYS)[number], part: Part, m: number): void => {
          const row: Most = { m, tick: world.tick, from: was.label, to: nameOf(s.action, s.variant, s.args), into: world.tick - s.actionSince, kind, sliceCut, hand: `${was.held || "-"}>${held || "-"}` };
          const t = table[man][way][part];
          if (m > t.any.m) t.any = row;
          if (m > t[kind].m) t[kind] = row;
        };
        for (const p of ["handL", "handR", "head"] as const) {
          note("drawn", p, dist(drawn[p], was.drawn[p]));
          note("written", p, dist(written[p], was.written[p]));
        }
        note("drawn", "glass", dist(drawn.glass, was.drawn.glass));
        // The glass in a hand on both steps: the hand's own move with the glass in it.
        if ((held === "R" || held === "L") && was.held === held) {
          glassSteps[man]++;
          note("drawn", "glassInHand", dist(drawn.glass, was.drawn.glass));
        }
      }
      prev[man] = { drawn, written, held, action: s.action, label: nameOf(s.action, s.variant, s.args), since: s.actionSince, until: s.actionUntil, cutAt };
    }
  }
  return { name: review ? "review.hand" : `seed ${seedOrReview}`, seed: night.seed, firstTick, lastTick: world.tick, steps, glassSteps, table };
};

const words = (r: ReturnType<typeof stepMoves>): string => {
  const out: string[] = [`${r.name} (seed ${r.seed}): ticks ${r.firstTick} to ${r.lastTick}, ${r.steps} puppet steps`];
  const line = (x: Most): string => (x.tick < 0 ? "none" : `${x.m.toFixed(4)} m at tick ${x.tick}, "${x.from}" then "${x.to}" (${x.into} ticks in), ${x.kind}${x.sliceCut === null ? "" : `, slice cut=${x.sliceCut}`}${x.hand !== "->-" ? `, glass ${x.hand}` : ""}`);
  for (const man of MEN) {
    for (const way of WAYS) {
      for (const part of PARTS) {
        if (way === "written" && (part === "glass" || part === "glassInHand")) continue;
        const t = r.table[man][way][part];
        out.push(`  ${man} ${part} ${way}: ${line(t.any)}`);
        for (const kind of ["cut", "afterCut", "noCut"] as const) if (t[kind].tick !== t.any.tick) out.push(`      most ${kind}: ${line(t[kind])}`);
      }
    }
    out.push(`  ${man}: steps with the glass in his hand on both rows: ${r.glassSteps[man]}`);
  }
  return out.join("\n");
};

const ranByHand = typeof process !== "undefined" && /stepmove\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const named = args.filter((a) => /^\d+$/.test(a) || a === "review").map((a) => (a === "review" ? ("review" as const) : Number(a)));
  for (const which of named.length ? named : [2, 3, 1987, "review" as const]) {
    const r = stepMoves(which);
    console.log(json ? JSON.stringify(r) : words(r));
  }
}
