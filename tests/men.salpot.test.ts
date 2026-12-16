// SAL PUSHES THE POT TO THE MAN WHO WON IT, AND RAPS THE TABLE WHEN HE KNOCKS (the register's rows
// sal.action.push-the-pot and sal.action.check; the lead's B8028, Dec 15, 2026: "the next unbuilt thing by npm
// run parts").
//
// What was so: his file holds three performances of the push (to the player, both hands; to the man on his
// left, his right hand sweeps; to the man on his right, his left hand sweeps) and the puppet had one variant, so
// number 1 played for every pot and numbers 2 and 3 were started by no code. His knock held the home pose (three
// in the puppet, one in the file, no rule). Now: the push's performance is its argument's (whom the pot goes
// to), drawn from no stream, and the knock and show each play the file's one.
//
// The push stays ONE variant of the puppet's (`variants: 1`, `byArgs: 3`): the three are not ways he draws among.
// The same man winning two pots running gets the same sweep twice: the file holds one for each direction.
//
// The rows read ticks, steps and metres only; seconds are printed, never asserted against a wall clock.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Before, World } from "../src/core/world";
import { freshWorld, seatThree } from "../src/scenes/men/nightwrists.tool";
import { NOT_YET, performanceAt, playedFor } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const PUSH = "push the pot";
const clipOf = (variant: number): string => `sal.action.push-the-pot.${variant + 1}`;
const want = (args: readonly (string | number)[]): number => (args[0] === "Donnie" ? 1 : args[0] === "Vince" ? 2 : 0);

describe("Sal's push of the pot by who won it", () => {
  it("takes its performance from whom the pot goes to: the player and himself 0, Donnie 1, Vince 2; the puppet draws among one", () => {
    const def = ACTIONS[PUSH]!;
    expect(def.variants).toBe(1);
    expect(def.byArgs).toBe(3);
    expect(def.variantOf).toBeTypeOf("function");
    for (const [args, v] of [[["You"], 0], [["Sal"], 0], [[], 0], [["Donnie"], 1], [["Vince"], 2], [["Donnie", "Vince"], 1], [[7, "Vince"], 2], [["nobody"], 0]] as const) {
      expect(def.variantOf!(args), JSON.stringify(args)).toBe(v);
    }
    // Five actions of the puppet's are picked by their arguments, from no stream: this, his answer to a thing
    // done to him (tests/men.answers.test.ts), his call of the ante, by the hand's number
    // (tests/men.salante.test.ts), and the two turns of his body to the seat whose turn begins
    // (tests/men.salturns.test.ts). Every other one is drawn as it was.
    expect(Object.entries(ACTIONS).filter(([, d]) => d.variantOf).map(([name]) => name).sort()).toEqual(["answer", "call the ante", PUSH, "turn to a man", "turn to the player"]);
    // The length of the action is no variant's: the night's ticks do not move by the pick.
    for (let v = 0; v < 3; v += 1) expect(def.seconds(["Donnie"], { unit: "sal", variant: v })).toBe(def.seconds(["Donnie"]));
  });

  it("plays the file's performance of that number, and the knock plays the file's one, and the show of his cards plays the file's one", async () => {
    const seated = await seatThree("rough", false);
    try {
      const names = new Set((seated.men.Sal as unknown as { clips: ReadonlyMap<string, unknown> }).clips.keys());
      for (let v = 0; v < 3; v += 1) expect(playedFor(PUSH, v, names)).toMatchObject({ kind: "PLAYS", name: clipOf(v) });
      for (let v = 0; v < ACTIONS["knock"]!.variants; v += 1) expect(playedFor("knock", v, names)).toMatchObject({ kind: "PLAYS", name: "sal.action.check.1" });
      // RESTATED Dec 16, 2026 (the lead's B8305): the show waited here (UNKNOWN, with NOT_YET's word). It plays the
      // file's one now, by rule 4b, as the knock does; tests/men.salshowplays.test.ts reads it in a night.
      expect(Object.keys(NOT_YET)).toEqual([]);
      for (let v = 0; v < ACTIONS["show his cards"]!.variants; v += 1) expect(playedFor("show his cards", v, names)).toMatchObject({ kind: "PLAYS", name: "sal.action.show-his-cards.1" });
      const drawn = (seconds as unknown as { drawn: Record<string, Record<string, (number | null)[]>> }).drawn["sal"]!;
      expect(drawn[PUSH]).toHaveLength(1);
      const picked = (seconds as unknown as { drawnByArgs: Record<string, Record<string, (number | null)[]>> }).drawnByArgs["sal"]!;
      expect(picked[PUSH]).toHaveLength(3);
      const file = seconds as unknown as { steps: Record<string, number>; stepHz: number };
      for (let v = 0; v < 3; v += 1) expect(picked[PUSH]![v]).toBeCloseTo(file.steps[clipOf(v)]! / file.stepHz, 5);
      expect(drawn["knock"]!.every((x) => typeof x === "number" && x > 0)).toBe(true);
      // RESTATED Dec 16, 2026 (B8305): null, null, null while the show waited. The tool writes the file's whole length
      // for a performance that plays (45 steps over 15); the game's 18 steps cut what is drawn (played.ts, SKIPPED_STEPS).
      for (const x of drawn["show his cards"]!) expect(x).toBeCloseTo(file.steps["sal.action.show-his-cards.1"]! / file.stepHz, 5);
      expect(drawn["show his cards"]).toHaveLength(ACTIONS["show his cards"]!.variants);
    } finally {
      seated.leave();
    }
  });

  it("sweeps toward the man it goes to: his right hand toward Donnie, his left hand toward Vince, and both hands away from himself for the player", async () => {
    const seated = await seatThree("rough", false);
    try {
      const world = freshWorld(1987);
      const p = new THREE.Vector3();
      const seat = (m: "Sal" | "Vince" | "Donnie"): THREE.Vector3 => seated.men[m].root.getWorldPosition(new THREE.Vector3());
      // The dealer faces the player: the man on his left is at +x, the man on his right at -x.
      expect(seat("Sal").z).toBeLessThan(-0.5);
      expect(seat("Donnie").x).toBeGreaterThan(0.5);
      expect(seat("Vince").x).toBeLessThan(-0.5);
      const clips = (seated.men.Sal as unknown as { clips: ReadonlyMap<string, { steps: number }> }).clips;
      const idle: Before = { action: "idle", variant: 0, since: -2000, line: null, lineSince: -1 };
      const S = world.men.Sal as unknown as Record<string, unknown>;
      const SINCE = 2000;
      /** Each hand's place on every step of the push of `variant`, the hand low over the felt or not. */
      const walk = (variant: number): Record<"L" | "R", THREE.Vector3[]> => {
        const steps = clips.get(clipOf(variant))!.steps;
        const out = { L: [] as THREE.Vector3[], R: [] as THREE.Vector3[] };
        for (let step = 0; step < steps; step += 1) {
          const tick = SINCE + step * k;
          world.tick = tick;
          Object.assign(S, { action: PUSH, variant, args: [], actionSince: SINCE, actionUntil: SINCE + steps * k, cut: false, cutOf: null, before: idle, befores: [idle], homing: null });
          expect(performanceAt(world.men.Sal, tick, k, new Set(clips.keys()))).toMatchObject({ name: clipOf(variant), step, as: "PLAYS" });
          seated.men.Sal.drawAt(world, tick);
          seated.men.Sal.root.updateMatrixWorld(true);
          for (const side of ["L", "R"] as const) out[side].push(seated.bones.Sal[side].getWorldPosition(p).clone());
        }
        return out;
      };
      /** How far along x a hand goes while it is out at the pile (within 20 mm of its farthest reach), signed, in metres. */
      const sweep = (ps: readonly THREE.Vector3[]): number => {
        const far = Math.max(...ps.map((q) => q.z));
        const out = ps.filter((q) => q.z > far - 0.02);
        return out[out.length - 1]!.x - out[0]!.x;
      };
      const farthest = (ps: readonly THREE.Vector3[]): number => Math.max(...ps.map((q) => q.z));
      const toPlayer = walk(0), toDonnie = walk(1), toVince = walk(2);
      const said = (w: Record<"L" | "R", THREE.Vector3[]>): string => (["L", "R"] as const).map((s) => `${s} sweeps ${(sweep(w[s]) * 1000).toFixed(0)} mm along x, reaches z ${(farthest(w[s]) * 1000).toFixed(0)} mm`).join("; ");
      console.log(`MEASURED (rough, the drawn wrists): to the player: ${said(toPlayer)}. To Donnie (+x): ${said(toDonnie)}. To Vince (-x): ${said(toVince)}.`);
      // To Donnie: the right hand goes out and sweeps toward +x; the left hand stays at his side of the table.
      expect(sweep(toDonnie.R)).toBeGreaterThan(0.06);
      expect(farthest(toDonnie.L)).toBeLessThan(-0.3);
      // To Vince: the left hand goes out and sweeps toward -x; the right hand stays.
      expect(sweep(toVince.L)).toBeLessThan(-0.06);
      expect(farthest(toVince.R)).toBeLessThan(-0.3);
      // To the player: both hands go out, toward the player's side.
      expect(farthest(toPlayer.L)).toBeGreaterThan(-0.3);
      expect(farthest(toPlayer.R)).toBeGreaterThan(-0.3);
      expect(Math.abs(sweep(toPlayer.L))).toBeLessThan(0.03);
      expect(Math.abs(sweep(toPlayer.R))).toBeLessThan(0.03);
    } finally {
      seated.leave();
    }
  });

  // THE PUSH BEGINS WHEN THE GAME PUSHES THE POT (the lead's B8045, Dec 15, 2026: "dealer pushes to player and
  // others on pot_pushed not pot_ended"). Before, he pushed on pot_ended and the game's own push waited for his
  // hands to be done, so the money moved with no hand on it; this row then held the pushes and his shows of cards
  // on the ticks of 68b03b990. The night's ticks after its first pot are other ticks now (the push no longer
  // stands between pot_ended and pot_pushed), so the row holds what the ruling asks instead, on every pot.
  it("in a night, every push or pull is the one for its winner and begins within a puppet step of pot_pushed, never on pot_ended; the hand does not end under it (seed 1987, to tick 25,000)", { timeout: 180_000 }, async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const w = night.engine.world as World;
    let last = -1;
    const pushes: { tick: number; to: string; variant: number; ticks: number; busy: number }[] = [];
    const pulls: { tick: number; busy: number }[] = [];
    const shows: [number, number][] = [];
    const pots: { ended: number; pushed: number; to: readonly string[]; handEnded: number }[] = [];
    for (let i = 0; i < 25_000 && !w.game.over; i += 1) {
      night.engine.step(1);
      for (const e of w.game.happenings) {
        if (e.kind === "pot_ended") pots.push({ ended: w.tick, pushed: -1, to: [], handEnded: -1 });
        const pot = pots[pots.length - 1];
        if (e.kind === "pot_pushed" && pot) { pot.pushed = w.tick; pot.to = e.to; }
        if (e.kind === "hand_ended" && pot && pot.handEnded < 0) pot.handEnded = w.tick;
      }
      const s = w.men.Sal;
      if (s.actionSince === last) continue;
      last = s.actionSince;
      if (s.action === "pull in the pot") pulls.push({ tick: last, busy: s.busyUntil ?? -1 });
      if (s.action === PUSH) {
        pushes.push({ tick: s.actionSince, to: String(s.args[0] ?? ""), variant: s.variant, ticks: s.actionUntil - s.actionSince, busy: s.busyUntil ?? -1 });
        expect(s.variant, `the push of tick ${s.actionSince} to ${JSON.stringify(s.args)}`).toBe(want(s.args));
      }
      if (s.action === "show his cards") shows.push([s.actionSince, s.variant]);
    }
    console.log(`MEASURED: ${pushes.length} pushes to tick ${w.tick}: ${pushes.map((x) => `${x.tick} to ${x.to} #${x.variant} (${x.ticks} ticks)`).join(", ")}. His shows: ${shows.map(([t, v]) => `${t} #${v}`).join(", ")}. Pots: ${pots.map((x) => `ended ${x.ended}, pushed ${x.pushed} to ${x.to.join("+")}, hand ended ${x.handEnded}`).join("; ")}.`);
    expect(pushes.some((x) => x.variant === 1)).toBe(true);
    expect(pushes.some((x) => x.variant === 2)).toBe(true);
    // His first show of cards comes before the night's first pot: it stands on the tick and with the variant it
    // had on 68b03b990.
    expect(shows[0]).toEqual([8104, 2]);
    const whole = pots.filter((x) => x.pushed >= 0 && x.handEnded >= 0);
    expect(whole.length).toBeGreaterThanOrEqual(3);
    expect(whole.some(pot => pot.to.includes("Sal"))).toBe(true);
    expect(pulls.filter(p => !pots.some(pot => pot.to.includes("Sal") && p.tick >= pot.pushed && p.tick - pot.pushed < k))).toEqual([]);
    for (const pot of whole) {
      const his = pushes.filter((x) => x.tick >= pot.ended && x.tick < pot.handEnded);
      const pulled = pulls.filter((x) => x.tick >= pot.ended && x.tick < pot.handEnded);
      if (pot.to.includes("Sal")) {
        // His own pot: he pulls it in, and pushes nothing.
        expect(his, `the pot pushed at ${pot.pushed}`).toEqual([]);
        expect(pulled).toHaveLength(1);
        expect(pulled[0]!.tick).toBeGreaterThanOrEqual(pot.pushed);
        expect(pulled[0]!.tick - pot.pushed).toBeLessThan(k);
        expect(pot.handEnded).toBeGreaterThanOrEqual(pulled[0]!.busy);
        continue;
      }
      expect(pulled).toEqual([]);
      // One push a pot, to the winner, begun on pot_pushed's tick or within a puppet step of it; none before it.
      expect(his.length, `the pot pushed at ${pot.pushed}`).toBe(1);
      expect(his[0]!.tick).toBeGreaterThanOrEqual(pot.pushed);
      expect(his[0]!.tick - pot.pushed).toBeLessThan(k);
      expect(his[0]!.to).toBe(pot.to.includes("You") ? "You" : pot.to[0]);
      // The game's end of the hand waits for his hands: it does not come while he is busy with the push.
      expect(pot.handEnded).toBeGreaterThanOrEqual(his[0]!.busy);
    }
    // No push stands outside a pot of the game's.
    expect(pushes.filter((x) => !pots.some((pot) => x.tick >= pot.pushed && pot.pushed >= 0 && x.tick - pot.pushed < k))).toEqual([]);
  });
});
