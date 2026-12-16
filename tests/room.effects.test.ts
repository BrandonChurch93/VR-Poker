import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import {
  isSalCigarExtinguished,
  makeRoomEffects,
  ROOM_BLAST_CLEAR_SECONDS,
  ROOM_EFFECT_MEN,
  roomBlastShare,
  roomMarkShares,
} from "../src/scenes/room/effects";

const freshWorld = (): World =>
  ({
    shop: {
      blast: null,
      marks: {
        Sal: { frostUntil: null, sootUntil: null, wetUntil: null },
        Vince: { frostUntil: null, sootUntil: null, wetUntil: null },
        Donnie: { frostUntil: null, sootUntil: null, wetUntil: null },
      },
    },
    men: {},
  }) as unknown as World;

describe("room-side visible effects for blast, frost, dripping, soot, extinguish, and reset on all three men (B8173)", () => {
  it("drives extinguisher blast cloud while active, clears smoothly over 3s in ticks, and hides cleanly on reset", () => {
    const parent = new THREE.Group();
    const effects = makeRoomEffects(parent);
    const hz = config.clock.tickHz;
    const clearTicks = Math.round(ROOM_BLAST_CLEAR_SECONDS * hz);
    const world = freshWorld();

    // Active blast (handle held: until === null)
    world.shop.blast = { since: 100, until: null };
    const sActive = effects.set(world, 120, hz, [0.05, 1.08, -0.76]);
    expect(sActive.blastShare).toBe(1);
    expect(sActive.blastActiveCount).toBeGreaterThan(0);
    expect(sActive.salCigarExtinguished).toBe(true);
    expect((effects.group.getObjectByName("room.effect.cigar.extinguish") as THREE.Mesh).visible).toBe(true);

    // Released at tick 150 -> halfway through clearTicks
    world.shop.blast = { since: 100, until: 150 };
    const halfShare = roomBlastShare(world, 150 + Math.floor(clearTicks / 2), hz);
    expect(halfShare).toBeGreaterThan(0.4);
    expect(halfShare).toBeLessThan(0.6);

    // Past clearTicks -> fully cleared
    const sCleared = effects.set(world, 150 + clearTicks, hz, [0.05, 1.08, -0.76]);
    expect(sCleared.blastShare).toBe(0);
    expect(sCleared.blastActiveCount).toBe(0);
    expect(sCleared.salCigarExtinguished).toBe(false);

    // Explicit reset (blast = null)
    world.shop.blast = null;
    const sReset = effects.set(world, 160, hz, [0.05, 1.08, -0.76]);
    expect(sReset.blastActiveCount).toBe(0);
    effects.dispose();
  });

  it("renders frost vapor, falling drips, and rising soot on Sal, Vince, and Donnie and clears completely on expiry and reset", () => {
    const parent = new THREE.Group();
    const effects = makeRoomEffects(parent);
    const hz = config.clock.tickHz;
    const frostTicks = Math.round(config.shop.frostThawSeconds * hz);
    const sootTicks = Math.round(config.shop.sootFadeSeconds * hz);
    const wetTicks = Math.round(config.shop.dryOffSeconds * hz);

    const world = freshWorld();
    const startTick = 500;
    for (const man of ROOM_EFFECT_MEN) {
      world.shop.marks[man] = {
        frostUntil: startTick + frostTicks,
        sootUntil: startTick + sootTicks,
        wetUntil: startTick + wetTicks,
      };
    }

    const s0 = effects.set(world, startTick, hz, [0.05, 1.08, -0.76]);
    expect(s0.salCigarExtinguished).toBe(true);
    for (const man of ROOM_EFFECT_MEN) {
      expect(s0.men[man].frost).toBeCloseTo(1, 5);
      expect(s0.men[man].soot).toBeCloseTo(1, 5);
      expect(s0.men[man].wet).toBeCloseTo(1, 5);
      expect(s0.men[man].frostCount).toBeGreaterThan(0);
      expect(s0.men[man].dripCount).toBeGreaterThan(0);
      expect(s0.men[man].sootCount).toBeGreaterThan(0);
      expect((effects.group.getObjectByName(`room.effect.frost.${man}.0`) as THREE.Mesh).visible).toBe(true);
      expect((effects.group.getObjectByName(`room.effect.drip.${man}.0`) as THREE.Mesh).visible).toBe(true);
      expect((effects.group.getObjectByName(`room.effect.soot.${man}.0`) as THREE.Mesh).visible).toBe(true);
    }

    // Drips visibly descend between ticks (deterministic by tick).
    const dripY0 = (effects.group.getObjectByName("room.effect.drip.Vince.0") as THREE.Mesh).position.y;
    effects.set(world, startTick + 4, hz, [0.05, 1.08, -0.76]);
    const dripY1 = (effects.group.getObjectByName("room.effect.drip.Vince.0") as THREE.Mesh).position.y;
    expect(dripY1).not.toBe(dripY0);

    // Night reset clears all marks & restores Sal's cigar.
    for (const man of ROOM_EFFECT_MEN) {
      world.shop.marks[man] = { frostUntil: null, sootUntil: null, wetUntil: null };
    }
    const sReset = effects.set(world, startTick + 10, hz, [0.05, 1.08, -0.76]);
    expect(sReset.salCigarExtinguished).toBe(false);
    expect(isSalCigarExtinguished(world, startTick + 10)).toBe(false);
    for (const man of ROOM_EFFECT_MEN) {
      expect(roomMarkShares(world, man, startTick + 10)).toEqual({ frost: 0, soot: 0, wet: 0 });
      expect(sReset.men[man].frostCount).toBe(0);
      expect(sReset.men[man].dripCount).toBe(0);
      expect(sReset.men[man].sootCount).toBe(0);
      expect((effects.group.getObjectByName(`room.effect.frost.${man}.0`) as THREE.Mesh).visible).toBe(false);
      expect((effects.group.getObjectByName(`room.effect.drip.${man}.0`) as THREE.Mesh).visible).toBe(false);
      expect((effects.group.getObjectByName(`room.effect.soot.${man}.0`) as THREE.Mesh).visible).toBe(false);
    }

    effects.dispose();
    expect(parent.children.length).toBe(0);
    expect(() => effects.dispose()).not.toThrow();
  });
});
