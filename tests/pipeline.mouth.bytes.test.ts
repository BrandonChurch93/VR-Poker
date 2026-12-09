// WHAT THE MOUTH'S TOOL WRITES STAYS BYTE FOR BYTE WHAT IT WROTE (B2648 (2), lead, Dec 7, 2026, 10:41 AM MT).
//
// "The fit knob as a named per-man value for Donnie alone, with a row that every landed pair's bytes stay equal, row
// first." A knob that one man's fit names must move no byte of another man's pair, and none of his own until his fit
// names it. So each man whose fit stands in pipeline/mouth/fit and whose head pair is on record is built here again,
// as pipeline/mouth/build.sh builds him (fit_mouth.py, then teeth_nodes.py when his fit names teethNodes), into a
// folder of the machine's own, and the sha256 of what is written is held to pipeline/mouth/built/bytes.json.
//
// Donnie: `out` is the landed file in public/assets/men, and the row holds the two to one another as well, so that
// his fit and his pair cannot drift apart. His head pair before the mouth is read at 47ee8bddd (Dec 8, 2026, the lead's
// B4128: Donnie's second's film ecafd11e, his carry w7F, with his rough 0ede6f9a), the commit his built record names. It is a
// commit of agent/head-donnie-second and NOT of this branch's own history (until then the pair of 3304148b was read at dbbcddf7d,
// which is): in a clone that does not hold it his two rows fail, as the last paragraph here says; fetch it with
// git fetch origin agent/head-donnie-second. No mark is added for it.
// Sal: `out` is what the tool wrote at this row's first commit from the pair of 11b96c55, the commit his built
// record names. It is NOT the landed sal-head pair: the tool at that commit no longer writes Sal's landed bytes
// (film 0a5dfc27 built, ed95a212 landed; rough 5f7840a3 built, 7e9b950c landed), which is told in the row's print
// and is not this row's to judge. 11b96c55 is not in this branch's history. By B2690 (1) (lead, Dec 7, 2026,
// 11:23 AM MT: "Where 11b96c55 is missing in a clone the two rows for Sal are skipped with a printed line that names
// the commit to fetch; they do not fail.") his record carries `"whereMissing": "skip"`: in a clone without that commit
// his two rows print the commit to fetch and are counted as skipped, neither passed nor failed. A man whose record
// does not carry the mark (Donnie, whose commit is in this branch's own history) still fails where his commit is
// missing, since a row that cannot tell must not read as one that told.
//
// The tool (B3056 (1), lead, Dec 7, 2026, 6:46 PM MT): a man's fit may name the file of pipeline/mouth that fits him
// under `tool`; without it he is fitted by fit_mouth.py, as build.sh does. Sal's names fit_mouth_first.py (the first
// mouth's builder's tool, laid beside fit_mouth.py so that no byte of Donnie's pair moves). On the join Sal's record
// is his landed pair: from the pair of 5e7c5e7b2 that tool writes film 0fb38430 and rough d6e4f90a, the files in
// public/assets/men, and `landed` is true for him; the paragraph on Sal above tells the record of agent/mouth-inside.
//
// The piece is read as committed (pipeline/mouth/built/piece.<tier>.npz); make_piece.py is not run here.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Tier = { in: string; out: string };
type Man = { from: string; readAt: string; landed: boolean; whereMissing?: "skip"; film: Tier; rough: Tier };
const RECORD = JSON.parse(readFileSync("pipeline/mouth/built/bytes.json", "utf8")) as { men: Record<string, Man> };
const sha = (b: Buffer): string => createHash("sha256").update(b).digest("hex");
const python = (args: string[]): void => {
  execFileSync("python3", args, { stdio: "pipe", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } });
};

describe("the mouth's tool writes each man's pair byte for byte as pipeline/mouth/built/bytes.json holds it", () => {
  for (const [man, rec] of Object.entries(RECORD.men)) {
    for (const tier of ["rough", "film"] as const) {
      it(`${man} ${tier}: built again from the head pair of ${rec.from.slice(0, 8)}, the sha256 is the record's${rec.landed ? " and the landed file's" : ""}`, (ctx) => {
        const dir = mkdtempSync(join(tmpdir(), "mouth-bytes-"));
        try {
          let head: Buffer;
          try {
            head = execFileSync("git", ["show", `${rec.readAt}:public/assets/men/${man}-head.${tier}.glb`], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
          } catch {
            if (rec.whereMissing === "skip") {
              const note = `${man} ${tier}: SKIPPED, not told: ${man}'s head pair before the mouth is read at ${rec.readAt}, which is not in this clone; fetch it with: git fetch origin ${rec.readAt}`;
              console.log(note);
              ctx.skip(note);
            }
            throw new Error(`${man}'s head pair before the mouth is read at ${rec.readAt}, which is not in this clone (git fetch origin ${rec.readAt}); the row cannot tell and does not pass`);
          }
          expect(sha(head), `${man}-head.${tier}.glb at ${rec.readAt.slice(0, 8)} is the file his built record names`).toBe(rec[tier].in);
          const headFile = join(dir, `${man}-head.${tier}.glb`);
          writeFileSync(headFile, head);
          const fitted = join(dir, "fitted.glb");
          const fit = JSON.parse(readFileSync(`pipeline/mouth/fit/${man}.json`, "utf8")) as { teethNodes?: string; tool?: string };
          const tool = fit.tool ?? "fit_mouth.py";
          expect(tool, `the tool ${man}'s fit names is a .py file of pipeline/mouth`).toMatch(/^[A-Za-z0-9_]+\.py$/);
          python([`pipeline/mouth/${tool}`, "--man", man, "--tier", tier, "--in", headFile, "--out", fitted, "--report", join(dir, "report.json"), "--from", rec.from]);
          let built = fitted;
          if (fit.teethNodes) {
            built = join(dir, "nodes.glb");
            python(["pipeline/mouth/teeth_nodes.py", fitted, built, "--material", fit.teethNodes, "--report", join(dir, "nodes.json")]);
          }
          const got = sha(readFileSync(built));
          const landed = sha(readFileSync(`public/assets/men/${man}-head.${tier}.glb`));
          console.log(`${man} ${tier}: built ${got.slice(0, 12)}, the record ${rec[tier].out.slice(0, 12)}, the landed file ${landed.slice(0, 12)}${rec.landed ? "" : " (not held to the landed file; see this file's head)"}`);
          expect(got, `what the tool writes for ${man} ${tier}`).toBe(rec[tier].out);
          if (rec.landed) expect(got, `${man}'s landed ${tier} file is what his fit builds`).toBe(landed);
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      }, 600_000);
    }
  }
});
