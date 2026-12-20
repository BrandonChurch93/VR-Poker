// No checkout: the synthetic pictures exist only as Git blobs until prepareReferences runs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

// In particular don't inherit GIT_DIR, alternate object stores, or a real reference directory.
const env = {
  PATH: process.env.PATH, GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: "1", GIT_NO_LAZY_FETCH: "1",
  GIT_AUTHOR_NAME: "Fixture", GIT_COMMITTER_NAME: "Fixture",
  GIT_AUTHOR_EMAIL: "fixture@example.invalid", GIT_COMMITTER_EMAIL: "fixture@example.invalid",
};
const probe = `
  import { prepareReferences } from "./tools/lib/reference-setup.mjs";
  let result;
  try {
    const dir = await prepareReferences();
    result = { dir, selected: process.env.VRPOKER_REFERENCE_COPY };
  } catch (e) { result = { error: e.message }; }
  console.log(JSON.stringify(result));
`;
const manifest = "MANIFEST.sha256";
const blocked = { error: expect.stringMatching(/^BLOCKED:/) };
const names = [...Array.from({ length: 14 }, (_, i) => "sample " + i + ".png"), "contact.jpg"];
const fixtures: string[] = [];
afterEach(() => {
  for (const path of fixtures.splice(0)) rmSync(path, { recursive: true, force: true });
});
const fixture = () => {
  const cwd = mkdtempSync(join(realpathSync(tmpdir()), "vrp-setup-"));
  fixtures.push(cwd);
  const at = (...p: string[]) => join(cwd, ...p);
  const git = (args: string[], input = "") =>
    execFileSync("git", args, { cwd, env, input, encoding: "utf8" }).trim();
  git(["init", "-q", "--template="]);
  copyFileSync(".gitignore", at(".gitignore"));
  mkdirSync(at("config"));
  mkdirSync(at("tools/lib"), { recursive: true });
  for (const file of ["reference-setup", "facts", "paths", "package-version"]) {
    const path = "tools/lib/" + file + ".mjs";
    copyFileSync(path, at(path));
  }
  const tree = (...rows: string[]) => git(["mktree", "-z", "--missing"], rows.join("\0") + "\0");
  const blob = (data: string, missing = false) => git(["hash-object", ...(missing ? [] : ["-w"]), "--stdin"], data);
  const seed = (variant = "") => {
    const keys = Object.fromEntries(names.slice(0, 14).map((name, i) =>
      ["K" + i, { file: "references/approved/" + (variant === "wrong key" && !i ? "absent.png" : name) }]));
    writeFileSync(at("config/showcase.json"), JSON.stringify({ keys }));
    let sums = "";
    const entries = names.map((original, i) => {
      const name = variant === "unsafe tree" && i === 14 ? "..\\escape" : original;
      const bytes = name + (variant === "new contact" && i === 14 ? " v2" : "");
      const hash = createHash("sha256").update(variant === "bad digest" && !i ? "wrong" : bytes).digest("hex");
      sums += hash + "  " + (variant === "unsafe manifest" && !i ? "../escape" : name) + "\n";
      if (variant === "duplicate" && !i) sums += sums;
      const id = blob(bytes, variant === "missing object" && !i);
      const mode = variant === "link mode" && i === 14 ? "120000" : "100644";
      return mode + " blob " + id + "\t" + name;
    });
    const pictures = tree(...entries, "100644 blob " + blob(sums) + "\t" + manifest);
    const refs = tree("040000 tree " + pictures + "\tapproved");
    const top = tree("040000 tree " + refs + "\treferences");
    git(["update-ref", "HEAD", git(["commit-tree", top, "-m", "Synthetic fixture"])]);
    return at("out/work/approved-" + pictures);
  };
  const run = (explicit?: string) => {
    const child = explicit === undefined ? env : { ...env, VRPOKER_REFERENCE_COPY: explicit };
    const output = execFileSync(process.execPath, ["--input-type=module", "-e", probe], { cwd, env: child, encoding: "utf8" });
    expect(existsSync(at("references"))).toBe(false);
    return JSON.parse(output.trim().split("\n").at(-1)!);
  };
  return { at, git, seed, run };
};

describe("reference setup at the command boundary", () => {
  it("materializes the complete tree once, reuses it across processes and separates changed trees", () => {
    const { git, seed, run } = fixture();
    const dir = seed();
    const first = run();
    expect(first).toEqual({ dir, selected: dir });
    expect(git(["check-ignore", "--", dir])).toBeTruthy();
    expect(readdirSync(dir).sort()).toEqual([...names, manifest].sort());
    const identities = () => [...names, manifest].map(name => {
      const stat = lstatSync(join(dir, name));
      expect(stat.isFile() && stat.nlink === 1).toBe(true);
      if (name !== manifest) expect(readFileSync(join(dir, name), "utf8")).toBe(name);
      return [stat.ino, stat.ctimeMs];
    });
    const before = identities();
    expect(run()).toEqual(first);
    expect(run(dir)).toEqual(first);
    expect(identities()).toEqual(before);
    const changed = seed("new contact");
    const second = run();
    expect(second).toEqual({ dir: changed, selected: changed });
    expect(second.dir).not.toBe(dir);
    expect(readFileSync(join(second.dir, "contact.jpg"), "utf8")).toBe("contact.jpg v2");
    expect(run(dir)).toMatchObject(blocked);
    expect(identities()).toEqual(before);
  });

  it("never replaces a supplied empty or missing directory with an automatic copy", () => {
    const { at, seed, run } = fixture();
    seed();
    for (const path of ["", "  ", at("out/missing")]) expect(run(path)).toMatchObject(blocked);
    expect(existsSync(at("out"))).toBe(false);
  });

  it.each(["bad digest", "missing object", "unsafe tree", "link mode", "unsafe manifest", "duplicate", "wrong key"])("refuses %s", variant => {
    const { seed, run } = fixture();
    const dir = seed(variant);
    expect(run()).toMatchObject(blocked);
    expect(existsSync(dir)).toBe(false);
  });

  it.each([manifest, names[0]])("rejects a corrupted %s in place without repairing or replacing it", name => {
    const { seed, run } = fixture();
    const dir = seed();
    expect(run()).toEqual({ dir, selected: dir });
    const path = join(dir, name);
    writeFileSync(path, "damaged synthetic bytes");
    expect(run()).toMatchObject(blocked);
    expect(run(dir)).toMatchObject(blocked);
    expect(readFileSync(path, "utf8")).toBe("damaged synthetic bytes");
  });

  it("refuses linked copies even when the target bytes are valid", () => {
    const { at, seed, run } = fixture();
    const dir = seed();
    expect(run()).toEqual({ dir, selected: dir });
    symlinkSync(dir, at("out/alias"), "dir");
    expect(run(at("out/alias"))).toMatchObject(blocked);
    mkdirSync(at("out/other"));
    for (const name of [...names, manifest]) {
      const from = join(dir, name), dest = at("out/other", name);
      if (name === names[0]) symlinkSync(from, dest);
      else copyFileSync(from, dest);
    }
    expect(run(at("out/other"))).toMatchObject(blocked);
  });

  it.each(["out", "out/work"])("does not follow a symlink at %s", parent => {
    const { at, seed, run } = fixture();
    seed();
    mkdirSync(at("elsewhere"));
    if (parent !== "out") mkdirSync(at("out"));
    symlinkSync(at("elsewhere"), at(parent), "dir");
    expect(run()).toMatchObject(blocked);
    expect(readdirSync(at("elsewhere"))).toEqual([]);
  });
});
