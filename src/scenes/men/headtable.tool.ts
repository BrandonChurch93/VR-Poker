// `npx tsx src/scenes/men/headtable.tool.ts`: reads Vince's and Donnie's body and head files and writes the small
// table his head's sum is made from (src/scenes/<man>/built/head.json): where the bones `neck` and `head` and his
// head's mount hang under `chest`, and the middle and the half sizes of the box of his head's skin, with his
// eyes, in the head root's own axes. `--check` writes nothing and fails when a file on disk is not what it would
// write. The lead's rulings B2943 (2), B2948 and B3338 (1): world.men.<man>.headDrawn (src/scenes/men/headsum.ts).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../core/config";
import { readPerformance } from "../../faces/performance";
import { LINE_ACCENT_KINDS, type HeadTable } from "./headsum";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");

export const HEAD_TABLE_MEN = ["vince", "donnie"] as const;
type Tier = "rough" | "film";
export const headTableFile = (man: string): string => join(repo, "src", "scenes", man, "built", "head.json");
const partFile = (man: string, part: "body" | "head", tier: Tier): string => join("public", "assets", "men", `${man}-${part}.${tier}.glb`);
/** The file's blob as git names it (the same 40 letters `git ls-tree` prints for it). */
const blobOf = (file: string): string => execFileSync("git", ["hash-object", join(repo, file)], { cwd: repo, encoding: "utf8" }).trim();

const r6 = (x: number): number => Math.round(x * 1e6) / 1e6 + 0;
const r5 = (x: number): number => Math.round(x * 1e5) / 1e5 + 0;

type Read = Omit<HeadTable, "about" | "from" | "roughApart" | "linesHz" | "lines">;

/**
 * The lines a man says, as HeadTable.lines holds them, read from public/faces on this machine (the lead's B3455 (2),
 * B3525 (2); Sal's the same way: src/scenes/sal/built/headsteps.tool.ts, `linesOnDisk`). A file that is not the
 * file of the line it is named for, or whose frames a second are not the others', is an error.
 */
export const linesOnDisk = (name: "Vince" | "Donnie"): { hz: number; lines: Record<string, number[]> } => {
  const dir = join(repo, "public", "faces");
  const lines: Record<string, number[]> = {};
  let hz = 0;
  for (const file of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const raw = JSON.parse(readFileSync(join(dir, file), "utf8")) as { man?: unknown; accents?: unknown };
    if (raw.man !== name || !Array.isArray(raw.accents)) continue;
    const p = readPerformance(raw, (words) => {
      throw new Error(`headtable: ${words}`);
    });
    if (!p || `${p.id}.json` !== file) throw new Error(`headtable: public/faces/${file} is not the file of the line it is named for`);
    if (hz && p.hz !== hz) throw new Error(`headtable: public/faces/${file} has ${p.hz} frames a second, the lines before it ${hz}`);
    hz = p.hz;
    const row: number[] = [p.frames];
    for (const a of p.accents) {
      const kind = (LINE_ACCENT_KINDS as readonly string[]).indexOf(a.kind);
      if (kind >= 0) row.push(kind, a.frame, a.amount, a.rise, a.fall);
    }
    lines[p.id] = row;
  }
  if (!hz) throw new Error(`headtable: no line of ${name} in public/faces`);
  return { hz, lines };
};

/** What one tier's files give. A bone over his head that a performance moves, or a part that is not where this reading takes it to be, is an error. */
const readOf = async (man: (typeof HEAD_TABLE_MEN)[number], tier: Tier): Promise<Read> => {
  const THREE = await import("three");
  const { parseGlb } = await import("../sal/built/testing");
  const { headOf } = await import("../../faces/head");
  const body = await parseGlb(join(repo, partFile(man, "body", tier)));
  const headFile = await parseGlb(join(repo, partFile(man, "head", tier)));
  const name = man === "vince" ? "Vince" : "Donnie";
  const head = headOf(name, tier, headFile.scene);
  const joined =
    man === "vince"
      ? (await import("../vince/built/man")).joinVince({ config, body: body.scene, animations: body.animations, tier, head } as never)
      : (await import("../donnie/built/man")).joinDonnie({ config, body: body.scene, animations: body.animations, head } as never);
  type Node = InstanceType<typeof THREE.Object3D>;
  const root = joined.root as unknown as Node;
  const chest = root.getObjectByName("chest");
  if (!chest) throw new Error(`${man}: no bone chest in the ${tier} body file`);
  const b = joined.body as unknown as { neck: Node; head: Node; mount: Node; neckShare: number };
  if (b.neck.parent !== chest || b.head.parent !== b.neck || b.mount.parent !== b.head || head.root.parent !== b.mount) {
    throw new Error(`${man}: the ${tier} files do not hang chest > neck > head > mount > the head's root`);
  }
  joined.pose("", 0);
  root.updateMatrixWorld(true);
  // The bones from the first one to `chest`, the first first: the head's sum takes their turns from the arms' table.
  const spine: Node[] = [];
  for (let o: Node | null = chest; o && (o as { isBone?: boolean }).isBone; o = o.parent) spine.unshift(o);
  // What stands over the first bone must leave it where the man's own axes have it.
  const over = spine[0]!.parent;
  if (over) {
    const m = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(over.matrixWorld);
    const id = new THREE.Matrix4();
    if (m.elements.some((x, i) => Math.abs(x - id.elements[i]!) > 1e-6)) throw new Error(`${man}: what the bone ${spine[0]!.name} hangs under is moved, turned or sized in the ${tier} body file`);
  }
  const fixed = [b.neck, b.head, b.mount, head.root];
  const rest = fixed.map((o) => ({ p: o.position.toArray(), q: o.quaternion.toArray(), s: o.scale.toArray() }));
  const same = (a: number[], c: number[]): boolean => a.every((x, i) => Math.abs(x - c[i]!) <= 1e-6);
  for (const [clip, of] of joined.clips as ReadonlyMap<string, { steps: number }>) {
    for (let s = 0; s < of.steps; s++) {
      joined.pose(clip, s);
      fixed.forEach((o, i) => {
        if (!same(o.position.toArray(), rest[i]!.p) || !same(o.quaternion.toArray(), rest[i]!.q) || !same(o.scale.toArray(), rest[i]!.s)) {
          throw new Error(`${man}: ${clip} step ${s} moves ${o.name || "the head's root"} in the ${tier} body file: the head's table holds it still`);
        }
      });
      for (const o of spine) if (!same(o.scale.toArray(), [1, 1, 1])) throw new Error(`${man}: ${clip} step ${s} sizes the bone ${o.name}`);
    }
  }
  joined.pose("", 0);
  root.updateMatrixWorld(true);
  if (!same(head.root.position.toArray(), [0, 0, 0]) || !same(head.root.quaternion.toArray(), [0, 0, 0, 1]) || fixed.some((o) => !same(o.scale.toArray(), [1, 1, 1]))) {
    throw new Error(`${man}: the head's root is not laid on the mount as it is, or a bone over it is sized`);
  }
  // The box of the head's drawn points (the meshes "head" and "hair", no shape on; a neck's skirt, where the file
  // marks one by `userData.skirtBelowY`, left out), in the head root's own axes.
  const box = new THREE.Box3();
  const skull = new THREE.Box3();
  const p = new THREE.Vector3();
  const eyes = [head.eyes.left, head.eyes.right].map((o) => {
    if (!o) throw new Error(`${man}: the ${tier} head file has no eyeball`);
    return head.root.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
  });
  const eyesY = (eyes[0]!.y + eyes[1]!.y) / 2;
  const meshes: string[] = [];
  head.root.traverse((o) => {
    const mesh = o as InstanceType<typeof THREE.Mesh>;
    if (!mesh.isMesh || (mesh.name !== "head" && mesh.name !== "hair")) return;
    const skirt = typeof mesh.userData?.skirtBelowY === "number" ? (mesh.userData.skirtBelowY as number) : -Infinity;
    const at = mesh.geometry.getAttribute("position");
    let n = 0;
    for (let i = 0; i < at.count; i++) {
      p.fromBufferAttribute(at, i);
      if (p.y < skirt) continue;
      head.root.worldToLocal(mesh.localToWorld(p));
      box.expandByPoint(p);
      if (p.y >= eyesY) skull.expandByPoint(p);
      n++;
    }
    meshes.push(`${mesh.name} ${n} of ${at.count} points${Number.isFinite(skirt) ? `, skirt under ${skirt}` : ""}`);
  });
  if (box.isEmpty() || skull.isEmpty()) throw new Error(`${man}: the ${tier} head file has no mesh named head`);
  const middle = box.getCenter(new THREE.Vector3());
  const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  // Deep (z): half the depth of the skin at and above the eyes' height, as Sal's (the lead's B2948: within 20 mm of the skin at the brow); the middle stays the whole box's.
  half.z = skull.getSize(new THREE.Vector3()).z * 0.5;
  // Last, on his seat: what his reach counts the late steps of a push's clip from (src/scenes/men/latestep.ts).
  const reach =
    man === "vince"
      ? await (async () => {
          const m = await import("../vince/built/man");
          m.seatVince(joined as never, config);
          return m.reachVince(joined as never, config);
        })()
      : await (async () => {
          const m = await import("../donnie/built/man");
          m.seatDonnie(joined as never, config);
          return m.reachDonnie(joined as never, config);
        })();
  if (!reach) throw new Error(`${man}: no reach was made from the ${tier} body file`);
  const late = reach.lateTable();
  return {
    spine: spine.map((o) => o.name),
    neck: { at: b.neck.position.toArray().map(r6), q: b.neck.quaternion.toArray().map(r6) },
    head: { at: b.head.position.toArray().map(r6), q: b.head.quaternion.toArray().map(r6) },
    mount: { at: b.mount.position.toArray().map(r6), q: b.mount.quaternion.toArray().map(r6) },
    middleOwn: middle.toArray().map(r5),
    halfM: half.toArray().map(r5),
    boxOf: meshes,
    eyesOwn: { left: eyes[0]!.toArray().map(r5), right: eyes[1]!.toArray().map(r5) },
    numbers: head.numbers,
    sips: Object.fromEntries([...(joined.sips as ReadonlyMap<string, unknown>)].sort(([a], [c]) => (a < c ? -1 : 1))),
    late,
  } as Read;
};

/** The most the rough head's box may stand off the film head's, metres, before the tool stops. STARTING NUMBER: 0.005. */
export const HEAD_TIERS_APART_M = 0.005;

/**
 * The most a length of the late steps' table may differ between the rough and the film body, metres, before the tool
 * stops. STARTING NUMBER: 0.005, the head's box's. MEASURED Dec 8, 2026: Vince 0.00377 (the pads of his rough hand
 * reach that much lower under the wrist), Donnie 0.00033.
 */
export const LATE_TIERS_APART_M = 0.005;

/** The text of a man's head table: from the film files; the rough files must hang the same bones in the same places, and how far the rough head's box stands off is written into it. */
export const headTableText = async (man: (typeof HEAD_TABLE_MEN)[number]): Promise<string> => {
  const film = await readOf(man, "film");
  const rough = await readOf(man, "rough");
  for (const part of ["spine", "neck", "head", "mount", "eyesOwn", "numbers", "sips"] as const) {
    if (JSON.stringify(film[part]) !== JSON.stringify(rough[part])) throw new Error(`${man}: ${part} is ${JSON.stringify(rough[part])} in the rough files and ${JSON.stringify(film[part])} in the film ones`);
  }
  const far = (a: readonly number[], c: readonly number[]): number => Math.max(...a.map((x, i) => Math.abs(x - c[i]!)));
  // The late steps' table is the ROUGH body's: the tier the game's page draws (src/main.ts, `defaults`), and the one
  // the whole nights of tests/men.headdrawn.test.ts are read on. The film body must have the same clips, first
  // touches and kept steps; how far its lengths stand off is written beside it (a way of that much more or less can
  // be one step more or fewer where it stands that near a whole count of steps).
  const apart = (a: unknown, c: unknown, at: string): number => {
    if (typeof a === "number" && typeof c === "number") return Math.abs(a - c);
    if (a === null || c === null || typeof a !== "object" || typeof c !== "object") {
      if (a !== c) throw new Error(`${man}: the late steps' table at ${at} is ${JSON.stringify(c)} in the rough files and ${JSON.stringify(a)} in the film ones`);
      return 0;
    }
    const ka = Object.keys(a as object), kc = Object.keys(c as object);
    if (ka.length !== kc.length || ka.some((key, i) => key !== kc[i])) throw new Error(`${man}: the late steps' table at ${at} has ${kc.join(", ")} in the rough files and ${ka.join(", ")} in the film ones`);
    return Math.max(0, ...ka.map((key) => apart((a as Record<string, unknown>)[key], (c as Record<string, unknown>)[key], `${at}.${key}`)));
  };
  for (const [name, clip] of Object.entries(film.late.clips)) {
    const other = rough.late.clips[name];
    if (!other || JSON.stringify([clip.first, clip.steps, clip.kept]) !== JSON.stringify([other.first, other.steps, other.kept])) throw new Error(`${man}: ${name}'s first touch, steps or kept steps are not the same in the rough and the film body`);
  }
  const lateM = apart(film.late, rough.late, "late");
  if (lateM > LATE_TIERS_APART_M) throw new Error(`${man}: the late steps' table of the rough body stands ${lateM} m off the film body's; the most let through is ${LATE_TIERS_APART_M}`);
  const roughApart = { middleM: r5(Math.hypot(...film.middleOwn.map((x, i) => x - rough.middleOwn[i]!))), halfM: r5(far(film.halfM, rough.halfM)), boxOf: rough.boxOf, lateM: Math.round(lateM * 1e9) / 1e9 };
  if (roughApart.middleM > HEAD_TIERS_APART_M || roughApart.halfM > HEAD_TIERS_APART_M) throw new Error(`${man}: the rough head's box stands ${JSON.stringify(roughApart)} off the film head's; the most let through is ${HEAD_TIERS_APART_M} m`);
  const about =
    "Made by `npx tsx src/scenes/men/headtable.tool.ts` from the body's and the head's files. Do not edit by hand. For world.men.<man>.headDrawn " +
    "(src/scenes/men/headsum.ts; the lead's B2943 (2), B2948, B3338 (1)). `spine`: the bones from the first to `chest`, whose turns on every step are the " +
    "arms' table's (arms.json). `neck`, `head`, `mount`: where each hangs under the one before (`at`, metres) and its own turn (`q`: x, y, z, w); no " +
    "performance of the file moves them. `middleOwn`, `halfM`: the middle and the half sizes of the box of the head's drawn points (the meshes head and hair, " +
    "a marked neck's skirt left out; `boxOf` says what was counted) in the head root's own axes, from the film head; in z the half depth of the skin at and " +
    "above the eyes. `eyesOwn`: his eyeballs there. `numbers`: what the face player is told of his head. `sips`: his sips' rows as his drawer reads them " +
    "from the clips as posed (src/scenes/men/sip.ts). `roughApart`: how far the rough head's middle and " +
    "half sizes stand off, metres, and (`lateM`) the most a length of `late` differs in the film body. `late`: what his reach counts the late steps of a push's " +
    "clip from (src/scenes/men/reach.ts, `lateTable`; src/scenes/men/latestep.ts), from the ROUGH body on his seat (the tier the game's page draws). " +
    "`linesHz`, `lines`: the lines he says, by id, from public/faces: the file's frames, then five numbers for each nod, lift and beat of it (the kind's " +
    "place in that list, the frame, the amount, the rise, the fall), which the face player lays on his head's pitch and his breath (the lead's B3455 (2)). " +
    "tests/men.headdrawn.test.ts holds it equal to the files.";
  const from = Object.fromEntries((["body", "head"] as const).flatMap((part) => (["film", "rough"] as const).map((tier) => [`${part}.${tier}`, `${partFile(man, part, tier)} blob ${blobOf(partFile(man, part, tier))}`])));
  const said = linesOnDisk(man === "vince" ? "Vince" : "Donnie");
  const table: HeadTable = { about, from, ...film, late: rough.late, roughApart, linesHz: said.hz, lines: {} };
  // The lines last, a line a row: the rest as before.
  const text = JSON.stringify(table, null, 1);
  const end = ' "lines": {}\n}';
  if (!text.endsWith(end)) throw new Error(`${man}: the table's text does not end with its lines`);
  const rows = Object.entries(said.lines).map(([id, row]) => `  ${JSON.stringify(id)}: ${JSON.stringify(row)}`);
  return `${text.slice(0, -end.length)} "lines": {\n${rows.join(",\n")}\n }\n}\n`;
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  let wrong = 0;
  for (const man of HEAD_TABLE_MEN) {
    const file = headTableFile(man);
    const text = await headTableText(man);
    if (check) {
      if (!existsSync(file) || readFileSync(file, "utf8") !== text) {
        console.error(`${file} is not what the files give`);
        wrong += 1;
      }
    } else {
      writeFileSync(file, text);
      console.log(`wrote ${file}`);
    }
  }
  if (wrong > 0) process.exit(1);
}
