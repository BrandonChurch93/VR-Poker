// THE FAULTY LIST BEFORE AN UPLOAD (the manager's point 7 on B152; the lead's B170).
// `npm run sound:listcheck` runs the page's own reading of the sound list (readManifest, the
// loader's start, checkBands) over a built site and exits 1 on any refusal. Here it is fed faulty
// lists: the shipped list with one thing taken out or changed. The files are the tree's own
// (public/, which the build copies into dist/ as it stands); no file of the repo is written.
// Nothing is played and nobody hears a sound.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
// @ts-expect-error a plain JavaScript command of src/sound/testing
import { listcheck } from "../src/sound/testing/listcheck.mjs";

interface Refusal {
  row: string;
  why: string;
}
type RawList = { sets: Record<string, { probe: string }>; items: Record<string, { kind: string; pieces: Record<string, unknown>[] }> };

const SITE = "public";
const shipped = () => readFileSync(join(SITE, "audio", "manifest.json"), "utf8");
const changed = (change: (list: RawList) => void): string => {
  const list = JSON.parse(shipped()) as RawList;
  change(list);
  return JSON.stringify(list);
};
const song = config.music.radio[0].id;
const scratch = mkdtempSync(join(tmpdir(), "sound-listcheck-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

describe("sound:listcheck: the page's own reading of the list, run over built files", () => {
  it("the shipped list over the tree's own files: no refusal, and the rows and pieces are counted", async () => {
    const r = await listcheck({ dist: SITE });
    expect(r.refusals).toEqual([]);
    const list = JSON.parse(shipped()) as RawList;
    expect(r.rows).toBe(Object.keys(list.items).length);
    expect(r.pieces).toBe(Object.values(list.items).reduce((n, item) => n + item.pieces.length, 0));
    expect(r.files).toBe(r.pieces * 2);
    expect(r.starts.map((s: { state: string; set: string }) => `${s.state} ${s.set}`)).toEqual(["ready first", "ready second"]);
  });

  it("a band row with `lufs` and no `lufsAfterBand` is refused, with the row's name and why (M39)", async () => {
    const list = changed((l) => {
      for (const piece of l.items[song].pieces) {
        expect(typeof piece.lufs).toBe("number");
        expect(typeof piece.lufsAfterBand).toBe("number");
        delete piece.lufsAfterBand;
      }
    });
    const r = await listcheck({ dist: SITE, list });
    expect(r.refusals.length).toBe(1);
    expect(r.refusals[0].row).toBe(song);
    expect(r.refusals[0].why).toMatch(/plays through a band.*lufsAfterBand.*M39/s);
  });

  it("every such row is named, not only the first: a song, the static and the tape", async () => {
    const rows = [song, "bed.radio_static", config.music.tape.id];
    const list = changed((l) => {
      for (const id of rows) for (const piece of l.items[id].pieces) delete piece.lufsAfterBand;
    });
    const r = await listcheck({ dist: SITE, list });
    expect(r.refusals.map((x: Refusal) => x.row).sort()).toEqual([...rows].sort());
  });

  it("a fault of another kind: a piece with no measured length is left out by the page's reading, and that is a refusal", async () => {
    const list = changed((l) => {
      delete l.items["cards.deal"].pieces[1].seconds;
    });
    const r = await listcheck({ dist: SITE, list });
    expect(r.refusals).toEqual([{ row: "cards.deal", why: "a piece without a file or a measured length" }]);
  });

  it("a row that is no item (no kind the page knows) is a refusal", async () => {
    const list = changed((l) => {
      l.items["fan.tick"].kind = "noise";
    });
    const r = await listcheck({ dist: SITE, list });
    expect(r.refusals).toEqual([{ row: "fan.tick", why: "not an item with a kind and pieces" }]);
  });

  it("a file the list names that is not in the site is a refusal for each set", async () => {
    const list = changed((l) => {
      l.items["fan.tick"].pieces[0].file = "sfx/fan.tick.not-there";
    });
    const r = await listcheck({ dist: SITE, list });
    expect(r.refusals.map((x: Refusal) => x.row)).toEqual(["fan.tick", "fan.tick"]);
    expect(r.refusals[0].why).toContain("sfx/fan.tick.not-there");
    expect(r.refusals.map((x: Refusal) => /the (first|second) set/.exec(x.why)?.[1])).toEqual(["first", "second"]);
  });

  it("a start that is not \"ready\": the probe files are not in the site", async () => {
    const list = changed((l) => {
      for (const set of Object.values(l.sets)) set.probe = "no-such-probe";
    });
    const r = await listcheck({ dist: SITE, list });
    const start = r.refusals.filter((x: Refusal) => x.row === "(the start)");
    expect(start.length).toBe(2);
    expect(start[0].why).toContain("nothing-shipped");
  });

  it("a list that is not JSON, and a site with no list, are refusals", async () => {
    expect((await listcheck({ dist: SITE, list: "{ not a list" })).refusals[0].row).toBe("(the list)");
    const none = await listcheck({ dist: scratch });
    expect(none.refusals).toEqual([{ row: "(the list)", why: "audio/manifest.json is not in the built site" }]);
  });

  it("the command itself: exit 1 and the row's name on a faulty list, exit 0 and the counts on the shipped one", () => {
    const file = join(scratch, "faulty.json");
    writeFileSync(
      file,
      changed((l) => {
        for (const piece of l.items[song].pieces) delete piece.lufsAfterBand;
        delete l.items["cards.deal"].pieces[1].seconds;
      }),
    );
    const run = (...args: string[]) => spawnSync("node", ["src/sound/testing/listcheck.mjs", "--dist", SITE, ...args], { encoding: "utf8" });
    const bad = run("--list", file);
    expect(bad.status).toBe(1);
    expect(bad.stdout).toContain("FAIL. 2 refusals");
    expect(bad.stdout).toMatch(new RegExp(`REFUSED  ${song.replace(/\./g, "\\.")}: .*lufsAfterBand`));
    expect(bad.stdout).toContain("REFUSED  cards.deal: a piece without a file or a measured length");
    const good = run();
    expect(good.status, good.stdout + good.stderr).toBe(0);
    expect(good.stdout).toMatch(/PASS\. .* \d+ rows, \d+ pieces, \d+ files/);
    // No built site at all: it could not run, and says so. That is not a pass.
    const none = spawnSync("node", ["src/sound/testing/listcheck.mjs", "--dist", join(scratch, "no-such-site")], { encoding: "utf8" });
    expect(none.status).toBe(2);
  }, 60_000);
});
