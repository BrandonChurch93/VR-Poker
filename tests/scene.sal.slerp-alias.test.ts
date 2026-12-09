// B3600 (4) (the lead, Dec 8, 2026, 5:31 AM MT): NO slerpQuaternions GIVEN ITS OWN RECEIVER.
//
// three 0.185.0, node_modules/three/src/math/Quaternion.js: `slerpQuaternions(qa, qb, t)` is
// `this.copy(qa).slerp(qb, t)`. Called as `x.slerpQuaternions(a, x, t)` the receiver is overwritten by `a`
// before `qb` is read, so the answer is `a` for every t: the turn that stood in `x` is lost (found in
// src/scenes/sal/built/serve.ts, the end of applyArm: his arm stayed at its saved pose under a weight of 0.15
// and took the whole solved pose in one tick, 83.5 mm of his hand; tests/scene.sal.head-takeoff-calledoff).
// Called as `x.slerpQuaternions(x, b, t)` the copy is of itself; by the lead's word it is named all the same
// (`x.slerp(b, t)` says it plainly).
//
// THE ROW: every file under src (.ts, .tsx, .mjs, .js) is read as text; each call `<receiver>.slerpQuaternions(
// <first>, <second>, <t>)` whose receiver, with spaces and a trailing `!` taken off, is the same text as its
// first or its second quaternion is named with its file and line. None is allowed. The read is of the text
// alone: two names for one object are not seen.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "src");
const NAME = ".slerpQuaternions(";

const filesUnder = (dir: string): string[] => {
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...filesUnder(path));
    else if (/\.(ts|tsx|mjs|js)$/.test(name)) out.push(path);
  }
  return out;
};
const bare = (s: string): string => s.replace(/\s+/g, "").replace(/!+$/, "");
const OPEN = "([{";
const CLOSE = ")]}";

/** The receiver's text: back from `at` (the dot of `.slerpQuaternions`) over names, dots, `!`, `?.` and whole brackets. */
const receiverBefore = (text: string, at: number): string => {
  let i = at - 1;
  for (; i >= 0; i--) {
    const c = text[i]!;
    if (CLOSE.includes(c)) {
      let depth = 0;
      for (; i >= 0; i--) {
        if (CLOSE.includes(text[i]!)) depth++;
        else if (OPEN.includes(text[i]!) && --depth === 0) break;
      }
      continue;
    }
    if (/[A-Za-z0-9_$.!?]/.test(c)) continue;
    break;
  }
  return text.slice(i + 1, at);
};
/** The arguments of the call whose `(` is at `open`, split at the commas of its own depth. */
const argsFrom = (text: string, open: number): string[] => {
  const args: string[] = [];
  let depth = 0;
  let start = open + 1;
  for (let i = open; i < text.length; i++) {
    const c = text[i]!;
    if (OPEN.includes(c)) depth++;
    else if (CLOSE.includes(c)) {
      if (--depth === 0) {
        args.push(text.slice(start, i));
        break;
      }
    } else if (c === "," && depth === 1) {
      args.push(text.slice(start, i));
      start = i + 1;
    }
  }
  return args;
};

interface Call {
  where: string;
  receiver: string;
  first: string;
  second: string;
}
const callsIn = (path: string): Call[] => {
  const text = readFileSync(path, "utf8");
  const out: Call[] = [];
  for (let at = text.indexOf(NAME); at >= 0; at = text.indexOf(NAME, at + 1)) {
    const args = argsFrom(text, at + NAME.length - 1);
    const line = text.slice(0, at).split("\n").length;
    out.push({
      where: `${relative(join(SRC, ".."), path)}:${line}`,
      receiver: bare(receiverBefore(text, at)),
      first: bare(args[0] ?? ""),
      second: bare(args[1] ?? ""),
    });
  }
  return out;
};

describe("B3600 (4): no slerpQuaternions is given its own receiver (every file under src, read as text)", () => {
  it("no call under src names its receiver as its first or its second quaternion", () => {
    const files = filesUnder(SRC);
    const calls = files.flatMap(callsIn);
    const unread = calls.filter((c) => !c.receiver || !c.first || !c.second);
    const own = calls.filter(
      (c) => c.receiver === c.first || c.receiver === c.second,
    );
    console.log(
      `B3600 (4): ${files.length} files under src read, ${calls.length} calls of slerpQuaternions: ${calls.map((c) => c.where).join(", ")}. Given their own receiver: ${own.length}${own.length ? ": " : ""}${own.map((c) => `${c.where} \`${c.receiver}\` as its ${c.receiver === c.second ? "second" : "first"} quaternion`).join("; ")}`,
    );
    expect(
      calls.length,
      "calls of slerpQuaternions found under src (the read finds the ones that stand)",
    ).toBeGreaterThan(0);
    expect(
      unread.map((c) => c.where),
      "calls whose receiver or quaternions the read could not take",
    ).toEqual([]);
    expect(
      own.map(
        (c) =>
          `${c.where} \`${c.receiver}\` as its ${c.receiver === c.second ? "second" : "first"} quaternion`,
      ),
      "calls of slerpQuaternions given their own receiver",
    ).toEqual([]);
  });
});
