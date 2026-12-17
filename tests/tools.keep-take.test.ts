import { afterEach, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error plain JavaScript helper command
import { keepFile } from "../tools/keep.mjs";

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const takeSha256 = hash("one take");
const receipt = JSON.stringify({ takeSha256, seed: 1987, ticks: 60 }, null, 4) + "\n";
let base: string;
afterEach(() => rmSync(base, { recursive: true, force: true }));
const fixture = (fit = false) => {
  base = mkdtempSync(join(tmpdir(), "keep-take-"));
  const file = join(base, "one.take.json");
  const movie = join(base, "one.mp4");
  const from = fit ? join(base, "one.fit.mp4") : movie;
  const clip = { what: "clip", output: { sha256: hash("clip") }, take: { file, seed: 1987, ticks: 60, sha256: takeSha256 } };
  const fitted = { what: "fit", sha256: hash("fit"), from: movie, fromSha256: clip.output.sha256, sourceRecord: clip };
  writeFileSync(file, "one take");
  writeFileSync(file + ".record.json", receipt);
  writeFileSync(movie, "clip");
  writeFileSync(movie + ".record.json", JSON.stringify(clip));
  if (fit) {
    writeFileSync(from, "fit");
    writeFileSync(from + ".record.json", JSON.stringify(fitted));
  }
  const options = { base, from, to: "deliver", key: "previewWholeHand", nn: 1, resolution: "1280x720" };
  return { options, movie, clip, fitted, input: file + ".record.json" };
};

describe("keep: take evidence", () => {
  for (const fit of [false, true]) {
    it(`preserves exact receipt bytes for a ${fit ? "fitted" : "plain"} movie; dry, repeat and repair leave the pair alone`, async () => {
      const { options, input } = fixture(fit);
      const { target } = await keepFile({ ...options, dry: true });
      const sibling = target + ".take.record.json";
      expect(existsSync(join(base, "deliver"))).toBe(false);
      expect((await keepFile(options)).already).toBe(false);
      const pair = () => [target, target + ".record.json"].map(p => readFileSync(p, "utf8"));
      const saved = pair();
      expect(readFileSync(sibling, "utf8")).toBe(receipt);
      expect((await keepFile(options)).already).toBe(true);
      rmSync(sibling);
      await keepFile({ ...options, dry: true });
      expect(existsSync(sibling)).toBe(false);
      writeFileSync(input, JSON.stringify({ takeSha256: hash("different") }));
      await expect(keepFile(options)).rejects.toThrow(/Take record SHA/);
      expect(existsSync(sibling)).toBe(false);
      writeFileSync(input, receipt);
      await keepFile(options);
      expect(pair()).toEqual(saved);
      expect(readFileSync(sibling, "utf8")).toBe(receipt);
    });
    it(`rejects a mismatched ${fit ? "fit" : "clip"} before writing even the movie`, async () => {
      const { options, input } = fixture(fit);
      writeFileSync(input, JSON.stringify({ takeSha256, seed: 1 }));
      await expect(keepFile({ ...options, dry: true })).rejects.toThrow(/seed/);
      writeFileSync(input, receipt);
      writeFileSync(options.from, "other movie");
      await expect(keepFile(options)).rejects.toThrow(/Movie SHA/);
      expect(existsSync(join(base, "deliver"))).toBe(false);
    });
  }
  it("checks fit.fromSha256 against the embedded clip, even when the fit itself hashes correctly", async () => {
    const { options, fitted } = fixture(true);
    writeFileSync(options.from + ".record.json", JSON.stringify({ ...fitted, fromSha256: hash("wrong") }));
    await expect(keepFile(options)).rejects.toThrow(/Movie SHA/);
    expect(existsSync(join(base, "deliver"))).toBe(false);
  });
  it("accepts relocated evidence from the original movie sibling, rejects conflicts or absent evidence", async () => {
    const { options, movie, input } = fixture(true);
    rmSync(input);
    await expect(keepFile(options)).rejects.toThrow(/Missing take record/);
    const path = movie + ".take.record.json";
    writeFileSync(path, receipt);
    writeFileSync(options.from + ".take.record.json", receipt.trim());
    await expect(keepFile(options)).rejects.toThrow(/Conflicting/);
    rmSync(options.from + ".take.record.json");
    const { target } = await keepFile(options);
    expect(readFileSync(target + ".take.record.json", "utf8")).toBe(receipt);
  });
  it("never overwrites an occupied receipt in either place or a different movie", async () => {
    const { options, input } = fixture();
    rmSync(input);
    const takeRecord = join(base, "moved.json");
    writeFileSync(takeRecord, receipt);
    const { target } = await keepFile({ ...options, takeRecord });
    const sibling = target + ".take.record.json";
    writeFileSync(sibling, "other receipt");
    for (const to of ["deliver", "out"]) {
      await expect(keepFile({ ...options, to, takeRecord })).rejects.toThrow(/already exists/);
    }
    expect(readFileSync(sibling, "utf8")).toBe("other receipt");
    expect(existsSync(join(base, "out"))).toBe(false);
    writeFileSync(options.from, "new");
    await expect(keepFile({ ...options, takeRecord })).rejects.toThrow(/already exists/);
    expect(readFileSync(target, "utf8")).toBe("clip");
  });
  it("refuses to repair a missing receipt from a different take even with identical movie bytes", async () => {
    const { options, input, clip } = fixture();
    const { target } = await keepFile(options);
    const sibling = target + ".take.record.json";
    rmSync(sibling);
    clip.take.sha256 = hash("other take");
    writeFileSync(options.from + ".record.json", JSON.stringify(clip));
    writeFileSync(input, JSON.stringify({ takeSha256: clip.take.sha256 }));
    await expect(keepFile(options)).rejects.toThrow(/different take/);
    expect(existsSync(sibling)).toBe(false);
  });
  it("will not silently lose evidence on a malformed preview record, but keeps other movies without takes", async () => {
    const { options } = fixture();
    writeFileSync(options.from + ".record.json", "{");
    await expect(keepFile(options)).rejects.toThrow(/needs its clip and take/);
    rmSync(options.from + ".record.json");
    const { target } = await keepFile({ ...options, key: null, what: "Other movie" });
    expect(readFileSync(target, "utf8")).toBe("clip");
    expect(existsSync(target + ".take.record.json")).toBe(false);
  });
});
