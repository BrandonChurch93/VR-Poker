import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { ALL_ACTS } from "../../src/faces/acts";
import { approvals, stems, verifyGesture } from "./inventory";

const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
type Row = { id: string; files: Record<string, { file: string; timing: string }> };
const voice: Row[] = raw.record.voice;

it("preserves all 635 pre-gesture records, manifest items and both media and timing files at 955273a9", () => {
  const previous = voice.filter(r => !stems.has(r.id));
  expect(previous).toHaveLength(635);
  expect(hash(previous.map(r => [r.id, r, raw.items[r.id]]).sort()))
    .toBe("430b224b2c1b80d64c9a2efc3f6b090a0d3dbd0d6ffac6ce028888a00b8ea76d");
  const media = previous.map(r => [r.id, ...["opus", "mp3"].flatMap(s =>
    [r.files[s].file, r.files[s].timing].map(f => createHash("sha256").update(readFileSync(f)).digest("hex")))]);
  expect(hash(media.sort())).toBe("3dc36972fd15e1708b0eed2f84eafff551d8c4eb63f0020f06c7a5bd761f955c");
});

it("retains every original silent act byte; the only extra performances are approved pulse aliases", () => {
  const rows = JSON.parse(readFileSync("public/faces/index.json", "utf8")).rows;
  const silent = Object.keys(rows).filter(id => rows[id].silent).sort();
  expect(silent).toHaveLength(22);
  expect(silent).toEqual(ALL_ACTS.map(a => a.id).sort());
  expect(hash(silent.map(id => [id, readFileSync("public/faces/" + id + ".json", "utf8")])))
    .toBe("70d836634d8f9256fefa940efecaf52e5d2a32725fef5c22fc3e417b7b34fb61");
  expect(Object.keys(rows)).toHaveLength(657 + approvals.length);
  expect(readdirSync("public/faces").filter(f => /^F1\.\d\d\..+\.json$/.test(f)).sort())
    .toEqual([...stems.values()].map(stem => stem + ".json").sort());
});

it("counts each approved gesture once, with its exact reviewed cut and both codecs", () => {
  expect(voice).toHaveLength(635 + approvals.length);
  const lines = Object.keys(raw.items).filter(id => raw.items[id].kind === "line");
  expect(lines.sort()).toEqual(voice.map(r => r.id).sort());
  expect(ALL_ACTS.filter(a => raw.items[a.id]).map(a => a.id).sort()).toEqual([...stems.keys()].sort());
  for (const a of approvals) verifyGesture(".", a);
});
