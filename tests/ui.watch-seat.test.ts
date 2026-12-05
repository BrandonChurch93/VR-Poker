// B569: One watch, one strap.
// The words' watch draws case, dial, hands and crown only (no strap), seated at the hands' named
// watchSeat(world.hands.left.wrist), sized so the case's lugs meet WATCH_SEAT.strapWidthMm (17.5 mm)
// and the case diameter matches WATCH_SEAT.caseDiameterMm (31.6 mm).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { watchPose } from "../src/hands/poses";
import { WATCH_SEAT, watchSeat } from "../src/hands/watch-seat";
import { helpOnWrist } from "../src/ui/help";
import { RoughLitWordsBatch } from "../src/ui/roughbatch";
import { buildWatch3D } from "../src/ui/watch3d";

const makeCtx = () => ({
  config,
  clock: { tick: 10, tickHz: config.clock.tickHz, dt: 1 / config.clock.tickHz },
  rng: () => 0.5,
});

const makeStage = (tier: "film" | "rough") => ({
  tier,
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(),
  renderer: null as unknown as THREE.WebGLRenderer,
  lights: {} as never,
});

describe("B569 + B594 (2): words' watch has no strap, seats on hands' WATCH_SEAT, and matches dialAboveSeatMm / topAboveSeatMm", () => {
  it("places the film watch at watchSeat(left.wrist) with zero strap meshes, lugs meeting strapWidthMm, and dial/top at WATCH_SEAT heights", () => {
    const stage = makeStage("film");
    const ctx = makeCtx();
    const watch = buildWatch3D(stage as never, ctx as never);

    const eye: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const wp = watchPose(config, eye);
    const world = {
      hands: { left: { wrist: { p: wp.p, q: wp.q } } },
      ui: { watchUp: true, helpOpen: false },
    };

    watch.draw(world as never, { tick: 60, time: 1, dt: 1 / 60 } as never);
    watch.group.updateMatrixWorld(true);

    // 1. Positioned at watchSeat(left.wrist) within 0.1 mm
    const seat = watchSeat(world.hands.left.wrist, config);
    const wantPos = new THREE.Vector3(...seat.p);
    expect(watch.group.position.distanceTo(wantPos) * 1000, "watch position vs watchSeat, mm").toBeLessThan(0.1);

    // 2. Oriented with watchSeat.q * onWrist within 0.1 deg
    const axes = helpOnWrist(config);
    const onWrist = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(...axes.right),
        new THREE.Vector3(...axes.up),
        new THREE.Vector3(...axes.facing),
      ),
    );
    const wantQ = new THREE.Quaternion(...seat.q).multiply(onWrist);
    const angleDeg = (watch.group.quaternion.angleTo(wantQ) * 180) / Math.PI;
    expect(angleDeg, "watch orientation vs watchSeat.q * onWrist, deg").toBeLessThan(0.1);

    // 3. Zero strap meshes, case back on strap outer face (z >= -0.3 mm), and top <= topAboveSeatMm + 0.3 mm
    const meshes: THREE.Mesh[] = [];
    watch.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    expect(meshes.length).toBeGreaterThanOrEqual(6);
    let maxTopMm = -Infinity;
    for (const m of meshes) {
      expect(/strap|keeper/i.test(m.name), `unexpected strap mesh ${m.name}`).toBe(false);
      m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox!.clone().applyMatrix4(m.matrix);
      expect(Math.max(Math.abs(bb.min.y), Math.abs(bb.max.y)) * 1000, `${m.name || "mesh"} |y| extent <= acrossLugs/2 + 2mm`).toBeLessThanOrEqual(
        WATCH_SEAT.acrossLugsMm / 2 + 2.0,
      );
      expect(bb.min.z * 1000, `${m.name || "mesh"} min z >= -0.3 mm`).toBeGreaterThanOrEqual(-0.3);
      maxTopMm = Math.max(maxTopMm, bb.max.z * 1000);
    }
    expect(maxTopMm, `watch top above seat ${maxTopMm.toFixed(2)} mm vs topAboveSeatMm ${WATCH_SEAT.topAboveSeatMm}`).toBeLessThanOrEqual(
      WATCH_SEAT.topAboveSeatMm + 0.3,
    );

    // 4. Dial diameter matches WATCH_SEAT.dialDiameterMm within 1 mm and dial Z matches dialAboveSeatMm within 0.3 mm
    const dial = watch.group.getObjectByName("ui.watch.dial") as THREE.Mesh;
    expect(dial).toBeTruthy();
    dial.geometry.computeBoundingBox();
    const dialW = (dial.geometry.boundingBox!.max.x - dial.geometry.boundingBox!.min.x) * 1000;
    expect(Math.abs(dialW - WATCH_SEAT.dialDiameterMm), "dial diameter vs WATCH_SEAT, mm").toBeLessThan(1.0);
    expect(
      Math.abs(dial.position.z * 1000 - WATCH_SEAT.dialAboveSeatMm),
      `dial height above seat ${(dial.position.z * 1000).toFixed(2)} mm vs dialAboveSeatMm ${WATCH_SEAT.dialAboveSeatMm}`,
    ).toBeLessThan(0.3);

    // 5. Four lugs' inner span along watch-local x matches WATCH_SEAT.strapWidthMm within 0.5 mm
    const lugs = meshes.filter((m) => m.name === "ui.watch.lug");
    expect(lugs.length, "four named lug meshes").toBe(4);
    const leftInnerX = Math.max(
      ...lugs
        .filter((l) => l.position.x < 0)
        .map((l) => {
          l.geometry.computeBoundingBox();
          return l.geometry.boundingBox!.clone().applyMatrix4(l.matrix).max.x;
        }),
    );
    const rightInnerX = Math.min(
      ...lugs
        .filter((l) => l.position.x > 0)
        .map((l) => {
          l.geometry.computeBoundingBox();
          return l.geometry.boundingBox!.clone().applyMatrix4(l.matrix).min.x;
        }),
    );
    const innerSpanMm = (rightInnerX - leftInnerX) * 1000;
    expect(Math.abs(innerSpanMm - WATCH_SEAT.strapWidthMm), `lug inner span ${innerSpanMm.toFixed(2)} mm vs strapWidthMm ${WATCH_SEAT.strapWidthMm}`).toBeLessThan(
      0.5,
    );
  });

  it("keeps the rough-tier watch batch strap-free and within WATCH_SEAT bounds", () => {
    const batch = new RoughLitWordsBatch();
    const id = new THREE.Matrix4().identity();
    batch.update({
      watchVisible: true,
      watchMatrixWorld: id,
      dialSecond: 0,
      helpVisible: false,
      helpMatrixWorld: id,
      helpTabMatrixWorld: id,
      helpKey: null,
      helpPixels: null,
    });
    const pos = batch.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const count = batch.mesh.geometry.drawRange.count;
    expect(count, "rough watch draws triangles").toBeGreaterThan(30);
    const idx = batch.mesh.geometry.getIndex()!;
    let minZ = Infinity;
    let maxZ = -Infinity;
    let maxAbsY = 0;
    for (let i = 0; i < count; i++) {
      const vi = idx.getX(i);
      const y = pos.getY(vi);
      const z = pos.getZ(vi);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
      maxAbsY = Math.max(maxAbsY, Math.abs(y));
    }
    expect(maxAbsY * 1000, "rough watch |y| <= acrossLugs/2 + 2 mm (no strap)").toBeLessThanOrEqual(WATCH_SEAT.acrossLugsMm / 2 + 2.0);
    expect(minZ * 1000, "rough watch min z >= -0.3 mm").toBeGreaterThanOrEqual(-0.3);
    expect(maxZ * 1000, "rough watch max z <= topAboveSeatMm + 0.3 mm").toBeLessThanOrEqual(WATCH_SEAT.topAboveSeatMm + 0.3);
    batch.dispose();
  });
});
