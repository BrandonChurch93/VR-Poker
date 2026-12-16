// Only synthetic files, in a throwaway out/ directory. The fixture replaces
// only the committed blob ID, not the manifest reader or the picture hashes.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import cfg from "../config/showcase.json";
// @ts-expect-error the gate is plain JavaScript
import { approvedLine } from "../tools/gate.mjs";
// @ts-expect-error plain JavaScript helpers
import { existingFiles, verifiedPicture } from "../tools/lib/facts.mjs";
// @ts-expect-error plain JavaScript helpers
import { safeInput, safeOutput } from "../tools/lib/cli.mjs";
// @ts-expect-error plain JavaScript helpers
import { at } from "../tools/lib/paths.mjs";

const fixture = vi.hoisted(() => ({ blob: "" }));
vi.mock("../tools/lib/paths.mjs", async (importOriginal) => {
  const orig = await importOriginal<{ git: (...args: string[]) => string }>();
  return { ...orig, git: (...args: string[]) =>
    args.join(" ") === "rev-parse --verify HEAD:references/approved/MANIFEST.sha256" ? fixture.blob : orig.git(...args) };
});

const temp = mkdtempSync(join(tmpdir(), "vrp-references-"));
afterEach(() => vi.unstubAllEnvs());
afterAll(() => rmSync(temp, { recursive: true, force: true }));
const files = [...Object.values(cfg.keys).map(k => basename(k.file)), "contact.jpg"];
const make = (list = files, folder = "out") => {
  const copy = join(temp, folder, "pictures");
  mkdirSync(copy, { recursive: true });
  const manifest = join(copy, "MANIFEST.sha256");
  writeFileSync(manifest, list.map(name => {
    writeFileSync(join(copy, name), name);
    return createHash("sha256").update(name).digest("hex") + "  " + name + "\n";
  }).join(""));
  fixture.blob = execFileSync("git", ["hash-object", "--", manifest], { encoding: "utf8" }).trim();
  return { copy, manifest, first: join(copy, list[0]) };
};

describe("the tools resolve approved inputs before touching the filesystem", () => {
  const key = cfg.keys.H5.file;
  it("keeps logical provenance, reads the checked file in place and rejects unlisted names", () => {
    const { copy } = make();
    vi.stubEnv("VRPOKER_REFERENCE_COPY", copy);
    const h5 = join(copy, basename(key));
    const before = statSync(h5);
    expect(verifiedPicture(key)).toBe(h5);
    expect(safeInput(at(key))).toEqual({ given: at(key), path: at(key), approved: true, readFrom: h5 });
    expect(existingFiles(cfg)).toContain(key);
    expect(statSync(h5).mtimeMs).toBe(before.mtimeMs);
    expect(() => safeInput(at("references/approved/absent.png"))).toThrow(/manifest/);
  });
  it("never falls back when unset, outside allowed folders, missing or corrupt", () => {
    vi.stubEnv("VRPOKER_REFERENCE_COPY", undefined);
    expect(() => safeInput(at(key))).toThrow(/VRPOKER_REFERENCE_COPY/);
    expect(existingFiles(cfg)).not.toContain(key);
    const plain = join(temp, "frame.png");
    writeFileSync(plain, "frame");
    expect(safeInput(plain)).toMatchObject({ approved: false, readFrom: plain });
    vi.stubEnv("VRPOKER_REFERENCE_COPY", make(files, "other").copy);
    expect(() => safeInput(at(key))).toThrow(/BLOCKED/);
    const { copy, first } = make();
    vi.stubEnv("VRPOKER_REFERENCE_COPY", copy);
    writeFileSync(first, "wrong even though H5 is unchanged");
    expect(() => safeInput(at(key))).toThrow(/BLOCKED/);
    rmSync(first);
    expect(() => safeInput(at(key))).toThrow();
  });
  it("rejects writing into the verified set even through an alias or a new directory", () => {
    const { copy, first } = make(files, "deliver");
    vi.stubEnv("VRPOKER_REFERENCE_COPY", copy);
    const alias = join(temp, "alias");
    symlinkSync(copy, alias, "dir");
    expect(() => safeOutput(first)).toThrow(/read-only/);
    expect(() => safeOutput(join(alias, "new", "sheet.png"))).toThrow(/read-only/);
    expect(existsSync(join(copy, "new"))).toBe(false);
    expect(approvedLine(copy).ok).toBe(true);
  });
});

describe("the gate checks copies and never falls back to original pictures", () => {
  it("requires an explicit copy in out/ or deliver/", () => {
    expect(approvedLine(undefined).ok).toBe(false);
    expect(approvedLine("").ok).toBe(false);
    expect(approvedLine(make(files, "other").copy).ok).toBe(false);
    expect(approvedLine(make(files, "deliver").copy).ok).toBe(true);
  });
  it("checks the committed manifest, the count, and the configured keys, not just a matching digest", () => {
    const { copy, manifest } = make();
    expect(approvedLine(copy).ok).toBe(true);
    writeFileSync(manifest, "", { flag: "w" });
    expect(approvedLine(copy).ok).toBe(false);
    expect(approvedLine(make(files.slice(1)).copy).ok).toBe(false);
    expect(approvedLine(make(["different.png", ...files.slice(1)]).copy).ok).toBe(false);
  });
  it("rejects corrupt, missing and symlinked copies even if the target bytes are identical", () => {
    const { copy, first } = make();
    writeFileSync(first, "changed");
    expect(approvedLine(copy).ok).toBe(false);
    rmSync(first);
    expect(approvedLine(copy).ok).toBe(false);
    const target = join(temp, "elsewhere.png");
    writeFileSync(target, files[0]);
    symlinkSync(target, first);
    expect(approvedLine(copy).ok).toBe(false);
    rmSync(first);
  });
});
