// Call 226 pt 4: Sal's cigar smoke start tracks the built cigar's tip (not look.smoke.thread.starts[0]),
// and Sal's headBox reads the built head's real centre and radius (including 1.55x head scale) so captions
// sit cleanly above his head without overlapping his crown.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config, look } from "../src/core/config";
import { emptyWorld, type FrameInfo } from "../src/core/world";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import salPlaces from "../src/scenes/sal/built/places.json";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { BUILT_FILES_ON_MAIN } from "../src/scenes/sal/built/shipped";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { headBox, manPose } from "../src/scenes/sal/puppet/api";
import { trunkAtRest } from "../src/scenes/sal/puppet/pose";
import { faceAt } from "../src/faces/face";
import { captionSize } from "../src/ui/cards";
import { boxOfPlacement, eyesView, overlaps, placeCaption, rectOfBox } from "../src/ui/placer";
import { buildSmoke, type LightsNow } from "../src/world";

const frame = (tick = 120): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 2,
  tier: "rough",
  diagnostic: "none",
  captions: true,
});

const lightsNow: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.3, 0],
};

const readStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("Call 226 pt 4: built cigar smoke start and built head caption box", () => {
  it("smoke thread 0 tracks Sal's built cigar tip live while thread 1 (ashtray) stays fixed and stand-in falls back cleanly", () => {
    const fallback0 = look.smoke.thread.starts[0]!;
    const ashtray1 = look.smoke.thread.starts[1]!;

    // 1. No cigarTip passed -> stand-in fallback from look.smoke.thread.starts[0]
    const smokeFallback = buildSmoke(new THREE.Group(), "rough", [0, 1.53, 0], [1.2, 2.0, -1.9]);
    expect(readStart(smokeFallback, 0).map((n) => Number(n.toFixed(4)))).toEqual(fallback0);
    expect(readStart(smokeFallback, 1).map((n) => Number(n.toFixed(4)))).toEqual(ashtray1);

    // 2. Built cigarTip passed at construction -> thread 0 starts at built tip, NOT static [0.075, 1.165, -0.78]
    const builtTip = salPlaces.cigarTip as [number, number, number];
    expect(dist3(builtTip, fallback0)).toBeGreaterThan(0.2);
    const smoke = buildSmoke(new THREE.Group(), "rough", [0, 1.53, 0], [1.2, 2.0, -1.9], builtTip);
    expect(dist3(readStart(smoke, 0), builtTip)).toBeLessThan(1e-5);
    expect(dist3(readStart(smoke, 1), ashtray1)).toBeLessThan(1e-5);

    // 3. Live update via smoke.set() moves thread 0 (e.g. Sal puffs or head scales) and leaves thread 1 untouched
    const movedTip: [number, number, number] = [0.082, 1.175, -0.495];
    smoke.set(lightsNow, frame(240), config.clock.tickHz, movedTip);
    expect(dist3(readStart(smoke, 0), movedTip)).toBeLessThan(1e-5);
    expect(dist3(readStart(smoke, 1), ashtray1)).toBeLessThan(1e-5);

    // 4. Null liveCigarTip (stand-in active) falls back cleanly to look.smoke.thread.starts[0]
    smoke.set(lightsNow, frame(241), config.clock.tickHz, null);
    expect(dist3(readStart(smoke, 0), fallback0)).toBeLessThan(1e-5);
    expect(dist3(readStart(smoke, 1), ashtray1)).toBeLessThan(1e-5);
  });

  it("headBox uses Sal's built head centre & radius when built Sal is active, and falls back to stand-in headRadius * 1.2 otherwise", () => {
    const world = emptyWorld(config, 2);
    const pose = manPose(world, "Sal");
    const standInR = pose.headRadius * 1.2;

    // Stand-in fallback (explicit empty pinned heads)
    const standInBox = headBox(world, "Sal", config, {});
    expect((standInBox.max[1] - standInBox.min[1]) / 2).toBeCloseTo(standInR, 6);
    expect((standInBox.min[2] + standInBox.max[2]) / 2).toBeCloseTo(pose.head[2], 6);

    // Default with BUILT_FILES_ON_MAIN === true uses places.json head centre (+ pose offset) & radiusM
    expect(BUILT_FILES_ON_MAIN).toBe(true);
    const builtBox = headBox(world, "Sal");
    const builtR = (builtBox.max[1] - builtBox.min[1]) / 2;
    const restHead = trunkAtRest(SAL, config).head;
    expect(builtR).toBeCloseTo(salPlaces.head.radiusM, 4);
    expect(builtR).toBeGreaterThan(standInR);
    expect((builtBox.min[0] + builtBox.max[0]) / 2).toBeCloseTo(salPlaces.head.centre[0]! + (pose.head[0] - restHead[0]), 4);
    expect((builtBox.min[1] + builtBox.max[1]) / 2).toBeCloseTo(salPlaces.head.centre[1]! + (pose.head[1] - restHead[1]), 4);
    expect((builtBox.min[2] + builtBox.max[2]) / 2).toBeCloseTo(salPlaces.head.centre[2]! + (pose.head[2] - restHead[2]), 4);

    // Vince and Donnie remain stand-in headRadius * 1.2
    for (const man of ["Vince", "Donnie"] as const) {
      const p = manPose(world, man);
      const b = headBox(world, man);
      expect((b.max[1] - b.min[1]) / 2).toBeCloseTo(p.headRadius * 1.2, 6);
    }
  });

  it("integration: live built Sal feeds cigar tip to smoke and 1.55x scaled head clears captions", async () => {
    const prevBody = process.env.FACES_BODY_DIR;
    const prevHead = process.env.FACES_HEAD_DIR;
    process.env.FACES_BODY_DIR = "public/assets/men";
    process.env.FACES_HEAD_DIR = "public/assets/men";
    try {
      const root = new THREE.Group();
      const drawer = await builtSal({
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      expect(builtState().drawn).toBe("built");
      const man = builtState().man!;
      const world = emptyWorld(config, 2);
      const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
      still.head = { yaw: 0, pitch: 0, roll: 0 };
      still.shoulders = { yaw: 0 };
      still.breath = { ...still.breath, chest: 0 };
      man.drawAt(world, 0, { face: still });

      // Live built cigar tip at rest matches places.json to <1 mm (and is >20 cm from static stand-in start)
      const tipAtRest = builtCigarTip();
      expect(tipAtRest).not.toBeNull();
      expect(dist3(tipAtRest!, salPlaces.cigarTip)).toBeLessThan(0.001);
      expect(dist3(tipAtRest!, look.smoke.thread.starts[0]!)).toBeGreaterThan(0.2);

      // Moving Sal's head via drawer.draw moves builtCigarTip() live
      drawer.draw(world, frame(0));
      const tipLive = builtCigarTip()!;
      expect(dist3(tipLive, tipAtRest!)).toBeGreaterThan(0.05);

      // Smoke thread 0 receives the live built cigar tip
      const smoke = buildSmoke(new THREE.Group(), "film", [0, 1.53, 0], [1.2, 2.0, -1.9], tipAtRest);
      smoke.set(lightsNow, frame(0), config.clock.tickHz, tipLive);
      expect(dist3(readStart(smoke, 0), tipLive)).toBeLessThan(1e-5);

      // Scale sal_head_mount to 1.55 (Call 217 / 57d54b77) and verify BOTH smoke tip & headBox follow
      man.body.mount.scale.setScalar(1.55);
      const scaled = placesOf(man, { body: "test-155", head: "test-155" });
      const localTip = cigarTipOf(man.head)!;
      const tip155 = cigarTipNow(man.head, localTip);
      smoke.set(lightsNow, frame(10), config.clock.tickHz, tip155);
      expect(dist3(readStart(smoke, 0), tip155)).toBeLessThan(1e-5);
      expect(scaled.head.radiusM).toBeGreaterThan(salPlaces.head.radiusM * 1.2);

      // Build headBox for the 1.55x head and verify every skin vertex is inside it
      const box155 = headBox(world, "Sal", config, { Sal: scaled.head });
      const skin = man.head.skins[0]!.mesh;
      man.root.updateWorldMatrix(true, true);
      const v = new THREE.Vector3();
      let outside = 0;
      for (let i = 0; i < skin.geometry.attributes.position!.count; i++) {
        skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld);
        if (
          v.x < box155.min[0] - 1e-3 || v.x > box155.max[0] + 1e-3 ||
          v.y < box155.min[1] - 1e-3 || v.y > box155.max[1] + 1e-3 ||
          v.z < box155.min[2] - 1e-3 || v.z > box155.max[2] + 1e-3
        ) outside++;
      }
      expect(outside).toBe(0);

      // Caption placed against the 1.55x headBox sits completely clear of the 1.55x head in the seat view
      const view = eyesView(world.hands.head, config);
      const faces = [box155, headBox(world, "Vince"), headBox(world, "Donnie")];
      const placed = placeCaption(
        { view, speaker: box155, faces, cards: null, ...captionSize(["Two cards, kid. Don't look at me like that."], config) },
        config,
      );
      expect(placed.forced).toBe(false);
      const capRect = rectOfBox(view, boxOfPlacement(placed))!;
      const headRect = rectOfBox(view, box155)!;
      expect(overlaps(capRect, headRect)).toBe(false);
      console.log(
        `MEASURED Call 226 pt 4: built cigarTip ${tipAtRest!.map((n) => n.toFixed(4)).join(", ")} (vs static ${look.smoke.thread.starts[0]!.join(", ")}); 1.55x head radius ${scaled.head.radiusM.toFixed(4)} m (crown maxY ${box155.max[1].toFixed(4)} m), caption clear=${!overlaps(capRect, headRect)}`,
      );
    } finally {
      if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
      else process.env.FACES_BODY_DIR = prevBody;
      if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
      else process.env.FACES_HEAD_DIR = prevHead;
    }
  });
});
