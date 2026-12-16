// Only synthetic files, in a throwaway out/ directory. The fixture replaces
// only the committed blob ID, not the manifest reader or the picture hashes.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import cfg from "../config/showcase.json";
// @ts-expect-error the gate is plain JavaScript
import { approvedLine } from "../tools/gate.mjs";

const fixture = vi.hoisted(() => ({ blob: "" }));
vi.mock("../tools/lib/paths.mjs", async (importOriginal) => {
  const orig = await importOriginal<{ git: (...args: string[]) => string }>();
  return { ...orig, git: (...args: string[]) =>
    args.join(" ") === "rev-parse --verify HEAD:references/approved/MANIFEST.sha256" ? fixture.blob : orig.git(...args) };
});

const temp = mkdtempSync(join(tmpdir(), "vrp-references-"));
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
