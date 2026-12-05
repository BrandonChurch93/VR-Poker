// A MEASURE of the engine's ninth owner (Dec 2, 2026; the lead's ask of 6:30 PM MT, the cigar of seed 2, tick 40048).
// Not read by the game or by any test. It reads the game and changes nothing. About 20 s a night.
// npx tsx src/capture/testing/cigarscan.ts [--street=off] [seeds]: every puppet step on which a thing leaves a man's hand
// (it was in holdsR or holdsL a step ago and is in neither now), with whether an action began on that step over one not run out.
// It names each step at a cut on which the thing is not carried, with how far the thing went and from where to
// where. `--street=off` needs a tree that has the room's street (`streetOff` of src/scenes/room); else it stops.
// The cigar's place out of a hand is his mouth, the glass's its place on the felt; any other thing (a peanut) is read at his mouth.
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import * as room from "../../scenes/room";
import { CHARACTERS, MEN } from "../../scenes/sal/puppet/api";
import { frameOf, pointOf, poseOf, sizesOf, trunkAtRest } from "../../scenes/sal/puppet/pose";
type V = readonly [number, number, number];
const off = process.argv.includes("--street=off");
const seeds = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const k = config.clock.tickHz / config.clock.puppetStepHz;
const mm = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;
const f = (v: V) => `(${v.map((n) => n.toFixed(4)).join(", ")})`;
for (const seed of seeds.length ? seeds : [2, 3, 1987]) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  if (off) {
    const streetOff = (room as unknown as { streetOff?: (world: World) => void }).streetOff;
    if (!streetOff) throw new Error("this tree has no streetOff: the room's street is not in it");
    streetOff(world);
  }
  const st: Record<string, { held: (string | null)[]; at: Record<string, V>; action: string; variant: number; since: number; until: number; fan: boolean }> = {};
  const count = { leaves: 0, atCut: 0, atCutNotCarried: 0 };
  const most: Record<string, number> = {};
  const lines: string[] = [];
  while (!world.game.over && world.tick < 200_000) {
    night.engine.step(1);
    if (world.tick % k !== 0) continue;
    for (const man of MEN) {
      const s = world.men[man] as any;
      const ch = CHARACTERS[man];
      const pose = poseOf(s, world.tick, world.seed, ch, config) as any;
      const glassHome = pointOf("glass", ch, frameOf(man, config), sizesOf(ch, config), trunkAtRest(ch, config)) as V;
      const at = (what: string): V => (pose.holdsR === what ? pose.handR : pose.holdsL === what ? pose.handL : (pose.carried.find((c: any) => c.what === what)?.at ?? (what === "cigar" ? pose.mouth : what === "glass" ? glassHome : pose.mouth)));
      const m = st[man];
      if (m) {
        const began = s.actionSince === world.tick && (s.action !== m.action || s.actionSince !== m.since);
        const wasCut = began && m.action !== "idle" && world.tick < m.until;
        for (const what of [m.held[1], m.fan ? null : m.held[0]]) {
          if (what === null || what === undefined || what === "cards" || what === "deck") continue;
          if (pose.holdsR === what || pose.holdsL === what) continue;
          const carried = pose.carried.some((c: any) => c.what === what);
          const move = mm(at(what), m.at[what]);
          count.leaves++;
          const kind = wasCut ? (carried ? "at a cut, carried" : "AT A CUT, NOT CARRIED") : began ? "as an action begins, no cut" : "inside the action";
          const key = `${man} ${what} ${m.action}#${m.variant} ${kind}`;
          most[key] = Math.max(most[key] ?? 0, move);
          if (wasCut) count.atCut++;
          if (wasCut && !carried) {
            count.atCutNotCarried++;
            lines.push(`  ${man}'s ${what} at tick ${world.tick}: ${m.action}#${m.variant} (began ${m.since}, to run to ${m.until}) cut by ${s.action}#${s.variant}; the ${what} went ${move.toFixed(1)} mm in the step, from ${f(m.at[what])} to ${f(at(what))}; slice.cut ${s.cut}, slice.carried [${(s.carried ?? []).map((c: any) => c.what).join(",")}]; line ${s.lineId ?? "-"}`);
          }
        }
      }
      st[man] = { held: [pose.holdsL, pose.holdsR], at: Object.fromEntries([["cigar", at("cigar")], ["glass", at("glass")], ...[pose.holdsL, pose.holdsR].filter((h: string | null) => h !== null).map((h: string) => [h, at(h)])]), action: s.action, variant: s.variant, since: s.actionSince, until: s.actionUntil, fan: pose.holdsL === "cards" && s.cards === "held" };
    }
  }
  console.log(`seed ${seed}, street ${off ? "OFF" : "as the tree has it"}, last tick ${world.tick}: a thing left a hand on ${count.leaves} steps; ${count.atCut} of them at a cut; ${count.atCutNotCarried} of those not carried:`);
  for (const l of lines) console.log(l);
  console.log("  the largest move of the thing on the step it leaves the hand, mm, by man, thing, action and kind:");
  for (const key of Object.keys(most).sort()) console.log(`    ${key}: ${most[key].toFixed(1)}`);
}
