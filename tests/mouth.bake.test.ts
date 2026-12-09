// pipeline/mouth/bake.py on a head that names no hollow (the lead's B5151, Dec 9, 2026). MEASURED by Vince's second
// builder: on a head whose mesh names no `mouthInside` (no piece fitted yet) bake.py stopped with KeyError
// 'mouthInside', so no speech shape of such a head could be drawn in the game's page. A face is baked from the
// head's own shapes and needs no hollow; only --probe and --cut do. The head read here is the tree's Vince rough head
// with the hollow's name taken out of its json in a copy under the temp dir (the file in the tree is not written;
// where the tree's head already names no hollow the copy is that head as it is).
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const hasPython = (() => {
  try {
    execFileSync("python3", ["-c", "import numpy, scipy"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

/** A copy of a .glb with `extras.mouthInside` taken off every mesh; the binary part is kept byte for byte. */
const withoutTheHollowsName = (src: string, dst: string): number => {
  const f = readFileSync(src);
  const jsonLen = f.readUInt32LE(12);
  const g = JSON.parse(f.subarray(20, 20 + jsonLen).toString("utf8"));
  let taken = 0;
  for (const m of g.meshes ?? []) {
    if (m.extras && "mouthInside" in m.extras) {
      delete m.extras.mouthInside;
      taken += 1;
    }
  }
  let json = Buffer.from(JSON.stringify(g), "utf8");
  if (json.length % 4) json = Buffer.concat([json, Buffer.alloc(4 - (json.length % 4), 0x20)]);
  const rest = f.subarray(20 + jsonLen);
  const head = Buffer.alloc(20);
  f.copy(head, 0, 0, 12);
  head.writeUInt32LE(20 + json.length + rest.length, 8);
  head.writeUInt32LE(json.length, 12);
  head.writeUInt32LE(0x4e4f534a, 16);
  writeFileSync(dst, Buffer.concat([head, json, rest]));
  return taken;
};

describe("pipeline/mouth/bake.py: a head that names no hollow", () => {
  it.skipIf(!hasPython)("Vince's head bakes viseme_aa: exit 0, no shape missing", () => {
    const dir = mkdtempSync(join(tmpdir(), "mouth-bake-"));
    try {
      const head = join(dir, "vince-head.rough.glb");
      const out = join(dir, "baked.glb");
      withoutTheHollowsName("public/assets/men/vince-head.rough.glb", head);
      const g = JSON.parse(readFileSync(head).subarray(20, 20 + readFileSync(head).readUInt32LE(12)).toString("utf8"));
      expect(g.meshes.some((m: { extras?: Record<string, unknown> }) => m.extras && "mouthInside" in m.extras)).toBe(false);
      // execFileSync throws on any exit but 0
      const printed = execFileSync(
        "python3",
        ["pipeline/mouth/bake.py", "--man", "vince", "--glb", head, "--mix", '{"viseme_aa":1}', "--out", out],
        { encoding: "utf8", cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"] },
      );
      const note = JSON.parse(printed.trim().split("\n").pop() as string);
      expect(note.shapesNotInTheHead).toEqual([]);
      expect(note.mix).toEqual({ viseme_aa: 1 });
      expect(existsSync(out)).toBe(true);
      expect(statSync(out).size).toBe(note.bytes);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
