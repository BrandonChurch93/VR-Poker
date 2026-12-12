import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { sound as pageSound } from "../../src/sound";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk, lineOnDisk } from "../../src/scenes/sal/built/testing";
import { faceAt } from "../../src/faces/face";
import { lookAtTick } from "../../src/faces/live";
import type { Face, Seat } from "../../src/faces/types";

const DEG = 180 / Math.PI;
const SEAT_EYE: [number, number, number] = [0, 1.29, 0.9];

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

  const wBaseFace = {
    ...w,
    men: {
      ...w.men,
      Sal: { ...w.men.Sal, cut: false, cutOf: undefined, beforesLong: [] },
    },
  } as unknown as World;

  const built = await joinFromDisk("rough", { stepped: true });
  // Place Sal at his table seat exactly as the live page does.
  seatSal(built, config);

  const shownTrial = built.drawAt(w, TARGET);
  const seatedTrialMountDeg = readMountDownPitchDeg(built.root);

  const zeroFace: Face = {
    ...shownTrial.face,
    head: { yaw: 0, pitch: 0, roll: 0 },
    shoulders: { yaw: 0 },
    breath: { chest: 0, depth: 0 },
  };
  built.drawAt(w, TARGET, { face: zeroFace });
  const seatedBodyDownDeg = readMountDownPitchDeg(built.root);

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
  const seatedSeat: Seat = {
    eyes: [roughEyesV.x, roughEyesV.y, roughEyesV.z],
    forward: roughFwd,
    up: roughUp,
    eyeHalfM: eyeL && eyeR ? pL.distanceTo(pR) / 2 : undefined,
  };

  const lookSeated = lookAtTick(wBaseFace, "Sal", TARGET, config, seatedSeat, built.head.numbers);
  const faceBaseWithD1 = faceAt({
    man: "Sal",
    world: wBaseFace,
    tick: TARGET,
    config,
    performance: perfD1,
    lastPerformance: null,
    seat: seatedSeat,
    stepped: true,
    head: built.head.numbers,
  });
  built.drawAt(w, TARGET, { face: faceBaseWithD1 });
  const seatedRoughBaseDeg = readMountDownPitchDeg(built.root);

  const b7061BaseDeg = 8.3417;
  const pageBaseB7032Deg = 9.22;
  const eyePlaceShareDeg = seatedRoughBaseDeg - b7061BaseDeg;
  const diffVsPageDeg = seatedRoughBaseDeg - pageBaseB7032Deg;
  const withinTolerance = Math.abs(diffVsPageDeg) <= 0.05;

  const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
  const out = {
    tick: TARGET,
    seatedEyesPos: seatedSeat.eyes.map((v) => Number(v.toFixed(4))),
    seatedBodyDownDeg: Number(seatedBodyDownDeg.toFixed(4)),
    seatedLookPitchDeg: Number((lookSeated.head.pitch * DEG).toFixed(4)),
    seatedRoughBaseDeg: Number(seatedRoughBaseDeg.toFixed(4)),
    b7061BaseDeg,
    pageBaseB7032Deg,
    eyePlaceShareDeg: Number(eyePlaceShareDeg.toFixed(4)),
    diffVsPageDeg: Number(diffVsPageDeg.toFixed(4)),
    toleranceDeg: 0.05,
    withinTolerance,
    seatedTrialMountDeg: Number(seatedTrialMountDeg.toFixed(4)),
    elapsed_s,
  };
  console.log(JSON.stringify(out, null, 2));
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
