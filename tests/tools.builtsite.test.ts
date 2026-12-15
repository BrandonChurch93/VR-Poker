// tools/lib/builtsite.mjs: the players' site a visitor tool serves is the folder `npm run build` leaves, never
// a bare vite build (which holds no lobby-still.png: found when tools/pagestills.mjs read a 404 picture).
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { BUILD_COMMAND, builtSite, builtWords, missingParts, wholeBuildParts } from "../tools/lib/builtsite.mjs";

describe("the built site a visitor tool serves", () => {
  it("names the parts only the whole build makes, the lobby's picture among them", () => {
    expect(wholeBuildParts).toContain("lobby-still.png");
    expect(wholeBuildParts).toContain("packs/manifest.json");
    expect(missingParts("/d", () => true)).toEqual([]);
    expect(missingParts("/d", (p: string) => !p.endsWith("lobby-still.png"))).toEqual(["lobby-still.png"]);
  });

  it("says in the record whether it built now or took the dist as the build left it, and never calls it the live address", () => {
    const now = builtWords({ built: true, seconds: 71.25, made: null }, "abc123");
    expect(now).toContain("this tree at abc123");
    expect(now).toContain(`built by \`${BUILD_COMMAND}\` in 71.3 s`);
    expect(now).toContain("not the live address");
    const kept = builtWords({ built: false, seconds: 0.2, made: "Dec 15, 2026, 10:20 AM MT" }, "abc123 with changes not committed");
    expect(kept).toContain("its dist as `npm run -s build` left it (Dec 15, 2026, 10:20 AM MT)");
    expect(kept).toContain("with changes not committed");
  });

  it("runs the repo's own build command when the folder is not this tree's, and throws when the build leaves none", () => {
    const dir = mkdtempSync(join(tmpdir(), "builtsite-"));
    try {
      const ran: string[] = [];
      expect(() => builtSite({ from: dir, run: (command: string) => void ran.push(command) })).toThrow(/did not leave a dist of this tree/);
      expect(ran).toEqual([BUILD_COMMAND]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
