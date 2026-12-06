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
import { headSkirtBelowY, placesOf } from "../src/scenes/sal/built/places.tool";
import { BUILT_FILES_ON_MAIN } from "../src/scenes/sal/built/shipped";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { headBox, manPose } from "../src/scenes/sal/puppet/api";
import { trunkAtRest } from "../src/scenes/sal/puppet/pose";
import { faceAt } from "../src/faces/face";
import { captionSize } from "../src/ui/cards";
import { boxOfPlacement, eyesView, overlaps, placeCaption, rectOfBox } from "../src/ui/placer";
import { placeOf, TABLE } from "../src/scenes/table/layout";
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
    // Pass 19 Step 1 head (efec0f75): builtTip [0.1536, 1.1572, -0.6073] is 0.190 m from stand-in fallback0.
    expect(dist3(builtTip, fallback0)).toBeGreaterThan(0.15);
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

    // Default with BUILT_FILES_ON_MAIN === true uses places.json head centre (+ pose offset) & tight halfSize
    expect(BUILT_FILES_ON_MAIN).toBe(true);
    const builtBox = headBox(world, "Sal");
    const builtHalfX = (builtBox.max[0] - builtBox.min[0]) / 2;
    const builtHalfY = (builtBox.max[1] - builtBox.min[1]) / 2;
    const builtHalfZ = (builtBox.max[2] - builtBox.min[2]) / 2;
    const restHead = trunkAtRest(SAL, config).head;
    expect(builtHalfX).toBeCloseTo(salPlaces.head.halfSize[0]!, 4);
    expect(builtHalfY).toBeCloseTo(salPlaces.head.halfSize[1]!, 4);
    expect(builtHalfZ).toBeCloseTo(salPlaces.head.halfSize[2]!, 4);
    expect(builtHalfY).toBeGreaterThan(standInR);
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

      // Live built cigar tip at rest matches places.json to <1 mm (and is clearly distinct from static stand-in start)
      const tipAtRest = builtCigarTip();
      expect(tipAtRest).not.toBeNull();
      expect(dist3(tipAtRest!, salPlaces.cigarTip)).toBeLessThan(0.001);
      // Pass 19 Step 1 head (efec0f75): builtTip is 0.190 m from stand-in fallback0.
      expect(dist3(tipAtRest!, look.smoke.thread.starts[0]!)).toBeGreaterThan(0.15);

      // Moving Sal's head via drawer.draw moves builtCigarTip() live
      drawer.draw(world, frame(0));
      const tipLive = builtCigarTip()!;
      expect(dist3(tipLive, tipAtRest!)).toBeGreaterThan(0.05);

      // Smoke thread 0 receives the live built cigar tip
      const smoke = buildSmoke(new THREE.Group(), "film", [0, 1.53, 0], [1.2, 2.0, -1.9], tipAtRest);
      smoke.set(lightsNow, frame(0), config.clock.tickHz, tipLive);
      expect(dist3(readStart(smoke, 0), tipLive)).toBeLessThan(1e-5);

      // Scale head root to 1.55 (Call 217 / 57d54b77; Pass 24 body clips key sal_head_mount.scale = 1) and verify BOTH smoke tip & headBox follow
      man.head.root.scale.setScalar(1.55);
      const scaled = placesOf(man, { body: "test-155", head: "test-155" });
      const localTip = cigarTipOf(man.head)!;
      const tip155 = cigarTipNow(man.head, localTip);
      smoke.set(lightsNow, frame(10), config.clock.tickHz, tip155);
      expect(dist3(readStart(smoke, 0), tip155)).toBeLessThan(1e-5);
      expect(scaled.head.radiusM).toBeGreaterThan(salPlaces.head.radiusM * 1.2);

      // Build headBox for the 1.55x head and verify every skin vertex (shifted to the same pose offset as headBox) is inside it
      const box155 = headBox(world, "Sal", config, { Sal: scaled.head });
      const poseOff = manPose(world, "Sal").head.map((n, i) => n - trunkAtRest(SAL, config).head[i]!);
      const skin = man.head.skins[0]!.mesh;
      const skirtBelowY = headSkirtBelowY(skin);
      man.root.updateWorldMatrix(true, true);
      const v = new THREE.Vector3();
      let outside = 0;
      let excludedSkirt = 0;
      for (let i = 0; i < skin.geometry.attributes.position!.count; i++) {
        skin.getVertexPosition(i, v);
        if (v.y < skirtBelowY) {
          excludedSkirt++;
          continue;
        }
        v.applyMatrix4(skin.matrixWorld);
        const vx = v.x + poseOff[0]!;
        const vy = v.y + poseOff[1]!;
        const vz = v.z + poseOff[2]!;
        if (
          vx < box155.min[0] - 1e-3 || vx > box155.max[0] + 1e-3 ||
          vy < box155.min[1] - 1e-3 || vy > box155.max[1] + 1e-3 ||
          vz < box155.min[2] - 1e-3 || vz > box155.max[2] + 1e-3
        ) outside++;
      }
      expect(excludedSkirt).toBe(75);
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

  it("B1471 (3): Sal film head skin leaves out exactly 75 neck-skirt vertices under headSkirtBelowY", async () => {
    const prevBody = process.env.FACES_BODY_DIR;
    const prevHead = process.env.FACES_HEAD_DIR;
    process.env.FACES_BODY_DIR = "public/assets/men";
    process.env.FACES_HEAD_DIR = "public/assets/men";
    try {
      const man = await joinFromDisk("film");
      const skin = man.head.skins[0]!.mesh;
      const skirtBelowY = headSkirtBelowY(skin);
      const pos = skin.geometry.attributes.position!;
      const v = new THREE.Vector3();
      let excludedSkirt = 0;
      let includedHead = 0;
      for (let i = 0; i < pos.count; i++) {
        skin.getVertexPosition(i, v);
        if (v.y < skirtBelowY) excludedSkirt++;
        else includedHead++;
      }
      expect(excludedSkirt).toBe(75);
      expect(includedHead).toBe(pos.count - 75);
    } finally {
      if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
      else process.env.FACES_BODY_DIR = prevBody;
      if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
      else process.env.FACES_HEAD_DIR = prevHead;
    }
  });

  it("Call 251: smoke uses unscaled lamp strength under Join 37 liveScale, goes dark at lamp_out, and applies tone/colorspace chunks", () => {
    const smoke = buildSmoke(new THREE.Group(), "rough", [0, 1.53, 0], [1.2, 2.0, -1.9]);
    const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
    const sheets = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
    const uniforms = (threads.material as unknown as { uniforms: { uLamp: { value: THREE.Color } } }).uniforms;

    // Lamp on: smoke reads unscaled lamp group strength (baked * candelaPerBaked * smoke.light.lamp), NOT liveScale (0.43)
    smoke.set(lightsNow, frame(120), config.clock.tickHz);
    const expectedScalar = look.lightGroups.lamp.baked * look.lightGroups.lamp.candelaPerBaked * look.smoke.light.lamp;
    const expectedColour = new THREE.Color(look.lightGroups.lamp.colour).multiplyScalar(expectedScalar);
    expect(uniforms.uLamp.value.r).toBeCloseTo(expectedColour.r, 5);
    expect(uniforms.uLamp.value.g).toBeCloseTo(expectedColour.g, 5);
    expect(uniforms.uLamp.value.b).toBeCloseTo(expectedColour.b, 5);

    // Lamp out: uLamp goes to 0 cleanly
    smoke.set({ ...lightsNow, lamp: 0 }, frame(121), config.clock.tickHz);
    expect(uniforms.uLamp.value.r).toBe(0);
    expect(uniforms.uLamp.value.g).toBe(0);
    expect(uniforms.uLamp.value.b).toBe(0);

    // Both smoke materials include tone-mapping and colorspace chunks so rough and film apply the G3 grade consistently
    for (const mesh of [sheets, threads]) {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
      mat.onBeforeCompile(shader as never, null as never);
      expect(shader.fragmentShader, mesh.name).toContain("#include <tonemapping_fragment>");
      expect(shader.fragmentShader, mesh.name).toContain("#include <colorspace_fragment>");
    }
  });

  it("Call 251: builtCigarTip tracks rest, head-turn, talk, and laugh on both film and rough tiers, and 1.55x head + cigar clear captions", async () => {
    const prevBody = process.env.FACES_BODY_DIR;
    const prevHead = process.env.FACES_HEAD_DIR;
    process.env.FACES_BODY_DIR = "public/assets/men";
    process.env.FACES_HEAD_DIR = "public/assets/men";
    const ashtray1 = look.smoke.thread.starts[1]!;
    try {
      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);
        expect(builtState().drawn).toBe("built");
        const man = builtState().man!;
        const world = emptyWorld(config, 2);
        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        // Rest
        man.drawAt(world, 0, { face: still });
        const tipRest = builtCigarTip()!;
        expect(dist3(tipRest, salPlaces.cigarTip)).toBeLessThan(0.001);

        // Head turn left & right (Pass 19 Step 1 head efec0f75 cigar lever arm yields ~0.061 m X shift at yaw +/-0.4)
        const turnL = structuredClone(still);
        turnL.head = { yaw: 0.4, pitch: 0.05, roll: 0 };
        man.drawAt(world, 0, { face: turnL });
        const tipTurnL = builtCigarTip()!;
        expect(tipTurnL[0] - tipRest[0]).toBeGreaterThan(0.05);

        const turnR = structuredClone(still);
        turnR.head = { yaw: -0.4, pitch: -0.05, roll: 0 };
        man.drawAt(world, 0, { face: turnR });
        const tipTurnR = builtCigarTip()!;
        expect(tipRest[0] - tipTurnR[0]).toBeGreaterThan(0.05);

        // Talk (jaw open + mouth funnel)
        const talkFace = structuredClone(still);
        talkFace.shapes = { ...talkFace.shapes, jawOpen: 0.6, mouthFunnel: 0.3 };
        man.drawAt(world, 0, { face: talkFace });
        const tipTalk = builtCigarTip()!;
        expect(dist3(tipTalk, tipRest)).toBeGreaterThan(0.005);

        // Laugh (action = "laugh", mid-action)
        const wLaugh = emptyWorld(config, 2);
        wLaugh.men.Sal.action = "laugh";
        wLaugh.men.Sal.variant = 0;
        wLaugh.men.Sal.actionSince = 0;
        wLaugh.men.Sal.actionUntil = 96;
        wLaugh.tick = 32;
        const laughFace = structuredClone(still);
        laughFace.shapes = { ...laughFace.shapes, jawOpen: 0.85, mouthSmileLeft: 0.8, mouthSmileRight: 0.8 };
        man.drawAt(wLaugh, 32, { face: laughFace });
        const tipLaugh = builtCigarTip()!;
        expect(dist3(tipLaugh, tipRest)).toBeGreaterThan(0.1);

        // Smoke thread 0 tracks every pose live on this tier while ashtray thread 1 stays fixed
        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], tipRest);
        for (const [k, tip] of [tipRest, tipTurnL, tipTurnR, tipTalk, tipLaugh].entries()) {
          smoke.set(lightsNow, frame(100 + k), config.clock.tickHz, tip);
          expect(dist3(readStart(smoke, 0), tip), `${tier} pose ${k}`).toBeLessThan(1e-5);
          expect(dist3(readStart(smoke, 1), ashtray1), `${tier} ashtray ${k}`).toBeLessThan(1e-5);
        }

        // Caption clearance for 1.55x head + cigar across rest, talk, and laugh
        if (tier === "film") {
          man.head.root.scale.setScalar(1.55);
          const scaled = placesOf(man, { body: "test-155", head: "test-155" });
          const view = eyesView(world.hands.head, config);
          for (const [label, wTest, fTest] of [
            ["rest", world, still],
            ["talk", world, talkFace],
            ["laugh", wLaugh, laughFace],
          ] as const) {
            man.drawAt(wTest, wTest.tick, { face: fTest });
            const box = headBox(wTest, "Sal", config, { Sal: scaled.head });
            const tipNow = builtCigarTip()!;
            const cigarBox = {
              min: [tipNow[0] - 0.02, tipNow[1] - 0.02, tipNow[2] - 0.02] as [number, number, number],
              max: [tipNow[0] + 0.02, tipNow[1] + 0.02, tipNow[2] + 0.02] as [number, number, number],
            };
            const placed = placeCaption(
              {
                view,
                speaker: box,
                faces: [box, headBox(wTest, "Vince"), headBox(wTest, "Donnie")],
                cards: null,
                ...captionSize(["Five-card draw, that's two hundred in"], config),
              },
              config,
            );
            expect(placed.forced, `1.55x ${label} forced`).toBe(false);
            const capRect = rectOfBox(view, boxOfPlacement(placed))!;
            const headRect = rectOfBox(view, box)!;
            const cigarRect = rectOfBox(view, cigarBox)!;
            expect(overlaps(capRect, headRect), `1.55x ${label} head overlap`).toBe(false);
            expect(overlaps(capRect, cigarRect), `1.55x ${label} cigar overlap`).toBe(false);
          }
        }
      }
    } finally {
      if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
      else process.env.FACES_BODY_DIR = prevBody;
      if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
      else process.env.FACES_HEAD_DIR = prevHead;
    }
  });

  it("Call 251 / B441 #3: absent built Sal fails loudly, leaves cigarTip null and smoke on fallback start", async () => {
    const root = new THREE.Group();
    await expect(
      builtSal({
        files: { body: "missing-body", head: "missing-head" },
        load: async () => {
          throw new Error("built files absent");
        },
        standIn: () => ({ draw() {} }),
      })(SAL, { tier: "rough", root } as never, { config } as never),
    ).rejects.toThrow(/built files absent/);

    expect(builtState().drawn).toBe("not built yet");
    expect(builtCigarTip()).toBeNull();

    const fallback0 = look.smoke.thread.starts[0]!;
    const ashtray1 = look.smoke.thread.starts[1]!;
    const smoke = buildSmoke(new THREE.Group(), "rough", [0, 1.53, 0], [1.2, 2.0, -1.9], [0.1, 1.2, -0.5]);
    smoke.set(lightsNow, frame(50), config.clock.tickHz, builtCigarTip());
    expect(dist3(readStart(smoke, 0), fallback0)).toBeLessThan(1e-5);
    expect(dist3(readStart(smoke, 1), ashtray1)).toBeLessThan(1e-5);

    const world = emptyWorld(config, 2);
    const pose = manPose(world, "Sal");
    const box = headBox(world, "Sal");
    expect((box.max[1] - box.min[1]) / 2).toBeCloseTo(pose.headRadius * 1.2, 6);
  });

  it("Call 251: thread 0 drifts positive-X clear of Sal's eye while anchored at up=0, and thread 1 starts cleanly in the ashtray", () => {
    const builtTip = salPlaces.cigarTip as [number, number, number];
    const smoke = buildSmoke(new THREE.Group(), "film", [0, 1.53, 0], [1.2, 2.0, -1.9], builtTip);
    const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
    const driftAttr = threads.geometry.getAttribute("aDrift") as THREE.InstancedBufferAttribute;
    expect(driftAttr).toBeDefined();
    // Thread 0 drifts gently viewer-right (+X) so it curls past Sal's temple without crossing his eye
    expect(driftAttr.getX(0)).toBeGreaterThan(0.15);
    expect(dist3(readStart(smoke, 0), builtTip)).toBeLessThan(1e-5);

    // Vertex shader uses aDrift scaled by driftGrow (0 at up=0 so thread 0 stays anchored at builtCigarTip)
    const mat = threads.material as THREE.MeshBasicMaterial;
    const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
    mat.onBeforeCompile(shader as never, null as never);
    expect(shader.vertexShader).toContain("attribute vec2 aDrift;");
    expect(shader.vertexShader).toContain("vec2 drift = aDrift * driftGrow;");

    // Thread 1 starts right in the ashtray bowl on the left of the table (no floating start)
    const ashtray = placeOf("ashtray");
    const start1 = readStart(smoke, 1);
    expect(Math.hypot(start1[0] - ashtray.at[0], start1[2] - ashtray.at[1])).toBeLessThan(0.02);
    expect(start1[1]).toBeGreaterThanOrEqual(TABLE.feltY);
    expect(start1[1]).toBeLessThanOrEqual(TABLE.feltY + 0.035);
  });
});
