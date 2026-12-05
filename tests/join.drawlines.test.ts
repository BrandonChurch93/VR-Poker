// THE LINES' CHECK AT THE REAL PAGE (the lead's rulings B903 and B908 (4), Dec 5, 2026): one rough frame from the
// seat is counted line by line by the join's bench tool, pipeline/look/bench/whole_game_join1/drawlines.mjs, and
// the lines must add up to the renderer's own count. The tool read low once (it took the page's `perSample`, which
// takes a fixed 2 draws and 4 triangles off, where the rough frame has 1 draw and 2 triangles of its own); this
// file holds the sum so a line can never again be read low or high without the run saying so.
// What is held: the lines that bend no light, each drawn alone, and the frame's own with no shape of the game seen
// add up, in draws and in triangles, to what the renderer counts of the frame drawn without the shapes that bend
// light; and the tool's own whole is the renderer's whole less the frame's own.
// What is NOT held here: the shares of config/showcase.json. The tool exits 1 when an owner or the whole frame is
// over its share; that is the bench's line and each owner's, not this file's, so the tool's exit code is not read.
// In the workspace's headless browser (a desktop browser drawing in software, NOT a headset). One frame, counted
// at 640x360: the renderer's draws and triangles of a frame do not move with its size (MEASURED Dec 5, 2026 on
// fe686314: 106 draws and 197,172 triangles at 1280x720, 61 s; the same numbers here), the seconds do.
import { execFile } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface Count { draws: number; triangles: number }
interface Out {
  whole: Count;
  lines: (Count & { line: string; owner: string; bendsLight: boolean })[];
  theFramesOwn: Count;
  renderersCount: { whole: Count; withoutShapesThatBendLight: Count };
  sumHeld: { linesThatBendNoLightAndTheFramesOwn: Count; renderersCountWithoutShapesThatBendLight: Count; holds: boolean };
}
const root = resolve(__dirname, "..");
const tool = resolve(root, "pipeline/look/bench/whole_game_join1/drawlines.mjs");
const written = resolve(root, "out/work/whole_game_join1/drawlines_rough_640x360.json");

describe("the rough frame's draws, line by line, add up to the renderer's own count (B903, B908 (4))", () => {
  it(
    "one frame from the seat: the lines that bend no light and the frame's own sum to the renderer's count",
    async () => {
      rmSync(written, { force: true });
      const said = await new Promise<string>((done) => {
        // The exit code is the shares' (see the head of this file); only what the tool wrote is read.
        execFile(process.execPath, [tool, "--tier", "rough", "--width", "640", "--height", "360"], { cwd: root, maxBuffer: 16 * 1024 * 1024 }, (_err, stdout, stderr) => done(`${stdout}\n${stderr}`));
      });
      expect(existsSync(written), `the tool wrote nothing; it said:\n${said.slice(-2000)}`).toBe(true);
      const out = JSON.parse(readFileSync(written, "utf8")) as Out;
      const sum = out.lines.filter((l) => !l.bendsLight).reduce((n, l) => ({ draws: n.draws + l.draws, triangles: n.triangles + l.triangles }), { ...out.theFramesOwn });
      console.log(`MEASURED rough 640x360, one sample: the whole frame ${out.whole.draws} draws, ${out.whole.triangles} triangles in ${out.lines.length} lines; the renderer's own count ${out.renderersCount.whole.draws} draws, ${out.renderersCount.whole.triangles} triangles, ${out.theFramesOwn.draws} draw(s) and ${out.theFramesOwn.triangles} triangles of them the frame's own; without the shapes that bend light the lines and the frame's own make ${sum.draws} draws, ${sum.triangles} triangles and the renderer counts ${out.renderersCount.withoutShapesThatBendLight.draws} and ${out.renderersCount.withoutShapesThatBendLight.triangles}`);
      expect(out.lines.length).toBeGreaterThan(0);
      expect(sum).toEqual(out.renderersCount.withoutShapesThatBendLight);
      expect(out.sumHeld.linesThatBendNoLightAndTheFramesOwn).toEqual(sum);
      expect(out.sumHeld.holds).toBe(true);
      expect({ draws: out.whole.draws + out.theFramesOwn.draws, triangles: out.whole.triangles + out.theFramesOwn.triangles }).toEqual(out.renderersCount.whole);
    },
    120_000,
  );
});
