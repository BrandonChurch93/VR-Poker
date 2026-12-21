// Reader boundary tests only. B16942 checks the actual rebake and both WAVs.
import { afterEach, expect, it, vi } from "vitest";
import { getFacesPack } from "../../src/core/packs";
import { loadPerformance } from "../../src/faces/store";
import { gestureAliases } from "../../src/sound/gesture-approval";

vi.mock("../../src/core/packs", async original => ({
  ...await original<typeof import("../../src/core/packs")>(), getFacesPack: vi.fn(),
}));
afterEach(() => vi.clearAllMocks());

const raw = "31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095";
const pcm = "8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a";
const alias = "F1.42." + raw;
const timing = (id: string) => ({ from: "pulses", file: "public/audio/opus/voice/" + id + ".json", sha: "865cd9fab306c74a" });
const made = { sound: pcm.slice(0, 16), pcmSha256: pcm };
const sample = { v: 1, id: alias, man: "Donnie", silent: false, kind: "sound", hz: 60,
  seconds: .64, frames: 39, words: [], timing: timing(alias), made, curves: { jawOpen: 10 } };
const read = (row: unknown, id = alias) => {
  vi.mocked(getFacesPack).mockResolvedValue({ rows: { [id]: row } } as unknown as Awaited<ReturnType<typeof getFacesPack>>);
  return loadPerformance("/faces", id);
};

it("keeps the binding separate from gameplay approval", async () => {
  expect(await read(sample)).toMatchObject({ id: alias, man: "Donnie", silent: false });
  expect(gestureAliases().size).toBe(0);
});

it.each([
  ["missing full digest", { made: { sound: made.sound } }],
  ["raw repin", { made: { ...made, sound: raw.slice(0, 16) } }],
  ["raw as PCM", { made: { ...made, pcmSha256: raw } }],
  ["same prefix, different tail", { made: { ...made, pcmSha256: pcm.slice(0, -1) + "b" } }],
  ["missing timing stamp", { timing: { ...sample.timing, sha: undefined } }],
  ["wrong timing stamp", { timing: { ...sample.timing, sha: "0".repeat(16) } }],
  ["wrong timing file", { timing: timing("F1.42") }],
  ["wrong timing type", { timing: { ...sample.timing, from: "silent" } }],
  ["wrong speaker", { man: "Sal" }],
  ["wrong id", { id: "F1.43." + raw }],
  ["silent", { silent: true }],
  ["line", { kind: "line" }],
  ["words", { words: [[0, 1, "word"]] }],
  ["inconsistent frames", { frames: 38 }],
] as const)("refuses %s", async (_, change) => {
  expect(await read({ ...sample, ...change })).toBeNull();
});

it("does not extend the exception to another alias or promote the levelled WAV to raw", async () => {
  for (const id of [alias.slice(0, -1) + "6", "F1.43." + raw, "F1.42." + pcm]) {
    expect(await read({ ...sample, id, timing: timing(id) }, id)).toBeNull();
  }
  const id = "F1.42." + pcm;
  expect(await read({ ...sample, id, timing: timing(id), made: { sound: made.sound } }, id)).toBeNull();
});

it("unchanged PCM still requires the exact raw prefix, including on another F1.42 cut", async () => {
  for (const stem of ["F1.42", "F1.43"]) {
    const cut = "ab".repeat(32), id = stem + "." + cut;
    const same = { ...sample, id, timing: timing(id), made: { sound: cut.slice(0, 16) } };
    expect((await read(same, id))?.id).toBe(id);
    expect(await read({ ...same, made: { sound: made.sound } }, id)).toBeNull();
    expect(await read({ ...same, made: { ...same.made, pcmSha256: pcm } }, id)).toBeNull();
  }
});
