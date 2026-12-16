// MAKES src/scenes/table/fanhold.vince.json, fanhold.donnie.json, fanhold.sal.json AND fanhold.salturn.json (fanhold.ts): where a man's left hold
// (`body.holds.L`, the node his fan of cards is drawn from) stands on every step of every performance of his
// body's file, in the room. The way src/scenes/men/own.tool.ts makes his own things' places.
//
//   npx tsx src/scenes/table/fanhold.tool.ts            writes the four files
//   npx tsx src/scenes/table/fanhold.tool.ts --check    holds the four files against what it makes; exit 1 where one differs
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
export type Made = Record<Man, string> & { SalTurn: string };

/** The four files and where they are (tests/table.fanholdmade.test.ts holds them against `makeFanholdTables`). */
export const fanholdFiles = (): Record<keyof Made, string> => ({ ...FILES, SalTurn: SAL_TURN_FILE });

/** The text of the four files as the bodies' files make them now; nothing is written. */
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
      const row = (): number[] => {
        r.root.updateMatrixWorld(true);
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
      const clips: Record<string, number[][]> = {};
      for (const name of [...r.clips.keys()].sort()) {
        const steps = (r.clips.get(name) as { steps: number }).steps;
        if (!(steps > 0)) throw new Error(`${name}: no count of steps`);
        clips[name] = [];
        for (let s = 0; s < steps; s += 1) {
          r.pose(name, s);
          clips[name]!.push(row());
          (turns[name] ??= []).push(turnNow);
        }
      }
      r.pose(homeName, 0);
      const head = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. ${man}'s left hold (the node his fan of cards is drawn from) on every step of every performance: x y z in millimetres of the room${man === "Sal" ? ", then his left wrist's place (the bone hand_L) x y z in millimetres" : ", then its turn x y z w"} (src/scenes/table/fanhold.ts).",\n  "home": ${JSON.stringify(home)},\n  "clips": {\n`;
      out[man] = head + Object.entries(clips).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      if (man === "Sal") {
        const turnHead = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. Sal's left hold (the node his fan of cards is drawn from) on every step of every performance: its turn x y z w in the room, one numbering all through. The rows of fanhold.sal.json, step for step.",\n  "home": ${JSON.stringify(homeTurn)},\n  "clips": {\n`;
        out.SalTurn = turnHead + Object.entries(turns).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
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
  for (const [man, file, text] of [...MEN.map((m) => [m, FILES[m], made[m]] as const), ["Sal's turn", SAL_TURN_FILE, made.SalTurn] as const]) {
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
