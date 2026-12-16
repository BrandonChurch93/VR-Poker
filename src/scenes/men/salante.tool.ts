// SAL'S CALLS OF THE ANTE, AS DRAWN (Dec 15, 2026). A reading, no bar.
//
// The file holds three performances of it (sal.action.call-the-ante.1, .2, .3: 33, 40 and 34 puppet steps). This
// tool plays a whole autoplayed night and draws the built Sal of the rough tier on every tick from each call's
// first tick to WINDOW_STEPS puppet steps after it. It prints for each call: the hand, which performance was
// drawn and on how many ticks, the last step of it drawn and what cut it, the longest way a wrist goes in one
// tick, and his hands against the table's top.
//
// Run: npx tsx src/scenes/men/salante.tool.ts [--seed 1987] [--preset night.first]
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import seconds from "../sal/built/seconds.json";
import { handPointsOf, handsOverTop } from "./answers.tool";
import { UNDER_MM } from "./handsunder.tool";
import { BAR_MM, seatThree, type SeatedMen } from "./nightwrists.tool";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

export const ANTE = "call the ante";
export const ANTE_PART = "sal.action.call-the-ante.";
/** Puppet steps drawn from a call's first tick: the longest of the three (40) and 24 more. */
export const WINDOW_STEPS = 64;

export interface AnteCall {
  at: number; hand: number;
  /** The performance drawn (its number in the file, 0 where none of the three was), the ticks it was drawn and the last step of it drawn. */
  number: number; ticks: number; lastStep: number;
  /** The action that began before the performance's last step, null: drawn to its last step. */
  cutBy: string | null;
  /** The longest way a wrist went in one tick, mm, and the tick; the ticks a wrist went more than BAR_MM. */
  wristMm: number; wristAt: number; over: number;
  /** Ticks of the window with a hand under the table's top, and the lowest point of a hand over it, mm. */
  under: number; lowestMm: number;
  /** The first tick of them, and what was drawn on it. */
  underAt: number; underIn: string;
}
export interface AnteRead { preset: string; seed: number; ticks: number; steps: number[]; calls: AnteCall[] }

/** A whole autoplayed night; every call of the ante is drawn tick by tick. */
export const readAnte = (seated: SeatedMen, preset: string, seed: number, mostTicks = 400_000): AnteRead => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const k = 4;
  const m = seated.men.Sal;
  const points = handPointsOf(m.root);
  const out: AnteRead = { preset, seed, ticks: 0, steps: [1, 2, 3].map((n) => (seconds.steps as Readonly<Record<string, number>>)[`${ANTE_PART}${n}`] ?? 0), calls: [] };
  let cur: AnteCall | null = null;
  let was: Record<"L" | "R", THREE.Vector3 | null> = { L: null, R: null };
  let since = -1;
  const v = new THREE.Vector3();
  for (let n = 0; n < mostTicks && !world.game.over; n++) {
    night.engine.step(1);
    const s = world.men.Sal;
    const T = world.tick;
    if (s.actionSince !== since) {
      since = s.actionSince;
      if (s.action === ANTE) {
        cur = { at: T, hand: world.game.view?.handNumber ?? 0, number: 0, ticks: 0, lastStep: -1, cutBy: null, wristMm: 0, wristAt: -1, over: 0, under: 0, lowestMm: Infinity, underAt: -1, underIn: "" };
        was = { L: null, R: null };
        out.calls.push(cur);
      } else if (cur && s.action !== "idle" && cur.cutBy === null && cur.number > 0 && cur.lastStep < out.steps[cur.number - 1]! - 1) cur.cutBy = s.action;
    }
    if (!cur) continue;
    if (T >= cur.at + WINDOW_STEPS * k) { cur = null; continue; }
    const shown = m.drawAt(world, T);
    m.root.updateMatrixWorld(true);
    for (const side of ["L", "R"] as const) {
      seated.bones.Sal[side].getWorldPosition(v);
      const w = was[side];
      if (w) { const mm = w.distanceTo(v) * 1000; if (mm > BAR_MM) cur.over++; if (mm > cur.wristMm) { cur.wristMm = mm; cur.wristAt = T; } }
      was[side] = v.clone();
    }
    const name = (shown.now?.as === "PLAYS" ? shown.now.name : null) ?? "";
    if (name.startsWith(ANTE_PART)) {
      cur.number = Number(name.slice(ANTE_PART.length));
      cur.ticks++;
      cur.lastStep = Math.max(cur.lastStep, shown.now?.step ?? 0);
    }
    const over = handsOverTop(m.root, points);
    if (over.L < -UNDER_MM || over.R < -UNDER_MM) {
      cur.under++;
      if (cur.underAt < 0) { cur.underAt = T; cur.underIn = `${shown.now?.name ?? "?"} step ${shown.now?.step ?? "?"}, his action "${s.action}"`; }
    }
    cur.lowestMm = Math.min(cur.lowestMm, over.L, over.R);
  }
  out.ticks = world.tick;
  return out;
};

export const sayAnte = (r: Readonly<AnteRead>): string[] => {
  const by = [1, 2, 3].map((n) => r.calls.filter((c) => c.number === n));
  const whole = r.calls.filter((c) => c.number > 0 && c.lastStep === r.steps[c.number - 1]! - 1);
  let twice = 0;
  for (let i = 1; i < r.calls.length; i++) if (r.calls[i]!.number === r.calls[i - 1]!.number) twice++;
  const lines = [
    `${r.preset}, seed ${r.seed}, ${r.ticks} ticks: ${r.calls.length} calls of the ante; drawn number 1/2/3 (${r.steps.join("/")} steps): ${by.map((x) => x.length).join("/")}; the same twice running ${twice}; to its last step ${whole.length}; a wrist over ${BAR_MM} mm in a tick ${r.calls.reduce((a, c) => a + c.over, 0)} times (${Math.max(0, ...r.calls.map((c) => c.wristMm)).toFixed(1)} mm at most); a hand under the top on ${r.calls.reduce((a, c) => a + c.under, 0)} ticks (lowest ${Math.min(Infinity, ...r.calls.map((c) => c.lowestMm)).toFixed(1)} mm over it)`,
  ];
  for (const c of r.calls)
    lines.push(`  hand ${c.hand}, tick ${c.at}: number ${c.number} on ${c.ticks} ticks, to step ${c.lastStep}${c.cutBy ? `, cut by "${c.cutBy}"` : ""}; a wrist over ${BAR_MM} mm ${c.over} times, ${c.wristMm.toFixed(1)} mm at most (tick ${c.wristAt}); under the top ${c.under} ticks${c.under ? ` (from tick ${c.underAt}: ${c.underIn})` : ""}, lowest ${c.lowestMm.toFixed(1)} mm`);
  return lines;
};

const main = async (): Promise<void> => {
  await readTheList();
  const seated = await seatThree("rough");
  for (const line of sayAnte(readAnte(seated, arg("preset") ?? "night.first", Number(arg("seed") ?? 1987)))) console.log(line);
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("salante.tool.ts")) void main();
