// RIDES ON LATE PUSHES (call 194, M105 (a)): pipeline/blender/look/sculpt.py (`Sculpt.warp(..., rest=...)`)
// and build_head.py. A lateOp marked `rides` (true or a share 0..1) is read at the point's rest place
// rather than its displaced place, with optional `ridesFromZ: [zA, zB, shareOver]` varying the share
// over height in the common frame. A head with no `rides` word must come out byte-for-byte identical.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const runPy = (code: string): string =>
  execFileSync("python3", ["-c", code], { encoding: "utf8", cwd: process.cwd() }).trim();

const hasPythonNumpy = (() => {
  try {
    execFileSync("python3", ["-c", "import numpy"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

const hasBlenderAndTemplates =
  existsSync(".tools/blender/blender") && existsSync(".tools/templates/ICT-FaceKit");

describe("look: rides and ridesFromZ on lateOps in pipeline/blender/look/sculpt.py", () => {
  it.skipIf(!hasPythonNumpy)("Sculpt.warp with no rides word is byte-for-byte identical with or without rest", () => {
    const out = runPy(`
import json, sys, numpy as np
sys.path.insert(0, "pipeline/blender/look")
from sculpt import Sculpt

spec = json.load(open("pipeline/blender/sal/sal.json"))["sculpt"]
# Strip any rides / ridesFromZ words from lateOps
no_rides = dict(spec)
no_rides["lateOps"] = [{k: v for k, v in op.items() if k not in ("rides", "ridesFromZ")} for op in spec.get("lateOps", [])]
S = Sculpt(no_rides, template="ict_facekit")

rng = np.random.default_rng(194)
P0 = rng.uniform([-0.06, -0.05, -0.05], [0.06, 0.02, 0.03], size=(256, 3))
P = P0 + rng.uniform(-0.008, 0.008, size=P0.shape)

a = S.warp(P)
b = S.warp(P, rest=P0)
assert a.tobytes() == b.tobytes(), "no-rides warp differed when rest was passed"

# Also check rides: 0 and rides: False
zero_rides = dict(spec)
zero_rides["lateOps"] = [dict(op, rides=0) for op in no_rides["lateOps"]]
S0 = Sculpt(zero_rides, template="ict_facekit")
c = S0.warp(P, rest=P0)
assert a.tobytes() == c.tobytes(), "rides=0 warp differed from no-rides warp"
print("OK")
`);
    expect(out).toBe("OK");
  });

  it.skipIf(!hasPythonNumpy)("rides: true, rides: 0.8, ridesFromZ, and rest=None follow their exact formula", () => {
    const out = runPy(`
import sys, numpy as np
sys.path.insert(0, "pipeline/blender/look")
from sculpt import Sculpt, displace, smooth

base_op = {"op": "blob", "at": [0.03, -0.015, -0.014], "radius": [0.02, 0.03, 0.007], "move": [0.0, -0.015, 0.0]}
P0 = np.array([
    [0.03, -0.015, -0.010],  # below zA (-0.005)
    [0.03, -0.015, -0.003],  # midway between zA and zB
    [0.03, -0.015,  0.002],  # above zB (-0.001)
], dtype=np.float64)
P = P0 + np.array([[0.0, 0.0, 0.006], [0.0, 0.0, 0.006], [0.0, 0.0, 0.006]], dtype=np.float64)

def mk(late):
    return Sculpt({"ops": [], "lateOps": late, "scale": [1.0, 1.0, 1.0]})

# At rest (rest=None), rides has no effect
S_plain = mk([dict(base_op)])
S_full = mk([dict(base_op, rides=True)])
assert S_plain.warp(P0).tobytes() == S_full.warp(P0).tobytes(), "rest=None differed"

# rides=True evaluates at rest (P0) instead of P
expected_full = P + displace([base_op], P0)
got_full = S_full.warp(P, rest=P0)
assert np.allclose(got_full, expected_full, atol=1e-15), f"rides=True mismatch: {got_full} vs {expected_full}"
assert not np.allclose(got_full, S_plain.warp(P), atol=1e-6), "rides=True should differ from non-riding when moved"

# rides=0.8 blends 0.8 at rest + 0.2 at P
S_08 = mk([dict(base_op, rides=0.8)])
expected_08 = P + 0.8 * displace([base_op], P0) + 0.2 * displace([base_op], P)
assert np.allclose(S_08.warp(P, rest=P0), expected_08, atol=1e-15), "rides=0.8 mismatch"

# rides=0.8 with ridesFromZ=[-0.005, -0.001, 0.0]
S_z = mk([dict(base_op, rides=0.8, ridesFromZ=[-0.005, -0.001, 0.0])])
got_z = S_z.warp(P, rest=P0)
# Point 0 (z=-0.010 <= -0.005): share is 0.8
assert np.allclose(got_z[0], expected_08[0], atol=1e-15), "below zA should use rides=0.8"
# Point 2 (z=0.002 >= -0.001): share is 0.0 (same as non-riding)
assert np.allclose(got_z[2], S_plain.warp(P)[2], atol=1e-15), "above zB should use share 0.0"
# Point 1 (z=-0.003, midpoint): smooth(-0.005, -0.001, -0.003) == 0.5 -> share is 0.4
r_mid = 0.8 + (0.0 - 0.8) * float(smooth(-0.005, -0.001, np.array([-0.003]))[0])
expected_mid = P[1] + r_mid * displace([base_op], P0[1:2])[0] + (1.0 - r_mid) * displace([base_op], P[1:2])[0]
assert np.allclose(got_z[1], expected_mid, atol=1e-15), "between zA and zB should interpolate smoothly"
print("OK")
`);
    expect(out).toBe("OK");
  });

  it.skipIf(!hasBlenderAndTemplates)(
    "a full head built with no rides word comes out byte-for-byte identical with vs without rest passed",
    { timeout: 180_000 },
    () => {
      const root = resolve(process.cwd());
      const work = mkdtempSync(join(tmpdir(), "look-rides-byte-"));
      try {
        const sal = JSON.parse(readFileSync(join(root, "pipeline/blender/sal/sal.json"), "utf8"));
        sal.sculpt.lateOps = (sal.sculpt.lateOps as Record<string, unknown>[]).map((op) => {
          const copy = { ...op };
          delete copy.rides;
          delete copy.ridesFromZ;
          return copy;
        });

        const buildOne = (tag: string, stripRest: boolean): { film: Buffer; rough: Buffer } => {
          const tree = join(work, `tree_${tag}`);
          const outDir = join(work, `out_${tag}`);
          mkdirSync(join(tree, "pipeline/blender/look"), { recursive: true });
          mkdirSync(join(tree, "pipeline/blender/sal"), { recursive: true });
          mkdirSync(join(tree, "config"), { recursive: true });
          for (const f of ["build_head.py", "sculpt.py", "templates.py", "measure_face.py", "look.json", "speech_from_units.json"]) {
            cpSync(join(root, "pipeline/blender/look", f), join(tree, "pipeline/blender/look", f));
          }
          if (stripRest) {
            const bhPath = join(tree, "pipeline/blender/look/build_head.py");
            const bh = readFileSync(bhPath, "utf8");
            const stripped = bh.replace("S.warp(P0[rs] + step * d[rs], rest=P0[rs])", "S.warp(P0[rs] + step * d[rs])");
            expect(stripped, "build_head.py passes rest=P0[rs] to S.warp").not.toBe(bh);
            writeFileSync(bhPath, stripped, "utf8");
          }
          writeFileSync(join(tree, "pipeline/blender/sal/sal.json"), JSON.stringify(sal, null, 2), "utf8");
          cpSync(join(root, "config/look.json"), join(tree, "config/look.json"));
          symlinkSync(join(root, ".tools"), join(tree, ".tools"));
          execFileSync(
            join(root, ".tools/blender/blender"),
            [
              "--background",
              "--factory-startup",
              "--python",
              join(tree, "pipeline/blender/look/build_head.py"),
              "--",
              join(root, "config/showcase.json"),
              "Sal",
              "ict_facekit",
              outDir,
              "--stills=none",
              "--export",
            ],
            { cwd: root, stdio: "pipe" }
          );
          return {
            film: readFileSync(join(outDir, "sal-head.film.glb")),
            rough: readFileSync(join(outDir, "sal-head.rough.glb")),
          };
        };

        const withRidesCode = buildOne("with", false);
        const withoutRest = buildOne("without", true);
        expect(Buffer.compare(withRidesCode.film, withoutRest.film), "film .glb bytes").toBe(0);
        expect(Buffer.compare(withRidesCode.rough, withoutRest.rough), "rough .glb bytes").toBe(0);
      } finally {
        rmSync(work, { recursive: true, force: true });
      }
    }
  );
});
