// VINCE'S AND DONNIE'S HAND ANSWERS A THING DONE TO THEM (the lead's B8070, B8089, Dec 15, 2026: "specific timed
// physical answers with distinct motion, target, release and recovery"; "Distinguish catch, give or return, cover,
// hair, duck, and floor clearances. No fake effect on the poker state").
//
// src/scenes/men/handanswer.ts lays a made move on the base move (his "lean back", his turn to the player): a
// cover of the face, a hand to the hair, a guard of his own thing or his mouth, a catch and a give, a duck. These
// rows read the table of the moves, the closed form of the shares, and, in a night of each tier, where the drawn
// wrist goes, step by step. A made move is a fallback for a clip: the register's `<man>.answer.*` rows stay
// stand-ins. Ticks and steps only.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { HAND_ANSWER_M, handAnswerOf, handAnswerSteps, handSharesAt, type HandAnswered, type HandMove } from "../src/scenes/men/handanswer";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import donnieSeconds from "../src/scenes/donnie/built/seconds.json";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { bodyAnswerOf, lineAnswers, respond, standsStill } from "../src/scenes/sal/puppet/respond";
import vinceSeconds from "../src/scenes/vince/built/seconds.json";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const EVENTS = (JSON.parse(readFileSync(join(__dirname, "..", "script", "shop_events.json"), "utf8")) as { events: { event: string; man: string | null }[] }).events;
const STEPS = { Vince: (vinceSeconds as unknown as { steps: Record<string, number> }).steps, Donnie: (donnieSeconds as unknown as { steps: Record<string, number> }).steps } as const;
const TABLE_Y = config.seat.tableHeightM;
const YOU = frameOf("You", config);
/** One event of each move for each man, and one with no made move (the base move alone). */
const CASES: Record<"Vince" | "Donnie", Record<HandMove | "base", string>> = {
  Vince: { cover: "use.lighter.flame.vince", hair: "hands.hair.vince", guard: "hands.jacket.vince", catch: "use.ball.catch.vince", duck: "hands.throw.vince", base: "hands.cutter.vince" },
  Donnie: { cover: "use.extinguisher.blast.donnie", hair: "use.clippers.mullet.donnie", guard: "hands.grab.chain.donnie", catch: "use.ball.catch.donnie", duck: "hands.throw.donnie", base: "hands.pat.donnie" },
};

describe("the made answers of Vince's and Donnie's right hand", () => {
  it("the table: which events have a made move, by man and move; the event's name goes with the base move; the others keep the base move alone", () => {
    for (const man of ["Vince", "Donnie"] as const) {
      const his = EVENTS.filter((x) => x.man === man);
      const by: Record<string, string[]> = {};
      for (const e of his) {
        const a = handAnswerOf(e.event);
        const said = respond({ kind: "thing_done", name: e.event, man, tick: 100, hand: 1 } as never, man, { seatsIn: [] } as never);
        // Where Vince "has not moved" (B8183) and where the line's own act answers (the peanut, Vince's dart; B8182, B8203) nothing is
        // started, so no hand move is laid whatever the table holds for the event's name.
        if (standsStill(man, e.event, man) || lineAnswers(e.event)) {
          (by[standsStill(man, e.event, man) ? "still" : "the line's act"] ??= []).push(e.event.replace(`.${man.toLowerCase()}`, ""));
          expect(said.some((r) => r.action !== undefined), e.event).toBe(false);
          continue;
        }
        (by[a ? a.move + (a.at ? `@${a.at}` : "") : "base alone"] ??= []).push(e.event.replace(`.${man.toLowerCase()}`, ""));
        expect(said, e.event).toEqual([{ action: bodyAnswerOf(e.event), args: [e.event], look: "You" }]);
      }
      console.log(`STATED (${man}, ${his.length} events): ${Object.entries(by).map(([move, list]) => `${move} ${list.length}: ${list.join(", ")}`).join(" | ")}`);
      for (const move of ["cover", "hair", "catch", "duck"]) expect(by[move]?.length ?? 0, `${man} ${move}`).toBeGreaterThan(0);
      expect(Object.keys(by).filter((key) => key.startsWith("guard@")).length, man).toBeGreaterThanOrEqual(2);
      // Not every event: the base move alone still answers the rest, and is not counted as a made answer.
      expect(by["base alone"]!.length, man).toBeGreaterThanOrEqual(10);
      // A thing that is not his, and a thing done to Sal, have none.
      expect(handAnswerOf(undefined)).toBeNull();
      expect(handAnswerOf("use.lighter.flame")).toBeNull();
    }
  });

  it("the shares are a closed form of the whole step: nothing at step 0, whole after the rise, a catch goes on to its give, nothing from the move's last step on, and every move ends inside the shortest base move", () => {
    for (const man of ["Vince", "Donnie"] as const) {
      const shortest = Math.min(...Object.entries(STEPS[man]).filter(([name]) => /\.action\.(lean-back|look-at-the-player)\./.test(name)).map(([, n]) => n));
      for (const [move, event] of Object.entries(CASES[man])) {
        if (move === "base") continue;
        const a = handAnswerOf(event)!;
        expect(a.move).toBe(move);
        const total = handAnswerSteps(a);
        expect(total, `${man} ${move}: ${total} steps in a base move of ${shortest}`).toBeLessThanOrEqual(shortest);
        expect(handSharesAt(a, 0)).toEqual({ to: 0, on: 0 });
        expect(handSharesAt(a, total)).toEqual({ to: 0, on: 0 });
        expect(handSharesAt(a, total + 7)).toEqual({ to: 0, on: 0 });
        let was = 0;
        for (let n = 1; n <= a.rise; n += 1) {
          const now = handSharesAt(a, n).to;
          expect(now).toBeGreaterThan(was);
          was = now;
        }
        expect(handSharesAt(a, a.rise)).toEqual({ to: 1, on: 0 });
        expect(handSharesAt(a, a.rise + a.hold)).toEqual({ to: 1, on: 0 });
        if (a.give) expect(handSharesAt(a, a.rise + a.hold + a.give + (a.giveHold ?? 0))).toEqual({ to: 1, on: 1 });
        for (let n = total - a.fall + 1; n < total; n += 1) expect(handSharesAt(a, n).to).toBeLessThan(handSharesAt(a, n - 1).to);
      }
    }
  });

  for (const tier of ["rough", "film"] as const) {
    it(`a night, the ${tier} tier drawn: each move takes his wrist to its own place on his body's whole steps, holds, and lets go; his hands stay over the table; the game is as it is without the thing`, async () => {
      await readTheList();
      const seated = (await seatThree(tier, false)) as unknown as { men: Record<string, { root: THREE.Object3D; drawAt(w: unknown, t: number): { answered?: HandAnswered } }> };
      const AT = 60;
      for (const man of ["Vince", "Donnie"] as const) {
        const m = seated.men[man]!;
        const bone = (name: string): THREE.Object3D => {
          let found: THREE.Object3D | null = null;
          m.root.traverse((o) => { if (!found && (o as THREE.Bone).isBone && o.name === name) found = o; });
          if (!found) throw new Error(`${man}: no bone ${name}`);
          return found;
        };
        const hand = bone("hand_R"), tip = bone("middle_3_R"), handL = bone("hand_L"), head = bone("head"), chest = bone("chest");
        const quiet = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [] } as never);
        for (let n = 0; n < AT + 140; n += 1) quiet.engine.step(1);
        // The game's view but for the tick it was last told on (a thing done is a happening, and the view is told again).
        const viewOf = (w: unknown): string => JSON.stringify({ ...(w as { game: { view: Record<string, unknown> } }).game.view, tick: 0 });
        const gameQuiet = viewOf(quiet.engine.world);
        const held: Record<string, THREE.Vector3> = {};
        const said: string[] = [];
        for (const [move, event] of Object.entries(CASES[man]) as [HandMove | "base", string][]) {
          const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [{ tick: AT, moves: [{ do: "thing", name: event, man }] }] } as never);
          const world = night.engine.world as unknown as { tick: number; game: { view: unknown }; men: Record<string, { action: string; actionSince: number; actionUntil: number; args?: unknown[]; own?: Record<string, number[]> }> };
          const start = world.tick;
          const a = handAnswerOf(event);
          const at = new THREE.Vector3(), was = new THREE.Vector3(), mid = new THREE.Vector3(), v = new THREE.Vector3(), ch = new THREE.Vector3(), toYou = new THREE.Vector3();
          let has = false, since = -1, offStep = 0, laid = 0, lowest = Infinity, headFirst = NaN, headLow = Infinity, stepMost = 0, afterMost = 0;
          let catchOut = NaN, giveOut = NaN, catchY = NaN, giveY = NaN;
          for (let n = 0; n < AT + 140; n += 1) {
            night.engine.step(1);
            const s = world.men[man]!;
            const shown = m.drawAt(world, world.tick);
            m.root.updateMatrixWorld(true);
            hand.getWorldPosition(at);
            const moved = has ? at.distanceTo(was) : 0;
            was.copy(at);
            has = true;
            if (s.args?.[0] !== event || world.tick >= s.actionUntil) continue;
            if (since < 0) since = s.actionSince;
            const step = (world.tick - s.actionSince) / k;
            head.getWorldPosition(mid).y += HAND_ANSWER_M.headUp;
            if (Number.isNaN(headFirst)) headFirst = mid.y;
            headLow = Math.min(headLow, mid.y);
            lowest = Math.min(lowest, at.y, tip.getWorldPosition(v).y, handL.getWorldPosition(v).y);
            if (!Number.isInteger(step)) {
              // His body does not move between its whole steps, and neither does the made move.
              if (moved > 1e-5) offStep += 1;
              continue;
            }
            const did = shown.answered;
            if (a && step >= handAnswerSteps(a)) {
              expect(did, `${man} ${move} step ${step}: let go`).toBeUndefined();
              if (step > handAnswerSteps(a)) afterMost = Math.max(afterMost, moved);
            }
            if (!did) continue;
            expect(did.move).toBe(move);
            expect(did.step).toBe(step);
            expect(did.off, `${man} ${move} step ${step}: the solved wrist from the place asked, m`).toBeLessThan(0.002);
            laid += 1;
            stepMost = Math.max(stepMost, moved);
            if (did.to === 1 && did.on === 0 && !held[move]) {
              held[move] = at.clone();
              chest.getWorldPosition(ch);
              toYou.set(YOU.seat[0] - mid.x, 0, YOU.seat[2] - mid.z).normalize();
              const out = v.copy(at).sub(mid).dot(toYou);
              if (move === "cover") {
                // Between his face and the player, at the height of his face, clear of his head.
                expect(out, `${man} cover: the wrist toward the player from his head's middle, m`).toBeGreaterThan(0.12);
                expect(at.distanceTo(mid)).toBeGreaterThan(0.15);
                expect(at.distanceTo(mid)).toBeLessThan(0.28);
                expect(Math.abs(at.y - mid.y)).toBeLessThan(0.12);
                expect(tip.getWorldPosition(v).y, `${man} cover: fingers up`).toBeGreaterThan(at.y + 0.05);
              } else if (move === "hair") {
                // Over his head, the fingers on it.
                expect(at.y, `${man} hair: the wrist over his head's middle`).toBeGreaterThan(mid.y + 0.08);
                expect(tip.getWorldPosition(v).distanceTo(mid)).toBeLessThan(0.17);
                expect(tip.getWorldPosition(v).distanceTo(mid)).toBeGreaterThan(0.08);
              } else if (move === "guard") {
                const own = world.men[man]!.own![handAnswerOf(event)!.at as string]!;
                expect(at.distanceTo(v.set(own[0]!, own[1]!, own[2]!)), `${man} guard: the wrist from his ${handAnswerOf(event)!.at} as written, m`).toBeLessThan(0.1);
              } else if (move === "catch") {
                catchOut = v.copy(at).sub(ch).dot(toYou);
                catchY = at.y;
                expect(catchOut, `${man} catch: the wrist out from his chest toward the player, m`).toBeGreaterThan(0.2);
                expect(at.y, `${man} catch: over his chest bone, under his face`).toBeGreaterThan(ch.y + 0.1);
                expect(at.y).toBeLessThan(mid.y - 0.1);
              }
            }
            if (move === "catch" && did.to === 1 && did.on === 1 && Number.isNaN(giveOut)) {
              chest.getWorldPosition(ch);
              toYou.set(YOU.seat[0] - mid.x, 0, YOU.seat[2] - mid.z).normalize();
              giveOut = v.copy(at).sub(ch).dot(toYou);
              giveY = at.y;
            }
          }
          expect(since - start - AT, `${man} ${move}: the base move begins on his step after the thing`).toBeGreaterThan(0);
          expect(since - start - AT).toBeLessThanOrEqual(k + 1);
          expect(offStep, `${man} ${move}: off-step ticks his right wrist moved on`).toBe(0);
          expect(lowest, `${man} ${move}: his hands' and fingertip's lowest over the table's top, m`).toBeGreaterThan(TABLE_Y + 0.02);
          expect(viewOf(world), `${man} ${move}: the game's view`).toBe(gameQuiet);
          if (move === "base") {
            expect(laid).toBe(0);
            held.base = was.clone();
          } else {
            expect(laid, `${man} ${move}: whole steps laid`).toBe(handAnswerSteps(a!) - 1);
            // The way there is a quick one, the way back no jump: the largest whole step of his wrist, and after it let go.
            expect(stepMost).toBeLessThan(0.3);
            expect(afterMost, `${man} ${move}: his wrist's largest step after the move let go, m`).toBeLessThan(0.08);
          }
          if (move === "catch") {
            // The give goes on toward the player and down from the catch.
            expect(giveOut - catchOut, `${man}: the give further out than the catch, m`).toBeGreaterThan(0.05);
            expect(catchY - giveY, `${man}: the give lower than the catch, m`).toBeGreaterThan(0.06);
          }
          if (move === "duck") expect(headFirst - headLow, `${man} duck: his head's middle goes down, m`).toBeGreaterThan(0.04);
          else expect(headFirst - headLow, `${man} ${move}: his head stays up`).toBeLessThan(0.02);
          said.push(`${move} since +${since - start - AT}${held[move] && move !== "base" ? ` held at ${held[move]!.toArray().map((x) => x.toFixed(3)).join(",")}` : ""}${move === "catch" ? `, give ${(giveOut - catchOut).toFixed(3)} m on and ${(catchY - giveY).toFixed(3)} m down` : ""}${move === "duck" ? `, head ${((headFirst - headLow) * 1000).toFixed(0)} mm down, hands' lowest ${((lowest - TABLE_Y) * 1000).toFixed(0)} mm over the table` : ""}`);
        }
        // Each made move holds his wrist in a place of its own.
        const moves = ["cover", "hair", "guard", "catch"] as const;
        let nearest = Infinity;
        for (let i = 0; i < moves.length; i += 1) for (let j = i + 1; j < moves.length; j += 1) nearest = Math.min(nearest, held[moves[i]!]!.distanceTo(held[moves[j]!]!));
        expect(nearest, `${man}: the two nearest held places of his wrist, m`).toBeGreaterThan(0.1);
        console.log(`MEASURED (${tier} tier, night.first seed 1987, the thing on tick ${AT}; ${man}): ${said.join("; ")}; the two nearest held places ${(nearest * 1000).toFixed(0)} mm apart`);
      }
    }, 300_000);
  }
});
