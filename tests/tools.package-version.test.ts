import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { packageVersion, recordedVersion } from "../tools/lib/package-version.mjs";

const parent = mkdtempSync(join(tmpdir(), "vrp-versions-"));
afterAll(() => rmSync(parent, { recursive: true, force: true }));
const project = join(parent, "game");
const caller = pathToFileURL(join(project, "tools/emulator/hands-play.mjs")).href;
const install = (root: string, name: string, fields: object) => {
  const dir = join(root, "node_modules", name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name, ...fields }));
  return dir;
};

describe("package versions in the build and emulator records", () => {
  it("reports a hoisted SDK with an exported manifest and no CommonJS entry", () => {
    install(parent, "@vrp/sdk", { version: "1.1.0", exports: { "./package.json": "./package.json" } });
    expect(packageVersion("@vrp/sdk", caller)).toBe("1.1.0");
  });
  it("uses the local package before the parent's", () => {
    install(parent, "vrp-input", { version: "1.0.0" });
    install(project, "vrp-input", { version: "2.9.2" });
    expect(recordedVersion("vrp-input", caller)).toBe("2.9.2");
  });
  it("reads a hidden manifest through its aliased entry without running code", () => {
    const dir = install(parent, "vrp-draw", { name: "super-draw", version: "0.185.0", exports: { ".": { require: "./build/draw.cjs" } } });
    mkdirSync(join(dir, "build"));
    writeFileSync(join(dir, "build/draw.cjs"), "throw new Error('must not run')");
    expect(recordedVersion("vrp-draw", caller)).toBe("0.185.0");
  });
  it("keeps missing measurements optional without weakening the SDK check", () => {
    expect(recordedVersion("vrp-never-installed", caller)).toBe("not installed");
    expect(() => packageVersion("vrp-never-installed", caller)).toThrow();
  });
  it("does not call a broken package absent", () => {
    install(project, "vrp-invalid", {});
    expect(() => recordedVersion("vrp-invalid", caller)).toThrow("Missing package version");
  });
});
