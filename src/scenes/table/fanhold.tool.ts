// MAKES the seven fanhold tables: vince, donnie, sal, salturn, salarm, salfingers and vincearm. They track where a man's left hold
// (`body.holds.L`, the node his fan of cards is drawn from) stands on every step of every performance of his
// body's file, in the room. The way src/scenes/men/own.tool.ts makes his own things' places.
//
//   npx tsx src/scenes/table/fanhold.tool.ts            writes the seven files
//   npx tsx src/scenes/table/fanhold.tool.ts --check    holds the seven files against what it makes; exit 1 where one differs
// fanhold.salturn.json: the TURN of Sal's left hold on the same steps (his fan turns with that hand while he
// shows it: cards.ts, `salShowFanHoldAt`; the port reads the same turn: fanhold.ts).
//
// The rough tier's body is read: it has the same bones and the same performances as the film's.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { seatThree } from "../men/nightwrists.tool";
import { HOME_PERFORMANCE as SAL_HOME } from "../sal/built/played";
import { repoPath } from "../sal/built/testing";
import { readTheList } from "../../sound/testing/listread";

type Man = "Vince" | "Donnie" | "Sal";
const MEN: readonly Man[] = ["Vince", "Donnie", "Sal"];
const FILES: Record<Man, string> = { Vince: repoPath("src", "scenes", "table", "fanhold.vince.json"), Donnie: repoPath("src", "scenes", "table", "fanhold.donnie.json"), Sal: repoPath("src", "scenes", "table", "fanhold.sal.json") };

/** Sal's left hold's TURN on the same steps (fanhold.ts, the fan his hand turns while he shows it). */
const SAL_TURN_FILE = repoPath("src", "scenes", "table", "fanhold.salturn.json");
/**
 * The turns of the bones from Sal's body down to his left hold on the same steps (fanhold.ts, a mix of poses).
 * Going into an action his drawer mixes two poses bone by bone (src/scenes/sal/built/man.ts, `mixPoses`: every
 * bone's turn slerped), so the hold swings on an arc; the port mixes these turns the same way where his plan has
 * a mix (fanhold.ts, `salArmAt`). KEPT SMALL: a bone whose turn is the same on every step is folded into the
 * fixed part, the turns are whole numbers of 1/32767 (16 bits, low byte first, base64), and a step that stands
 * as another does is written once: every step names its row.
 */
const SAL_ARM_FILE = repoPath("src", "scenes", "table", "fanhold.salarm.json");
/**
 * The same of Vince's (fanhold.ts, a going-over): after a change of performance his drawer lays what is left of
 * the gap on every bone (src/scenes/men/mix.ts, `makePoser`), so his hold goes an arc where the port laid the
 * gap straight between two places of the hold. MEASURED before, night.first, seed 2, ticks 8188 to 8207, "show
 * his cards" out of his idle: his drawn hold 0.6, 7.1, 9.0, 6.5 and 2.6 mm from that straight lay on the five
 * steps of the going-over, 0.1 after it.
 */
const VINCE_ARM_FILE = repoPath("src", "scenes", "table", "fanhold.vincearm.json");
/** Whose arm is made, the file's key in `Made`, the wrist's bone it must name, and the table of his it goes with. */
const ARMS: Partial<Record<Man, { key: "SalArm" | "VinceArm"; wrist: string; table: string }>> = { Sal: { key: "SalArm", wrist: "hand_L", table: "fanhold.sal.json" }, Vince: { key: "VinceArm", wrist: "hand_L", table: "fanhold.vince.json" } };
/**
 * The turns of the bones of Sal's left fingers under his wrist on the same steps (fanhold.ts, the lift of a mixed
 * arm clear of the table's top). His drawer holds the joints and the tips of that hand over the felt and the rail
 * in a mix of poses (src/scenes/sal/built/man.ts, `liftBlendClearance`, `blendArms`), and his fingers do not stand
 * the same in his hand from pose to pose, so the port mixes these turns as it mixes his arm's. The arm's file's
 * shape: the fixed frame is his wrist's own (hand_L, the arm's file's wrist), each node names the node it stands
 * under (`under`, -1: his wrist).
 */
const SAL_FINGERS_FILE = repoPath("src", "scenes", "table", "fanhold.salfingers.json");
/** The last bone of each finger of his left hand (man.ts, `blendArms`: the tips). */
const SAL_FINGER_ENDS: readonly string[] = ["index_3_L", "middle_3_L", "ring_3_L", "little_3_L", "thumb_3_L"];
/** A turn's number in the arm's file: 1/32767. */
export const ARM_TURN_UNIT = 32767;
export type Made = Record<Man, string> & { SalTurn: string; SalArm: string; VinceArm: string; SalFingers: string };

/** The five files and where they are (tests/table.fanholdmade.test.ts holds them against `makeFanholdTables`). */
export const fanholdFiles = (): Record<keyof Made, string> => ({ ...FILES, SalTurn: SAL_TURN_FILE, SalArm: SAL_ARM_FILE, VinceArm: VINCE_ARM_FILE, SalFingers: SAL_FINGERS_FILE });

/** The text of the five files as the bodies' files make them now; nothing is written. */
export const makeFanholdTables = async (): Promise<Made> => {
  await readTheList();
  const rough = await seatThree("rough", false);
  const out = {} as Made;
  try {
    for (const man of MEN) {
      const r = rough.men[man] as unknown as { root: THREE.Object3D; body: { holds: { L: THREE.Object3D } }; pose(name: string, step: number): void; clips: ReadonlyMap<string, { steps: number }> };
      const hold = r.body.holds.L;
      // (Sal's left wrist, the bone his drawer asks for the hand's rise over the rail: man.ts, `restRiseShare`)
      const wrist = man === "Sal" ? r.root.getObjectByName("hand_L") : null;
      if (man === "Sal" && !wrist) throw new Error("Sal: no bone hand_L");
      const w = new THREE.Vector3();
      const p = new THREE.Vector3();
      const q = new THREE.Quaternion();
      let was: THREE.Quaternion | null = null;
      // (the turn of the hold on the step last read, one numbering all through)
      let turnNow: number[] = [0, 0, 0, 1];
      const turns: Record<string, number[][]> = {};
      // (Sal: every node from the top of his body's tree down to the hold, and its own turn on the step last read)
      const path: THREE.Object3D[] = [];
      const armOf = ARMS[man];
      if (armOf) for (let o: THREE.Object3D | null = hold; o; o = o.parent) path.unshift(o);
      const pathAt = path.map((o) => o.position.clone());
      const pathSize = path.map((o) => o.scale.clone());
      const q16 = (v: number): number => Math.round(v * ARM_TURN_UNIT);
      const arm: Record<string, number[][][]> = {};
      let armNow: number[][] = [];
      // (Sal: the bones of his left fingers from his wrist down to each last one, and their own turns on the step last read)
      const fingers: THREE.Object3D[] = [];
      const fingerUnder: number[] = [];
      if (man === "Sal" && wrist) {
        for (const end of SAL_FINGER_ENDS) {
          const way: THREE.Object3D[] = [];
          for (let o: THREE.Object3D | null = r.root.getObjectByName(end) ?? null; o && o !== wrist; o = o.parent) way.unshift(o);
          if (way.length === 0 || way[0]!.parent !== wrist) throw new Error(`Sal: ${end} is not under his wrist`);
          way.forEach((o, k) => {
            fingerUnder.push(k === 0 ? -1 : fingers.length - 1);
            fingers.push(o);
          });
        }
      }
      const fingerAt = fingers.map((o) => o.position.clone());
      const fingerSize = fingers.map((o) => o.scale.clone());
      const finger: Record<string, number[][][]> = {};
      let fingerNow: number[][] = [];
      const readPath = (what: string): void => {
        armNow = path.map((o, i) => {
          if (o.position.distanceTo(pathAt[i]!) > 1e-9 || o.scale.distanceTo(pathSize[i]!) > 1e-9) throw new Error(`${man}: ${o.name} is moved or sized by ${what}; the arm's table holds turns alone`);
          return [q16(o.quaternion.x), q16(o.quaternion.y), q16(o.quaternion.z), q16(o.quaternion.w)];
        });
      };
      const row = (): number[] => {
        r.root.updateMatrixWorld(true);
        if (path.length > 0) readPath("a step");
        fingerNow = fingers.map((o, i) => {
          if (o.position.distanceTo(fingerAt[i]!) > 1e-9 || o.scale.distanceTo(fingerSize[i]!) > 1e-9) throw new Error(`${man}: ${o.name} is moved or sized by a step; the fingers' table holds turns alone`);
          return [q16(o.quaternion.x), q16(o.quaternion.y), q16(o.quaternion.z), q16(o.quaternion.w)];
        });
        hold.getWorldPosition(p);
        hold.getWorldQuaternion(q);
        // (one side of the turn's two numberings all through, so that rows can be laid on each other)
        if (was && was.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
        was = q.clone();
        turnNow = [Math.round(q.x * 100000) / 100000, Math.round(q.y * 100000) / 100000, Math.round(q.z * 100000) / 100000, Math.round(q.w * 100000) / 100000];
        const r5 = (v: number): number => Math.round(v * 100000) / 100000;
        const place = [Math.round(p.x * 10000) / 10, Math.round(p.y * 10000) / 10, Math.round(p.z * 10000) / 10];
        // (Sal's fan is laid from his hold's place alone: cards.ts, `salFanHoldAt`)
        if (wrist) {
          wrist.getWorldPosition(w);
          return [...place, Math.round(w.x * 10000) / 10, Math.round(w.y * 10000) / 10, Math.round(w.z * 10000) / 10];
        }
        return [...place, r5(q.x), r5(q.y), r5(q.z), r5(q.w)];
      };
      // His home: the first step of his idle at the table, the pose he is drawn in where nothing of his plays
      // (drawn.ts, `book.home`; Sal's HOME_PERFORMANCE).
      const homeName = man === "Sal" ? SAL_HOME : `${man.toLowerCase()}.action.idle-at-the-table.1`;
      if (!r.clips.has(homeName)) throw new Error(`${man}: no performance ${homeName}`);
      r.pose(homeName, 0);
      const home = row();
      const homeTurn = turnNow;
      const homeArm = armNow;
      const homeFinger = fingerNow;
      const clips: Record<string, number[][]> = {};
      for (const name of [...r.clips.keys()].sort()) {
        const steps = (r.clips.get(name) as { steps: number }).steps;
        if (!(steps > 0)) throw new Error(`${name}: no count of steps`);
        clips[name] = [];
        for (let s = 0; s < steps; s += 1) {
          r.pose(name, s);
          clips[name]!.push(row());
          (turns[name] ??= []).push(turnNow);
          if (path.length > 0) (arm[name] ??= []).push(armNow);
          if (fingers.length > 0) (finger[name] ??= []).push(fingerNow);
        }
      }
      r.pose(homeName, 0);
      const head = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. ${man}'s left hold (the node his fan of cards is drawn from) on every step of every performance: x y z in millimetres of the room${man === "Sal" ? ", then his left wrist's place (the bone hand_L) x y z in millimetres" : ", then its turn x y z w"} (src/scenes/table/fanhold.ts).",\n  "home": ${JSON.stringify(home)},\n  "clips": {\n`;
      out[man] = head + Object.entries(clips).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      if (man === "Sal") {
        const turnHead = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. Sal's left hold (the node his fan of cards is drawn from) on every step of every performance: its turn x y z w in the room, one numbering all through. The rows of fanhold.sal.json, step for step.",\n  "home": ${JSON.stringify(homeTurn)},\n  "clips": {\n`;
        out.SalTurn = turnHead + Object.entries(turns).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      }
      if (armOf) {
        // THE ARM. A node turns where its turn (in 1/32767) differs on any step from its turn at home. The nodes
        // over the first one that turns stand still: their whole place and turn in the room is one fixed frame
        // (it must have no size of its own, and no node under it either: the port lays turns and lengths,
        // nothing else). Under it each node has its fixed place in its parent and either a fixed turn or a turn
        // per step.
        const turnsAt = path.map((_, i) => Object.values(arm).some((rows) => rows.some((a) => a[i]!.some((v, k) => v !== homeArm[i]![k]))));
        const first = turnsAt.indexOf(true);
        if (first < 1) throw new Error(`${man}: no bone on the way to his left hold turns, or the top one does`);
        r.pose(homeName, 0);
        r.root.updateMatrixWorld(true);
        const baseP = new THREE.Vector3();
        const baseQ = new THREE.Quaternion();
        const baseS = new THREE.Vector3();
        path[first - 1]!.matrixWorld.decompose(baseP, baseQ, baseS);
        if (baseS.distanceTo(new THREE.Vector3(1, 1, 1)) > 1e-6) throw new Error(`${man}: the frame over ${path[first]!.name} has a size of its own (${baseS.toArray().join(", ")})`);
        for (let i = first; i < path.length; i += 1) if (pathSize[i]!.distanceTo(new THREE.Vector3(1, 1, 1)) > 1e-6) throw new Error(`${man}: ${path[i]!.name} has a size of its own`);
        const r7 = (v: number): number => Math.round(v * 1e7) / 1e7;
        const moving = path.map((_, i) => i).filter((i) => i >= first && turnsAt[i]);
        const nodes = path.slice(first).map((o, k) => ({ name: o.name, at: pathAt[first + k]!.toArray().map(r7), turn: turnsAt[first + k] ? null : path[first + k]!.quaternion.toArray().map(r7) }));
        if (!nodes.some((n) => n.name === armOf.wrist)) throw new Error(`${man}: ${armOf.wrist} is not on the way to his left hold under the first bone that turns`);
        // (every distinct row once, in the order the steps come to it; a step names its row)
        const rowsOf: number[][] = [];
        const rowAt = new Map<string, number>();
        const nameRow = (a: number[][]): number => {
          const flat = moving.flatMap((i) => a[i]!);
          const key = flat.join(",");
          let at = rowAt.get(key);
          if (at === undefined) {
            at = rowsOf.length;
            rowsOf.push(flat);
            rowAt.set(key, at);
          }
          return at;
        };
        const homeRow = nameRow(homeArm);
        const stepRows = Object.entries(arm).map(([name, rows]) => [name, rows.map(nameRow)] as const);
        const bytes = new Uint8Array(rowsOf.length * moving.length * 4 * 2);
        const view = new DataView(bytes.buffer);
        rowsOf.forEach((flat, n) => flat.forEach((v, k) => view.setInt16((n * flat.length + k) * 2, v, true)));
        const armHead = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. The way from ${man}'s body down to his left hold (the node his fan of cards is drawn from): base, the fixed frame over the first bone that turns (its place in metres, its turn x y z w, in the room); nodes, each node under it in order with its fixed place in its parent (metres) and its fixed turn, or null where it turns; turns, every distinct row of the turns x y z w of the nodes that turn, in their order, as whole numbers of 1/${ARM_TURN_UNIT} in 16 bits, the low byte first, base64 (rows of them, moving turns a row); home and clips, the row of each step. The same body, steps and order as ${armOf.table}.",\n  "base": ${JSON.stringify({ p: baseP.toArray().map(r7), q: baseQ.toArray().map(r7) })},\n  "nodes": ${JSON.stringify(nodes)},\n  "wrist": ${JSON.stringify(armOf.wrist)},\n  "moving": ${moving.length},\n  "rows": ${rowsOf.length},\n  "turns": ${JSON.stringify(Buffer.from(bytes).toString("base64"))},\n  "home": ${homeRow},\n  "clips": {\n`;
        out[armOf.key] = armHead + stepRows.map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      }
      if (fingers.length > 0) {
        // HIS LEFT FINGERS, the arm's way: a bone turns where its turn differs on any step from its turn at home;
        // each has its fixed place in the bone it stands under and either a fixed turn or a turn per step.
        const turnsAt = fingers.map((_, i) => Object.values(finger).some((rows) => rows.some((a) => a[i]!.some((v, k) => v !== homeFinger[i]![k]))));
        const moving = fingers.map((_, i) => i).filter((i) => turnsAt[i]);
        if (moving.length === 0) throw new Error(`${man}: no bone of his left fingers turns`);
        r.pose(homeName, 0);
        const r7 = (v: number): number => Math.round(v * 1e7) / 1e7;
        const nodes = fingers.map((o, i) => ({ name: o.name, under: fingerUnder[i]!, at: fingerAt[i]!.toArray().map(r7), turn: turnsAt[i] ? null : o.quaternion.toArray().map(r7) }));
        const rowsOf: number[][] = [];
        const rowAt = new Map<string, number>();
        const nameRow = (a: number[][]): number => {
          const flat = moving.flatMap((i) => a[i]!);
          const key = flat.join(",");
          let at = rowAt.get(key);
          if (at === undefined) {
            at = rowsOf.length;
            rowsOf.push(flat);
            rowAt.set(key, at);
          }
          return at;
        };
        const homeRow = nameRow(homeFinger);
        const stepRows = Object.entries(finger).map(([name, rows]) => [name, rows.map(nameRow)] as const);
        const bytes = new Uint8Array(rowsOf.length * moving.length * 4 * 2);
        const view = new DataView(bytes.buffer);
        rowsOf.forEach((flat, n) => flat.forEach((v, k) => view.setInt16((n * flat.length + k) * 2, v, true)));
        const fingersHead = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. The bones of ${man}'s left fingers under his wrist (hand_L, the wrist of fanhold.salarm.json): base, his wrist's own frame; nodes, each bone with the node it stands under (under, -1: his wrist), its fixed place in that (metres) and its fixed turn, or null where it turns; turns, every distinct row of the turns x y z w of the bones that turn, in their order, as whole numbers of 1/${ARM_TURN_UNIT} in 16 bits, the low byte first, base64 (rows of them, moving turns a row); home and clips, the row of each step. The same body, steps and order as fanhold.sal.json.",\n  "base": ${JSON.stringify({ p: [0, 0, 0], q: [0, 0, 0, 1] })},\n  "nodes": ${JSON.stringify(nodes)},\n  "wrist": "hand_L",\n  "moving": ${moving.length},\n  "rows": ${rowsOf.length},\n  "turns": ${JSON.stringify(Buffer.from(bytes).toString("base64"))},\n  "home": ${homeRow},\n  "clips": {\n`;
        out.SalFingers = fingersHead + stepRows.map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      }
    }
  } finally {
    rough.leave();
  }
  return out;
};

const main = async (): Promise<void> => {
  const made = await makeFanholdTables();
  const check = process.argv.includes("--check");
  let differs = 0;
  for (const [man, file, text] of [...MEN.map((m) => [m, FILES[m], made[m]] as const), ["Sal's turn", SAL_TURN_FILE, made.SalTurn] as const, ["Sal's arm", SAL_ARM_FILE, made.SalArm] as const, ["Vince's arm", VINCE_ARM_FILE, made.VinceArm] as const, ["Sal's fingers", SAL_FINGERS_FILE, made.SalFingers] as const]) {
    if (check) {
      let now = "";
      try { now = readFileSync(file, "utf8"); } catch { now = ""; }
      const same = now === text;
      if (!same) differs += 1;
      console.log(`${man}: ${file} ${same ? "is what the tool makes" : "DIFFERS from what the tool makes"}`);
    } else {
      writeFileSync(file, text);
      const t = JSON.parse(text) as { home: number[]; clips: Record<string, number[][]> };
      console.log(`${man}: wrote ${file}, ${text.length} bytes, ${Object.keys(t.clips).length} performances; home ${JSON.stringify(t.home)}`);
    }
  }
  if (differs > 0) process.exit(1);
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) void main();
