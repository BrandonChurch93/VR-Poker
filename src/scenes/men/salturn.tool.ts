// SAL'S BODY TURNS TO THE SEAT WHOSE TURN BEGINS, AS DRAWN (Dec 15, 2026). A reading, no bar.
//
// The file holds three performances of a look at the player and three of a look at another man. The dealer's
// puppet begins one in his rest when the player's turn begins and when a man's turn begins with no bet before
// him (src/scenes/sal/puppet/respond.ts, turn_started; actions.ts, TURN_TO_PLAYER, TURN_TO_MAN). This tool plays
// a whole autoplayed night and draws the built Sal of the rough tier on every tick from each turn's first tick
// to WINDOW_STEPS puppet steps after it. It prints the turns the game began, the ones his body turned at, which
// performance was drawn, the last step of it drawn and what cut it, the longest way a wrist goes in one tick,
// and his hands against the table's top.
//
// Run: npx tsx src/scenes/men/salturn.tool.ts [--seed 1987] [--preset night.first]
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import seconds from "../sal/built/seconds.json";
import { TURN_TO_MAN, TURN_TO_PLAYER } from "../sal/puppet/actions";
import { handPointsOf, handsOverTop } from "./answers.tool";
import { UNDER_MM } from "./handsunder.tool";
import { BAR_MM, seatThree, type SeatedMen } from "./nightwrists.tool";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

export const TURN_PARTS = ["sal.action.look-at-the-player.", "sal.action.look-at-another-man."] as const;
/** Puppet steps drawn from a turn's first tick: the longest of the six (38) and 10 more. */
export const WINDOW_STEPS = 48;

export interface BodyTurn {
  at: number; seat: string; hand: number; round: string;
  /** The performance drawn (its name, "" where none of the six was), the ticks it was drawn and the last step of it drawn. */
  name: string; ticks: number; lastStep: number;
  /** The action that began before the performance's last step, null: drawn to its last step. */
  cutBy: string | null;
  wristMm: number; wristAt: number; over: number;
  under: number; lowestMm: number; underAt: number; underIn: string;
}
export interface TurnRead {
  preset: string; seed: number; ticks: number;
  /** Turns the game began for another seat: all, the ones the rule is for (the player's; a man's with no bet before him), and of those the ones begun while something of his was going. */
  began: number; ruled: Record<string, number>; busy: Record<string, number>;
  turns: BodyTurn[];
}
const stepsOf = (name: string): number => (seconds.steps as Readonly<Record<string, number>>)[name] ?? 0;

/** A whole autoplayed night; every turn of his body is drawn tick by tick. */
export const readTurns = (seated: SeatedMen, preset: string, seed: number, mostTicks = 400_000): TurnRead => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const k = 4;
  const m = seated.men.Sal;
  const points = handPointsOf(m.root);
  const out: TurnRead = { preset, seed, ticks: 0, began: 0, ruled: { You: 0, Vince: 0, Donnie: 0 }, busy: { You: 0, Vince: 0, Donnie: 0 }, turns: [] };
  let cur: BodyTurn | null = null;
  let was: Record<"L" | "R", THREE.Vector3 | null> = { L: null, R: null };
  let since = -1;
  const v = new THREE.Vector3();
  for (let n = 0; n < mostTicks && !world.game.over; n++) {
    night.engine.step(1);
    const s = world.men.Sal;
    const T = world.tick;
    for (const e of world.game.happenings) {
      if (e.kind !== "turn_started" || e.seat === "Sal") continue;
      out.began++;
      if (e.seat !== "You" && e.toCallStacks !== 0) continue;
      out.ruled[e.seat] = (out.ruled[e.seat] ?? 0) + 1;
      if (s.action !== "idle" && T < s.actionUntil) out.busy[e.seat] = (out.busy[e.seat] ?? 0) + 1;
    }
    if (s.actionSince !== since) {
      since = s.actionSince;
      if (s.action === TURN_TO_PLAYER || s.action === TURN_TO_MAN) {
        cur = { at: T, seat: String(s.args[0]), hand: Number(s.args[1]), round: String(s.args[2]), name: "", ticks: 0, lastStep: -1, cutBy: null, wristMm: 0, wristAt: -1, over: 0, under: 0, lowestMm: Infinity, underAt: -1, underIn: "" };
        was = { L: null, R: null };
        out.turns.push(cur);
      } else if (cur && s.action !== "idle" && cur.cutBy === null && cur.name !== "" && cur.lastStep < stepsOf(cur.name) - 1) cur.cutBy = s.action;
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
    if (TURN_PARTS.some((p) => name.startsWith(p)) && T < s.actionUntil && (s.action === TURN_TO_PLAYER || s.action === TURN_TO_MAN)) {
      cur.name = name;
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

export const sayTurns = (r: Readonly<TurnRead>, rows = true): string[] => {
  const names = TURN_PARTS.flatMap((p) => [1, 2, 3].map((n) => `${p}${n}`));
  const whole = r.turns.filter((t) => t.name !== "" && t.lastStep === stepsOf(t.name) - 1);
  const cuts: Record<string, number> = {};
  for (const t of r.turns) if (t.cutBy) cuts[t.cutBy] = (cuts[t.cutBy] ?? 0) + 1;
  let twice = 0;
  for (const seat of ["You", "Vince", "Donnie"]) {
    const of = r.turns.filter((t) => t.seat === seat);
    if (seat === "Donnie") continue;
    for (let i = 1; i < of.length; i++) if (of[i]!.name === of[i - 1]!.name) twice++;
  }
  const seats = ["You", "Vince", "Donnie"];
  const lines = [
    `${r.preset}, seed ${r.seed}, ${r.ticks} ticks: ${r.began} turns of another seat begun; the rule's (the player's; a man's with no bet before him) to You/Vince/Donnie ${seats.map((x) => r.ruled[x]).join("/")}, of them while something of his was going ${seats.map((x) => r.busy[x]).join("/")}; his body turned ${r.turns.length} times (${seats.map((x) => r.turns.filter((t) => t.seat === x).length).join("/")})`,
    `  drawn: ${names.map((n) => `${n.slice("sal.action.".length)} ${r.turns.filter((t) => t.name === n).length}`).join(", ")}; none of them drawn ${r.turns.filter((t) => t.name === "").length}; the same way twice running to the player or to Vince ${twice}; to its last step ${whole.length}; cut by ${JSON.stringify(cuts)}`,
    `  a wrist over ${BAR_MM} mm in a tick ${r.turns.reduce((a, t) => a + t.over, 0)} times (${Math.max(0, ...r.turns.map((t) => t.wristMm)).toFixed(1)} mm at most); a hand under the top on ${r.turns.reduce((a, t) => a + t.under, 0)} ticks (lowest ${Math.min(Infinity, ...r.turns.map((t) => t.lowestMm)).toFixed(1)} mm over it)`,
  ];
  if (rows)
    for (const t of r.turns)
      lines.push(`  hand ${t.hand} ${t.round}, tick ${t.at}, to ${t.seat}: ${t.name.slice("sal.action.".length) || "none"} on ${t.ticks} ticks, to step ${t.lastStep}${t.cutBy ? `, cut by "${t.cutBy}"` : ""}; a wrist over ${BAR_MM} mm ${t.over} times, ${t.wristMm.toFixed(1)} mm at most (tick ${t.wristAt}); under the top ${t.under} ticks${t.under ? ` (from tick ${t.underAt}: ${t.underIn})` : ""}, lowest ${t.lowestMm.toFixed(1)} mm`);
  return lines;
};

const main = async (): Promise<void> => {
  await readTheList();
  const seated = await seatThree("rough");
  for (const line of sayTurns(readTurns(seated, arg("preset") ?? "night.first", Number(arg("seed") ?? 1987)))) console.log(line);
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("salturn.tool.ts")) void main();
