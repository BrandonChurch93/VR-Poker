// VINCE'S AND DONNIE'S TELLS IN THEIR BODIES, AS DRAWN (Dec 15, 2026). A reading, no bar.
//
// The kit (kit/02-SUBJECT.md): Vince, "The toothpick stops moving when his hand is good"; Donnie, "He cannot stop
// grinning with good cards". The game puts the word on his slice while it shows; the puppet has no action for it.
// The file's one performance of it for his body is drawn once a showing, inside his rest (src/scenes/men/drawn.ts,
// `Book.tell`). This tool plays a whole autoplayed night and draws the built men of the rough tier on every tick
// of every showing (and TAIL_STEPS steps after), twice: with the rule, and with the word's ticks taken off the
// slice he is drawn from (as it was before the rule). It prints for each showing: the ticks the tell's performance
// was drawn, whether to its last step or what start cut it, the longest way a wrist goes in one tick, and his
// hands against the table's top.
//
// Run: npx tsx src/scenes/men/bodytell.tool.ts [--seed 1987] [--preset night.first]
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { TELL as DONNIE_TELL, TELL_WORD as DONNIE_WORD } from "../donnie/built/played";
import { TELL as VINCE_TELL, TELL_WORD as VINCE_WORD } from "../vince/built/played";
import { handPointsOf, handsOverTop, type HandPoint } from "./answers.tool";
import { UNDER_MM } from "./handsunder.tool";
import { seatThree, type SeatedMen } from "./nightwrists.tool";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

type Man = "Vince" | "Donnie";
export const BODY_TELLS: Readonly<Record<Man, { word: string; plays: string }>> = {
  Vince: { word: VINCE_WORD, plays: VINCE_TELL },
  Donnie: { word: DONNIE_WORD, plays: DONNIE_TELL },
};
/** Puppet steps drawn after the word is taken off: a tell begun before goes to its end under them. */
export const TAIL_STEPS = 48;

export interface TellDrawn {
  ticks: number;
  /** Ticks the tell's performance was what his body drew, the first of them, and the last step of it drawn. */
  tell: number; firstAt: number; lastStep: number;
  /** The longest way a wrist went in one tick, mm, and the tick. */
  wristMm: number; wristAt: number;
  /** Ticks with a hand under the table's top, and the lowest point of a hand over it, mm. */
  under: number; lowestMm: number;
}
export interface TellShowing { man: Man; on: number; off: number; inAction: string; cutBy: string | null; rule: TellDrawn; bare: TellDrawn }
export interface BodyTellRead { preset: string; seed: number; ticks: number; steps: Record<Man, number>; showings: TellShowing[] }

const fresh = (): TellDrawn => ({ ticks: 0, tell: 0, firstAt: -1, lastStep: -1, wristMm: 0, wristAt: -1, under: 0, lowestMm: Infinity });
type Wrists = Record<"L" | "R", THREE.Vector3 | null>;

const drawInto = (seated: SeatedMen, man: Man, points: readonly HandPoint[], world: World, tick: number, into: TellDrawn, was: Wrists): void => {
  const m = seated.men[man];
  const shown = m.drawAt(world, tick);
  m.root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  for (const side of ["L", "R"] as const) {
    seated.bones[man][side].getWorldPosition(v);
    const w = was[side];
    if (w) { const mm = w.distanceTo(v) * 1000; if (mm > into.wristMm) { into.wristMm = mm; into.wristAt = tick; } }
    was[side] = v.clone();
  }
  into.ticks++;
  if (shown.now?.name === BODY_TELLS[man].plays && shown.now?.as === "PLAYS") {
    into.tell++;
    if (into.firstAt < 0) into.firstAt = tick;
    into.lastStep = Math.max(into.lastStep, shown.now.step ?? 0);
  }
  const over = handsOverTop(m.root, points);
  if (over.L < -UNDER_MM || over.R < -UNDER_MM) into.under++;
  into.lowestMm = Math.min(into.lowestMm, over.L, over.R);
};

/** A whole autoplayed night; every showing of each man's word is drawn with the rule and bare. */
export const readBodyTells = (seated: SeatedMen, preset: string, seed: number, mostTicks = 400_000): BodyTellRead => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const k = 4;
  const out: BodyTellRead = { preset, seed, ticks: 0, steps: { Vince: seated.steps[VINCE_TELL] ?? 0, Donnie: seated.steps[DONNIE_TELL] ?? 0 }, showings: [] };
  const bareOf = (w: World, man: Man): World => ({ ...w, men: { ...w.men, [man]: { ...w.men[man], tellSince: {}, tellUntil: {} } } }) as World;
  const per = (["Vince", "Donnie"] as const).map((man) => ({ man, points: handPointsOf(seated.men[man].root), cur: null as TellShowing | null, until: -1, wr: { L: null, R: null } as Wrists, wb: { L: null, R: null } as Wrists, since: -1 }));
  for (let n = 0; n < mostTicks && !world.game.over; n++) {
    night.engine.step(1);
    for (const p of per) {
      const s = world.men[p.man];
      const on = s.tells.includes(BODY_TELLS[p.man].word);
      if (on && (!p.cur || p.cur.off >= 0)) {
        p.cur = { man: p.man, on: s.tellSince[BODY_TELLS[p.man].word] ?? world.tick, off: -1, inAction: s.action, cutBy: null, rule: fresh(), bare: fresh() };
        p.wr = { L: null, R: null }; p.wb = { L: null, R: null };
        out.showings.push(p.cur);
      }
      const c = p.cur;
      if (!c) continue;
      if (!on && c.off < 0) { c.off = world.tick; p.until = world.tick + TAIL_STEPS * k; }
      if (c.off >= 0 && world.tick >= p.until) { p.cur = null; continue; }
      const had = c.rule.tell, last = c.rule.lastStep;
      drawInto(seated, p.man, p.points, world, world.tick, c.rule, p.wr);
      drawInto(seated, p.man, p.points, bareOf(world, p.man), world.tick, c.bare, p.wb);
      // (the tell was drawn on the tick before and is not on this one, short of its last step: what he is at now cut it)
      if (had > 0 && c.rule.tell === had && c.cutBy === null && last < out.steps[p.man] - 1 && p.since !== -2) { c.cutBy = s.action; }
      if (had > 0 && c.rule.tell === had) p.since = -2; else if (c.rule.tell > had) p.since = -1;
    }
  }
  out.ticks = world.tick;
  return out;
};

const sayDrawn = (d: Readonly<TellDrawn>): string =>
  `a wrist ${d.wristMm.toFixed(1)} mm in a tick at most (tick ${d.wristAt}), a hand under the top on ${d.under} of ${d.ticks} ticks (lowest ${d.lowestMm.toFixed(1)} mm over it)`;
export const sayBodyTells = (r: Readonly<BodyTellRead>): string[] => {
  const lines = [`${r.preset}, seed ${r.seed}, ${r.ticks} ticks`];
  for (const man of ["Vince", "Donnie"] as const) {
    const mine = r.showings.filter((x) => x.man === man);
    const drawn = mine.filter((x) => x.rule.tell > 0), whole = drawn.filter((x) => x.rule.lastStep === r.steps[man] - 1);
    lines.push(`${man}: the word ${BODY_TELLS[man].word} showed ${mine.length} times; ${BODY_TELLS[man].plays} (${r.steps[man]} steps) drawn in ${drawn.length} of them, to its last step in ${whole.length}; without the rule in ${mine.filter((x) => x.bare.tell > 0).length}`);
    for (const x of mine) {
      lines.push(`  on ${x.on} (in "${x.inAction}"), off ${x.off}: the tell on ${x.rule.tell} ticks from ${x.rule.firstAt}${x.rule.firstAt < 0 ? "" : ` (${(x.rule.firstAt - x.on) / 4} steps after the word)`}, to its step ${x.rule.lastStep}${x.cutBy ? `, cut by "${x.cutBy}"` : ""}`);
      lines.push(`\twith the rule: ${sayDrawn(x.rule)}`);
      lines.push(`\twithout it:    ${sayDrawn(x.bare)}`);
    }
  }
  return lines;
};

const main = async (): Promise<void> => {
  await readTheList();
  const seated = await seatThree("rough");
  for (const line of sayBodyTells(readBodyTells(seated, arg("preset") ?? "night.first", Number(arg("seed") ?? 1987)))) console.log(line);
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("bodytell.tool.ts")) void main();
