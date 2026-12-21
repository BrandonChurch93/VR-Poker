// The performance files of the faces (kit/14-FACES.md, sections 5 and 9; pipeline/faces/FORMAT.md).
// The files under public/faces are read here with a small decoder written from FORMAT.md alone, so
// the page and the files cannot drift apart unseen. The player's builder tests against the same files.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { stems } from "./B16829/inventory";
// @ts-expect-error a plain module with no types
import { loadAll, makeRow, makeRowMoods, runChecks, HEADS, OUT } from "../pipeline/faces/faces.mjs";
// @ts-expect-error a plain module with no types
import { picksFor } from "../pipeline/faces/lib/format.mjs";
// @ts-expect-error a plain module with no types
import { DICT } from "../pipeline/faces/lib/words.mjs";

type Mark = [string, number, number, number];
type FaceFile = {
  v: number; id: string; man: string; kind: string; silent: boolean; seconds: number; hz: number; frames: number;
  timing: { from: string; checked: boolean; field: string | null; file: string | null; sha: string | null };
  made: { route: string; rules: number; sound: string | null; words: string | null };
  curves: Record<string, string | number>; words: [number, number, string][]; marks: Mark[];
  steps: { hz: number; per: number; picks: string[] }; accents: [string, number, number, number, number][]; mood: [number, string, number][]; looks: [number, number][];
};

const config = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const rows: { id: string; speaker: string; kind: string; spoken: string }[] = JSON.parse(fs.readFileSync("script/lines.json", "utf8"));
const read = (id: string): FaceFile => JSON.parse(fs.readFileSync(`${OUT}/${id}.json`, "utf8"));
const files = rows.filter((r) => fs.existsSync(`${OUT}/${r.id}.json`)).map((r) => read(r.id));

// FORMAT.md, section 3: a curve is base64 of `frames` bytes, or one whole number for every frame; a byte b is b / 255.
const decode = (value: string | number, frames: number): number[] => {
  if (typeof value === "number") return new Array(frames).fill(value / 255);
  return [...Buffer.from(value, "base64")].map((b) => b / 255);
};
// FORMAT.md, section 4: step s of a phase shows frame clamp(s * per - phase + digit, 0, frames - 1).
const shown = (f: FaceFile, phase: number, s: number) => Math.max(0, Math.min(f.frames - 1, s * f.steps.per - phase + Number(f.steps.picks[phase][s])));
const namesOf = (man: string) => new Set<string>([...config.faces.shapes.arkit, ...config.faces.shapes.visemes, ...((config.faces.shapes.extras || {})[man] || [])]);

describe("every row has a performance file in the format of FORMAT.md (kit/14, section 9)", () => {
  it("there is one file for every row of the script, and the index lists them with their true sizes", () => {
    expect(files.length).toBe(rows.length);
    const index = JSON.parse(fs.readFileSync(`${OUT}/index.json`, "utf8"));
    expect(Object.keys(index.rows).length).toBe(rows.length + stems.size);
    expect(Object.keys(index.rows).sort()).toEqual([...rows.map(r => r.id), ...stems.values()].sort());
    expect(index.hz).toBe(config.faces.bakeHz);
    expect(index.stepHz).toBe(config.faces.stepHz);
    for (const f of files) expect([f.id, index.rows[f.id].bytes, index.rows[f.id].silent, index.rows[f.id].checked]).toEqual([f.id, fs.statSync(`${OUT}/${f.id}.json`).size, f.silent, f.timing.checked]);
  });
  it("the head of every file is right: version, row, man, rate, length, and which timing it stands on", () => {
    for (const f of files) {
      const row = rows.find((r) => r.id === f.id)!;
      expect([f.id, f.v, f.man, f.kind, f.hz]).toEqual([row.id, 1, row.speaker, row.kind, config.faces.bakeHz]);
      expect([f.id, f.frames]).toEqual([f.id, Math.round(f.seconds * f.hz) + 1]);
      expect(["service", "checked", "silent", "pulses"]).toContain(f.timing.from);
      expect([f.id, f.timing.from === "silent"]).toEqual([f.id, f.silent]);
      // a file says "checked" only with the manifest's field named, and names it only when checked
      expect([f.id, f.timing.checked]).toEqual([f.id, f.timing.from === "checked"]);
      expect([f.id, f.timing.field]).toEqual([f.id, f.timing.checked ? `items.${f.id}.timing.passed` : null]);
      if (f.silent) expect(f.seconds).toBeGreaterThanOrEqual(config.talk.silentMinimumSeconds);
    }
  });
  it("every curve is a shape of the row's man by NAME, holds one value a frame from 0 to the top, and never moves where he looks", () => {
    for (const f of files) {
      const names = namesOf(f.man);
      for (const [name, value] of Object.entries(f.curves)) {
        expect([f.id, name, names.has(name)]).toEqual([f.id, name, true]);
        expect([f.id, name, name.startsWith("eyeLook")]).toEqual([f.id, name, false]);
        const c = decode(value, f.frames);
        expect([f.id, name, c.length]).toEqual([f.id, name, f.frames]);
        expect(Math.max(...c)).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
        expect(Math.min(...c)).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it("the first and the last frame are a resting mouth: no speech shape and no open jaw", () => {
    for (const f of files) for (const [name, value] of Object.entries(f.curves)) {
      if (!name.startsWith("viseme_") && name !== "jawOpen") continue;
      const c = decode(value, f.frames);
      expect([f.id, name, c[0], c[f.frames - 1]]).toEqual([f.id, name, 0, 0]);
    }
  });
  it("words, accents, moods and looks stand inside the file and name things that exist", () => {
    const moods = JSON.parse(fs.readFileSync("pipeline/faces/moods.json", "utf8")).moods;
    for (const f of files) {
      for (const [a, b] of f.words) expect(a >= 0 && a <= b && b < f.frames).toBe(true);
      for (const [kind, frame] of f.accents) { expect(["nod", "lift", "beat", "brow"]).toContain(kind); expect(frame >= 0 && frame < f.frames).toBe(true); }
      expect([f.id, f.mood[0][0]]).toEqual([f.id, 0]);
      for (const [frame, name, strength] of f.mood) { expect(Object.keys(moods)).toContain(name); expect(frame >= 0 && frame < f.frames && strength >= 0 && strength <= 1).toBe(true); }
      for (const [a, b] of f.looks) expect(a >= 0 && a <= b && b < f.frames).toBe(true);
    }
  });
});

describe("closures and steps (kit/14, section 5: a closure always gets a whole step of its own)", () => {
  const per = config.faces.bakeHz / config.faces.stepHz;
  it("a closure is held for a whole step or longer, a whole step clear of both ends, with the lips' closing shape full on and the jaw shut", () => {
    let closures = 0;
    for (const f of files) {
      const pp = f.curves.viseme_PP !== undefined ? decode(f.curves.viseme_PP, f.frames) : null;
      const jaw = f.curves.jawOpen !== undefined ? decode(f.curves.jawOpen, f.frames) : null;
      for (const [kind, first, last, best] of f.marks) {
        expect(["closed", "teeth", "open", "rest"]).toContain(kind);
        expect([f.id, first <= best && best <= last && first >= 0 && last < f.frames]).toEqual([f.id, true]);
        if (kind !== "closed") continue;
        closures++;
        expect([f.id, first, last - first + 1 >= per, first >= per, last <= f.frames - 1 - per]).toEqual([f.id, first, true, true, true]);
        if (f.made.route === "model") continue; // the model's route does not hold a closure: that is what its score shows
        for (let i = first; i <= last; i++) expect([f.id, i, pp ? pp[i] : 0, jaw ? jaw[i] : 0]).toEqual([f.id, i, 1, 0]);
      }
    }
    expect(closures).toBeGreaterThan(300);
  });
  it("after stepping, for every place a line can start on the step grid, every closure still has a step of its own that shows it", () => {
    const lost: string[] = [];
    for (const f of files) {
      expect([f.id, f.steps.hz, f.steps.per, f.steps.picks.length]).toEqual([f.id, config.faces.stepHz, per, per]);
      for (let phase = 0; phase < per; phase++) {
        const picks = f.steps.picks[phase];
        expect([f.id, phase, picks.length]).toEqual([f.id, phase, Math.ceil((f.frames + phase) / per)]);
        expect(/^[0-9]+$/.test(picks) && [...picks].every((d) => Number(d) < per)).toBe(true);
        // the digits are the ones the written rule gives (FORMAT.md, section 4), so the player can work them out itself
        expect([f.id, phase, picks]).toEqual([f.id, phase, picksFor(f.marks, f.frames, per, phase)]);
        // the last step shows the resting last frame; a line cut off goes there within one step
        expect([f.id, phase, shown(f, phase, picks.length - 1)]).toEqual([f.id, phase, f.frames - 1]);
        const taken = new Set<number>();
        for (const [kind, first, last] of f.marks) {
          if (kind !== "closed") continue;
          let found = -1;
          for (let s = 0; s < picks.length; s++) { const at = shown(f, phase, s); if (!taken.has(s) && at >= first && at <= last) { found = s; break; } }
          if (found < 0) lost.push(`${f.id} phase ${phase} closure ${first}-${last}`); else taken.add(found);
          // a line that starts part way through a step never shows its part-step 0: the closure's step is a later one
          if (found === 0 && phase > 0) lost.push(`${f.id} phase ${phase}: a closure sits in the part-step 0`);
        }
      }
    }
    expect(lost).toEqual([]);
  });
});

describe("the mood of every row is committed data (kit/14, section 5)", () => {
  it("row_moods.json is what the script's how and to give today, and names only moods of the table", () => {
    const all = loadAll({ needDict: false });
    expect(fs.readFileSync("pipeline/faces/row_moods.json", "utf8")).toBe(makeRowMoods(all));
    for (const row of rows) expect([row.id, Array.isArray(all.rowMoods.rows[row.id]) && all.rowMoods.rows[row.id][0][2] === 0]).toEqual([row.id, true]);
  });
});

// A small word list, so these tests need no dictionary on the machine.
const smallDict = new Map<string, string[]>([["mom", ["M", "AA1", "M"]], ["a", ["AH0"]], ["fat", ["F", "AE1", "T"]], ["pup", ["P", "AH1", "P"]], ["over", ["OW1", "V", "ER0"]], ["there", ["DH", "EH1", "R"]]]);
const made = (voice: object | null) => {
  const all = loadAll({ dict: smallDict });
  all.rowMoods.rows["T.01"] = [["warm", 0.6, 0], ["stern", 0.9, 0.5]];
  return makeRow(all, { id: "T.01", speaker: "Sal", kind: "line", spoken: "Mom, a fat pup over there!", how: "warm, then outraged", to: "you" }, { voice });
};
// a made-up voice: six bursts of a tone, one a word
const tone = () => {
  const rate = 48000, seconds = 2.4, samples = new Float32Array(Math.round(rate * seconds));
  const wordTimes = [0.2, 0.55, 0.8, 1.2, 1.6, 1.95].map((start, i) => ({ w: ["Mom,", "a", "fat", "pup", "over", "there!"][i], start, end: start + 0.25 }));
  for (const w of wordTimes) for (let i = Math.round(w.start * rate); i < Math.round(w.end * rate); i++) samples[i] = 0.5 * Math.sin((2 * Math.PI * 140 * i) / rate) * Math.sin((Math.PI * (i / rate - w.start)) / 0.25);
  return { samples, rate, seconds, wavSeconds: seconds, wavFile: "test", wordTimes, characters: [], timingFile: "test.json", timingSha: "0", soundSha: "0" };
};

describe("the same input gives the same file (kit/14, section 9)", () => {
  it("a silent row: made twice, the same bytes; marked silent, on the letters alone over the silent length", () => {
    const a = made(null), b = made(null);
    expect(a.text).toBe(b.text);
    expect([a.file.silent, a.file.timing.from, a.file.timing.checked]).toEqual([true, "silent", false]);
    expect(a.file.seconds).toBe(Math.round(Math.max(config.talk.silentMinimumSeconds, "Mom, a fat pup over there!".length / config.talk.silentCharactersPerSecond) * 1000) / 1000);
    expect(a.file.marks.filter((m: Mark) => m[0] === "closed").length).toBe(4); // M, M, P, P
    expect(a.file.marks.filter((m: Mark) => m[0] === "teeth").length).toBe(2); // F, V
    expect(a.file.mood.map((m: [number, string, number]) => m[1])).toEqual(["warm", "stern"]);
  });
  it("a voiced row: made twice, the same bytes; it says `checked` only when the manifest's field says the timing passed", () => {
    const passed = { passed: true, state: "timed again", by: "the forced aligner" };
    const a = made({ ...tone(), timing: passed }), b = made({ ...tone(), timing: passed });
    expect(a.text).toBe(b.text);
    expect(a.file.timing).toEqual({ from: "checked", checked: true, field: "items.T.01.timing.passed", file: "test.json", sha: "0" });
    expect(a.file.words.map((w: [number, number, string]) => w[0])).toEqual([12, 33, 48, 72, 96, 117]);
    const not = made({ ...tone(), timing: { passed: false }, characters: [..."Mom, a fat pup over there!"].map((c, i) => ({ c, start: 0.2 + i * 0.08, end: 0.28 + i * 0.08 })) });
    expect([not.file.timing.from, not.file.timing.checked, not.file.timing.field]).toEqual(["service", false, null]);
    expect(not.text).not.toBe(a.text);
  });
});

describe("the checks the gate calls: npm run faces -- check (kit/14, section 9)", () => {
  const haveDict = fs.existsSync(DICT.file);
  const result = runChecks(loadAll({ needDict: haveDict }));
  const line = (name: string) => result.lines.filter((l: { name: string }) => l.name.includes(name));
  it("no check fails; what cannot be run on this machine says NOT RUN and why", () => {
    expect(result.lines.filter((l: { state: string }) => l.state === "FAIL").map((l: { name: string; detail: string }) => `${l.name}: ${l.detail}`)).toEqual([]);
    for (const l of result.lines) expect(["PASS", "NOT RUN", "INFO"]).toContain(l.state);
    expect(line("every row has a performance file")[0].state).toBe("PASS");
    expect(line("after stepping every closure still has its step")[0].state).toBe("PASS");
  });
  it.runIf(haveDict)("with the pinned dictionary on the machine: every row made again gives the bytes of its file", () => {
    expect(line("the same input gives the same file")[0].state).toBe("PASS");
  });
  it.runIf(haveDict && fs.existsSync(HEADS.Sal))("with Sal's head built: every shape of his files is on his head, and the shares over his voiced lines are reported with the worst twenty", () => {
    expect(line("exists on Sal's head")[0].state).toBe("PASS");
    const t = result.score.totals;
    // a line counts only on timing that passed the check (kit/addenda/009, section 4); the others are named
    expect(t.lines + t.notFinal.lines).toBeGreaterThan(0);
    expect(result.score.worst.length).toBeLessThanOrEqual(20);
    if (t.lines > 0) {
      expect(t.closures.share).toBeGreaterThanOrEqual(config.faces.checks.closuresHitShareMin);
      expect(t.lipToTeeth.share).toBeGreaterThanOrEqual(config.faces.checks.lipToTeethHitShareMin);
      expect(t.jaw.lowest).toBeGreaterThanOrEqual(config.faces.checks.jawLoudnessCorrelationMin);
      expect(t.range.topValue).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
    }
  });
});
