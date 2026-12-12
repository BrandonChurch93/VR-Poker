import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { sound as pageSound } from "../../src/sound";
import { headDrawnAt } from "../../src/scenes/sal/built/headdrawn";
import { joinFromDisk, lineOnDisk } from "../../src/scenes/sal/built/testing";
import { faceAt } from "../../src/faces/face";
import { HEAD_NUMBERS_STATED, lookAtTick } from "../../src/faces/live";
import type { Face, Seat } from "../../src/faces/types";

const DEG = 180 / Math.PI;
const SEAT_EYE: [number, number, number] = [0, 1.29, 0.9];

const qTurn = (q: readonly [number, number, number, number], v: readonly [number, number, number]): [number, number, number] => {
  const [qx, qy, qz, qw] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
};

const downPitchDegOfQ = (q: readonly [number, number, number, number]): number => {
  const f = qTurn(q, [0, 0, 1]);
  return Math.atan2(-f[1], Math.hypot(f[0], f[2])) * DEG;
};

// Exact same sal_head_mount read as pipeline/faces/render_b7032_sal_rough.mjs:115-126
const readMountDownPitchDeg = (root: THREE.Object3D): number => {
  root.updateMatrixWorld(true);
  const mount = root.getObjectByName("sal_head_mount");
  if (!mount) throw new Error("sal_head_mount not found");
  const m = mount.matrixWorld.elements;
  let fx = m[8]!, fy = m[9]!, fz = m[10]!;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  const toSeat = [SEAT_EYE[0] - m[12]!, SEAT_EYE[1] - m[13]!, SEAT_EYE[2] - m[14]!];
  if (fx * toSeat[0]! + fy * toSeat[1]! + fz * toSeat[2]! < 0) {
    fx = -fx; fy = -fy; fz = -fz;
  }
  return Math.atan2(-fy, Math.hypot(fx, fz)) * DEG;
};

const main = async () => {
  const t0 = Date.now();
  const manifestBytes = readFileSync(resolve(process.cwd(), "public/audio/manifest.json"));
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.endsWith("audio/manifest.json")) {
      return new Response(manifestBytes, { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;
  const loaded = await pageSound.prepareList();
  globalThis.fetch = origFetch;
  if (!loaded) throw new Error("manifest did not load");

  const played = startNight({ preset: "night.later", seed: 1987, mode: "capture", autoplay: true, captions: false });
  const TARGET = 12024;
  while (played.engine.world.tick < TARGET) played.engine.step(1);

  const w = played.engine.world as World;
  const wm = w.men.Sal;
  const perfD1 = lineOnDisk(wm.lineId ?? "D1.r01");

  // Uncapped base world view for faceAt (at cut+16t base's 16-tick laugh tail has ease=0)
  const wBaseFace = {
    ...w,
    men: {
      ...w.men,
      Sal: { ...w.men.Sal, cut: false, cutOf: undefined, beforesLong: [] },
    },
  } as unknown as World;

  // 1. headsteps.json (b7061 reference)
  const bareHs = headDrawnAt(w, TARGET, config, { turn: [0, 0, 0, 0, 0, 0], stepped: true });
  const hsBodyDownDeg = downPitchDegOfQ(bareHs.q);
  const hsFwd = qTurn(bareHs.q, [0, 0, 1]);
  const hsUp = qTurn(bareHs.q, [0, 1, 0]);
  const hsSeatMid: Seat = { eyes: [bareHs.p[0], bareHs.p[1], bareHs.p[2]], forward: hsFwd, up: hsUp };
  const lookHsMid = lookAtTick(w, "Sal", TARGET, config, hsSeatMid, HEAD_NUMBERS_STATED);
  const b7061BaseDeg = downPitchDegOfQ(
    headDrawnAt(w, TARGET, config, { turn: [0, lookHsMid.head.pitch, 0, 0, 0, 0], stepped: true }).q,
  );

  // 2. Live rough body + head files loaded from disk via joinFromDisk("rough") (no browser)
  const built = await joinFromDisk("rough", { stepped: true });
  // Zero face to read pure posed rough body + rough eye midpoint
  const shownTrial = built.drawAt(w, TARGET);
  const trialMountDeg = readMountDownPitchDeg(built.root);
  const zeroFace: Face = {
    ...shownTrial.face,
    head: { yaw: 0, pitch: 0, roll: 0 },
    shoulders: { yaw: 0 },
    breath: { chest: 0, depth: 0 },
  };
  built.drawAt(w, TARGET, { face: zeroFace });
  const roughBodyDownDeg = readMountDownPitchDeg(built.root);

  // Extract rough seat (eye midpoint & posed forward/up) directly from built.root
  built.root.updateMatrixWorld(true);
  const mount = built.root.getObjectByName("sal_head_mount")!;
  const m = mount.matrixWorld.elements;
  const roughFwd: [number, number, number] = [m[8]!, m[9]!, m[10]!];
  const fl = Math.hypot(roughFwd[0], roughFwd[1], roughFwd[2]) || 1;
  roughFwd[0] /= fl; roughFwd[1] /= fl; roughFwd[2] /= fl;
  const roughUp: [number, number, number] = [m[4]!, m[5]!, m[6]!];
  const ul = Math.hypot(roughUp[0], roughUp[1], roughUp[2]) || 1;
  roughUp[0] /= ul; roughUp[1] /= ul; roughUp[2] /= ul;
  const eyeL = built.head.eyes.left;
  const eyeR = built.head.eyes.right;
  const pL = new THREE.Vector3();
  const pR = new THREE.Vector3();
  const roughEyesV = new THREE.Vector3();
  if (eyeL && eyeR) {
    eyeL.getWorldPosition(pL);
    eyeR.getWorldPosition(pR);
    roughEyesV.copy(pL).add(pR).multiplyScalar(0.5);
  } else {
    built.head.root.getWorldPosition(roughEyesV);
  }
  const roughSeat: Seat = {
    eyes: [roughEyesV.x, roughEyesV.y, roughEyesV.z],
    forward: roughFwd,
    up: roughUp,
    eyeHalfM: eyeL && eyeR ? pL.distanceTo(pR) / 2 : undefined,
  };

  // 3. Step-by-step decomposition on roughSeat (all uncapped base)
  const faceNoLineNoAdds = faceAt({
    man: "Sal",
    world: wBaseFace,
    tick: TARGET,
    config,
    performance: null,
    lastPerformance: null,
    seat: roughSeat,
    stepped: true,
    head: built.head.numbers,
  });
  const lookRoughOnly = lookAtTick(wBaseFace, "Sal", TARGET, config, roughSeat, built.head.numbers);
  const faceLookRoughOnly: Face = {
    ...faceNoLineNoAdds,
    head: { yaw: faceNoLineNoAdds.head.yaw, pitch: lookRoughOnly.head.pitch, roll: faceNoLineNoAdds.head.roll },
  };
  built.drawAt(w, TARGET, { face: faceLookRoughOnly });
  const roughBaseLookOnlyDeg = readMountDownPitchDeg(built.root);

  built.drawAt(w, TARGET, { face: faceNoLineNoAdds });
  const roughBaseNoLineDeg = readMountDownPitchDeg(built.root);

  const faceWithD1 = faceAt({
    man: "Sal",
    world: wBaseFace,
    tick: TARGET,
    config,
    performance: perfD1,
    lastPerformance: null,
    seat: roughSeat,
    stepped: true,
    head: built.head.numbers,
  });
  built.drawAt(w, TARGET, { face: faceWithD1 });
  const roughBaseWithD1Deg = readMountDownPitchDeg(built.root);

  // Also check D1.r01 accent directly on hsSeatMid
  const faceHsNoLine = faceAt({
    man: "Sal",
    world: wBaseFace,
    tick: TARGET,
    config,
    performance: null,
    lastPerformance: null,
    seat: hsSeatMid,
    stepped: true,
    head: built.head.numbers,
  });
  const faceHsWithD1 = faceAt({
    man: "Sal",
    world: wBaseFace,
    tick: TARGET,
    config,
    performance: perfD1,
    lastPerformance: null,
    seat: hsSeatMid,
    stepped: true,
    head: built.head.numbers,
  });

  const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
  const out = {
    tick: TARGET,
    lineId: wm.lineId,
    lineSince: wm.lineSince,
    d1Accents: perfD1?.accents ?? [],
    // Anchor values
    b7061BaseDeg: Number(b7061BaseDeg.toFixed(4)),
    pageBaseB7032Deg: 9.22,
    gapToSplitDeg: Number((9.22 - b7061BaseDeg).toFixed(4)),
    // Body & eyes comparison (headsteps.json vs sal-body.rough.glb)
    hsBodyDownDeg: Number(hsBodyDownDeg.toFixed(4)),
    roughBodyDownDeg: Number(roughBodyDownDeg.toFixed(4)),
    bodyPoseDiffDeg: Number((roughBodyDownDeg - hsBodyDownDeg).toFixed(4)),
    hsMidPos: bareHs.p.map((v) => Number(v.toFixed(4))),
    roughEyesPos: roughSeat.eyes.map((v) => Number(v.toFixed(4))),
    // Sequential waterfall from b7061BaseDeg (8.3417) -> roughBaseWithD1Deg (~9.22)
    step1_roughSeatAndBodyDeg: Number(roughBaseLookOnlyDeg.toFixed(4)),
    delta1_roughBodyAndEyesDeg: Number((roughBaseLookOnlyDeg - b7061BaseDeg).toFixed(4)),
    step2_plusAddsAtDeg: Number(roughBaseNoLineDeg.toFixed(4)),
    delta2_addsAtDeg: Number((roughBaseNoLineDeg - roughBaseLookOnlyDeg).toFixed(4)),
    step3_plusD1AccentDeg: Number(roughBaseWithD1Deg.toFixed(4)),
    delta3_d1AccentDeg: Number((roughBaseWithD1Deg - roughBaseNoLineDeg).toFixed(4)),
    residualVsPageB7032Deg: Number((9.22 - roughBaseWithD1Deg).toFixed(4)),
    // Cross-check D1.r01 accent directly in faceAt head.pitch
    d1FacePitchDeltaOnHsDeg: Number(((faceHsWithD1.head.pitch - faceHsNoLine.head.pitch) * DEG).toFixed(4)),
    d1FacePitchDeltaOnRoughDeg: Number(((faceWithD1.head.pitch - faceNoLineNoAdds.head.pitch) * DEG).toFixed(4)),
    trialMountDeg: Number(trialMountDeg.toFixed(4)),
    elapsed_s,
  };
  console.log(JSON.stringify(out, null, 2));
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
