// DONNIE'S AND VINCE'S SIPS ARE AIMED AT THE LIPS' POINT AT BUILD (the lead's rulings B1266 and B1270 (2), B1289 (2),
// Dec 5, 2026, for Donnie; B1344 (2), B1356 (4), B1360 (4), Dec 6, 2026, for Vince: "Mend it by the way Donnie's was
// mended". Vince's pose at the lips is `sip_mouth`, built at tilt 58; his files before (a3449807's) stood the rim's
// lowest point 6.8 mm (rough) and 6.3 mm (film) from the lips' point by the holds' reader, against 6. For Donnie:
// "ONE commit that aims ... glass_sip's 'at' (Donnie) at the point in the holds' file at build, in place of a written
// number"; "the new sip pose turns the glass about its own axis and the wrist until the rim's lowest point is the
// point at the lips, and brings the tilt to 60 or under").
//
// What it reads:
//   1. pipeline/blender/donnie/actions.json: the right hand of `glass_sip` is told by the rim (`rim`), and carries no
//      written `at`, `dir` or `palm`; the build (pipeline/blender/donnie/actions.py, `_hand_by_rim`) solves the three
//      from `lipsM` of the holds' reader's file (src/scenes/men/lips.measured.json, `npm run men:holds`; its path is
//      the build's argument, B1310 (2): the file is the holds' alone and no copy of it is in the men's commit).
//   2. The numbers the build takes for the standing glass (its middle in his build frame, its rim's radius, its half
//      height) against the game's own (`setTable`, the kind's size, his seat): 0.5 mm or nearer, so a glass or a seat
//      that moves asks the number again here and not in a picture.
//   3. The two body files as they stand: with the glass carried stiff with the hold from the grab's step (as the
//      game carries it), over every held step of each sip (the files' own steps, `pose`: no look, no breath), the
//      rim's lowest point at its nearest to the lips' point, and the glass's tilt. The lips' point is read twice:
//      (a) from pipeline/blender/donnie/sip_aim.record.json, the build's own record of what it aimed at (it names
//          the lips' file it read, that file's sha256 and where the copy came from, and each body file's sha256,
//          which is checked against the original export here. Vince's later variant pass is also replayed
//          and compared byte for byte with the shipped files, including its fitted wrists and third sip);
//      (b) from src/scenes/men/lips.measured.json when the tree has it (a joined tree, or the holds' own): then a
//          head that moved the mouth and a body not built again since fail here by the bar.
//      The bars' own numbers (B1195, B1266; said here, not tuned toward, B843 (2)): 6 mm and 60 degrees.
//      The pose is built at tilt 50.
//
// What it does not read: the head. `lipsM` is the holds' reader's measure on the head files it names; whether the
// file is of the heads on this tree is the reader's own test (tests/scene.men.holds.test.ts). The hand's surface
// against the glass and the arm against the head are the holds' reader's rows and the night's.
//
// It fails on the files before (e2b74020's bodies and actions.json, read by this same test on a scratch merge with
// the heads' e8f72fa8 and the holds' 8a27c3bc, Dec 5, 2026, MEASURED; the record is beside the proofs).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import type { SipRow } from "../src/scenes/men/sip";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { setTable } from "../src/scenes/table/setup";

type Tier = "rough" | "film";
/** The bar, mm: the rim's lowest point this near the lips' point or nearer. */
const LIPS_MM = 6;
/** The bar, degrees: the glass's tilt at the lips at most this. */
const TILT_DEG = 60;
/** How near the build's numbers for the standing glass are to the game's, mm. */
const SAME_MM = 0.5;

interface Rim { lips: string; tiltDeg: number; spinDeg: number; grab: string; glassRestM: [number, number, number]; rimRadiusM: number; halfHeightM: number }
interface Hand { at?: unknown; dir?: unknown; palm?: unknown; rim?: Rim; grip: string }
interface Built {
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  sips: ReadonlyMap<string, SipRow>;
  body: { holds: { R: THREE.Object3D } };
}

type Man = "Donnie" | "Vince";
/** Each man: his build's folder, the pose at the lips, how many sips his file holds, and the game's own join and seat. */
const MEN: Record<Man, { folder: string; pose: string; sips: number; join: (a: never) => unknown; seat: (m: never, c: typeof config) => void }> = {
  Donnie: { folder: "donnie", pose: "glass_sip", sips: 3, join: joinDonnie as never, seat: seatDonnie as never },
  Vince: { folder: "vince", pose: "sip_mouth", sips: 3, join: joinVince as never, seat: seatVince as never },
};
const actionsOf = (who: Man) => JSON.parse(readFileSync(repoPath("pipeline", "blender", MEN[who].folder, "actions.json"), "utf8")) as { poses: Record<string, { R: Hand }> };
const LIPS_FILE = repoPath("src", "scenes", "men", "lips.measured.json");
type Aim = [number, number, number];
interface Record_ { lipsFile: { path: string; sha256: string; from: string }; levels: Record<Tier, { bodySha256: string; headOfTheLipsFile: string; poses: Record<string, { lipsM: Aim; tiltDeg: number }> }> }
const recordOf = (who: Man): Record_ | null => {
  const f = repoPath("pipeline", "blender", MEN[who].folder, "sip_aim.record.json");
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Record_) : null;
};

// variants.mjs (dde7be670) appends tracks and redirects the two original right wrists.
// Undo just that pass in memory to verify make_body.sh's unchanged sip_aim.record.json.
// No Git history, second copy of the models or writes to public/ needed in a fresh checkout.
interface VariantTail {
  bytes: number; views: number; accessors: number; added: number; wrists: Record<string, number>;
}
interface VariantBody {
  animations: {
    name: string; extras?: { vinceVariants?: VariantTail };
    channels: { target: { node: number; path: string }; sampler: number }[];
    samplers: { output: number }[];
  }[];
  nodes: { name: string }[]; buffers: { byteLength: number }[];
  bufferViews: unknown[]; accessors: unknown[];
}

function vinceExport(body: Buffer, tier: Tier): Buffer {
  const n = body.readUInt32LE(12);
  const doc: VariantBody = JSON.parse(body.subarray(20, 20 + n).toString("utf8"));
  const first = doc.animations.findIndex(a => a.extras?.vinceVariants !== undefined);
  expect(first).toBeGreaterThan(0);
  const tail = doc.animations.splice(first);
  const base = tail[0].extras!.vinceVariants!;
  expect(tail.map(a => a.name)).toContain("vince.action.sip.3");
  for (const clip of tail) expect(clip.extras?.vinceVariants).toEqual(base);
  expect(doc.accessors.length).toBe(base.accessors + base.added);
  expect(doc.bufferViews.length).toBe(base.views + base.added);
  expect(Object.keys(base.wrists).sort()).toEqual(["vince.action.sip.1", "vince.action.sip.2"]);
  for (const [name, original] of Object.entries(base.wrists)) {
    const clip = doc.animations.find(a => a.name === name)!;
    const wrist = clip.channels.find(c => c.target.path === "rotation" && doc.nodes[c.target.node].name === "hand_R")!;
    const sampler = clip.samplers[wrist.sampler];
    expect(sampler.output).toBeGreaterThanOrEqual(base.accessors);
    expect(original).toBeLessThan(base.accessors);
    sampler.output = original;
  }
  doc.bufferViews.length = base.views;
  doc.accessors.length = base.accessors;
  doc.buffers[0].byteLength = base.bytes;
  let json = JSON.stringify(doc);
  // Film is Blender's JSON, rough had already been packed by Node. Restore the exporter's
  // float spellings, lost on JSON.parse, before hashing the whole GLB (including padding).
  if (tier === "film") {
    json = json.replace(/e-(\d)(?=[,\]}])/g, "e-0$1")
      .replaceAll('"sheenColorFactor":[1,1,1]', '"sheenColorFactor":[1.0,1.0,1.0]')
      .replace(/"type":"SCALAR","min":\[0\],"max":\[([^\]]+)\]/g, (_, max: string) =>
        '"type":"SCALAR","min":[0.0],"max":[' + max + (/^\d+$/.test(max) ? ".0" : "") + "]");
  }
  const padding = (4 - Buffer.byteLength(json) % 4) % 4;
  const chunk = Buffer.from(json + " ".repeat(padding));
  const header = Buffer.from(body.subarray(0, 20));
  const bin = Buffer.from(body.subarray(20 + n, 28 + n));
  header.writeUInt32LE(28 + chunk.length + base.bytes, 8);
  header.writeUInt32LE(chunk.length, 12);
  bin.writeUInt32LE(base.bytes, 0);
  return Buffer.concat([header, chunk, bin, body.subarray(28 + n, 28 + n + base.bytes)]);
}

it("Vince's two shipped bodies are exact replay outputs of the variant pass", () => {
  // Without --write the producer restores the source, rebuilds every track twice and
  // asserts equality with both shipped files. A change even in the appended tail fails.
  const output = execFileSync(process.execPath, ["pipeline/blender/vince/variants.mjs"], {
    cwd: repoPath(), encoding: "utf8", timeout: 10_000,
  });
  for (const tier of ["rough", "film"]) expect(output).toContain("vince-body." + tier + ".glb");
});

const built = async (who: Man, tier: Tier) => {
  const b = await parseGlb(repoPath("public", "assets", "men", `${MEN[who].folder}-body.${tier}.glb`));
  const man = MEN[who].join({ config, body: b.scene, animations: b.animations, tier } as never) as unknown as Built;
  MEN[who].seat(man as never, config);
  man.root.updateMatrixWorld(true);
  const world = emptyWorld(config, 2);
  setTable(world.things);
  const glass = world.things.list.find((t) => t.id === `glass.${who}`);
  if (!glass) throw new Error(`The table stands no glass.${who}.`);
  return { man, glass };
};

for (const who of ["Donnie", "Vince"] as const) describe(`${who}'s sip is aimed at the lips' point at build (${who === "Donnie" ? "B1266, B1270 (2)" : "B1344 (2), B1356 (4)"})`, () => {
  const POSE = MEN[who].pose;
  const actions = actionsOf(who);
  const record = recordOf(who);
  it(`the right hand of ${POSE} is told by the rim and carries no written place or turn`, () => {
    const hand = actions.poses[POSE]!.R;
    expect(hand.rim, `${POSE} R.rim`).toBeDefined();
    expect(hand.rim!.lips, `${POSE} R.rim.lips: the sip whose lips' point it is aimed at`).toBeDefined();
    expect(hand.at, `${POSE} R.at`).toBeUndefined();
    expect(hand.dir, `${POSE} R.dir`).toBeUndefined();
    expect(hand.palm, `${POSE} R.palm`).toBeUndefined();
    expect(hand.rim!.tiltDeg).toBeLessThanOrEqual(TILT_DEG);
    expect(actions.poses[hand.rim!.grab]!.R.at, "the grab's own place is written").toBeDefined();
  });

  it(`the build's standing glass is the game's, ${SAME_MM} mm or nearer`, async () => {
    const rim = actions.poses[POSE]!.R.rim;
    expect(rim).toBeDefined();
    const { man, glass } = await built(who, "rough");
    const l = man.root.worldToLocal(new THREE.Vector3(...(glass.p as [number, number, number])));
    const inBuild = [l.x, -l.z, l.y];
    const off = Math.hypot(...inBuild.map((x, k) => x - rim!.glassRestM[k]!)) * 1000;
    const size = kindOf("glass").size;
    console.log(`MEASURED: the game's glass.${who} in his build frame [${inBuild.map((x) => x.toFixed(4)).join(", ")}], the build's [${rim!.glassRestM.join(", ")}]: ${off.toFixed(2)} mm apart; the kind's radius ${size[0] / 2}, half height ${size[1] / 2}`);
    expect(off).toBeLessThanOrEqual(SAME_MM);
    expect(Math.abs(size[0] / 2 - rim!.rimRadiusM) * 1000).toBeLessThanOrEqual(SAME_MM);
    expect(Math.abs(size[1] / 2 - rim!.halfHeightM) * 1000).toBeLessThanOrEqual(SAME_MM);
  });

  for (const tier of ["rough", "film"] as const) {
    it(`${who}, ${tier}: the rim's lowest point comes within ${LIPS_MM} mm of the lips' point of the holds' file, at a tilt of ${TILT_DEG} degrees or under`, async () => {
      const file = existsSync(LIPS_FILE) ? (JSON.parse(readFileSync(LIPS_FILE, "utf8")) as Record<Man, Record<Tier, { head: string; sips: Record<string, { lipsM: Aim }> }>>) : null;
      const level = record?.levels[tier];
      const aimed = level?.poses[POSE];
      expect(file !== null || record !== null, "a lips' point to read: the build's record or the tree's lips.measured.json").toBe(true);
      const { man, glass } = await built(who, tier);
      const size = kindOf("glass").size;
      const radius = size[0] / 2, half = size[1] / 2;
      const rest = new THREE.Matrix4().compose(new THREE.Vector3(...(glass.p as [number, number, number])), new THREE.Quaternion(...(glass.q as [number, number, number, number])), new THREE.Vector3(1, 1, 1));
      const mat = (o: THREE.Object3D) => { o.updateWorldMatrix(true, false); return o.matrixWorld.clone(); };
      expect(man.sips.size).toBe(MEN[who].sips);
      const names = [1, 2, 3].map(i => MEN[who].folder + ".action.sip." + i);
      expect([...man.sips.keys()].sort()).toEqual(names);
      expect(Object.keys(file![who][tier].sips).sort()).toEqual(names);
      for (const [name, row] of man.sips) {
        if (who === "Vince") expect([row.grab, row.back]).toEqual([12, 39]);
        const inRoom = (a: Aim) => man.root.localToWorld(new THREE.Vector3(a[0], a[2], -a[1]));
        const lips = aimed ? inRoom(aimed.lipsM) : null;
        const ofFile = file ? file[who][tier].sips[name] : undefined;
        if (file) expect(ofFile, `${name} in lips.measured.json`).toBeDefined();
        const lipsOfFile = ofFile ? inRoom(ofFile.lipsM) : null;
        man.pose(name, row.grab);
        man.root.updateMatrixWorld(true);
        const inHold = mat(man.body.holds.R).invert().multiply(rest);
        let least = Infinity, tiltThere = NaN, stepThere = -1, mostTilt = 0, leastOfFile = Infinity;
        for (let s = row.grab + 1; s < row.back; s++) {
          man.pose(name, s);
          man.root.updateMatrixWorld(true);
          const t = mat(man.body.holds.R).multiply(inHold);
          const up = new THREE.Vector3(0, 1, 0).transformDirection(t);
          const tilt = (Math.acos(Math.max(-1, Math.min(1, up.y))) * 180) / Math.PI;
          mostTilt = Math.max(mostTilt, tilt);
          // the rim's lowest point: from its middle, straight down the rim's own plane
          const down = new THREE.Vector3(0, -1, 0).addScaledVector(up, up.y);
          const low = new THREE.Vector3().setFromMatrixPosition(t).addScaledVector(up, half);
          if (down.lengthSq() > 1e-12) low.addScaledVector(down.normalize(), radius);
          const d = (lips ?? lipsOfFile!).distanceTo(low) * 1000;
          if (d < least) { least = d; tiltThere = tilt; stepThere = s; }
          if (lipsOfFile) leastOfFile = Math.min(leastOfFile, low.distanceTo(lipsOfFile) * 1000);
        }
        console.log(`MEASURED ${who} ${tier} ${name} (the file's own steps): the rim's lowest point at its nearest ${least.toFixed(1)} mm from ${record && level ? `the lips' point the build's record names (lips' file sha256 ${record.lipsFile.sha256.slice(0, 12)}, of the head ${level.headOfTheLipsFile.slice(0, 12)}` : "the lips' point of this tree's lips.measured.json (NO RECORD of the build"}; step ${stepThere}), tilt there ${tiltThere.toFixed(1)} degrees, the most over the held steps ${mostTilt.toFixed(1)}; ${file ? `${leastOfFile.toFixed(1)} mm from the lips' point of this tree's lips.measured.json (head ${file[who][tier].head.slice(0, 12)})` : "this tree has no lips.measured.json"}`);
        expect(least, `${name}: the rim's lowest point from the lips' point${aimed ? " of the build's record" : ""}, mm`).toBeLessThanOrEqual(LIPS_MM);
        if (file) expect(leastOfFile, `${name}: the rim's lowest point from the lips' point of this tree's lips.measured.json, mm`).toBeLessThanOrEqual(LIPS_MM);
        expect(mostTilt, `${name}: the glass's tilt, degrees`).toBeLessThanOrEqual(TILT_DEG);
      }
      expect(aimed, `pipeline/blender/${MEN[who].folder}/sip_aim.record.json names what ${POSE} was aimed at`).toBeDefined();
      const shipped = readFileSync(repoPath("public", "assets", "men", MEN[who].folder + "-body." + tier + ".glb"));
      const exported = who === "Vince" ? vinceExport(shipped, tier) : shipped;
      expect(createHash("sha256").update(exported).digest("hex"), "the record is of the original body export").toBe(level!.bodySha256);
    });
  }
});
