// B2031 (5): When Vince, Donnie, or Sal looks at his cards, the two eyes' gaze lines must converge
// at the cards' distance rather than crossing ~150-215 mm short of the cards from horizontal-only toe-in.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { joinSal, seatSal } from "../src/scenes/sal/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

const rayMeet = (p1: THREE.Vector3, d1: THREE.Vector3, p2: THREE.Vector3, d2: THREE.Vector3) => {
  const w0 = p1.clone().sub(p2);
  const a = d1.dot(d1);
  const b = d1.dot(d2);
  const c = d2.dot(d2);
  const d = d1.dot(w0);
  const e = d2.dot(w0);
  const denom = a * c - b * b;
  const s = Math.abs(denom) > 1e-12 ? (b * e - c * d) / denom : 0;
  const t = Math.abs(denom) > 1e-12 ? (a * e - b * d) / denom : 0;
  const q1 = p1.clone().addScaledVector(d1, s);
  const q2 = p2.clone().addScaledVector(d2, t);
  return { mid: q1.clone().add(q2).multiplyScalar(0.5), sep: q1.distanceTo(q2), s, t };
};

const measureCardEyeConvergence = async (
  man: "Vince" | "Donnie" | "Sal",
  preset: "hand.deal" | "night.first",
  targetTick: number,
) => {
  const held = new Map<string, unknown>();
  const lines = {
    get: (id: string | null | undefined) => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return (held.get(id) ?? null) as never;
    },
  };
  const glbPath = (part: string): string =>
    repoPath("public", "assets", "men", `${man.toLowerCase()}-${part}.rough.glb`);

  const played = startNight({ preset, seed: 2, mode: "capture", autoplay: true });
  let w = played.engine.world as World;
  while (w.tick < targetTick) {
    played.engine.step(1);
    w = played.engine.world as World;
  }

  const b = await parseGlb(glbPath("body"));
  const h = await parseGlb(glbPath("head"));
  const head = headOf(man, "rough", h.scene);
  const drawn =
    man === "Donnie"
      ? joinDonnie({ config, body: b.scene, animations: b.animations, head, lines } as never)
      : man === "Vince"
        ? joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head, lines } as never)
        : joinSal({ config, body: b.scene, animations: b.animations, head, lines } as never);
  if (man === "Donnie") seatDonnie(drawn as never, config);
  else if (man === "Vince") seatVince(drawn as never, config);
  else seatSal(drawn as never, config);

  const res = drawn.drawAt(w, w.tick) as { face?: { eyes: { left: { yaw: number; pitch: number }; right: { yaw: number; pitch: number } }; head: { yaw: number; pitch: number } } };
  drawn.root.updateMatrixWorld(true);

  const eL = head.eyes.left!;
  const eR = head.eyes.right!;
  const pL = new THREE.Vector3();
  const pR = new THREE.Vector3();
  eL.getWorldPosition(pL);
  eR.getWorldPosition(pR);
  const eyeMid = pL.clone().add(pR).multiplyScalar(0.5);
  const qL = new THREE.Quaternion();
  const qR = new THREE.Quaternion();
  eL.getWorldQuaternion(qL);
  eR.getWorldQuaternion(qR);
  // Remove each eyeball's baked rest quaternion so the ball's forward in the head's own space is the gaze ray in world space.
  qL.multiply(head.eyeRest.left.clone().invert());
  qR.multiply(head.eyeRest.right.clone().invert());
  // B2174 (1): a ball that stands turned in its file (head.numbers.eyeOwnDegrees, src/faces/heads.own.json) looks down
  // its own forward, not the node's +z; a head with no entry keeps (0, 0, 1).
  const ownDeg = head.numbers.eyeOwnDegrees;
  const forwardOf = (a?: { yaw: number; pitch: number }) =>
    new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(((a?.pitch ?? 0) * Math.PI) / 180, ((a?.yaw ?? 0) * Math.PI) / 180, 0, "YXZ"));
  const dL = forwardOf(ownDeg?.left).applyQuaternion(qL).normalize();
  const dR = forwardOf(ownDeg?.right).applyQuaternion(qR).normalize();

  const lp = new THREE.Vector3(...(w.men[man].lookPoint as [number, number, number]));
  const m = rayMeet(pL, dL, pR, dR);

  const eyeDistMm = eyeMid.distanceTo(lp) * 1000;
  const meetFromEyesMm = eyeMid.distanceTo(m.mid) * 1000;
  const meetFromCardsMm = m.mid.distanceTo(lp) * 1000;
  const radToDeg = 180 / Math.PI;
  const yawLDeg = (res.face?.eyes.left.yaw ?? 0) * radToDeg;
  const yawRDeg = (res.face?.eyes.right.yaw ?? 0) * radToDeg;
  const pitchLDeg = (res.face?.eyes.left.pitch ?? 0) * radToDeg;

  console.log(
    `MEASURED B2031 (5) ${man} (tick ${targetTick}, lookAt=${w.men[man].lookAt}): ` +
      `IOD=${(pL.distanceTo(pR) * 1000).toFixed(1)}mm cardsDist=${eyeDistMm.toFixed(1)}mm ` +
      `meetFromEyes=${meetFromEyesMm.toFixed(1)}mm meetFromCards=${meetFromCardsMm.toFixed(1)}mm ` +
      `distErr=${(meetFromEyesMm - eyeDistMm).toFixed(1)}mm sep=${(m.sep * 1000).toFixed(2)}mm ` +
      `yawL=${yawLDeg.toFixed(2)} yawR=${yawRDeg.toFixed(2)} diff=${(yawRDeg - yawLDeg).toFixed(2)} pitch=${pitchLDeg.toFixed(2)}`,
  );

  return { eyeDistMm, meetFromEyesMm, meetFromCardsMm, sepMm: m.sep * 1000, yawLDeg, yawRDeg, pitchLDeg };
};

describe("B2031 (5): Vince, Donnie, and Sal eye convergence at their cards", () => {
  // B2177 (1) lengthened head ease for turns > 50 deg, so Vince's cards look (lookSince 4848) settles at tick 4904 (was 4880).
  it("Vince at his cards (hand.deal seed 2 tick 4904): two eyes' lines meet within 20 mm of cards' distance", async () => {
    const r = await measureCardEyeConvergence("Vince", "hand.deal", 4904);
    expect(Math.abs(r.meetFromEyesMm - r.eyeDistMm)).toBeLessThanOrEqual(20);
  });

  it("Donnie at his cards (hand.deal seed 2 tick 4520): two eyes' lines meet within 20 mm of cards' distance", async () => {
    const r = await measureCardEyeConvergence("Donnie", "hand.deal", 4520);
    expect(Math.abs(r.meetFromEyesMm - r.eyeDistMm)).toBeLessThanOrEqual(20);
  });

  it("Sal at his cards (night.first seed 2 tick 4413): two eyes' lines meet within 20 mm of cards' distance", async () => {
    const r = await measureCardEyeConvergence("Sal", "night.first", 4413);
    expect(Math.abs(r.meetFromEyesMm - r.eyeDistMm)).toBeLessThanOrEqual(20);
  });
});
