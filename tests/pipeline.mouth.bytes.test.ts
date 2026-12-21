// B2648: reconstruct each recorded fit with build.sh's tool, optional teeth pass and committed piece.
// B16478: Donnie landed directly. Sal landed at a523cca8 and then changed in six recorded passes.
// His rough alignment needs the regenerated film normal pass; either named row must prove the pair.
// B2690 allows a skip only for an absent readAt commit marked whereMissing: "skip", never a missing
// blob at a present commit or a missing downstream trial. See B16478/README.md for offline inputs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Tier = { in: string; out: string };
type Man = { from: string; readAt: string; landed: boolean; whereMissing?: "skip"; film: Tier; rough: Tier };
type Level = "rough" | "film";
const RECORD = JSON.parse(readFileSync("pipeline/mouth/built/bytes.json", "utf8")) as { men: Record<string, Man> };
const sha = (b: Buffer): string => createHash("sha256").update(b).digest("hex");
const offline = { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_NO_REPLACE_OBJECTS: "1", GIT_ALLOW_PROTOCOL: "", PYTHONDONTWRITEBYTECODE: "1" };
const git = (args: string[], input?: string): Buffer =>
  execFileSync("git", args, { input, maxBuffer: 1 << 28, stdio: "pipe", env: offline });
const python = (args: string[]): void => {
  execFileSync("python3", args, { stdio: "pipe", env: offline });
};
const pathOf = (man: string, tier: Level) => `public/assets/men/${man}-head.${tier}.glb`;
const source = (man: string, tier: Level, rec: Man) => git(["show", `${rec.readAt}:${pathOf(man, tier)}`]);

function build(dir: string, man: string, tier: Level, rec: Man, head: Buffer): Buffer {
  expect(sha(head), `${man}-head.${tier}.glb at ${rec.readAt.slice(0, 8)} is the file his built record names`).toBe(rec[tier].in);
  const headFile = join(dir, `${man}-head.${tier}.glb`);
  writeFileSync(headFile, head);
  const fitted = join(dir, "fitted.glb");
  const fit = JSON.parse(readFileSync(`pipeline/mouth/fit/${man}.json`, "utf8")) as { teethNodes?: string; tool?: string };
  const tool = fit.tool ?? "fit_mouth.py";
  expect(tool, `the tool ${man}'s fit names is a .py file of pipeline/mouth`).toMatch(/^[A-Za-z0-9_]+\.py$/);
  if (man === "sal") {
    expect(tool).toBe("fit_mouth_first.py");
    expect(fit.teethNodes).toBeFalsy();
  }
  python([`pipeline/mouth/${tool}`, "--man", man, "--tier", tier, "--in", headFile, "--out", fitted, "--report", join(dir, "report.json"), "--from", rec.from]);
  let built = fitted;
  if (fit.teethNodes) {
    built = join(dir, "nodes.glb");
    python(["pipeline/mouth/teeth_nodes.py", fitted, built, "--material", fit.teethNodes, "--report", join(dir, "nodes.json")]);
  }
  const bytes = readFileSync(built);
  const got = sha(bytes);
  console.log(`${man} ${tier} input ${sha(head)} built ${got} record ${rec[tier].out}`);
  expect(got, `what the tool writes for ${man} ${tier}`).toBe(rec[tier].out);
  return bytes;
}

function exact(label: string, candidate: Buffer, target: Buffer) {
  if (!candidate.equals(target)) throw new Error(`${label}: ${sha(candidate)} != ${sha(target)}`);
}

function salPair(dir: string, rec: Man) {
  const historic = git(["show", "a523cca8ba4c20284e2ed9b0b15af14337408967:pipeline/mouth/built/bytes.json"]);
  expect(rec).toEqual(JSON.parse(historic.toString()).men.sal);
  expect(rec.landed).toBe(true);
  const levels = ["rough", "film"] as const;
  const fitted = {} as Record<Level, Buffer>;
  for (const tier of levels) {
    const scratch = join(dir, tier);
    mkdirSync(scratch);
    fitted[tier] = build(scratch, "sal", tier, rec, source("sal", tier, rec));
  }
  // postfit.py compares BOTH fresh fits byte-for-byte with their own a523cca8 blobs first.
  // The only outputs are new files under the stock test's private scratch directory.
  console.log(execFileSync("python3", ["-I", "-B", "-u", "tests/B16478/postfit.py", dir], { env: offline, encoding: "utf8" }));
  const final = {} as Record<Level, Buffer>;
  for (const tier of levels) {
    const path = pathOf("sal", tier);
    const candidate = readFileSync(join(dir, tier, "final.glb"));
    const tracked = git(["show", `HEAD:${path}`]);
    const working = readFileSync(path);
    exact(`tracked ${path}`, candidate, tracked);
    exact(`working ${path}`, candidate, working);
    const corrupt = Buffer.from(candidate);
    corrupt[corrupt.length - 1] ^= 1;
    expect(() => exact("one-bit", corrupt, working)).toThrow(/^one-bit:/);
    expect(() => exact("intermediate", fitted[tier], working)).toThrow(/^intermediate:/);
    console.log(`sal ${tier}: final ${sha(candidate)} matches HEAD and working; rejected one-bit and fit-only`);
    final[tier] = candidate;
  }
  return final;
}

// Cache the outcome, including a failure, without depending on test order or requiring both names to run.
let sal: Promise<Record<Level, Buffer>> | undefined;

describe("the mouth's tool writes each man's pair byte for byte as pipeline/mouth/built/bytes.json holds it", () => {
  for (const [man, rec] of Object.entries(RECORD.men)) {
    for (const tier of ["rough", "film"] as const) {
      it(`${man} ${tier}: built again from the head pair of ${rec.from.slice(0, 8)}, the sha256 is the record's${rec.landed ? " and the landed file's" : ""}`, async (ctx) => {
        const dir = mkdtempSync(join(tmpdir(), "mouth-bytes-"));
        try {
          if (man === "sal") expect(rec.readAt).toBe("7396dda57a3dfc869c8a2149048277dad556570c");
          const status = git(["cat-file", "--batch-check=%(objecttype)"], rec.readAt + "\n").toString().trim();
          if (status === `${rec.readAt} missing`) {
            if (rec.whereMissing === "skip") {
              const note = `${man} ${tier}: SKIPPED, not told: ${man}'s head pair before the mouth is read at ${rec.readAt}, which is not in this clone; fetch it with: git fetch origin ${rec.readAt}`;
              console.log(note);
              ctx.skip(note);
            }
            throw new Error(`${man}'s head pair before the mouth is read at ${rec.readAt}, which is not in this clone (git fetch origin ${rec.readAt}); the row cannot tell and does not pass`);
          }
          expect(status).toBe("commit");
          expect(git(["rev-parse", "--is-shallow-repository"]).toString().trim(), "full local history required").toBe("false");
          let candidate: Buffer;
          if (man === "sal") {
            sal ??= Promise.resolve().then(() => salPair(dir, rec));
            candidate = (await sal)[tier];
          } else {
            candidate = build(dir, man, tier, rec, source(man, tier, rec));
          }
          if (rec.landed) {
            const landed = readFileSync(pathOf(man, tier));
            expect(sha(candidate), `${man}'s landed ${tier} file is what his full pipeline builds`).toBe(sha(landed));
            exact(pathOf(man, tier), candidate, landed);
          }
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      }, 600_000);
    }
  }
});
