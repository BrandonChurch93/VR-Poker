// node --test tests/mix.shipped-only.node.mjs
// All paths are virtual. Stop at the real selector's cache lookup, before any decode or mix.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { join, resolve } from "node:path";
import { candidates, mixerInputOf, whyNot } from "../tools/mix.mjs";
import { previewLines } from "../tools/lib/previewcheck-plan.mjs";

const base = resolve("virtual-route-fixture");
const path = (...parts) => join(base, ...parts);
const sounds = path("overrides");
const cfg = { music: { sourceDir: "audio/music", radio: [{ id: "radio.test", file: "old.wav" }] } };
const line = { id: "F1.17", kind: "line", take: 0 };
const effect = { id: "beer.cap", kind: "sound", take: 0 };
const song = { id: "radio.test", kind: "music", take: 0 };
const cut = path("audio/voice/cuts/F1.17.wav");
const old = path("audio/music/old.wav");
const override = path("overrides/F1.17.take1.wav");
const source = path("audio/sfx/cuts/beer.cap.piece1.wav");
const first = path("public/audio/opus/sfx/beer.cap.1.ogg");
const second = path("public/audio/mp3/sfx/beer.cap.1.mp3");
const manifest = {
  sets: { first: { dir: "opus", ext: "ogg" }, second: { dir: "mp3", ext: "mp3" } },
  items: { "beer.cap": { kind: "sound", pieces: [
    { id: "beer.cap", index: 0, file: "sfx/beer.cap.1", source: "audio/sfx/cuts/beer.cap.piece1.wav", seconds: 1 }
  ] } },
  notShipped: [{ row: "F1.17", take: 1 }, { row: "beer.cap", take: 2 }]
};

// Stub existence only during this synchronous call. Throw the chosen path out of the
// decoded cache's has() so no file, decoder or even a fake waveform is needed.
function selected(row, files, opts = {}) {
  const original = fs.existsSync;
  const stop = {};
  let chosen = null;
  try {
    fs.existsSync = file => files.includes(file);
    syncBuiltinESMExports();
    mixerInputOf(row, cfg, { base, manifest, shipped: true, ...opts,
      decoded: { has(file) { chosen = file; throw stop; } } });
  } catch (e) {
    if (e !== stop) throw e;
  } finally {
    fs.existsSync = original;
    syncBuiltinESMExports();
  }
  return chosen;
}

test("rejected line: a retained cut is not the shipped line", () => {
  assert.equal(selected(line, [cut]), null);
});
test("a moved source or old encode does not replace either missing listed encode", () => {
  assert.equal(selected(effect, [source, path("public/audio/old/sfx/beer.cap.1.ogg")]), null);
});
test("absent manifest: no loose cut or config music", () => {
  assert.equal(selected(song, [old], { manifest: null }), null);
  assert.equal(selected(line, [cut], { manifest: null }), null);
});
test("an override cannot supply a rejected line or displace a shipped file", () => {
  assert.equal(selected(line, [override], { sounds }), null);
  assert.equal(selected(effect, [path("overrides/beer.cap.wav"), first], { sounds }), first);
});
test("a rejected sibling take does not block the valid take or borrow it", () => {
  assert.equal(selected(effect, [source, second, first]), first);
  assert.equal(selected(effect, [source, second]), second);
  assert.equal(selected({ ...effect, take: 1 }, [source, first, second]), null);
});
test("a moved manifest entry uses its new path, never a guessed old one", () => {
  const changed = structuredClone(manifest);
  changed.items[effect.id].pieces[0].file = "sfx/moved";
  const moved = path("public/audio/mp3/sfx/moved.mp3");
  assert.equal(selected(effect, [first, second, source, moved], { manifest: changed }), moved);
  assert.equal(selected(effect, [first, second, source], { manifest: changed }), null);
});
test("source diagnostics retain explicitly allowed cuts, overrides, listed sources and config music", () => {
  const diagnostic = { shipped: false };
  assert.equal(selected(line, [cut], diagnostic), cut);
  assert.equal(selected(line, [cut, override], { ...diagnostic, sounds }), override);
  assert.equal(selected(effect, [source, first], diagnostic), source);
  assert.equal(selected(song, [old], diagnostic), old);
});
test("shipped misses explain the actual route without claiming the cut is absent", () => {
  assert.match(whyNot(line, { manifest, shipped: true }), /shipped/i);
  assert.match(whyNot(effect, { manifest, shipped: true }), /shipped/i);
  assert.match(whyNot(line, { manifest }), /cuts/);
  assert.deepEqual(candidates(line, cfg, { base, sounds, manifest, shipped: true }), []);
});

function verdict(overrides) {
  const sound = { mixedFrom: "the shipped files", played: 3, skipped: [], stats: { seconds: 1, silent: false },
    used: { one: { road: "shipped" } }, roads: { shipped: 1 }, ...overrides };
  const clip = { what: "clip", sound, take: { ticks: 60, tickHz: 60 } };
  const lines = previewLines({ cfg: { formats: { preview: {} } }, file: { audio: { codec: "aac" } },
    record: { what: "keep", sourceRecord: clip } });
  return lines.find(l => l.name === "the mixed sound of its take").state;
}
test("shipped preview verifies actual unique input routes, not the label or play count", () => {
  assert.equal(verdict({}), "PASS");
  assert.equal(verdict({ used: { one: { road: "whole" } } }), "FAIL");
  assert.equal(verdict({ roads: { shipped: 1, a: 1 } }), "FAIL");
  assert.equal(verdict({ used: {}, roads: {} }), "FAIL");
  assert.equal(verdict({ roads: { shipped: 2 } }), "FAIL");
  assert.equal(verdict({ skipped: ["missing"] }), "FAIL");
  assert.equal(verdict({ mixedFrom: "the source files", roads: { whole: 1 }, used: { one: { road: "whole" } } }), "PASS");
});
