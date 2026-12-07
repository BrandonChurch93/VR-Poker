// The lead's B2622 (1), Dec 7, 2026: a player's input must never be able to throw inside the game's own step.
//
// `befores` (src/scenes/sal/puppet/system.ts, `beforesAfterStart`) keeps a start for as long as the start over
// it began before its own mix was whole, 16 starts at the most. It threw where a 17th would have to be kept
// (the lead's B2476 (3)), and the three nights never came near it. A player can: he knocks out of turn again
// and again (tests/hands.audio-and-haptics.test.ts, the 1,000 ticks of rapid Space and K, seed 1902), Sal
// starts "wave it back" each time, every start 4 to 28 ticks after the one under it, under the rule's 9
// puppet steps, so the chain never ends: at tick 328 the list held 15 starts of wave it back over two idles
// and the next start threw (MEASURED by the joiner and by the hands' builder on 3a8f244ad).
//
// The rule now keeps the newest 16; where a 17th would have to be kept the oldest goes. This row walks that
// knocking and reads:
//   (b) no step throws, and the list is never over 16;
//   (c) on each drawn step where an oldest start went: the step of each of Sal's wrists, in mm, against the
//       bar that stands for wrist steps (60 mm); and how far each wrist is drawn from where the same tick
//       draws it with the list the rule would keep with no most.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { mouseHands, tablePort } from "../src/hands";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { BEFORES_MOST, BEFORES_STEPS } from "../src/scenes/sal/puppet/system";

const built = it.skipIf(!builtOnDisk("rough"));
const WRIST_MOST_MM = 60;
const KNOCK_TICKS = 1000;

type Start = { since: number };
type Wrists = Record<"R" | "L", THREE.Vector3>;

describe("Sal's befores under a player's knocking (B2622 (1))", () => {
  built(
    `${KNOCK_TICKS} ticks of the player's knocks out of turn: no step throws, befores is never over ${BEFORES_MOST}, and no wrist steps over ${WRIST_MOST_MM} mm on a drawn step where an oldest start went`,
    async () => {
      const man = await joinFromDisk("rough");
      seatSal(man, config);
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      // The hands' row, as it sets the night up (tests/hands.audio-and-haptics.test.ts, "desktop mouseHands:
      // 1,000 ticks of rapid Space/K knocks").
      const set = makeSystems({ playerByHands: true });
      const engine = createEngine({ config, seed: 1902, systems: set.systems, autoplay: false });
      engine.world.ui.screen = "seated";
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      engine.step(5);
      const baseTick = engine.world.tick;
      for (let i = 0; i < KNOCK_TICKS; i += 2) {
        const code = i % 4 === 0 ? "Space" : "KeyK";
        mouse.push(baseTick + i, { type: "key", code, down: true });
        mouse.push(baseTick + i + 1, { type: "key", code, down: false });
      }
      const hand = { R: man.root.getObjectByName("hand_R")!, L: man.root.getObjectByName("hand_L")! };
      const drawn = (world: unknown, tick: number): Wrists => {
        man.drawAt(world as never, tick);
        man.root.updateMatrixWorld(true);
        return { R: hand.R.getWorldPosition(new THREE.Vector3()), L: hand.L.getWorldPosition(new THREE.Vector3()) };
      };
      // The list the rule would keep with no most, walked beside the night's own.
      let whole: Start[] = [];
      let lastSince = -1;
      let longest = 0;
      let starts = 0;
      const wentAt: number[] = [];
      let went: Start[] | null = null;
      let before: Wrists | null = null;
      const worst = { R: { mm: 0, tick: -1 }, L: { mm: 0, tick: -1 } };
      const apart = { R: { mm: 0, tick: -1 }, L: { mm: 0, tick: -1 } };
      let threw: string | null = null;
      for (let i = 0; i < KNOCK_TICKS && !threw; i++) {
        try {
          engine.step(1);
        } catch (error) {
          threw = `tick ${engine.world.tick}: ${error instanceof Error ? error.message : String(error)}`;
          break;
        }
        const world = engine.world;
        const s = world.men.Sal as unknown as { action: string; actionSince: number; befores: Start[] };
        if (s.actionSince !== lastSince) {
          starts++;
          const ended = s.befores[0];
          if (ended) {
            const under = [ended, ...whole.filter((b) => b.since < ended.since)];
            whole = [];
            let above = s.actionSince;
            for (const b of under) {
              whole.push(b);
              if (above - b.since >= BEFORES_STEPS * k) break;
              above = b.since;
            }
            if (whole.length > s.befores.length) {
              wentAt.push(world.tick);
              went = whole;
            }
          }
          lastSince = s.actionSince;
        }
        longest = Math.max(longest, s.befores.length);
        if (world.tick % k !== 0) continue;
        const now = drawn(world, world.tick);
        if (went) {
          const other = drawn({ ...world, men: { ...world.men, Sal: { ...world.men.Sal, before: went[0], befores: went } } }, world.tick);
          for (const h of ["R", "L"] as const) {
            const step = before ? before[h].distanceTo(now[h]) * 1000 : 0;
            if (step > worst[h].mm) worst[h] = { mm: step, tick: world.tick };
            const far = other[h].distanceTo(now[h]) * 1000;
            if (far > apart[h].mm) apart[h] = { mm: far, tick: world.tick };
          }
          went = null;
        }
        before = now;
      }
      man.dispose();
      console.log(
        `MEASURED befores under ${KNOCK_TICKS} ticks of the player's knocks (seed 1902): ${threw ? `a step threw, ${threw}` : "no step threw"}; ` +
          `${starts} starts of Sal's; the longest list ${longest} of ${BEFORES_MOST}; an oldest start went at ${wentAt.length} starts` +
          `${wentAt.length ? ` (the first at tick ${wentAt[0]})` : ""}; on those drawn steps the largest wrist step R ${worst.R.mm.toFixed(1)} mm` +
          `${worst.R.tick >= 0 ? ` (tick ${worst.R.tick})` : ""}, L ${worst.L.mm.toFixed(1)} mm${worst.L.tick >= 0 ? ` (tick ${worst.L.tick})` : ""}, against ${WRIST_MOST_MM} mm; ` +
          `the farthest a wrist is drawn from the list with no most R ${apart.R.mm.toFixed(2)} mm, L ${apart.L.mm.toFixed(2)} mm`,
      );
      expect(threw, "no step of the game throws on the player's knocks").toBeNull();
      expect(longest, "befores is never over its most").toBeLessThanOrEqual(BEFORES_MOST);
      expect(wentAt.length, "the walk reaches the most, so the row reads what it says: an oldest start went").toBeGreaterThan(0);
      expect(worst.R.mm, `Sal's right wrist on a drawn step where an oldest start went (tick ${worst.R.tick})`).toBeLessThanOrEqual(WRIST_MOST_MM);
      expect(worst.L.mm, `Sal's left wrist on a drawn step where an oldest start went (tick ${worst.L.tick})`).toBeLessThanOrEqual(WRIST_MOST_MM);
    },
    60_000,
  );
});
