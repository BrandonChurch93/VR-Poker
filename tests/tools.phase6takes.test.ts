// B8236: Real player-hand routes for the Phase 6 shot list (menu in hand, quarters bought,
// extinguisher blast on Sal, hairspray on Sal (B8511), and flare strike), verified without modifying
// existing presets or their event times/guarantees.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { parseWorldTake, worldAt } from "../src/capture/worldtake";
// @ts-expect-error plain JavaScript helper command
import { PHASE6_SHOTS, buildPhase6Take } from "../tools/phase6takes.mjs";

describe("Phase 6 real player-hand take routes (tools/phase6takes.mjs)", () => {
  it("keeps existing press-driven presets intact", () => {
    expect(gamePresets["shop.quarters"]).toBeDefined();
    expect(gamePresets["gag.use.extinguisher.blast.sal"]).toBeDefined();
    expect(gamePresets["shop.card.in-hand"]).toBeDefined();
    expect(gamePresets["shop.quarters"].seconds).toBeGreaterThan(0);
    expect(gamePresets["gag.use.extinguisher.blast.sal"].seconds).toBeGreaterThan(0);
  });

  // B8376, B8381: the thing is worked from the seat, in the arm's reach, handheld to the take's end, and only the
  // exact event and mark count. Counted in ticks and metres; nothing here is a wall time.
  const ARM_M = 0.56;
  const hasStream = existsSync(new URL("../src/shop/stream.ts", import.meta.url));

  it("B8511: the hairspray shot is aimed at Sal, who has a line and an answer of his own for it, 45 ticks after the working place", () => {
    expect(Object.keys(PHASE6_SHOTS)).toEqual(["menu-in-hand", "quarters-bought", "extinguisher-sal", "hairspray-sal", "flare-strike"]);
    const use = PHASE6_SHOTS["hairspray-sal"].use;
    expect(use.targetMan).toBe("Sal");
    expect(use.expectEvent).toBe("use.hairspray.spray.sal");
    expect(use.closings).toEqual([[45, 30]]);
    expect(use.expectLine).toBe("G4.04");
  });

  for (const shot of Object.keys(PHASE6_SHOTS)) {
    it(`${shot}, the negative case (B8393): with no lean the card and the served thing lie past the arm, and the tool says so`, async () => {
      const { measures } = await buildPhase6Take(shot, { seed: 1987, lean: false });
      expect(measures.reach.eyesMovedM).toBe(0);
      const past = measures.reach.left.ticksPastArm + measures.reach.right.ticksPastArm;
      expect(past).toBeGreaterThan(0);
      expect(measures.faults.some((x: string) => x.includes("past the arm"))).toBe(true);
    }, 30_000);

    it(`records ${shot} via real player hands, both arms in reach on every tick, with shipped audio`, async () => {
      const { take, text, measures } = await buildPhase6Take(shot, { seed: 1987, checkSound: true });
      const use = PHASE6_SHOTS[shot].use;
      // both arms, every tick, from the shoulder as it stands with the head
      expect(measures.reach.left.ticksPastArm).toBe(0);
      expect(measures.reach.right.ticksPastArm).toBe(0);
      expect(measures.reach.left.mostM).toBeLessThanOrEqual(ARM_M);
      expect(measures.reach.right.mostM).toBeLessThanOrEqual(ARM_M);
      expect(measures.reach.eyesMovedM).toBeLessThanOrEqual(0.35);
      expect(measures.handSliceChanges).toBeGreaterThanOrEqual(100);
      expect(measures.boughtTick).not.toBeNull();
      expect(measures.servedTick).not.toBeNull();
      expect(measures.soundCheck).not.toBeNull();
      expect(measures.soundCheck.missing).toBe(0);
      expect(measures.soundCheck.used).toBeGreaterThan(0);

      // Standard vr-poker-world-take round-trip (consumable by unmodified tools/clip.mjs --take)
      const parsed = parseWorldTake(text);
      expect(parsed.format).toBe("vr-poker-world-take");
      expect(parsed.version).toBe(1);
      expect(parsed.captions).toBe(true);
      const mid = worldAt(parsed, Math.floor(take.ticks / 2));
      expect(mid.hands.left.wrist.p.length).toBe(3);

      if (!use) {
        expect(measures.faults).toEqual([]);
        return;
      }
      // handheld from the settled grip to the last tick; the led wrist inside the arm; the finger closed from the seat
      expect(measures.heldFromTick).not.toBeNull();
      expect(measures.notHeldTicks).toBe(0);
      expect(measures.heldTicks).toBeGreaterThanOrEqual(take.ticks - measures.heldFromTick);
      expect(measures.reach.ledMostM).toBeLessThanOrEqual(ARM_M);
      expect(measures.work.place.fromShoulderM).toBeLessThanOrEqual(ARM_M);
      expect(measures.work.closings.length).toBe(use.closings.length);
      for (const c of measures.work.closings) {
        expect(c.leanM).toBeLessThanOrEqual(0.005);
        expect(c.wristFromShoulderM).toBeLessThanOrEqual(ARM_M);
      }
      if (!use.targetMan || hasStream) {
        // the exact event (and the man's mark), by the game's own hearing
        expect(measures.faults).toEqual([]);
        expect(measures.events).toContain(use.expectEvent);
        if (use.expectMark) expect(measures.maxMarkUntil).not.toBeNull();
        expect(measures.recoveredTick).toBeGreaterThan(measures.useTriggeredTick);
        if (use.targetMan) expect(measures.work.closings.at(-1).named).toBe(use.targetMan);
        // the eyes are on the man the thing is aimed at as the finger closes (degrees off the middle of his head as drawn)
        if (use.targetMan) for (const c of measures.work.closings) expect(c.eyesOffDeg).toBeLessThanOrEqual(15);
        // B8511: where the shot asks the man's own answer and line, both begin after the thing's work, in ticks
        if (use.expectAnswer) expect(measures.answerTick).toBeGreaterThanOrEqual(measures.useTriggeredTick);
        if (use.expectLine) expect(measures.lineTick).toBeGreaterThanOrEqual(measures.useTriggeredTick);
      } else {
        // A tree with no aimed nozzle hears a man within 0.4 m of his head only: out of the arm's reach from the
        // seat. The take is then a FAIL that names the measured distance; no hit is made up.
        expect(measures.events).not.toContain(use.expectEvent);
        expect(measures.maxMarkUntil).toBeNull();
        expect(measures.work.closings.at(-1).thingToHeadM).toBeGreaterThan(0.4);
        expect(measures.faults.length).toBe(2);
        expect(measures.faults[0]).toContain(`did not raise ${use.expectEvent}`);
        expect(measures.faults[1]).toContain(`${use.targetMan}.${use.expectMark} was never set`);
      }
      // B8407: the wall bound of this long playback row only (36 s under load for the flare); no assertion is by wall time.
    }, 120_000);
  }
});
