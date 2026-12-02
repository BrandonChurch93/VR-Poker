// Scripted inputs (src/core/CONTRACT.md, section B): a list of rows, each at its tick number, turned into
// the same Inputs every other source gives. Used by hands(script) of the frame interface, by tests and by takes.
// A pose given in a row holds until a later row changes it; presses count on their own tick only.
import type { PlayerInput } from "../game/game";
import type { ShowcaseConfig } from "./config";
import { stillInputs, type HandInput, type InputSource, type Inputs, type Pose } from "./world";

export interface ScriptRow {
  tick: number;
  head?: Pose;
  left?: Partial<HandInput>;
  right?: Partial<HandInput>;
  presses?: string[];
  /** Shorthand for presses of "move:<json>": moves handed straight to the game on this tick (tests and scripts only). */
  moves?: PlayerInput[];
}

/** The rows of a script in tick order, each checked: a row that is not usable is dropped with a note. */
export const cleanScript = (rows: readonly ScriptRow[], note: (text: string) => void = () => {}): ScriptRow[] => {
  const good: ScriptRow[] = [];
  for (const [i, row] of (Array.isArray(rows) ? rows : []).entries()) {
    if (!row || !Number.isInteger(row.tick) || row.tick < 0) {
      note(`row ${i} of the hand script has no whole tick number; it is left out.`);
      continue;
    }
    good.push(row);
  }
  // A stable sort: rows of one tick keep the order they were written in.
  return good.map((row, i) => ({ row, i })).sort((a, b) => a.row.tick - b.row.tick || a.i - b.i).map((x) => x.row);
};

export const scriptedSource = (script: readonly ScriptRow[], c: ShowcaseConfig): InputSource => {
  const rows = cleanScript(script);
  return {
    name: "scripted",
    at(tick) {
      const inputs: Inputs = stillInputs(tick, c);
      for (const row of rows) {
        if (row.tick > tick) break;
        if (row.head) inputs.head = row.head;
        if (row.left) inputs.hands.left = { ...inputs.hands.left, ...row.left };
        if (row.right) inputs.hands.right = { ...inputs.hands.right, ...row.right };
        if (row.tick === tick) {
          for (const p of row.presses ?? []) inputs.presses.push(p);
          for (const m of row.moves ?? []) inputs.presses.push(`move:${JSON.stringify(m)}`);
        }
      }
      return inputs;
    },
  };
};
