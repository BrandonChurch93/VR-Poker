// The page of the helper commands (tools/lib/page.mjs, tools/lib/frozen.mjs): a run draws from a built
// copy that is frozen for the process, so a file changed under src/ in the middle of a run neither loads
// the page again nor changes a byte of what the run draws. The tree that is changed here is a made-up
// one in a temp folder with its own src/main.ts: touching the repo's own src/main.ts would load the
// pages of the tests that run beside this one again (tests/page.test.ts and tests/ui.words3d.test.ts
// serve the working tree with a watching server). No network, no wall-time wait.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage, pngOf } from "../tools/lib/page.mjs";
// @ts-expect-error plain JavaScript helper command
import { dropSite, frozenSite, serveDirs } from "../tools/lib/frozen.mjs";

const slow = 300_000;
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const tree = mkdtempSync(join(tmpdir(), "vrp-tree-"));
const mainFile = join(tree, "src", "main.ts");
const mainText = (shade: number) => `
const SHADE: number = ${shade};
const canvas = document.getElementById("c") as HTMLCanvasElement;
const g = canvas.getContext("2d")!;
const frame = async (i: number): Promise<void> => {
  g.fillStyle = "rgb(" + SHADE + ", " + ((i * 37) % 256) + ", 90)";
  g.fillRect(0, 0, 64, 36);
  g.fillStyle = "rgb(210, 200, 190)";
  g.fillRect((i * 7) % 60, 10, 4, 4);
};
(window as unknown as { vrPoker: object }).vrPoker = { ready: Promise.resolve(), frame, png: () => canvas.toDataURL("image/png"), shade: SHADE };
`;
type Game = { vrPoker: { frame(i: number): Promise<void>; png(): string; shade: number }; kept?: string };

beforeAll(() => {
  mkdirSync(join(tree, "src"), { recursive: true });
  mkdirSync(join(tree, "public"), { recursive: true });
  writeFileSync(join(tree, "index.html"), `<!doctype html><html><head><meta charset="utf-8"><title>made-up</title></head><body><canvas id="c" width="64" height="36"></canvas><script type="module" src="./src/main.ts"></script></body></html>\n`);
  writeFileSync(mainFile, mainText(40));
  writeFileSync(join(tree, "public", "beside.txt"), "from public\n");
});
afterAll(async () => {
  await dropSite(tree);
  await dropSite();
  rmSync(tree, { recursive: true, force: true });
});

/** One run: four frames, each drawn alone, as the commands draw them. `between` is called after the second. */
const run = async (between?: () => void) => {
  const opened = await openPage({ from: tree, width: 64, height: 36 });
  try {
    await opened.page.evaluate(() => void ((window as unknown as Game).kept = "set before the change"));
    const frames: string[] = [];
    for (let i = 0; i < 4; i++) {
      if (i === 2 && between) between();
      const url: string = await opened.page.evaluate(async (n: number) => {
        const w = window as unknown as Game;
        await w.vrPoker.frame(n);
        return w.vrPoker.png();
      }, i);
      frames.push(sha(pngOf(url)));
    }
    const after = await opened.page.evaluate(() => ({ kept: (window as unknown as Game).kept ?? null, shade: (window as unknown as Game).vrPoker.shade }));
    return { frames, ...after, site: opened.site.sha256 as string, dir: opened.site.dir as string };
  } finally {
    await opened.close();
  }
};

describe("a helper command's page is a frozen copy of the site", () => {
  it(
    "a run in which src/main.ts is touched and then changed draws the same bytes as an untouched run",
    async () => {
      const untouched = await run();
      expect(new Set(untouched.frames).size).toBe(4);
      // Touched in the middle: the same text, a newer time on the file.
      const touched = await run(() => utimesSync(mainFile, new Date(2030, 0, 1), new Date(2030, 0, 1)));
      expect(touched.frames).toEqual(untouched.frames);
      expect(touched.kept).toBe("set before the change");
      // Changed in the middle: another colour in the code. The page is not loaded again and draws as before.
      const changed = await run(() => writeFileSync(mainFile, mainText(200)));
      expect(changed.frames).toEqual(untouched.frames);
      expect(changed.kept).toBe("set before the change");
      expect(changed.shade).toBe(40);
      // A fresh load later in the same process (the second load of `determinism`) is still the run's copy.
      const later = await run();
      expect(later.frames).toEqual(untouched.frames);
      expect(later.site).toBe(untouched.site);
      expect(later.dir).toBe(untouched.dir);
      // The check can fail: once the copy is let go, the changed code is built and draws other bytes.
      await dropSite(tree);
      expect(existsSync(untouched.dir)).toBe(false);
      const rebuilt = await run();
      expect(rebuilt.shade).toBe(200);
      expect(rebuilt.site).not.toBe(untouched.site);
      for (let i = 0; i < 4; i++) expect(rebuilt.frames[i]).not.toBe(untouched.frames[i]);
    },
    slow,
  );

  it(
    "the copy holds the code and not public/, which is served from beside it; nothing outside the two is served",
    async () => {
      const site = await frozenSite(tree);
      expect(existsSync(join(site.dir, "index.html"))).toBe(true);
      expect(existsSync(join(site.dir, "beside.txt"))).toBe(false);
      const served = await serveDirs([site.dir, site.publicDir]);
      try {
        expect(await (await fetch(served.address + "beside.txt")).text()).toBe("from public\n");
        expect((await fetch(served.address)).status).toBe(200);
        expect((await fetch(served.address + "src/main.ts")).status).toBe(404);
        expect((await fetch(served.address + "..%2f..%2fpackage.json")).status).toBe(404);
        expect(served.missing).toContain("/src/main.ts");
      } finally {
        await served.close();
      }
    },
    slow,
  );

  it(
    "the repo's own page is opened from such a copy: no watching server's client is in the page",
    async () => {
      const opened = await openPage({ width: 64, height: 36, tier: "rough" });
      try {
        const asked: string[] = await opened.page.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name));
        expect(asked.filter((u) => /@vite|\/src\/main\.ts/.test(u))).toEqual([]);
        expect(readFileSync(join(opened.site.dir, "index.html"), "utf8")).not.toMatch(/src\/main\.ts/);
        expect(opened.site.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(existsSync(join(opened.site.dir, "models"))).toBe(false);
      } finally {
        await opened.close();
      }
    },
    slow,
  );
});
