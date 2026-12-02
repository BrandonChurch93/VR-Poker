// The gate before an upload (the manager's call M34; kit/12-SOUND.md, section 7: "The credit lines, by
// music.creditPattern, are shown on a Credits page ... A build without them is not shipped."):
// node tools/hostcheck.mjs refuses a build that holds a file under audio/*/music/ when the built JavaScript's
// text does not carry every music credit line of the config, and refuses a build that holds the words
// "supplied by Brandon Church". Each `dist` here is made up in a scratch folder.
// Nothing here sleeps, reads the time or asks the network: each run of the command is waited for.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { CODE_FILE, MUSIC_FILE, OLD_SENTENCE, creditRows, creditRowsOf } from "../tools/hostcheck.mjs";
import { musicCredits } from "../src/copy";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const slow = 300_000; // a limit, not a wait
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const music = cfg.music;
const pieces: { id: string; title: string }[] = [...music.radio, music.tape];
const hostcheck = (...args: string[]) => {
  const r = spawnSync(process.execPath, [join(repo, "tools", "hostcheck.mjs"), ...args], { cwd: repo, encoding: "utf8" });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};

// The page's own JavaScript in three made-up builds.
const ready = "window.vrPoker = { ready: Promise.resolve() };\n";
/** As the real build carries the lines: the config's pattern, the titles, and the call of src/copy.ts that joins them. */
const asBuilt = (titles: string[]) => `${ready}const n={music:{creditPattern:\`${music.creditPattern}\`,radio:[${titles.map((t) => `{title:\`${t}\`}`).join(",")}]}};const c=()=>n.music.radio.map(e=>n.music.creditPattern.replace(\`<Title>\`,e.title));window.credits=c();\n`;
/** The five lines written out whole, as src/copy.ts makes them. */
const whole = (lines: string[]) => `${ready}window.credits=${JSON.stringify(lines)};\n`;

let dir = "";
/** A made-up build: index.html, one script, the sound's list with its two sets, and (asked for) the music. */
const distOf = (name: string, script: string, { withMusic = true } = {}) => {
  const dist = join(dir, name);
  for (const d of ["assets", "audio/opus/music", "audio/mp3/music"]) mkdirSync(join(dist, d), { recursive: true });
  writeFileSync(join(dist, "index.html"), '<!doctype html><html><head><meta charset="utf-8"><script type="module" src="./assets/a.js"></script></head><body></body></html>');
  writeFileSync(join(dist, "assets", "a.js"), script);
  writeFileSync(join(dist, "audio", "manifest.json"), JSON.stringify({ sets: { first: { dir: "opus", ext: "ogg", probe: "decode-test" }, second: { dir: "mp3", ext: "mp3", probe: "decode-test" } }, items: {} }));
  writeFileSync(join(dist, "audio", "opus", "decode-test.ogg"), Buffer.alloc(64));
  writeFileSync(join(dist, "audio", "mp3", "decode-test.mp3"), Buffer.alloc(64));
  if (withMusic) {
    for (const p of pieces) {
      writeFileSync(join(dist, "audio", "opus", "music", `${p.id}.ogg`), Buffer.alloc(64));
      writeFileSync(join(dist, "audio", "mp3", "music", `${p.id}.mp3`), Buffer.alloc(64));
    }
  }
  return dist;
};
const strict = (dist: string, record: string) => {
  const r = hostcheck("--strict", "--skip-build", "--dist", dist, "--record", record);
  return { ...r, rec: JSON.parse(readFileSync(record, "utf8")) };
};
const lineOf = (rec: { lines: { name: string; pass: boolean; detail: string }[] }, start: string) => rec.lines.find((l) => l.name.startsWith(start))!;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "vrpoker-hostcredits-"));
});
afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("hostcheck --strict: the music's credits before an upload", () => {
  it("REFUSES a build that holds the music and does not carry every credit line of the config", () => {
    // Four of the five: the tape's line is not in the page.
    const titles = pieces.map((p) => p.title);
    const dist = distOf("four-of-five", asBuilt(titles.slice(0, 4)));
    const r = strict(dist, join(dir, "four.json"));
    expect(r.code).toBe(1);
    expect(r.rec.pass).toBe(false);
    expect(r.out).toMatch(/FAIL {2}the music's credit lines are in the build/);
    const line = lineOf(r.rec, "the music's credit lines");
    expect(line.pass).toBe(false);
    expect(line.detail).toContain(`"${titles[4]}"`);
    expect(line.detail).toContain("1 of 5 credit lines are not in the built JavaScript's text");
    expect(r.rec.lines.filter((l: { pass: boolean }) => !l.pass)).toHaveLength(1); // nothing else is wrong with this build
    expect(r.rec.credits.music).toBe(10);
    expect(r.rec.credits.lines.map((l: { carried: boolean }) => l.carried)).toEqual([true, true, true, true, false]);
    // No line at all: the same refusal, with and without --strict.
    writeFileSync(join(dist, "assets", "a.js"), ready);
    expect(strict(dist, join(dir, "none.json")).code).toBe(1);
    const plain = hostcheck("--skip-build", "--dist", dist, "--record", join(dir, "none.plain.json"));
    expect(plain.code).toBe(1);
    expect(plain.out).toMatch(/FAIL {2}the music's credit lines are in the build/);
  }, slow);

  it(`REFUSES a build that holds the words "${OLD_SENTENCE}", wherever they are`, () => {
    // Every credit line is there, and the old sentence beside them.
    const dist = distOf("old-sentence", `${whole(musicCredits())}window.more = "Music: supplied by Brandon Church.";\n`);
    const r = strict(dist, join(dir, "old.json"));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/FAIL {2}no file of the build says "supplied by Brandon Church"/);
    expect(lineOf(r.rec, "no file of the build says").detail).toContain("assets/a.js");
    expect(lineOf(r.rec, "the music's credit lines").pass).toBe(true);
    expect(r.rec.lines.filter((l: { pass: boolean }) => !l.pass)).toHaveLength(1);
    expect(r.rec.credits.oldSentence).toEqual({ words: OLD_SENTENCE, files: ["assets/a.js"] });
    // In a build without the music too.
    const bare = distOf("old-sentence-no-music", `${ready}window.more = "supplied by Brandon Church";\n`, { withMusic: false });
    const b = strict(bare, join(dir, "old.bare.json"));
    expect(b.code).toBe(1);
    expect(lineOf(b.rec, "no file of the build says").pass).toBe(false);
    expect(lineOf(b.rec, "the music's credit lines").pass).toBe(true);
  }, slow);

  it("PASSES a build that holds the music and carries the five lines, and a build without the music", () => {
    // The lines as the real build carries them: the pattern, the titles, the call that joins them.
    const dist = distOf("carries", asBuilt(pieces.map((p) => p.title)));
    const r = strict(dist, join(dir, "pass.json"));
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).not.toContain("FAIL ");
    expect(r.rec.pass).toBe(true);
    const line = lineOf(r.rec, "the music's credit lines");
    expect(line.detail).toContain("5 of 5 credit lines in the built JavaScript's text");
    expect(r.rec.credits.read).toMatch(/text of the built JavaScript/);
    expect(r.rec.credits.lines.map((l: { line: string }) => l.line)).toEqual(musicCredits());
    expect(lineOf(r.rec, "no file of the build says").pass).toBe(true);
    // A build without the music has no credit line to miss.
    const bare = distOf("no-music", ready, { withMusic: false });
    const b = strict(bare, join(dir, "bare.json"));
    expect(b.code).toBe(0);
    expect(lineOf(b.rec, "the music's credit lines").detail).toContain("no file under audio/*/music/");
  }, slow);
});

describe("how the check reads the lines (creditRows, pure)", () => {
  const files = (list: string[]) => list.map((file) => ({ file, bytes: 1 }));
  const withMusic = files(["index.html", "assets/a.js", "audio/mp3/music/radio.x.mp3"]);
  const rows = (text: string, list = withMusic) => creditRows(list, [{ file: "assets/a.js", text }], music);
  it("counts a line that is whole in the text, or made in it from the pattern and the title; a title alone is not a line", () => {
    expect(MUSIC_FILE.test("audio/mp3/music/radio.x.mp3")).toBe(true);
    expect(MUSIC_FILE.test("audio/mp3/sfx/music.mp3")).toBe(false);
    expect(CODE_FILE.test("assets/index-abc.js")).toBe(true);
    const titles = pieces.map((p) => p.title);
    // The lines whole, in a string whose quotes the bundler escaped (\"Title\"): read as the quotes they are.
    expect(whole(musicCredits())).toContain(`\\"${titles[0]}\\"`);
    expect(rows(whole(musicCredits()))[0]).toMatchObject({ pass: true, music: 1 });
    expect(rows(asBuilt(titles))[0].pass).toBe(true);
    // The config's music block is in every bundle: the titles and the pattern without the call that joins them are not the lines.
    const blockOnly = `const n={music:{creditPattern:\`${music.creditPattern}\`,radio:[${titles.map((t) => `{title:\`${t}\`}`).join(",")}]}};`;
    expect(rows(blockOnly)[0].pass).toBe(false);
    expect(rows(titles.join(" "))[0].pass).toBe(false);
    // One line short of its licence's address is not carried.
    const short = musicCredits().map((l, i) => (i === 2 ? l.replace(music.licenceUrl, "") : l));
    const r = rows(whole(short))[0];
    expect(r.pass).toBe(false);
    expect(r.lines.filter((l: { carried: boolean }) => !l.carried).map((l: { title: string }) => l.title)).toEqual([titles[2]]);
    // Each line holds the four things the kit asks of it.
    for (const l of rows(whole(musicCredits()))[0].lines) for (const part of [l.title, music.artist, music.licence, music.licenceUrl]) expect(l.line).toContain(part);
  });
  it("asks no line of a build without the music, and finds the old sentence in any text file", () => {
    expect(rows(ready, files(["index.html", "assets/a.js"]))[0]).toMatchObject({ pass: true, music: 0 });
    expect(rows(ready)[0].pass).toBe(false);
    expect(rows(ready)[1].pass).toBe(true);
    expect(creditRows(withMusic, [{ file: "assets/a.js", text: ready }, { file: "notes.txt", text: "Music: Supplied  by\nBrandon Church" }], music)[1]).toMatchObject({ pass: false, files: ["notes.txt"] });
    // Read from a folder on disk: the same answer.
    const dist = distOf("pure", whole(musicCredits()));
    expect(creditRowsOf(dist, music).map((r: { pass: boolean }) => r.pass)).toEqual([true, true]);
  });
});
