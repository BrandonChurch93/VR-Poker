import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headOf } from "../../src/faces/head";
import { SHOULDERS_FREE_RAD, WRIST_PACE_M } from "../../src/scenes/men/drawn";
import { parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../../src/scenes/vince/built/man";
import { playedFor } from "../../src/scenes/vince/built/played";

// Isolate the observed turn from a whole night's booking. The play option is the unbraced
// clip with the same look, breathing and guard. The other draw uses the actual action.
it.each(["rough", "film"] as const)("Vince's pot pull takes the turn at the arm, not the head or stack hand (%s)", async (tier) => {
  const load = (part: string) => parseGlb(repoPath("public", "assets", "men", `vince-${part}.${tier}.glb`));
  const body = await load("body"), head = await load("head");
  const man = joinVince({ config, tier, body: body.scene, animations: body.animations, head: headOf("Vince", tier, head.scene) });
  seatVince(man, config);
  const world = startNight({ preset: "night.first", mode: "capture", autoplay: true }).engine.world;
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const action = "pull in the pot", since = 33872;
  const left = body.scene.getObjectByName("hand_L")!;
  const upper = body.scene.getObjectByName("upper_arm_L")!;
  const right = body.scene.getObjectByName("hand_R")!;
  const base = man.drawAt(world, 0).face!;
  const draw = (variant: number, tick: number, yaw: number, bench: boolean) => {
    const name = playedFor(action, variant, man.names).name!;
    const step = Math.floor((tick - since) / k);
    Object.assign(world.men.Vince, { action, variant, actionSince: since, actionUntil: since + man.clips.get(name)!.steps * k });
    const face = { ...base, shoulders: { yaw } };
    const shown = man.drawAt(world, tick, { face, play: bench ? { name, step } : undefined });
    man.root.updateMatrixWorld(true);
    expect(shown.drawn.name).toBe(name);
    expect(shown.drawn.step).toBe(step);
    expect(shown.face!.head.yaw + shown.face!.shoulders.yaw).toBe(base.head.yaw + yaw);
    return {
      p: left.getWorldPosition(new THREE.Vector3()),
      q: left.getWorldQuaternion(new THREE.Quaternion()).normalize(),
      socket: upper.getWorldPosition(new THREE.Vector3()),
      right: right.matrixWorld.toArray(),
      head: man.body.mount.matrixWorld.toArray(),
    };
  };
  const check = (variant: number, tick: number, yaw: number) => {
    const plain = draw(variant, tick, yaw, true), braced = draw(variant, tick, yaw, false);
    expect(braced.right).toEqual(plain.right);
    expect(braced.head).toEqual(plain.head);
    expect(braced.socket).toEqual(plain.socket);
    expect(braced.q.angleTo(plain.q)).toBeLessThan(1e-6);
    // No more lateral travel than rotating this arm by one free shoulder step.
    expect(braced.p.distanceTo(plain.p)).toBeLessThanOrEqual(plain.socket.distanceTo(plain.p) * SHOULDERS_FREE_RAD + 1e-6);
    return { plain: plain.p, braced: braced.p };
  };
  try {
    const a = check(2, 33919, -0.05773420636733318);
    const b = check(2, 33920, -0.021900659422536495);
    expect(a.plain.distanceTo(b.plain)).toBeGreaterThan(WRIST_PACE_M);
    expect(a.braced.distanceTo(b.braced)).toBeLessThanOrEqual(WRIST_PACE_M);
    for (const variant of [0, 1, 2]) {
      for (const sign of [-1, 1]) {
        const p = check(variant, since + 12 * k, sign * THREE.MathUtils.degToRad(config.faces.live.shoulderMaxDegrees));
        expect(p.braced.distanceTo(p.plain)).toBeGreaterThan(0);
      }
      const zero = check(variant, since + 12 * k, 0);
      expect(zero.braced).toEqual(zero.plain);
    }
    expect(check(2, 33919, -0.05773420636733318)).toEqual(a);
  } finally {
    man.dispose();
  }
});
