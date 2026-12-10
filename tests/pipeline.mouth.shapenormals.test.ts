// A HEAD WHOSE SHAPES CARRY A NORMAL GOES THROUGH THE MOUTH'S TOOL WITH ITS ROWS AS THE FILE SAYS THEM
// (B4644, lead, Dec 8, 2026, 9:43 PM MT: "Donnie's second's two tool finds go on your list by name; mend them as TOOL
// commits of their own, each with a row first, before the next fit that reads a shape's normals.")
//
// The two finds (Donnie's second, Dec 8, 2026, 9:40 PM MT, on his trial of his c98d90c06; no landed head carries such rows):
//   1. pipeline/mouth/teeth_nodes.py stops: "a head whose shapes carry more than POSITION is not handled".
//   2. pipeline/mouth/fit_mouth.py reads a shape NORMAL held as normalized signed bytes as whole numbers (-127 to 127 where
//      the file says c/127) and writes it back as floats.
// A glTF shape's NORMAL is a step added to the rest normal, as its POSITION is added to the rest point.
//
// What is built: Donnie's rough head pair before the mouth (the file his built record names, read at the record's commit,
// as tests/pipeline.mouth.bytes.test.ts reads it) with a NORMAL laid into every shape by pipeline/mouth/shape_normals_row.py:
// in mouthSmileLeft and mouthSmileRight a row at each point the shape moves, 0 elsewhere. Then the tool as build.sh runs it.
// Row A holds the rows as normalized signed bytes and reads fit_mouth.py's own file (teeth_nodes.py not run), so it tells
// of find 2 alone. Row B holds the same numbers as floats, which fit_mouth.py passes, and runs teeth_nodes.py after, so it
// tells of find 1 alone. Each named shape's rows in the head's draw must be rows of the trial (to a thousandth of a 127th),
// none greater than 1 in any part, and at least nine in ten of the trial's distinct rows must still be held (the fit takes
// the old lining's points out, so not every one need be).
// The tool's own new points get a NORMAL row of 0 in every shape (fit_mouth.py); the two teeth draws carry POSITION alone.
// Where the record's commit is not in the clone the rows fail, as Donnie's bytes rows do (git fetch origin agent/head-donnie-second).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Tier = { in: string; out: string };
type Man = { from: string; readAt: string; film: Tier; rough: Tier };
type Shape = { carriesNormal: boolean; rowsNot0?: number; greatestPart?: number; rowsThatAreNoRowOfTheTrial?: number; theTrialsRowsNot0: number; theTrialsDistinctRows?: number; ofThoseHeldAtLeastOnce?: number };
type Read = { shapes: Record<string, Shape>; otherDrawsWhoseShapesCarryNormal: string[]; draws: string[] };

const REC = (JSON.parse(readFileSync("pipeline/mouth/built/bytes.json", "utf8")) as { men: Record<string, Man> }).men["donnie"]!;
const SHAPES = ["mouthSmileLeft", "mouthSmileRight"];
const KEPT_SHARE = 0.9;
const python = (args: string[]): string => execFileSync("python3", args, { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26, env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }).toString();
const sha = (b: Buffer): string => createHash("sha256").update(b).digest("hex");

const build = (dir: string, held: "bytes" | "floats"): { trial: string; fitted: string } => {
  const head = execFileSync("git", ["show", `${REC.readAt}:public/assets/men/donnie-head.rough.glb`], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
  expect(sha(head), `donnie-head.rough.glb at ${REC.readAt.slice(0, 8)} is the file his built record names`).toBe(REC.rough.in);
  const headFile = join(dir, "donnie-head.rough.glb"), trial = join(dir, "trial.glb"), fitted = join(dir, "fitted.glb");
  writeFileSync(headFile, head);
  console.log(`[shapenormals] ${held}: the trial head: ${python(["pipeline/mouth/shape_normals_row.py", "make", "--in", headFile, "--out", trial, "--shapes", SHAPES.join(","), "--as", held]).trim()}`);
  python(["pipeline/mouth/fit_mouth.py", "--man", "donnie", "--tier", "rough", "--in", trial, "--out", fitted, "--report", join(dir, "report.json"), "--from", REC.from]);
  return { trial, fitted };
};
const read = (trial: string, fitted: string): Read => JSON.parse(python(["pipeline/mouth/shape_normals_row.py", "read", "--trial", trial, "--fitted", fitted, "--shapes", SHAPES.join(",")])) as Read;
const hold = (r: Read): void => {
  for (const nm of SHAPES) {
    const s = r.shapes[nm]!;
    expect(s.carriesNormal, `${nm} carries a NORMAL in the head's draw`).toBe(true);
    expect(s.greatestPart!, `${nm}: the greatest part of a NORMAL row (a step of half a unit long was laid in)`).toBeLessThanOrEqual(1);
    expect(s.rowsThatAreNoRowOfTheTrial!, `${nm}: rows of the fitted head that are no row of the trial's`).toBe(0);
    expect(s.ofThoseHeldAtLeastOnce! / Math.max(1, s.theTrialsDistinctRows!), `${nm}: the share of the trial's ${s.theTrialsDistinctRows} distinct rows still held`).toBeGreaterThanOrEqual(KEPT_SHARE);
  }
};

describe("a head whose shapes carry a NORMAL goes through the mouth's tool with its rows as the file says them (Donnie rough, a trial head made here)", () => {
  it("A, fit_mouth.py: a shape NORMAL held as normalized signed bytes is read as c/127 and comes out with the trial's own rows", () => {
    const dir = mkdtempSync(join(tmpdir(), "mouth-shapenormals-"));
    try {
      const { trial, fitted } = build(dir, "bytes");
      const r = read(trial, fitted);
      console.log(`[shapenormals] A, after fit_mouth.py: ${JSON.stringify(r.shapes)}`);
      hold(r);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 600_000);

  it("B, teeth_nodes.py: a head whose shapes carry POSITION and NORMAL passes it, the head's draw keeps the rows and the teeth draws carry POSITION alone", () => {
    const dir = mkdtempSync(join(tmpdir(), "mouth-shapenormals-"));
    try {
      const { trial, fitted } = build(dir, "floats");
      const fit = JSON.parse(readFileSync("pipeline/mouth/fit/donnie.json", "utf8")) as { teethNodes?: string };
      expect(fit.teethNodes, "Donnie's fit names teethNodes").toBeTruthy();
      const nodes = join(dir, "nodes.glb");
      let stopped = "";
      try {
        python(["pipeline/mouth/teeth_nodes.py", fitted, nodes, "--material", fit.teethNodes!, "--report", join(dir, "nodes.json")]);
      } catch (e) {
        stopped = String((e as { stderr?: Buffer }).stderr ?? e).trim().split("\n").pop() ?? "stopped";
      }
      console.log(`[shapenormals] B, teeth_nodes.py: ${stopped ? `stopped: ${stopped}` : "ran"}`);
      expect(stopped, "teeth_nodes.py's last line where it stops").toBe("");
      const r = read(trial, nodes);
      console.log(`[shapenormals] B, after teeth_nodes.py: ${JSON.stringify(r)}`);
      hold(r);
      expect(r.draws, "the two teeth draws stand").toEqual(expect.arrayContaining(["teeth_upper", "teeth_lower"]));
      expect(r.otherDrawsWhoseShapesCarryNormal, "draws other than the head's whose shapes carry a NORMAL").toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 600_000);
});
