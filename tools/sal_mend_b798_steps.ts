/**
 * B798 (3) & B815: Re-time the six Sal clips (`sal.action.sip.1..3`,
 * `sal.action.look-at-his-cards.1`, `sal.action.look-at-his-cards.3`,
 * `sal.action.show-his-cards.1`) directly in-place on `sal-body.{film,rough}.glb`,
 * and update `src/scenes/sal/built/record.seated.film.json` for the <= 0.3 s step
 * growth on `sip.1` (+0.200 s), `sip.2` (+0.200 s), and `sip.3` (+0.267 s).
 */
import fs from "node:fs";
import * as THREE from "three";
import { config } from "../src/core/config";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

const FPS = 15;

type Segment = [number, number, number, number, string];
type ClipSchedule = {
  origSteps: number;
  steps: number;
  segments: Segment[];
  recordPatch?: {
    steps: number;
    cigar: { close: number; away: number; back: number; leaves: number };
    held: number[];
  };
};

// Segment: [dstA, dstB, origA, origB, mode]
// mode:
//   "hold"     -> copy orig[origA] verbatim for all s in [dstA, dstB]
//   "preserve" -> copy orig[origA + (s - dstA)] verbatim
//   "slerp"    -> arc-length uniform SLERP/LERP from orig[origA] to orig[origB]
//   "path"     -> arc-length uniform resample along original polyline orig[origA..origB]
//   "reach_in" -> arc-length uniform SLERP with gentle elbow-tuck so R follows chord (~40 mm/step)
const SCHEDULES: Record<string, ClipSchedule> = {
  "sal.action.sip.1": {
    origSteps: 60,
    steps: 63, // +3 steps (+0.200 s <= 0.30 s; B893 cost = +0.000 s)
    segments: [
      [0, 11, 0, 10, "reach_in"], // 11 steps home -> glass_grab (46.9 mm/step)
      [11, 12, 10, 10, "hold"], // stationary at glass_grab: cigar out=12, glass grab=12
      [12, 24, 12, 21, "slerp"], // 12 steps smooth torso/head glide glass_grab -> glass_tilt (zero s21->s22 head snap!)
      [24, 31, 21, 21, "hold"], // hold glass_tilt at lips
      [31, 36, 21, 33, "slerp"], // 5 steps glass_tilt -> glass_chest
      [36, 37, 33, 33, "hold"], // hold glass_chest
      [37, 45, 33, 42, "slerp"], // 8 steps glass_chest -> glass_grab (arrives at 45)
      [45, 46, 42, 42, "hold"], // stationary at glass_grab: glass back=45, cigar back=46
      [46, 58, 43, 55, "slerp"], // 12 steps glass_grab -> home
      [58, 62, 55, 55, "hold"], // hold home
    ],
    recordPatch: {
      steps: 63,
      cigar: { close: 12, away: 18, back: 46, leaves: 52 },
      held: [0, 4, 11, 18, 24, 36, 45, 52, 58],
    },
  },
  "sal.action.sip.2": {
    origSteps: 72,
    steps: 75, // +3 steps (+0.200 s <= 0.30 s)
    segments: [
      [0, 2, 0, 0, "hold"], // stationary at home during initial blend-in from prior action (prevents shuffle->sip.2 spike)
      [2, 13, 0, 10, "reach_in"], // 11 steps home -> glass_grab (<= 48 mm/step)
      [13, 14, 10, 10, "hold"], // stationary at glass_grab: cigar out=14, glass grab=14
      [14, 22, 11, 19, "slerp"], // 8 steps glass_grab -> glass_swirl_a (<= 55 mm/step)
      [22, 27, 20, 25, "preserve"], // original swirl (max step 48.3 mm)
      [27, 34, 25, 32, "slerp"], // 7 steps swirl -> glass_tilt (s30 > 0.15 m, s34 > 0.22 m)
      [34, 49, 32, 32, "hold"], // hold glass_tilt
      [49, 58, 45, 54, "path"], // 9 steps along original return arc (keeps smoke clear of eyes!)
      [58, 59, 54, 54, "hold"], // stationary at glass_grab: glass back=58, cigar back=59
      [59, 71, 55, 67, "slerp"], // 12 steps glass_grab -> home
      [71, 74, 67, 67, "hold"], // hold home
    ],
    recordPatch: {
      steps: 75,
      cigar: { close: 14, away: 19, back: 59, leaves: 65 },
      held: [0, 2, 13, 19, 22, 25, 27, 31, 34, 49, 58, 65, 71],
    },
  },
  "sal.action.sip.3": {
    origSteps: 42,
    steps: 58, // B798: 42->46 (+0.267 s); B893 lips-and-tilt carry: 46->58 (+12 steps / +0.800 s) so 15-step lift + 2-step hold + 15-step return stay <= 60 mm/tick across all fills (0.80..0.20)
    segments: [
      [0, 12, 0, 10, "reach_in"], // 12 steps home -> glass_grab (43.0 mm/step, <= 59 mm even under blend!)
      [12, 13, 10, 10, "hold"], // stationary at glass_grab: cigar out=13, glass grab=13
      [13, 28, 10, 17, "slerp"], // 15 steps smooth torso/head glide glass_grab -> glass_toss at lips
      [28, 29, 17, 17, "hold"], // hold glass_toss at lips (2 steps: s28..29)
      [29, 44, 17, 25, "slerp"], // 15 steps smooth glass_toss -> glass_grab (arrives at 44)
      [44, 45, 25, 25, "hold"], // stationary at glass_grab: glass back=44, cigar back=45
      [45, 57, 26, 38, "reach_in"], // 12 steps glass_grab -> home (tucked elbow keeps R <= 45 mm/step!)
    ],
    recordPatch: {
      steps: 58,
      cigar: { close: 13, away: 17, back: 45, leaves: 50 },
      held: [0, 4, 12, 17, 28, 44, 50, 57],
    },
  },
  "sal.action.look-at-his-cards.1": {
    origSteps: 53,
    steps: 53,
    segments: [
      [0, 4, 0, 0, "hold"],
      [4, 12, 0, 11, "slerp"],
      [12, 32, 12, 32, "preserve"],
      [32, 41, 32, 41, "slerp"],
      [41, 52, 41, 52, "preserve"],
    ],
  },
  "sal.action.look-at-his-cards.3": {
    origSteps: 53,
    steps: 53,
    segments: [
      [0, 3, 0, 0, "hold"],
      [3, 11, 0, 10, "slerp"],
      [11, 18, 11, 18, "preserve"],
      [18, 25, 18, 25, "slerp"],
      [25, 26, 25, 25, "hold"],
      [26, 33, 26, 31, "slerp"],
      [33, 37, 33, 37, "preserve"],
      [37, 44, 37, 42, "slerp"],
      [44, 52, 44, 52, "preserve"],
    ],
  },
  "sal.action.show-his-cards.1": {
    origSteps: 45,
    steps: 45,
    segments: [
      [0, 7, 0, 5, "slerp"],
      [7, 12, 5, 11, "slerp"],
      [12, 22, 12, 22, "preserve"],
      [22, 29, 22, 28, "slerp"],
      [29, 33, 29, 33, "preserve"],
      [33, 38, 33, 38, "slerp"],
      [38, 44, 38, 44, "preserve"],
    ],
  },
};

function parseGlb(raw: Buffer) {
  if (raw.toString("ascii", 0, 4) !== "glTF") throw new Error("Not a GLB");
  const jsonLen = raw.readUInt32LE(12);
  const gltf = JSON.parse(raw.toString("utf8", 20, 20 + jsonLen));
  const binOff = 20 + jsonLen;
  const binLen = raw.readUInt32LE(binOff);
  const bin = raw.subarray(binOff + 8, binOff + 8 + binLen);
  return { gltf, bin };
}

function interpPose(pA: Float32Array, pB: Float32Array, u: number, pathName: string) {
  if (pathName === "rotation") {
    const qa = new THREE.Quaternion(pA[0], pA[1], pA[2], pA[3]).normalize();
    const qb = new THREE.Quaternion(pB[0], pB[1], pB[2], pB[3]).normalize();
    if (qa.dot(qb) < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w);
    qa.slerp(qb, u);
    return new Float32Array([qa.x, qa.y, qa.z, qa.w]);
  }
  const res = new Float32Array(pA.length);
  for (let c = 0; c < pA.length; c++) res[c] = pA[c] * (1 - u) + pB[c] * u;
  return res;
}

async function mendFile(glbPath: string, tier: "film" | "rough") {
  const sal = await joinFromDisk(tier);
  const fr = frameOf("Sal", config);
  sal.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  sal.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  sal.root.scale.set(1, 1, 1);
  sal.root.updateMatrixWorld(true);

  const boneByName = new Map<string, THREE.Object3D>();
  sal.root.traverse((obj) => {
    if (obj.name) boneByName.set(obj.name, obj);
  });

  const raw = fs.readFileSync(glbPath);
  const { gltf, bin } = parseGlb(raw);

  const extraChunks: Buffer[] = [];
  let binCursor = bin.length;
  const pad4 = (n: number) => (4 - (n % 4)) % 4;
  if (pad4(binCursor)) {
    extraChunks.push(Buffer.alloc(pad4(binCursor)));
    binCursor += pad4(binCursor);
  }

  const appendFloatAccessor = (arr: Float32Array, type: string, withMinMax = false) => {
    const numComp = type === "SCALAR" ? 1 : type === "VEC3" ? 3 : 4;
    const count = arr.length / numComp;
    const buf = Buffer.allocUnsafe(arr.byteLength);
    for (let i = 0; i < arr.length; i++) buf.writeFloatLE(arr[i], i * 4);
    const byteOffset = binCursor;
    extraChunks.push(buf);
    binCursor += buf.length;
    if (pad4(binCursor)) {
      extraChunks.push(Buffer.alloc(pad4(binCursor)));
      binCursor += pad4(binCursor);
    }
    const bvIdx = gltf.bufferViews.length;
    gltf.bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length });
    const acc: any = { bufferView: bvIdx, componentType: 5126, count, type };
    if (withMinMax) {
      let mn = Infinity;
      let mx = -Infinity;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] < mn) mn = arr[i];
        if (arr[i] > mx) mx = arr[i];
      }
      acc.min = [mn];
      acc.max = [mx];
    }
    const accIdx = gltf.accessors.length;
    gltf.accessors.push(acc);
    return accIdx;
  };

  const pL = new THREE.Vector3();
  const pR = new THREE.Vector3();

  let mended = 0;
  for (const anim of gltf.animations) {
    const sched = SCHEDULES[anim.name];
    if (!sched) continue;
    const origN = sched.origSteps;
    const N = sched.steps;
    const denseTimes = new Float32Array(N);
    for (let s = 0; s < N; s++) denseTimes[s] = s / FPS;
    const timeAccIdx = appendFloatAccessor(denseTimes, "SCALAR", true);

    const channels = anim.channels.map((ch: any) => {
      const sampler = anim.samplers[ch.sampler];
      const nodeName = gltf.nodes[ch.target.node]?.name || "";
      const pathName = ch.target.path as string;
      const numComp = pathName === "rotation" ? 4 : 3;
      const bone = boneByName.get(nodeName);
      if (!bone) throw new Error(`Missing bone ${nodeName} for ${anim.name}`);
      return {
        ch,
        sampler,
        nodeName,
        pathName,
        numComp,
        orig: new Array<Float32Array>(origN),
        bone,
        outArr: new Float32Array(N * numComp),
      };
    });

    for (let s = 0; s < origN; s++) {
      sal.pose(anim.name, s);
      for (const c of channels) {
        if (c.pathName === "rotation") {
          const q = c.bone.quaternion;
          c.orig[s] = new Float32Array([q.x, q.y, q.z, q.w]);
        } else if (c.pathName === "translation") {
          const p = c.bone.position;
          c.orig[s] = new Float32Array([p.x, p.y, p.z]);
        } else {
          const sc = c.bone.scale;
          c.orig[s] = new Float32Array([sc.x, sc.y, sc.z]);
        }
      }
    }

    const evalAt = (
      mode: string,
      oA: number,
      oB: number,
      u: number,
    ): { vecs: Float32Array[]; L: THREE.Vector3; R: THREE.Vector3 } => {
      const vecs: Float32Array[] = new Array(channels.length);
      for (let i = 0; i < channels.length; i++) {
        const c = channels[i];
        let v: Float32Array;
        if (mode === "path") {
          const f = oA + u * (oB - oA);
          const i0 = Math.max(0, Math.min(origN - 1, Math.floor(f)));
          const i1 = Math.max(0, Math.min(origN - 1, Math.ceil(f)));
          const frac = f - i0;
          v = i0 === i1 ? c.orig[i0] : interpPose(c.orig[i0], c.orig[i1], frac, c.pathName);
        } else if (mode === "reach_in") {
          v = interpPose(c.orig[oA], c.orig[oB], u, c.pathName);
          if (c.pathName === "rotation") {
            const sn = Math.sin(Math.PI * u);
            const bump = sn * sn;
            if (c.nodeName === "forearm_R" || c.nodeName === "upper_arm_R") {
              const q = new THREE.Quaternion(v[0], v[1], v[2], v[3]);
              const qOff = new THREE.Quaternion().setFromEuler(
                c.nodeName === "forearm_R"
                  ? new THREE.Euler(0, 0, -0.6 * bump)
                  : new THREE.Euler(0.6 * bump, 0.4 * bump, 0),
              );
              q.multiply(qOff).normalize();
              v = new Float32Array([q.x, q.y, q.z, q.w]);
            }
          }
        } else {
          v = interpPose(c.orig[oA], c.orig[oB], u, c.pathName);
        }
        vecs[i] = v;
        if (c.pathName === "rotation") c.bone.quaternion.set(v[0], v[1], v[2], v[3]);
        else if (c.pathName === "translation") c.bone.position.set(v[0], v[1], v[2]);
        else c.bone.scale.set(v[0], v[1], v[2]);
      }
      sal.root.updateMatrixWorld(true);
      sal.body.holds.L.getWorldPosition(pL);
      sal.body.holds.R.getWorldPosition(pR);
      return { vecs, L: pL.clone(), R: pR.clone() };
    };

    const writeStep = (s: number, vecs: Float32Array[]) => {
      for (let i = 0; i < channels.length; i++) {
        const c = channels[i];
        let vec = vecs[i];
        if (c.pathName === "rotation" && s > 0) {
          const prev = (s - 1) * 4;
          const dot =
            c.outArr[prev] * vec[0] +
            c.outArr[prev + 1] * vec[1] +
            c.outArr[prev + 2] * vec[2] +
            c.outArr[prev + 3] * vec[3];
          if (dot < 0) vec = new Float32Array([-vec[0], -vec[1], -vec[2], -vec[3]]);
        }
        c.outArr.set(vec, s * c.numComp);
      }
    };

    sal.pose(anim.name, 0);

    for (const [dA, dB, oA, oB, mode] of sched.segments) {
      const span = dB - dA;
      if (mode === "hold") {
        const vecs = channels.map((c: any) => c.orig[oA]);
        for (let s = dA; s <= dB; s++) writeStep(s, vecs);
        continue;
      }
      if (mode === "preserve" || span <= 0) {
        for (let s = dA; s <= dB; s++) {
          const os = Math.min(origN - 1, oA + (s - dA));
          writeStep(
            s,
            channels.map((c: any) => c.orig[os]),
          );
        }
        continue;
      }
      const SAMPLES = 160;
      const cum = new Float64Array(SAMPLES + 1);
      let prevL: THREE.Vector3 | null = null;
      let prevR: THREE.Vector3 | null = null;
      for (let k = 0; k <= SAMPLES; k++) {
        const u = k / SAMPLES;
        const { L, R } = evalAt(mode, oA, oB, u);
        if (k > 0 && prevL && prevR) {
          cum[k] = cum[k - 1] + Math.max(L.distanceTo(prevL), R.distanceTo(prevR));
        }
        prevL = L;
        prevR = R;
      }
      const totalArc = cum[SAMPLES];
      for (let s = dA; s <= dB; s++) {
        const frac = (s - dA) / span;
        let u = frac;
        if (totalArc > 1e-5 && frac > 0 && frac < 1) {
          const target = frac * totalArc;
          let lo = 0;
          let hi = SAMPLES;
          while (lo + 1 < hi) {
            const mid = (lo + hi) >> 1;
            if (cum[mid] <= target) lo = mid;
            else hi = mid;
          }
          const seg = cum[hi] - cum[lo];
          const alpha = seg > 1e-9 ? (target - cum[lo]) / seg : 0;
          u = (lo + alpha) / SAMPLES;
        }
        const { vecs } = evalAt(mode, oA, oB, u);
        writeStep(s, vecs);
      }
    }

    for (const c of channels) {
      const type = c.numComp === 4 ? "VEC4" : c.numComp === 3 ? "VEC3" : "SCALAR";
      c.sampler.input = timeAccIdx;
      c.sampler.output = appendFloatAccessor(c.outArr, type, false);
      c.sampler.interpolation = "LINEAR";
    }
    mended++;
  }

  sal.dispose();

  const fullBin = Buffer.concat([bin, ...extraChunks]);
  gltf.buffers[0].byteLength = fullBin.length;
  let jsonBuf = Buffer.from(JSON.stringify(gltf), "utf8");
  const jPad = pad4(jsonBuf.length);
  if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);
  const totalLen = 12 + 8 + jsonBuf.length + 8 + fullBin.length;
  const header = Buffer.alloc(12);
  header.write("glTF", 0, 4, "ascii");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);
  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4);
  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(fullBin.length, 0);
  binHdr.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(glbPath, Buffer.concat([header, jsonHdr, jsonBuf, binHdr, fullBin]));
  console.log(`Mended ${mended} clips in ${glbPath} (${(totalLen / 1024 / 1024).toFixed(2)} MB)`);
}

function patchRecord(recordPath: string) {
  const rec = JSON.parse(fs.readFileSync(recordPath, "utf8"));
  for (const p of rec.actions.performances) {
    const patch = SCHEDULES[p.name]?.recordPatch;
    if (!patch) continue;
    p.steps = patch.steps;
    p.seconds = Number((patch.steps / FPS).toFixed(4));
    p.held = patch.held;
    if (p.cigar) {
      p.cigar.close.step = patch.cigar.close;
      p.cigar.close.seconds = Number((patch.cigar.close / FPS).toFixed(4));
      p.cigar.away.step = patch.cigar.away;
      p.cigar.away.seconds = Number((patch.cigar.away / FPS).toFixed(4));
      p.cigar.back.step = patch.cigar.back;
      p.cigar.back.seconds = Number((patch.cigar.back / FPS).toFixed(4));
      p.cigar.leaves.step = patch.cigar.leaves;
      p.cigar.leaves.seconds = Number((patch.cigar.leaves / FPS).toFixed(4));
    }
  }
  fs.writeFileSync(recordPath, `${JSON.stringify(rec, null, 2)}\n`, "utf8");
  console.log(`Patched ${recordPath}`);
}

(async () => {
  await mendFile("public/assets/men/sal-body.film.glb", "film");
  await mendFile("public/assets/men/sal-body.rough.glb", "rough");
  patchRecord("src/scenes/sal/built/record.seated.film.json");
})();
