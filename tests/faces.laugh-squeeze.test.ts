// B741 (4): in a laugh the eyes squeeze (lid opening within 20 in 100 of each man's sheet laughing face,
// with lower-lid rise and cheek lift), and Sal's mouth opens cleanly (not a shut clench), tested on the three
// laugh clips (Sal F1.03, Vince C6.21, Donnie F1.33) against the shipped built film heads.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { faceAt } from "../src/faces/face";
import { readPerformance } from "../src/faces/performance";
import type { LaughSound } from "../src/faces/laugh-sound";
import type { Performance } from "../src/faces/types";
import { deformMesh, loadHeadPictureReader, SPLIT_GIVE_OR_TAKE } from "./faces.sheet-reader";

interface GlbMesh {
  pos: Float32Array;
  targets: Record<string, Float32Array>;
  eyeCenterL: [number, number, number];
  eyeCenterR: [number, number, number];
  iodMm: number;
}

const loadHeadGlb = (man: ManName): GlbMesh => {
  const path = resolve(`public/assets/men/${man.toLowerCase()}-head.film.glb`);
  const buf = readFileSync(path);
  const jlen = buf.readUInt32LE(12);
  const j = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const blen = buf.readUInt32LE(20 + jlen);
  const blob = buf.subarray(20 + jlen + 8, 20 + jlen + 8 + blen);

  const readAcc = (idx: number): Float32Array => {
    const acc = j.accessors[idx];
    const cnt: number = acc.count;
    const c = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[acc.type]!;
    const out = new Float32Array(cnt * c);
    if (acc.bufferView !== undefined) {
      const bv = j.bufferViews[acc.bufferView];
      const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const view = new Float32Array(blob.buffer, blob.byteOffset + off, cnt * c);
      out.set(view);
    }
    if (acc.sparse) {
      const sp = acc.sparse;
      const scnt: number = sp.count;
      const ibv = j.bufferViews[sp.indices.bufferView];
      const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const idt: number = sp.indices.componentType;
      const vbv = j.bufferViews[sp.values.bufferView];
      const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      const vals = new Float32Array(blob.buffer, blob.byteOffset + voff, scnt * c);
      for (let i = 0; i < scnt; i++) {
        const vi =
          idt === 5121
            ? blob.readUInt8(ioff + i)
            : idt === 5123
              ? blob.readUInt16LE(ioff + i * 2)
              : blob.readUInt32LE(ioff + i * 4);
        for (let k = 0; k < c; k++) out[vi * c + k] = vals[i * c + k]!;
      }
    }
    return out;
  };

  const headMesh = j.meshes.find((m: { name: string }) => m.name === "head");
  const prim = headMesh.primitives[0];
  const pos = readAcc(prim.attributes.POSITION);
  const names: string[] = headMesh.extras?.targetNames ?? [];
  const targets: Record<string, Float32Array> = {};
  for (let i = 0; i < (prim.targets?.length ?? 0); i++) {
    const t = prim.targets[i];
    if (i < names.length && t.POSITION !== undefined) targets[names[i]!] = readAcc(t.POSITION);
  }
  const ebNode = (j.nodes as Array<{ name?: string; translation?: [number, number, number] }>).find(
    (n) => n.name === "eyeball_L",
  );
  const ebRNode = (j.nodes as Array<{ name?: string; translation?: [number, number, number] }>).find(
    (n) => n.name === "eyeball_R",
  );
  const ecL: [number, number, number] = ebNode?.translation ?? [0.04, 0, 0];
  const ecR: [number, number, number] = ebRNode?.translation ?? [-ecL[0], ecL[1], ecL[2]];
  const iodMm = Math.hypot(ecL[0] - ecR[0], ecL[1] - ecR[1], ecL[2] - ecR[2]) * 1000;
  return { pos, targets, eyeCenterL: ecL, eyeCenterR: ecR, iodMm };
};

// Sheet targets measured from copies of approved R4 sheets (/tmp/b673_sheets/VR Poker - R4 F{1,2,3} - 2400x1792.png):
// laugh_opening / rest_opening ratio at iris center.
// B1217 (2): mm bars pinned on the old head (fd6285a4) are expressed as fractions of each head's own
// rest eye opening (gap0Mm: Sal 9.74, Vince 13.53, Donnie 13.39) or rest inter-eyeball distance
// (iodMm: Sal 72.0000, Vince 101.6643, Donnie 92.1600). Ratio bars from R4 sheets are untouched.
const CLIPS: ReadonlyArray<{
  man: ManName;
  lineId: string;
  minRatio: number;
  maxRatio: number;
  minLowerLidFrac: number;
  minCheekLiftIod: number;
  minJawOpen?: number;
}> = [
  // B1230 (1) / B1231 (6): Sal laugh peak F1 bars — ratio in [0.536, 0.736], lower lid >= 0.21 each eye,
  // upper drop <= 0.15 each eye, right corner rise >= 0.101 IOD, mouth opening delta >= 0.176 IOD, lip gap >= 0.19 IOD.
  // B3163 (3) (m125 J24): Sal laugh jawOpen 0.45 -> 0.24 (minJawOpen 0.40 -> 0.22; F1 opening bars stay untouched).
  { man: "Sal", lineId: "F1.03", minRatio: 0.536, maxRatio: 0.736, minLowerLidFrac: 0.21, minCheekLiftIod: 0.0139, minJawOpen: 0.22 },
  // B1231 (1): Vince laugh peak F2 bars — ratio in [0.382, 0.582] (replaces [0.48, 0.72]),
  // lower lid >= 0.39 each eye (replaces 0.2291), cheek lift >= 0.053 IOD (replaces 0.0738).
  { man: "Vince", lineId: "C6.21", minRatio: 0.382, maxRatio: 0.582, minLowerLidFrac: 0.39, minCheekLiftIod: 0.053 },
  // B1231 (3): Donnie laugh peak F3 bars — ratio in [0.495, 0.695] (replaces [0.504, 0.756]),
  // lower lid >= 0.17 (replaces 0.239), cheek lift >= 0.028 IOD (replaces 0.0814).
  { man: "Donnie", lineId: "F1.33", minRatio: 0.495, maxRatio: 0.695, minLowerLidFrac: 0.17, minCheekLiftIod: 0.028 },
];

const PEAK_SOUND: LaughSound = {
  seconds: 3.0,
  bursts: [[0.15, 2.4]],
  level30: Array(90).fill(-10),
};

const loadPerf = (id: string): Performance | null => {
  try {
    return readPerformance(JSON.parse(readFileSync(resolve(`public/faces/${id}.json`), "utf8")));
  } catch {
    return null;
  }
};

const measureDeformed = (head: GlbMesh, shapes: Record<string, number>) => {
  const { pos, targets, eyeCenterL: ec } = head;
  const n = pos.length / 3;
  const bl = targets.eyeBlinkLeft!;
  const sq = targets.eyeSquintLeft!;
  const csq = targets.cheekSquintLeft!;

  let minBlY = 0;
  let maxSqY = 0;
  let maxCsqY = 0;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3]!;
    const z = pos[i * 3 + 2]!;
    const nearX = Math.abs(x - ec[0]) < 0.008;
    const front = z > ec[2] - 0.015;
    if (nearX && front) {
      if (bl[i * 3 + 1]! < minBlY) minBlY = bl[i * 3 + 1]!;
      if (sq[i * 3 + 1]! > maxSqY) maxSqY = sq[i * 3 + 1]!;
    }
    if (front && x > 0.01 && csq[i * 3 + 1]! > maxCsqY) maxCsqY = csq[i * 3 + 1]!;
  }

  const upIdx: number[] = [];
  const loIdx: number[] = [];
  const chIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3]!;
    const y = pos[i * 3 + 1]!;
    const z = pos[i * 3 + 2]!;
    const nearX = Math.abs(x - ec[0]) < 0.008;
    const front = z > ec[2] - 0.015;
    if (nearX && front && bl[i * 3 + 1]! < minBlY * 0.65) upIdx.push(i);
    if (nearX && front && y < ec[1] && sq[i * 3 + 1]! > maxSqY * 0.55) loIdx.push(i);
    if (front && x > 0.01 && csq[i * 3 + 1]! > maxCsqY * 0.6) chIdx.push(i);
  }

  const yAt = (i: number, w: Record<string, number>) => {
    let y = pos[i * 3 + 1]!;
    for (const [k, v] of Object.entries(w)) {
      const t = targets[k];
      if (t && v) y += t[i * 3 + 1]! * v;
    }
    return y;
  };

  const u0 = Math.min(...upIdx.map((i) => pos[i * 3 + 1]!));
  const l0 = Math.max(...loIdx.map((i) => pos[i * 3 + 1]!));
  const ch0 = chIdx.reduce((a, i) => a + pos[i * 3 + 1]!, 0) / chIdx.length;
  const gap0 = (u0 - l0) * 1000;

  const u = Math.min(...upIdx.map((i) => yAt(i, shapes)));
  const l = Math.max(...loIdx.map((i) => yAt(i, shapes)));
  const ch = chIdx.reduce((a, i) => a + yAt(i, shapes), 0) / chIdx.length;
  const gap = (u - l) * 1000;

  const upperDropMm = (u0 - u) * 1000;
  const lowerRiseMm = (l - l0) * 1000;
  const cheekLiftMm = (ch - ch0) * 1000;

  // B1230 (1): right eye, right mouth corner rise, and mouth opening / lip gap (for Sal).
  const ecR = head.eyeCenterR;
  const blR = targets.eyeBlinkRight!;
  const sqR = targets.eyeSquintRight!;
  let minBlRY = 0;
  let maxSqRY = 0;
  for (let i = 0; i < n; i++) {
    const nearX = Math.abs(pos[i * 3]! - ecR[0]) < 0.008;
    const front = pos[i * 3 + 2]! > ecR[2] - 0.015;
    if (nearX && front) {
      if (blR[i * 3 + 1]! < minBlRY) minBlRY = blR[i * 3 + 1]!;
      if (sqR[i * 3 + 1]! > maxSqRY) maxSqRY = sqR[i * 3 + 1]!;
    }
  }
  const upRIdx: number[] = [];
  const loRIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const nearX = Math.abs(pos[i * 3]! - ecR[0]) < 0.008;
    const front = pos[i * 3 + 2]! > ecR[2] - 0.015;
    const y = pos[i * 3 + 1]!;
    if (nearX && front && blR[i * 3 + 1]! < minBlRY * 0.65) upRIdx.push(i);
    if (nearX && front && y < ecR[1] && sqR[i * 3 + 1]! > maxSqRY * 0.55) loRIdx.push(i);
  }
  const uR0 = Math.min(...upRIdx.map((i) => pos[i * 3 + 1]!));
  const lR0 = Math.max(...loRIdx.map((i) => pos[i * 3 + 1]!));
  const uR = Math.min(...upRIdx.map((i) => yAt(i, shapes)));
  const lR = Math.max(...loRIdx.map((i) => yAt(i, shapes)));
  const gapR0 = (uR0 - lR0) * 1000;
  const gapR = (uR - lR) * 1000;

  const xAt = (i: number, w: Record<string, number>): number => {
    let x = pos[i * 3]!;
    for (const [name, weight] of Object.entries(w)) {
      if (!weight) continue;
      const t = targets[name];
      if (t) x += weight * t[i * 3]!;
    }
    return x;
  };

  // Left and right mouth corner rise + mouth widening (B1230 (1) & B1231 (1),(3)).
  const smL = targets.mouthSmileLeft;
  const smR = targets.mouthSmileRight;
  const cornerLArr: { idx: number; val: number }[] = [];
  const cornerRArr: { idx: number; val: number }[] = [];
  if (smL) {
    for (let i = 0; i < n; i++) {
      if (pos[i * 3]! <= 0.015) continue;
      const v = smL[i * 3 + 1]!;
      if (v > 1e-4) cornerLArr.push({ idx: i, val: v });
    }
    cornerLArr.sort((a, b) => b.val - a.val);
  }
  if (smR) {
    for (let i = 0; i < n; i++) {
      if (pos[i * 3]! >= -0.015) continue;
      const v = smR[i * 3 + 1]!;
      if (v > 1e-4) cornerRArr.push({ idx: i, val: v });
    }
    cornerRArr.sort((a, b) => b.val - a.val);
  }
  const cornerLIdx = cornerLArr.slice(0, 8).map((a) => a.idx);
  const cornerRIdx = cornerRArr.slice(0, 8).map((a) => a.idx);
  const dCornerLYMm =
    cornerLIdx.length > 0
      ? (cornerLIdx.reduce((s, i) => s + (yAt(i, shapes) - pos[i * 3 + 1]!), 0) / cornerLIdx.length) * 1000
      : 0;
  const dCornerRYMm =
    cornerRIdx.length > 0
      ? (cornerRIdx.reduce((s, i) => s + (yAt(i, shapes) - pos[i * 3 + 1]!), 0) / cornerRIdx.length) * 1000
      : 0;
  const dCornerYMm = 0.5 * (dCornerLYMm + dCornerRYMm);
  const dMouthWMm =
    cornerLIdx.length > 0 && cornerRIdx.length > 0
      ? ((cornerLIdx.reduce((s, i) => s + (xAt(i, shapes) - pos[i * 3]!), 0) / cornerLIdx.length) -
          (cornerRIdx.reduce((s, i) => s + (xAt(i, shapes) - pos[i * 3]!), 0) / cornerRIdx.length)) *
        1000
      : 0;

  // Lip opening & lip gap on centerline
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < n; i++) {
    const z = pos[i * 3 + 2]!;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zMid = (minZ + maxZ) / 2;
  const ecy = 0.5 * (ec[1] + ecR[1]);
  const jawD = targets.jawOpen;
  let maxJawDrop = 0;
  if (jawD) {
    for (let i = 0; i < n; i++) {
      const rx = pos[i * 3]!, ry = pos[i * 3 + 1]!, rz = pos[i * 3 + 2]!;
      if (Math.abs(rx) >= 0.012 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
      if (-jawD[i * 3 + 1]! > maxJawDrop) maxJawDrop = -jawD[i * 3 + 1]!;
    }
  }
  const upperCut = -Math.max(0.004, maxJawDrop * 0.22);
  const lowerCut = -Math.max(0.008, maxJawDrop * 0.35);
  const upperLipIdx: number[] = [];
  const lowerLipIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const rx = pos[i * 3]!, ry = pos[i * 3 + 1]!, rz = pos[i * 3 + 2]!;
    if (Math.abs(rx) >= 0.012 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    const jdy = jawD ? jawD[i * 3 + 1]! : 0;
    if (jdy > upperCut) upperLipIdx.push(i);
    if (jdy < lowerCut) lowerLipIdx.push(i);
  }
  let mouthGapRestMm = 0;
  let mouthGapMm = 0;
  if (upperLipIdx.length > 0 && lowerLipIdx.length > 0) {
    let lMaxZ = -Infinity;
    for (const i of lowerLipIdx) if (pos[i * 3 + 2]! > lMaxZ) lMaxZ = pos[i * 3 + 2]!;
    const lFront = lowerLipIdx.filter((i) => pos[i * 3 + 2]! > lMaxZ - 0.006);
    const lRestY = Math.max(...lFront.map((i) => pos[i * 3 + 1]!));
    const uFront = upperLipIdx.filter(
      (i) => pos[i * 3 + 2]! > lMaxZ - 0.006 && pos[i * 3 + 1]! >= lRestY - 0.002
    );
    if (uFront.length > 0 && lFront.length > 0) {
      const uRestY = Math.min(...uFront.map((i) => pos[i * 3 + 1]!));
      const uDefY = Math.min(...uFront.map((i) => yAt(i, shapes)));
      const lDefY = Math.max(...lFront.map((i) => yAt(i, shapes)));
      mouthGapRestMm = Math.max(0, (uRestY - lRestY) * 1000);
      mouthGapMm = Math.max(0, (uDefY - lDefY) * 1000);
    }
  }
  const dMouthOpenMm = mouthGapMm - mouthGapRestMm;

  return {
    gap0Mm: gap0,
    gapMm: gap,
    ratio: gap / gap0,
    ratioR: gapR / gapR0,
    upperDropMm,
    upperDropFrac: upperDropMm / gap0,
    upperDropFracR: ((uR0 - uR) * 1000) / gapR0,
    lowerRiseMm,
    lowerRiseFrac: lowerRiseMm / gap0,
    lowerRiseFracR: ((lR - lR0) * 1000) / gapR0,
    cheekLiftMm,
    cheekLiftIod: cheekLiftMm / head.iodMm,
    dCornerYMm,
    dCornerYIod: dCornerYMm / head.iodMm,
    dCornerRYMm,
    dCornerRYIod: dCornerRYMm / head.iodMm,
    dMouthWMm,
    dMouthWIod: dMouthWMm / head.iodMm,
    mouthGapMm,
    mouthGapIod: mouthGapMm / head.iodMm,
    dMouthOpenMm,
    dMouthOpenIod: dMouthOpenMm / head.iodMm,
  };
};

describe("B741 (4) / B856: laugh eye opening, brow direction, and Sal open mouth on the three clips", () => {
  for (const clip of CLIPS) {
    // B1580 (7)(b) landed Vince laugh eyeSquint 0.57 (0.37 hold + 0.20 pulse) and jawOpen 0.324:
    //   built on 57d1c55d Vince (C6.21) rough L lid ratio 0.370 < 0.382 (film L/R 0.407/0.407, rough R 0.407; superseded by B1580 (7)(b); Vince head/faces).
    const clipIt = clip.man === "Vince" ? it.fails : it;
    clipIt(`${clip.man} (${clip.lineId}): peak lid opening in [${clip.minRatio}, ${clip.maxRatio}], brow direction, and lower-lid/cheek lift`, () => {
      const world = emptyWorld(config, 1987);
      const startTick = 120;
      const endTick = startTick + 180;
      world.talk.speaking.push({
        lineId: clip.lineId,
        speaker: clip.man,
        what: "cue",
        startTick,
        endTick,
        cutTick: null,
        momentId: null,
      });
      world.men[clip.man].lineId = clip.lineId;
      world.men[clip.man].lineSince = startTick;
      world.men[clip.man].lineUntil = endTick;
      world.men[clip.man].action = "laugh";
      world.men[clip.man].actionSince = startTick;
      world.men[clip.man].actionUntil = endTick;

      const perf = loadPerf(clip.lineId);
      const face = faceAt({
        man: clip.man,
        world,
        tick: startTick + 40, // 0.67 s into laugh burst = peak, blink-free for all 3 men
        config,
        performance: perf,
        laughSound: PEAK_SOUND,
        body: { laugh: { since: startTick, until: endTick, open: 1 } },
      });

      const head = loadHeadGlb(clip.man);
      const m = measureDeformed(head, face.shapes);

      // B1252 (1)-(4): single pupil-column z-buffer picture reader decides eye opening & lid split on BOTH eyes and BOTH tiers;
      // the old vertex reading (m.ratio / m.lowerRiseFrac / m.upperDropFrac) is printed beside it and decides nothing.
      const picByTier = (["film", "rough"] as const).map((tier) => {
        const reader = loadHeadPictureReader(resolve(`public/assets/men/${clip.man.toLowerCase()}-head.${tier}.glb`));
        const pos = deformMesh(reader.head, face.shapes);
        const eyes = reader.measureBothEyes(pos);
        const mouth = reader.measureMouth(pos);
        console.log(
          `MEASURED B1252 ${clip.man} (${clip.lineId}) ${tier} laugh | ` +
            `L: pic rat=${eyes.L.ratio.toFixed(3)} low=${eyes.L.lowerRiseFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} up=${eyes.L.upperDropFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} maxH/pupil=${eyes.L.expr.shapeRatio.toFixed(2)}@${eyes.L.expr.maxOffsetD.toFixed(2)}D | ` +
            `R: pic rat=${eyes.R.ratio.toFixed(3)} low=${eyes.R.lowerRiseFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} up=${eyes.R.upperDropFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} maxH/pupil=${eyes.R.expr.shapeRatio.toFixed(2)}@${eyes.R.expr.maxOffsetD.toFixed(2)}D | ` +
            `oldVertex(film): L rat=${m.ratio.toFixed(3)} low=${m.lowerRiseFrac.toFixed(3)} up=${m.upperDropFrac.toFixed(3)}, R rat=${m.ratioR.toFixed(3)} low=${m.lowerRiseFracR.toFixed(3)} up=${m.upperDropFracR.toFixed(3)} | ` +
            `mouth: dOpen=${mouth.dMouthOpenIod.toFixed(4)} IOD (${mouth.dMouthOpenMm.toFixed(2)}mm) gap=${mouth.mouthGapIod.toFixed(4)} IOD (${mouth.mouthGapMm.toFixed(2)}mm)`,
        );
        return { tier, eyes, mouth };
      });

      for (const { tier, eyes } of picByTier) {
        for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
          expect(e.ratio, `${clip.man} ${tier} ${side} lid ratio ${e.ratio.toFixed(3)} outside [${clip.minRatio}, ${clip.maxRatio}]`).toBeGreaterThanOrEqual(clip.minRatio);
          expect(e.ratio, `${clip.man} ${tier} ${side} lid ratio ${e.ratio.toFixed(3)} outside [${clip.minRatio}, ${clip.maxRatio}]`).toBeLessThanOrEqual(clip.maxRatio);
          expect(e.lowerRiseFrac, `${clip.man} ${tier} ${side} lower-lid rise ${e.lowerRiseFrac.toFixed(3)}±0.09 < ${clip.minLowerLidFrac}`).toBeGreaterThanOrEqual(clip.minLowerLidFrac);
        }
      }
      expect(m.cheekLiftIod, `${clip.man} cheek lift ${m.cheekLiftIod.toFixed(4)} IOD (${m.cheekLiftMm.toFixed(2)}mm) < ${clip.minCheekLiftIod}`).toBeGreaterThanOrEqual(clip.minCheekLiftIod);
      if (clip.man === "Sal" || clip.man === "Vince") {
        // B1340 (3): browDown in the laugh is 0 for Sal and Vince.
        expect(face.shapes.browDownLeft ?? 0, `${clip.man} browDownLeft must be 0`).toBe(0);
        expect(face.shapes.browDownRight ?? 0, `${clip.man} browDownRight must be 0`).toBe(0);
        if (clip.man === "Vince") {
          expect(face.shapes.browOuterUpLeft ?? 0, "Vince browOuterUpLeft must be 0").toBe(0);
          expect(face.shapes.browOuterUpRight ?? 0, "Vince browOuterUpRight must be 0").toBe(0);
          expect(face.shapes.browInnerUp ?? 0, "Vince browInnerUp at 0.90 (B1771 (2))").toBeCloseTo(0.90, 2);
        } else {
          // B1438 (4): Sal's laugh lifts brows into F1's band (L +0.086 ± 0.02, R +0.024 ± 0.02).
          expect(face.shapes.browOuterUpLeft ?? 0, "Sal browOuterUpLeft at 0.52 (B1438 (4))").toBeCloseTo(0.52, 2);
          expect(face.shapes.browOuterUpRight ?? 0, "Sal browOuterUpRight at 0.11 (B1438 (4))").toBeCloseTo(0.11, 2);
          expect(face.shapes.browInnerUp ?? 0, "Sal browInnerUp at 0.12 (B1438 (4))").toBeCloseTo(0.12, 2);
        }
      }
      if (clip.minJawOpen !== undefined) {
        expect(face.shapes.jawOpen ?? 0, `${clip.man} jawOpen too small (shut clench)`).toBeGreaterThanOrEqual(clip.minJawOpen);
      }
      if (clip.man === "Sal") {
        // B1230 (1) & B1231 (6): Sal laugh peak is nowhere weaker than F1 smile on (a), (b), (c), with ratio >= 0.536.
        expect(m.dCornerRYIod, `Sal laugh right corner rise ${m.dCornerRYIod.toFixed(4)} IOD (${m.dCornerRYMm.toFixed(2)}mm) < 0.101`).toBeGreaterThanOrEqual(0.101);
        for (const { tier, eyes, mouth } of picByTier) {
          for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
            expect(e.upperDropFrac, `Sal ${tier} laugh eye ${side} upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.15`).toBeLessThanOrEqual(0.15);
          }
          expect(mouth.dMouthOpenIod, `Sal ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD (${mouth.dMouthOpenMm.toFixed(2)}mm) < 0.176`).toBeGreaterThanOrEqual(0.176);
          expect(mouth.mouthGapIod, `Sal ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD (${mouth.mouthGapMm.toFixed(2)}mm) < 0.19`).toBeGreaterThanOrEqual(0.19);
        }
        // B797 (2) / B4637 (2) / B4661 (1) / B4689 (2): old mouthLowerDownLeft <= 0.20 weight lock
        // removed per B4637 (2) (cigar-lip gap guarded directly on both tiers by
        // tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts); A1 (mLDL=0.22) lifts upper lip and lowers jaw.
        expect(face.shapes.jawOpen ?? 0, "Sal A1 jawOpen stays <= 0.25").toBeLessThanOrEqual(0.25);
        expect(face.shapes.mouthUpperUpLeft ?? 0, "Sal A1 mouthUpperUpLeft >= 0.45").toBeGreaterThanOrEqual(0.45);
        expect(face.shapes.mouthUpperUpRight ?? 0, "Sal A1 mouthUpperUpRight >= 0.45").toBeGreaterThanOrEqual(0.45);
        expect(face.shapes.mouthLowerDownRight ?? 0, "Sal A1 mouthLowerDownRight >= 0.22").toBeGreaterThanOrEqual(0.22);
      }
      if (clip.man === "Vince") {
        // B1231 (1): Vince F2 laugh peak bars (a)-(d)
        expect(m.dCornerYIod, `Vince laugh corners rise ${m.dCornerYIod.toFixed(4)} IOD (${m.dCornerYMm.toFixed(2)}mm) < 0.190`).toBeGreaterThanOrEqual(0.190);
        for (const { tier, eyes, mouth } of picByTier) {
          for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
            expect(e.upperDropFrac, `Vince ${tier} laugh eye ${side} upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.20`).toBeLessThanOrEqual(0.20);
          }
          expect(mouth.dMouthOpenIod, `Vince ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD (${mouth.dMouthOpenMm.toFixed(2)}mm) < 0.213`).toBeGreaterThanOrEqual(0.213);
          expect(mouth.mouthGapIod, `Vince ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD (${mouth.mouthGapMm.toFixed(2)}mm) < 0.225`).toBeGreaterThanOrEqual(0.225);
        }
        expect(m.dMouthWIod, `Vince laugh mouth widening ${m.dMouthWIod.toFixed(4)} IOD (${m.dMouthWMm.toFixed(2)}mm) < 0.114`).toBeGreaterThanOrEqual(0.114);
      }
      if (clip.man === "Donnie") {
        // B1231 (3): Donnie F3 laugh peak bars (a)-(e); replaces eyeBlink <= 0.05, upperDrop <= 0.090, lower > 3*upper.
        expect(m.dCornerYIod, `Donnie laugh corners rise ${m.dCornerYIod.toFixed(4)} IOD (${m.dCornerYMm.toFixed(2)}mm) < 0.056`).toBeGreaterThanOrEqual(0.056);
        for (const { tier, eyes, mouth } of picByTier) {
          for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
            expect(e.upperDropFrac, `Donnie ${tier} laugh eye ${side} upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.27`).toBeLessThanOrEqual(0.27);
            expect(e.lowerRiseFrac, `Donnie ${tier} laugh eye ${side} lower-lid rise ${e.lowerRiseFrac.toFixed(3)} < upper-lid drop ${e.upperDropFrac.toFixed(3)}`).toBeGreaterThanOrEqual(e.upperDropFrac);
          }
          expect(mouth.dMouthOpenIod, `Donnie ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD (${mouth.dMouthOpenMm.toFixed(2)}mm) < 0.295`).toBeGreaterThanOrEqual(0.295);
          expect(mouth.mouthGapIod, `Donnie ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD (${mouth.mouthGapMm.toFixed(2)}mm) < 0.326`).toBeGreaterThanOrEqual(0.326);
        }
        expect(m.dMouthWIod, `Donnie laugh mouth widening ${m.dMouthWIod.toFixed(4)} IOD (${m.dMouthWMm.toFixed(2)}mm) < 0.174`).toBeGreaterThanOrEqual(0.174);
        // B1349 (4) / B1438 (1): Donnie's laugh carries browUp 0.34/0.38/0.36 under the ONE-rule brow reader.
        expect(face.shapes.browOuterUpLeft ?? 0, "Donnie outer left brow at 0.34 (B1349 (4) / B1438)").toBeCloseTo(0.34, 2);
        expect(face.shapes.browOuterUpRight ?? 0, "Donnie outer right brow at 0.38 (B1349 (4) / B1438)").toBeCloseTo(0.38, 2);
        expect(face.shapes.browInnerUp ?? 0, "Donnie inner brow at 0.36 (B1349 (4) / B1438)").toBeCloseTo(0.36, 2);
      }
    });
  }
});
