import * as THREE from "three";
import { expect, it } from "vitest";
import { BAR_MM, freshWorld, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { TABLE } from "../../src/scenes/table/layout";
import { handFree } from "../../src/scenes/men/gesture";

for (const tier of ["rough", "film"] as const) for (const man of ["Vince", "Donnie"] as const) {
  const lean = man === "Vince";
  const title = lean ? "Vince's second lean clears the rail through the breath trough"
    : "Donnie's free hand clears the felt from the card swap into his chain gesture";
  it(`${title} (${tier})`, async () => {
    const seated = await seatThree(tier);
    try {
      const world = freshWorld(lean ? 2 : 1987), actor = seated.men[man], state = world.men[man];
      const ask = { action: "ask for cards", variant: 1, since: 53892, line: null, lineSince: 53168, span: 100 };
      const rest = { action: "idle", variant: 0, since: 53992, line: null, lineSince: 53953, span: 16 };
      if (lean) Object.assign(state, { action: "lean back", variant: 1, actionSince: 172, actionUntil: 268 });
      else Object.assign(state, { action: "idle", variant: 0, actionSince: rest.since, actionUntil: 54064,
        before: ask, befores: [ask], cut: false, cutOf: null, cards: "held", carried: [] });
      const skin: [THREE.SkinnedMesh, number][] = [];
      actor.root.traverse(o => {
        const mesh = o as THREE.SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        const ids = mesh.geometry.getAttribute("skinIndex"), weights = mesh.geometry.getAttribute("skinWeight");
        for (let i = 0; i < ids.count; i++) {
          let best = 0;
          for (let k = 1; k < 4; k++) if (weights.getComponent(i, k) > weights.getComponent(i, best)) best = k;
          const name = mesh.skeleton.bones[ids.getComponent(i, best)]?.name ?? "";
          if (/^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_R$/.test(name)) skin.push([mesh, i]);
        }
      });
      const skeletons = new Set(skin.map(([m]) => m.skeleton));
      const point = new THREE.Vector3(), wrist = new THREE.Vector3(), last = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const failures: string[] = [];
      const first = lean ? 172 : 54060, end = lean ? 268 : 54096;
      for (let tick = first; tick < end; tick++) {
        world.tick = tick;
        if (tick === 54064) Object.assign(state, { action: "play with his chain", actionSince: tick, actionUntil: tick + 76,
          before: rest, befores: [rest, ask] });
        const { now } = actor.drawAt(world, tick);
        expect(now?.name).toBe(lean ? "vince.action.lean-back.2" : tick < 54064 ? "donnie.action.swap-cards.1" : "donnie.action.idle-at-the-table.3");
        expect(now?.step).toBe(!lean && tick < 54064 ? 14 : Math.floor((tick - (lean ? 172 : 54064)) / 4));
        expect(handFree(state, "R")).toBe(true);
        actor.root.updateMatrixWorld(true);
        for (const side of ["L", "R"] as const) {
          seated.bones[man][side].getWorldPosition(wrist);
          if (tick > first) expect(wrist.distanceTo(last[side]) * 1000).toBeLessThanOrEqual(BAR_MM);
          last[side].copy(wrist);
        }
        for (const skeleton of skeletons) skeleton.update();
        let least = Infinity;
        for (const [mesh, i] of skin) {
          mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
          const r = Math.hypot(point.x, point.z);
          if (r < TABLE.radius) least = Math.min(least, point.y - (r < TABLE.feltRadius ? TABLE.feltY : TABLE.feltY + TABLE.railRise));
        }
        expect(Number.isFinite(least)).toBe(true);
        if (least < 0) failures.push(`tick ${tick} step ${now?.step}: ${(least * 1000).toFixed(3)} mm`);
      }
      expect(failures).toEqual([]);
    } finally {
      seated.leave();
    }
  }, 120_000);
}
