// node --test tests/B16761/preflight.test.mjs (from the checkout root)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { decode, mapping } from "../../tools/check-flow-audio.mjs";

const cli = resolve("tools/check-flow-audio.mjs");
const list = "public/audio/manifest.json";
const git = execFileSync("git", ["rev-parse", "--absolute-git-dir"], {
  encoding: "utf8", env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" },
}).trim();
const files = [list, ...["pour.stream", "ext.blast"].flatMap(id =>
  [`public/audio/opus/sfx/${id}.ogg`, `public/audio/mp3/sfx/${id}.mp3`])];

function invoke(cwd) {
  const r = spawnSync(process.execPath, [cli], { cwd, encoding: "utf8", timeout: 90000,
    env: { ...process.env, GIT_DIR: git, GIT_WORK_TREE: cwd } });
  if (r.error) throw r.error;
  return r;
}

test("real HEAD: manifest and all four complete decodes", () => {
  const r = invoke(process.cwd());
  console.log(r.stdout.trim());
  assert.equal(r.status, 0, r.stderr);
  for (const file of files) assert.ok(r.stdout.includes("OK " + file + " blob="));
  assert.equal(r.stdout.match(/frames=396000 /g)?.length, 2);
  assert.equal(r.stdout.match(/frames=432000 /g)?.length, 2);
});

test("sparse and stale worktree bytes: no fallback, no changes to actual checkout", () => {
  // Two independent new scratch directories. Git reads the same repository HEAD;
  // only these disposable views differ, and neither is removed by this test.
  for (const missing of [true, false]) {
    const cwd = mkdtempSync(join(tmpdir(), "flow-audio-"));
    for (const [i, file] of files.entries()) {
      if (missing && i === 1) continue;
      const target = join(cwd, file);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(!missing && i === 4 ? files[2] : file, target);
    }
    const r = invoke(cwd);
    console.log(r.stderr.trim());
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes("FAIL " + files[missing ? 1 : 4] + ":"));
    assert.match(r.stderr, missing ? /sparse checkout/ : /differs from HEAD/);
    assert.match(r.stderr, /1 input check\(s\) failed/);
    assert.equal(r.stdout.includes("PASS:"), false);
  }
});

test("missing manifest and all four files are named in one diagnostic", () => {
  const r = invoke(mkdtempSync(join(tmpdir(), "flow-audio-")));
  console.log(r.stderr.trim());
  assert.equal(r.status, 1);
  for (const file of files) assert.ok(r.stderr.includes("FAIL " + file + ":"));
});

test("wrong set, piece, loop and recorded path are rejected in memory", () => {
  const original = JSON.parse(readFileSync(list));
  for (const change of [
    m => { m.sets.first.dir = "mp3"; },
    m => { m.items["pour.stream"].pieces[0].file = "sfx/ext.blast"; },
    m => { m.items["pour.stream"].pieces[0].loop.end = 8.5; },
    m => { m.record.sfx.find(row => row.id === "pour.stream").files.opus.file = files[3]; },
  ]) {
    const m = structuredClone(original);
    change(m);
    assert.throws(() => mapping(m, "pour.stream", 7.75, ["first", "opus", "ogg"]), /manifest.json/);
  }
});

test("bad stream and short decoded duration are errors", () => {
  assert.throws(() => decode(list, "ogg", 396000), /ffmpeg/);
  assert.throws(() => decode(files[1], "ogg", 396001), /incomplete decode/);
});
