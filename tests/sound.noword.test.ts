// The rows with no word, bought alone and first (pipeline/sound/lib/noword.mjs; the lead's mails B582 (1) and B591,
// Dec 5, 2026). Held here, with no call: which rows go first and as what words; that the order puts them at its
// head whatever the table's plays say; the bursts of a cut, counted as the kit's laugh marks count runs; and the
// same numbers of Vince's old cut and of versions A, B and C, the last three measured again from their files.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { NOWORD9, burstsOf, burstsLine, burstsWords, BURSTS_BESIDE, firstFaults, withFirst, isNoWord } from "../pipeline/sound/lib/noword.mjs";
// @ts-expect-error a plain module with no types
import { restUnits, restWalk, rest9Guard, REST9 } from "../pipeline/sound/lib/rest.mjs";
// @ts-expect-error a plain module with no types
import { textSent, sendsNoWord } from "../pipeline/sound/lib/scene.mjs";
// @ts-expect-error a plain module with no types
import { restNow, firstRows } from "../pipeline/sound/restplan.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module with no types
import { measuredReasons } from "../pipeline/sound/listenfirst.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rate = 48000;
/** Sound of `seconds`: a 180 Hz tone inside each [from, to) of `on`, silence elsewhere. */
const sound = (seconds: number, on: [number, number][]) => {
  const mono = new Float32Array(Math.round(seconds * rate));
  for (let i = 0; i < mono.length; i++) {
    const t = i / rate;
    if (on.some(([a, b]) => t >= a && t < b)) mono[i] = 0.4 * Math.sin((2 * Math.PI * 180 * i) / rate);
  }
  return mono;
};
type Line = { id: string; speaker: string; kind: string; part: string; text?: string; v4?: string; spoken?: string; sentAs?: string };
const lines: Line[] = [
  { id: "A1.01", speaker: "Sal", kind: "line", part: "A", v4: "[flat] Deal.", spoken: "Deal." },
  { id: "A1.02", speaker: "Vince", kind: "line", part: "A", v4: "[dry] I am in.", spoken: "I am in." },
  { id: "F1.31", speaker: "Donnie", kind: "sound", part: "F", text: "a quick giggle" },
  { id: "F1.32", speaker: "Donnie", kind: "sound", part: "F", text: "a big open laugh" },
];
const plays = [
  { id: "A1.01", kind: "line", playsANight: { first: 2, later: 2, doing: 2 } },
  { id: "A1.02", kind: "line", playsANight: { first: 1, later: 1, doing: 1 } },
  { id: "F1.31", kind: "sound", playsANight: { first: 0, later: 0, doing: 0 } },
  { id: "F1.32", kind: "sound", playsANight: { first: 0, later: 0, doing: 0 } },
];
const first = [
  { id: "F1.32", man: "Donnie", sentAs: "[a big open laugh] Hahahaha!", spelled: "Hahahaha" },
  { id: "F1.31", man: "Donnie", sentAs: "[a quick giggle] Hehehe!", spelled: "Hehehe" },
];

describe("the rows with no word that go first (B582 (1), B591)", () => {
  it("a row that goes first is sent as its words of the list; every other row as before; the script's row is not changed", () => {
    const sent = withFirst(lines, first);
    expect(textSent(sent[2])).toBe("[a quick giggle] Hehehe!");
    expect(textSent(sent[3])).toBe("[a big open laugh] Hahahaha!");
    expect(textSent(sent[0])).toBe("[flat] Deal.");
    expect(textSent(lines[2])).toBe("[a quick giggle] ...");
    expect(lines[2].sentAs).toBeUndefined();
    // It stays a row with no word: nothing of it is a spoken character.
    expect(sendsNoWord(sent[2])).toBe(true);
    // A line is never sent as anything but its own v4, whatever stands on it.
    expect(textSent({ ...lines[0], sentAs: "[x] Other." })).toBe("[flat] Deal.");
  });

  it("the order puts them at its head in the lead's order, and the ceiling's walk buys them though no night of the table speaks them", () => {
    const sent = withFirst(lines, first);
    const base = { lines: sent, moments: [], plays, voiced: new Set<string>(), shop: new Set<string>(), price: 0.5, maxCharacters: 2000 };
    const u = restUnits({ ...base, first: first.map((r) => r.id) }) as { key: string; first: number | null; credits: number; plays: number; held: string[] }[];
    expect(u.map((x) => x.key)).toEqual(["F1.32", "F1.31", "A1.01", "A1.02"]);
    expect(u.map((x) => x.first)).toEqual([0, 1, null, null]);
    expect(u[0].credits).toBe(Math.ceil("[a big open laugh] Hahahaha!".length * 0.5));
    const w = restWalk(u, 1000);
    expect(w.buy.map((x: { key: string }) => x.key)).toEqual(["F1.32", "F1.31", "A1.01", "A1.02"]);
    expect(w.unplayed).toEqual([]);
    // The guard: the order's next unit is the first of the list, and no other.
    expect(rest9Guard([], u[0], u, u[0].credits).ok).toBe(true);
    expect(rest9Guard([], u[2], u, u[2].credits).why).toContain("the order's next unit is F1.32");
    // Without the list they stand where the table puts them: spoken in no night, bought by no walk.
    const plain = restUnits({ ...base, lines }) as { key: string; first: number | null }[];
    expect(plain.every((x) => x.first === null)).toBe(true);
    expect(restWalk(plain, 1000).unplayed.map((x: { key: string }) => x.key).sort()).toEqual(["F1.31", "F1.32"]);
    // A row of the list that has its file is no unit any more.
    expect((restUnits({ ...base, voiced: new Set(["F1.32"]), first: first.map((r) => r.id) }) as { key: string }[]).map((x) => x.key)).toEqual(["F1.31", "A1.01", "A1.02"]);
  });

  it("the list is refused where a row is no wordless sound, is another man's, holds a word, or sends a string twice", () => {
    expect(firstFaults(first, lines)).toEqual([]);
    expect(firstFaults([{ id: "A1.01", man: "Sal", sentAs: "[x] Haha!", spelled: "Haha" }], lines)[0]).toContain("is a line, not a wordless sound");
    expect(firstFaults([{ ...first[0], man: "Sal" }], lines)[0]).toContain("is Donnie's, not Sal's");
    expect(firstFaults([{ ...first[0], sentAs: "[a big open laugh] Stop it, haha!", spelled: "Stop it haha" }], lines).join(" ")).toContain('"Stop it" is a word');
    expect(firstFaults([{ ...first[0], spelled: "Hehe" }], lines).join(" ")).toContain("is not its `spelled`");
    expect(firstFaults([first[0], { ...first[1], sentAs: first[0].sentAs, spelled: first[0].spelled }], lines).join(" ")).toContain("another row's words too");
    expect(firstFaults([{ ...first[0], sentAs: "Hahaha!" }], lines).join(" ")).toContain("do not open with a bracket");
    expect(firstFaults([{ id: "F9.99", man: "Sal", sentAs: "[x] Haha!", spelled: "Haha" }], lines)[0]).toContain("is no row of the script");
    for (const w of ["Hahahaha", "Hehehehe", "Ahahahahahahahaha", "Ahehehehe", "Hm", "ah"]) expect(isNoWord(w, ["ah"]), w).toBe(true);
    for (const w of ["Stop", "it", "peanut", ""]) expect(isNoWord(w, ["ah"]), w).toBe(false);
  });

  it("the list on this branch: Donnie's five, then Sal's three that have no sound under another id, each a wordless sound of the script, read without a fault", () => {
    const script = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as Line[];
    const list = firstRows(script) as { id: string; man: string; sentAs: string; script: string }[];
    expect(list.map((r) => r.id)).toEqual(["F1.31", "F1.32", "F1.33", "F1.34", "F1.35", "F1.03", "F1.04", "F1.05"]);
    expect(list.map((r) => r.man)).toEqual([...Array(5).fill("Donnie"), ...Array(3).fill("Sal")]);
    for (const r of list) {
      const row = script.find((l) => l.id === r.id)!;
      expect(row.kind, r.id).toBe("sound");
      expect(r.script, r.id).toBe(row.text);
      // No count of beats and no dots between sounds: both were read as pauses or as a count in Job 1 (MEASURED there).
      expect(r.sentAs, r.id).not.toMatch(/\bbeats?\b|\bthree\b|\bfour\b/i);
      expect(r.sentAs, r.id).not.toMatch(/\.\.\.|…/);
      // No clause inside a bracket: F1.31's first take was sent with "it slips out of him" and both hearings heard it spoken.
      for (const bracket of r.sentAs.match(/\[[^\]]*\]/g) ?? []) expect(bracket, r.id).not.toMatch(/\b(he|him|his|it|that)\b/i);
    }
    // The rows held back (B597 (3)): the script's cue row names each as its sound, and that cue row has its file on this branch.
    const file = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { held: { id: string; man: string; sameSoundAs: string }[] };
    const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown> };
    expect(file.held.map((h) => `${h.id}=${h.sameSoundAs}`)).toEqual(["F1.01=D1.r01", "F1.02=D1.r03", "F1.17=D2.r04"]);
    for (const h of file.held) {
      const cue = script.find((l) => l.id === h.sameSoundAs) as Line & { sound_id?: string };
      expect(cue.sound_id, h.id).toBe(h.id);
      expect(cue.speaker, h.id).toBe(h.man);
      expect(manifest.items[h.sameSoundAs], h.sameSoundAs).toBeTruthy();
      expect(list.some((r) => r.id === h.id), h.id).toBe(false);
    }
    // A dry run (a ledger of its own) reads none of them as going first: it has no made-up answer for them.
    const ownLedger = join(root, "tests/sound.buypath.ledger.csv");
    expect((restNow({ ledgerFile: ownLedger }).units as { first: number | null }[]).every((u) => u.first === null)).toBe(true);
    // The plan as it stands: every row of the list that has no file yet is a unit alone at the head, in the list's order.
    const now = restNow();
    const head = (now.units as { key: string; first: number | null; how: string }[]).filter((u) => u.first !== null);
    expect(head.map((u) => u.key)).toEqual(list.map((r) => r.id).filter((id) => !now.voiced.has(id)));
    expect((now.units as { key: string }[]).slice(0, head.length).map((u) => u.key)).toEqual(head.map((u) => u.key));
    expect(head.every((u) => u.how === "line")).toBe(true);
  });
});

describe("the bursts of a cut, beside Vince's old cut and versions A, B and C (B591)", () => {
  it("separate bursts with pauses between them, as the old cut has, miss the check; one run, or bursts close together, pass it", () => {
    // Made as the old cut measures: four short sounds with silences of 0.54 to 0.66 s.
    const old = burstsOf(sound(2.54, [[0.05, 0.24], [0.78, 0.87], [1.43, 1.49], [2.15, 2.26]]), rate);
    expect(old.count).toBe(4);
    expect(old.apart).toBe(true);
    expect(old.widest).toBeGreaterThanOrEqual(0.5);
    const line = burstsLine(old, 2.54);
    expect(line.pass).toBe(false);
    expect(line.name).toBe(NOWORD9.check);
    expect(line.detail).toContain("It reads as separate bursts with pauses, as Vince's old cut does");
    expect(line.detail).toContain("Not kept without a second take");
    // One unbroken run.
    const one = burstsOf(sound(2.0, [[0.05, 1.9]]), rate);
    expect(one.count).toBe(1);
    expect(one.gaps).toEqual([]);
    expect(burstsLine(one, 2.0).pass).toBe(true);
    // Two bursts 0.2 s apart: under the kit's 0.3 s, not "pauses like the old one".
    const near = burstsOf(sound(2.0, [[0.05, 0.9], [1.1, 1.9]]), rate);
    expect(near.count).toBe(2);
    expect(near.apart).toBe(false);
    // Two bursts 0.4 s apart miss it.
    expect(burstsOf(sound(2.0, [[0.05, 0.7], [1.1, 1.9]]), rate).apart).toBe(true);
    // Every line prints the four cuts beside it, and never how a cut sounds.
    for (const l of [line, burstsLine(one, 2.0)]) {
      for (const x of BURSTS_BESIDE) expect(l.detail).toContain(`${x.name} (${x.seconds.toFixed(2)} s) ${burstsWords(x)}`);
      expect(l.detail).toContain("UNKNOWN how it sounds");
      expect(l.detail).not.toMatch(/\b(sounds good|sounds right|natural|is good)\b/i);
    }
    expect(NOWORD9.pauseSeconds).toBe(0.3);
  });

  it("versions A, B and C, measured again from the files made for Brandon's ear, read as the numbers printed beside every take", () => {
    const files: Record<string, string> = { "version A": "a-shipped", "version B": "b-take3-whole", "version C": "c-take2-cut" };
    for (const [name, dir] of Object.entries(files)) {
      const d = decode(join(root, "audio/trials/laugh9", dir, "cuts/C6.21.wav"));
      const b = burstsOf(d.mono, d.rate);
      const x = BURSTS_BESIDE.find((y: { name: string }) => y.name === name)!;
      expect({ count: b.count, lengths: b.lengths, gaps: b.gaps }, name).toEqual({ count: x.count, lengths: x.lengths, gaps: x.gaps });
      expect(Math.abs(d.seconds - x.seconds), name).toBeLessThan(0.006);
      expect(b.apart, name).toBe(false);
    }
    const old = BURSTS_BESIDE[0];
    expect(old.name).toBe("Vince's old cut");
    expect(old.count).toBe(4);
    expect(Math.min(...old.gaps)).toBeGreaterThanOrEqual(NOWORD9.pauseSeconds);
  });

  it("a kept row with no word is named in the listen-first list of Job 3 by the reason its record carries", () => {
    const reason = "a row with no word, bought alone and first on the lead's word (the lead's mails B582 (1) and B591, Dec 5, 2026): 1 burst of 1.2 s, no gap (MEASURED). UNKNOWN how it sounds; it is called by its row's id and never by a kind of sound until Brandon has heard it";
    expect(measuredReasons({ of: REST9.of, made: "one line alone", noWord: { listenFirst: reason } }, "", null)).toEqual([reason]);
    expect(measuredReasons({ of: REST9.of, made: "one line alone" }, "", null)).toEqual([]);
  });
});

describe("what a hearing of a row with no word, made alone, counts as a word (hear.mjs)", () => {
  it("a laugh the tool writes in one piece, with or without hyphens, is the row's sound; a word beside it is a word", async () => {
    // @ts-expect-error a plain module with no types
    const { hearing } = await import("../pipeline/sound/lib/words.mjs");
    // @ts-expect-error a plain module with no types
    const { isLaughToken } = await import("../pipeline/sound/lib/laugh.mjs");
    // As hear.mjs lays a heard text of such a cut before the comparison.
    const lay = (text: string) => {
      const pieces = text.split(/\s+/).map((w) => (isLaughToken(w.replace(/[^\p{L}]/gu, "")) ? w.replace(/[^\p{L}]/gu, "").toLowerCase() : w));
      return hearing({ spoken: "", heard: pieces.join(" "), wordless: true, syllables: ["ha", "ah", ...pieces.filter((w) => isLaughToken(w) && /^[a-z]+$/.test(w))] });
    };
    for (const heard of ["Ahahahahaha!", "Ha ha ha ha ha.", "Hehehehe!", "A-ha-ha-ha-ha!", "Ahehehehe.", ""]) expect(lay(heard).pass, heard).toBe(true);
    expect(lay("Oh my god, hahaha").other).toEqual(["oh", "my", "god"]);
    expect(lay("Stop it.").pass).toBe(false);
  });
});
