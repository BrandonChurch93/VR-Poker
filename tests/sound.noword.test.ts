// The rows with no word, bought alone and first (pipeline/sound/lib/noword.mjs; the lead's mails B582 (1) and B591,
// Dec 5, 2026). Held here, with no call: which rows go first and as what words; that the order puts them at its
// head whatever the table's plays say; the bursts of a cut, counted as the kit's laugh marks count runs; and the
// same numbers of Vince's old cut and of versions A, B and C, the last three measured again from their files.
import { describe, expect, it } from "vitest";
import { voiceStem } from "./B16829/inventory";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { NOWORD9, STOPSTART9, NAMED_AND_STANDS, MEASURED_AGAIN, FACE_FIELDS, SCENE_NOWORD9, sceneKeep, faceFields, nearTheLines, stopStartOf, noWordReasons, burstsOf, burstsLine, burstsWords, BURSTS_BESIDE, firstFaults, aloneFaults, withFirst, isNoWord, HUM9, humNotes, humFaults, humLine, BREATH9, pitchedShare, pitchedWords, scriptCallsABreath, outOnTheLeadsWord } from "../pipeline/sound/lib/noword.mjs";
// @ts-expect-error a plain module with no types
import { restUnits, restWalk, rest9Guard, REST9 } from "../pipeline/sound/lib/rest.mjs";
// @ts-expect-error a plain module with no types
import { textSent, sendsNoWord } from "../pipeline/sound/lib/scene.mjs";
// @ts-expect-error a plain module with no types
import { restNow, firstRows, takeTexts } from "../pipeline/sound/restplan.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module with no types
import { measuredReasons } from "../pipeline/sound/listenfirst.mjs";
// @ts-expect-error a plain module with no types
import { wordlessIds } from "../pipeline/sound/facefields.mjs";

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
    // After them (the lead's mails B846 (2) and B827 (6), Dec 5, 2026): Vince's ten reaction rows, and the three cues
    // named stop-start inside their scenes, bought alone by name.
    const cuesAlone = ["B2.r01", "D2.r02", "C10.r01"];
    // After those (the lead's mail B4173 (2), Dec 8, 2026): the rows written by the rule for a row bought alone, the two
    // hums last. Their ids are read from the list's own file (`aloneRule.rows`, in its order; the lead's mail B4493 (1),
    // Dec 8, 2026: "the two rows ... read the ids from the list's file"); F1.05 stands above, as Sal's third.
    const file = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { cuesAlone: { ids: string[]; rule: string }; aloneRule: { rows: string[] }; held: { id: string; man: string; sameSoundAs: string }[] };
    const alone = file.aloneRule.rows.filter((id) => id !== "F1.05");
    expect(alone.slice(0, 4)).toEqual(["F1.06", "F1.08", "F1.16", "F1.45"]);
    expect(alone.slice(-2)).toEqual(["F1.15", "F1.40"]);
    expect(list.map((r) => r.id)).toEqual(["F1.31", "F1.32", "F1.33", "F1.34", "F1.35", "F1.03", "F1.04", "F1.05", "F1.18", "F1.19", "F1.20", "F1.22", "F1.23", "F1.24", "F1.25", "F1.26", "F1.27", "F1.29", ...cuesAlone, ...alone]);
    expect(list.map((r) => r.man)).toEqual([...Array(5).fill("Donnie"), ...Array(3).fill("Sal"), ...Array(10).fill("Vince"), "Sal", "Sal", "Donnie", ...alone.map((id) => script.find((l) => l.id === id)!.speaker)]);
    expect(alone.slice(0, 4).concat(alone.slice(-2)).map((id) => script.find((l) => l.id === id)!.speaker)).toEqual(["Sal", "Sal", "Sal", "Donnie", "Sal", "Donnie"]);
    expect(file.cuesAlone.ids).toEqual(cuesAlone);
    expect(firstFaults(list.filter((r) => cuesAlone.includes(r.id)), script).join(" ")).toContain("is a cue, not a wordless sound");
    for (const w of ["Hmhmhm", "Hmhmhmhm", "Hm", "Mm"]) expect(isNoWord(w, []), w).toBe(true);
    for (const w of ["Him", "Ham", "Home"]) expect(isNoWord(w, []), w).toBe(false);
    // F1.31's form on the new rows: one bracket of one or two words, then the sound written out once.
    for (const r of list.slice(8)) expect(r.sentAs, r.id).toMatch(/^\[[a-z]+( [a-z]+)?\] [A-Z][a-z]+[.!?]$/);
    for (const r of list) {
      const row = script.find((l) => l.id === r.id)!;
      expect(row.kind, r.id).toBe(cuesAlone.includes(r.id) ? "cue" : "sound");
      expect(r.script, r.id).toBe(row.text);
      // No count of beats and no dots between sounds: both were read as pauses or as a count in Job 1 (MEASURED there).
      expect(r.sentAs, r.id).not.toMatch(/\bbeats?\b|\bthree\b|\bfour\b/i);
      expect(r.sentAs, r.id).not.toMatch(/\.\.\.|…/);
      // No clause inside a bracket: F1.31's first take was sent with "it slips out of him" and both hearings heard it spoken.
      for (const bracket of r.sentAs.match(/\[[^\]]*\]/g) ?? []) expect(bracket, r.id).not.toMatch(/\b(he|him|his|it|that)\b/i);
    }
    // The rows held back (B597 (3)): the script's cue row names each as its sound, and that cue row has its file on this branch.
    // Read from the list's file (the lead's mail B4493 (1), Dec 8, 2026): each of the three is held, or it is a row
    // bought alone by the rule (`aloneRule.rows`), one or the other; nothing else is held.
    const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown> };
    const three: Record<string, string> = { "F1.01": "D1.r01", "F1.02": "D1.r03", "F1.17": "D2.r04" };
    expect(file.held.filter((h) => three[h.id] !== h.sameSoundAs).map((h) => h.id)).toEqual([]);
    for (const [id, cueId] of Object.entries(three)) {
      expect(file.held.some((h) => h.id === id) !== file.aloneRule.rows.includes(id), `${id}: held, or bought alone by the rule, one or the other`).toBe(true);
      expect((script.find((l) => l.id === cueId) as Line & { sound_id?: string }).sound_id, id).toBe(id);
      expect(manifest.items[cueId], cueId).toBeTruthy();
    }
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

  it("a row bought alone by the rule of B4173: the list's strings pass (i) to (iv), and each of the ten takes that missed is named by line", () => {
    type Row = { id: string; man: string; sentAs: string; again?: string; sound?: string };
    const file = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { rows: Row[]; aloneRule: { rows: string[] } };
    const syllables = (JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8")) as { elevenlabs: { checks: { sameWords: { wordless: { syllables: string[] } } } } }).elevenlabs.checks.sameWords.wordless.syllables;
    const takes = takeTexts() as { take: string; text: string }[];
    // The seven the lead took (B4173 (2)), each with its string to send and its take again: no line of the rule names one.
    // The ids are read from the list's file (the lead's mail B4493 (1), Dec 8, 2026): the seven stand in it in their
    // order, the two hums last, no id twice, and every id it names is a row of the list.
    const seven = ["F1.05", "F1.06", "F1.08", "F1.16", "F1.45", "F1.15", "F1.40"];
    expect(file.aloneRule.rows.filter((id) => seven.includes(id))).toEqual(seven);
    expect(file.aloneRule.rows.slice(0, 5)).toEqual(seven.slice(0, 5));
    expect(file.aloneRule.rows.slice(-2)).toEqual(seven.slice(-2));
    expect(new Set(file.aloneRule.rows).size).toBe(file.aloneRule.rows.length);
    expect(file.aloneRule.rows.filter((id) => !file.rows.some((r) => r.id === id))).toEqual([]);
    for (const id of file.aloneRule.rows) {
      const row = file.rows.find((r) => r.id === id)!;
      expect(typeof row.sentAs === "string" && typeof row.again === "string" && row.sentAs !== row.again, id).toBe(true);
    }
    expect(aloneFaults(file, takes, syllables)).toEqual([]);
    // The ten takes that missed the wordless check, each as it stands in its record: put as its row's string, the rule names it.
    const man: Record<string, string> = { "F1.01": "Sal", "F1.02": "Sal", "F1.05": "Sal", "F1.17": "Vince" };
    const missed: Record<string, string[]> = {
      "F1.01.take1": ["i", "ii", "iv"], "F1.01.take1.remake": ["i", "ii", "iv"], "F1.02.take1": ["i", "ii", "iv"], "F1.02.take1.remake": ["i", "ii", "iv"],
      "F1.05.take1": ["ii"], "F1.05.take1.remake": ["ii", "iv"], "F1.05.take1.third": ["ii", "iv"], "F1.05.take1.fourth": ["ii", "iv"],
      "F1.17.take1": ["i", "ii", "iv"], "F1.17.take1.remake": ["i", "ii", "iv"],
    };
    const linesOf = (faults: string[]) => [...new Set(faults.filter((f) => f.includes("the string to send")).map((f) => /: \((i|ii|iii|iv)\) /.exec(f)?.[1]))].sort();
    for (const [take, lines] of Object.entries(missed)) {
      const id = take.split(".take1")[0];
      const text = takes.find((t) => t.take === take)?.text;
      expect(typeof text, `${take}: the take's record names what was sent`).toBe("string");
      const faults = aloneFaults({ rows: [{ id, man: man[id], sentAs: text, again: "[plain] Hm.", sound: "a run" }], aloneRule: { rows: [id] } }, takes, syllables) as string[];
      expect(linesOf(faults), `${take}, sent as ${JSON.stringify(text)}: ${faults.join(" | ")}`).toEqual(lines);
    }
    // Each line by itself, on a row of one sound.
    const one = (sentAs: string, more: Partial<Row> = {}, others: Row[] = []) =>
      aloneFaults({ rows: [{ id: "F1.06", man: "Sal", sentAs, again: "[sour] Ugh.", sound: "one", ...more }, ...others], aloneRule: { rows: ["F1.06"] } }, [], syllables) as string[];
    expect(one("[pained] Ugh.")).toEqual([]);
    expect(linesOf(one("[pained] ..."))).toEqual(["i"]);
    expect(one("[groans] Ugh.").join(" ")).toContain('(ii) the bracket\'s word "groans" is a verb of a sound');
    expect(one("[low and slow] Ugh.").join(" ")).toContain("(ii) the bracket holds 3 words, not one");
    expect(one("Ugh.").join(" ")).toContain("(ii) 0 brackets");
    expect(one("[pained] Ugh ugh.").join(" ")).toContain("(iii) 2 tokens outside the bracket");
    expect(one("[pained] Stop.").join(" ")).toContain('(iii) "Stop" is a word to the check');
    expect(one("[pained] Hahaha.").join(" ")).toContain("(iii) a row of one sound");
    expect(one("[pained] Hahaha.", { sound: "a run" })).toEqual([]);
    expect(one("[pained] Ugh.", { sound: undefined }).join(" ")).toContain("does not say whether it is one sound, a run or a hum");
    expect(one("[pained] Ugh.", {}, [{ id: "F1.16", man: "Sal", sentAs: "[pained] Ugh." }]).join(" ")).toContain("(iv) the string stands 2 times in the list");
    expect((aloneFaults({ rows: [{ id: "F1.06", man: "Sal", sentAs: "[pained] Ugh.", again: "[sour] Ugh.", sound: "one" }], aloneRule: { rows: ["F1.06"] } }, [{ take: "F1.29.take1", text: "[pained] Ugh." }], syllables) as string[]).join(" ")).toContain("(iv) the string was sent before for another row (F1.29.take1)");
    expect((aloneFaults({ rows: [{ id: "F1.06", man: "Sal", sentAs: "[pained] Ugh.", again: "[sour] Ugh.", sound: "one" }], aloneRule: { rows: ["F1.06"] } }, [{ take: "F1.06.take1", text: "[pained] Ugh." }], syllables) as string[])).toEqual([]);
    // The one exception: "[chuckles]" before m-letters with Sal's voice, and with no other voice and no other letters.
    const run = (man: string, sentAs: string) => aloneFaults({ rows: [{ id: "F1.05", man, sentAs, again: "[low] Hmhmhm.", sound: "a run" }], aloneRule: { rows: ["F1.05"] } }, [], syllables) as string[];
    expect(run("Sal", "[chuckles] Hmhm.")).toEqual([]);
    expect(run("Donnie", "[chuckles] Hmhm.").join(" ")).toContain("is a verb of a sound");
    expect(run("Sal", "[chuckles] Hehehe.").join(" ")).toContain("is a verb of a sound");
    // The lead's mail B4638 (3), Dec 8, 2026: "a third try, inside the rule as it stands; (iv) is not lifted". The
    // strings of the lead's word on a row are held to the same lines, and the word names its mail, its stop, a string.
    const word = (W: unknown, takesNow: { take: string; text: string }[] = []) =>
      aloneFaults({ rows: [{ id: "F1.01", man: "Sal", sentAs: "[amused] Hmhmhm.", again: "[wry] Hmhmhmhm.", sound: "a run", onTheLeadsWord: W }, { id: "F1.05", man: "Sal", sentAs: "[chuckles] Hmhm.", again: "[low] Hmhmhm.", sound: "a run" }], aloneRule: { rows: ["F1.01", "F1.05"] } }, takesNow, syllables) as string[];
    const by = "the lead's mail B4638 (3), Dec 8, 2026";
    expect(word({ by, stop: 25412, strings: ["[soft] Hmhmhm.", "[deep] Hmhmhm."] })).toEqual([]);
    expect(word({ by, stop: 25412, strings: ["[low] Hmhmhm."] }).join(" ")).toContain("F1.01 (string 1 on the lead's word, \"[low] Hmhmhm.\"): (iv) the string stands 2 times in the list");
    expect(word({ by, stop: 25412, strings: ["[soft] Hmhmhm.", "[soft] Hmhmhm."] }).join(" ")).toContain("(iv) the string stands 2 times in the list");
    expect(word({ by, stop: 25412, strings: ["[soft] Hmhmhm."] }, [{ take: "F1.29.take1", text: "[soft] Hmhmhm." }]).join(" ")).toContain("(iv) the string was sent before for another row (F1.29.take1)");
    expect(word({ by, stop: 25412, strings: ["[soft] Hmhmhm."] }, [{ take: "F1.01.take1.fifth", text: "[soft] Hmhmhm." }])).toEqual([]);
    expect(word({ by, stop: 25412, strings: ["[snickers] Hmhmhm."] }).join(" ")).toContain("(string 1 on the lead's word, \"[snickers] Hmhmhm.\"): (ii) the bracket's word \"snickers\" is a verb of a sound");
    expect(word({ by, stop: 25412, strings: ["[soft and low] Hmhmhm."] }).join(" ")).toContain("(ii) the bracket holds 3 words, not one");
    expect(word({ by, stop: 25412, strings: ["[soft] ..."] }).join(" ")).toContain("(i) the filler");
    expect(word({ stop: 25412, strings: ["[soft] Hmhmhm."] }).join(" ")).toContain("names no mail");
    expect(word({ by, strings: ["[soft] Hmhmhm."] }).join(" ")).toContain("has no stop");
    expect(word({ by, stop: 25412, strings: [] }).join(" ")).toContain("has no string");
    expect(word({ by: `${by}; checks passed`, stop: 25412, strings: ["[soft] Hmhmhm."] }).join(" ")).toContain("the ledger's own marks");
  });
});

describe("the bursts of a cut, beside Vince's old cut and versions A, B and C (B591)", () => {
  it("separate bursts with pauses between them, as the old cut has, miss the check; one run, or bursts close together, pass it", () => {
    // Made as the old cut measures: four short sounds with silences of 0.54 to 0.66 s.
    const old = burstsOf(sound(2.54, [[0.05, 0.24], [0.78, 0.87], [1.43, 1.49], [2.15, 2.26]]), rate);
    expect(old.count).toBe(4);
    expect(old.apart).toBe(true);
    expect(old.stopStart.by).toEqual(["a", "b", "c", "d"]);
    expect(old.widest).toBeGreaterThanOrEqual(0.5);
    const line = burstsLine(old, 2.54);
    expect(line.pass).toBe(false);
    expect(line.name).toBe(NOWORD9.check);
    expect(line.detail).toContain("It is named stop-start, as Vince's old cut is, by (a) a silence of");
    expect(line.detail).toContain("Not kept without a second take");
    // One unbroken run.
    const one = burstsOf(sound(2.0, [[0.05, 1.9]]), rate);
    expect(one.count).toBe(1);
    expect(one.gaps).toEqual([]);
    expect(burstsLine(one, 2.0).pass).toBe(true);
    // Two bursts 0.2 s apart: no line names them.
    const near = burstsOf(sound(2.0, [[0.05, 0.9], [1.1, 1.9]]), rate);
    expect(near.count).toBe(2);
    expect(near.apart).toBe(false);
    // Two long runs with one pause for breath of 0.4 s between them are not that fault (B612 (2)).
    expect(burstsOf(sound(2.0, [[0.05, 0.7], [1.1, 1.9]]), rate).apart).toBe(false);
    // The same pause beside a burst shorter than 0.6 s is named by (c); a pause of 0.5 s or longer by (a).
    expect(burstsOf(sound(2.0, [[0.05, 0.5], [0.9, 1.9]]), rate).stopStart.by).toEqual(["c"]);
    expect(burstsOf(sound(2.4, [[0.05, 0.75], [1.25, 2.3]]), rate).stopStart.by).toEqual(["a"]);
    // Every line prints the four cuts beside it, and never how a cut sounds.
    for (const l of [line, burstsLine(one, 2.0)]) {
      for (const x of BURSTS_BESIDE) expect(l.detail).toContain(`${x.name} (${x.seconds.toFixed(2)} s) ${burstsWords(x)}`);
      expect(l.detail).toContain("UNKNOWN how it sounds");
      expect(l.detail).not.toMatch(/\b(sounds good|sounds right|natural|is good)\b/i);
    }
    expect(NOWORD9.pauseSeconds).toBe(0.3);
  });

  it("the four lines of B612 (2) read the sound owner's own table as the lead's mail does", () => {
    // Each row: the bursts and gaps MEASURED on Dec 5, 2026 (mails of 3:48, 3:52 and 4:07 AM MT), and the lines that name it.
    const table: [string, number[], number[], string[]][] = [
      ["Vince's old cut", [0.19, 0.09, 0.06, 0.11], [0.54, 0.56, 0.66], ["a", "b", "c", "d"]],
      ["version A", [1.93], [], []],
      ["version B", [1.93, 1.55, 0.11], [0.2, 0.16], []],
      ["version C", [0.75, 2.81], [0.18], []],
      ["F1.31 take 1", [0.59, 1.47, 0.43, 0.03], [0.23, 0.36, 0.17], ["c"]],
      ["F1.32 take 1", [1.42, 1.06, 0.68, 2.06], [0.29, 0.15, 0.32], []],
      ["F1.33 take 1", [7.32, 0.06], [0.18], []],
      ["F1.34 take 1", [2.04], [], []],
      ["F1.35 take 1", [0.77, 0.19, 0.82, 1.42, 1.14], [0.16, 0.19, 0.4, 0.17], []],
      ["F1.03 take 1", [1.1, 0.16, 0.14, 1.4, 1.47, 1.02, 0.58, 0.1, 0.18, 0.46], [0.18, 0.2, 0.19, 0.49, 0.25, 0.16, 0.18, 0.2, 0.15], []],
      ["F1.04 take 1", [1.29, 0.17, 0.9, 0.08, 0.04], [0.17, 0.15, 0.15, 0.19], []],
      ["F1.05 take 1", [0.44, 0.28, 0.06], [0.9, 0.15], ["a", "c"]],
      ["D1.r01", [0.4, 0.05], [0.16], []],
      ["D1.r03", [1.11, 0.06, 0.05, 0.03, 0.01], [0.17, 0.19, 0.23, 0.25], ["d"]],
      ["D2.r04", [0.57], [], []],
    ];
    for (const [name, lengths, gaps, by] of table) {
      const r = stopStartOf({ lengths, gaps });
      expect(r.by, name).toEqual(by);
      expect(r.named, name).toBe(by.length > 0);
      expect(r.why.length, name).toBe(by.length);
    }
    // The lead's mail names the old cut by (a, c, d); (b) holds too, three silences of 0.3 s or longer. Told to the lead.
    // The numbers stand as the mail gives them.
    expect(STOPSTART9).toMatchObject({ longSilenceSeconds: 0.5, silenceSeconds: 0.3, besideBurstSeconds: 0.6, shortBurstSeconds: 0.25, shortShareMax: 0.15, shortInARow: 3, longRowSeconds: 6.0 });
    // The edges: at the number is named for a silence; a burst of exactly 0.6 s or 0.25 s is not short.
    expect(stopStartOf({ lengths: [1, 1], gaps: [0.5] }).by).toEqual(["a"]);
    expect(stopStartOf({ lengths: [1, 1], gaps: [0.49] }).by).toEqual([]);
    expect(stopStartOf({ lengths: [0.6, 1], gaps: [0.3] }).by).toEqual([]);
    expect(stopStartOf({ lengths: [0.59, 1], gaps: [0.3] }).by).toEqual(["c"]);
    expect(stopStartOf({ lengths: [1, 1, 1], gaps: [0.3, 0.3] }).by).toEqual(["b"]);
    expect(stopStartOf({ lengths: [1, 0.25, 0.25, 0.25], gaps: [0.1, 0.1, 0.1] }).by).toEqual([]);
    expect(stopStartOf({ lengths: [2, 0.1, 0.1, 0.1], gaps: [0.1, 0.1, 0.1] }).by).toEqual(["d"]);
    expect(stopStartOf({ lengths: [1, 0.2], gaps: [0.1] }).by).toEqual(["d"]);
    // One burst has no silence and no stop and start: never named, however short (the sound owner's reading of (d)).
    expect(stopStartOf({ lengths: [0.2], gaps: [] }).named).toBe(false);
  });

  it("the rows the check names that stand on the lead's word: D1.r03, measured from its cut, named by (d), not cut", () => {
    expect(NAMED_AND_STANDS.map((x: { id: string }) => x.id)).toEqual(["D1.r03"]);
    const d = decode(join(root, "audio/voice/cuts/D1.r03.wav"));
    const b = burstsOf(d.mono, d.rate);
    expect({ lengths: b.lengths, gaps: b.gaps }).toEqual({ lengths: [1.11, 0.06, 0.05, 0.03, 0.01], gaps: [0.17, 0.19, 0.23, 0.25] });
    expect(b.stopStart.by).toEqual(NAMED_AND_STANDS[0].by);
    expect(Math.abs(d.seconds - 2.28)).toBeLessThan(0.006);
    expect(NAMED_AND_STANDS[0].why).toContain("B612 (6)");
    // The two beside it that the faces speak are not named.
    for (const id of ["D1.r01", "D2.r04"]) { const x = decode(join(root, "audio/voice/cuts", `${id}.wav`)); expect(burstsOf(x.mono, x.rate).apart, id).toBe(false); }
  });

  it("every kept row of the list that goes first is not named by the four lines, as its cut measures now", () => {
    const first = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { rows: { id: string }[] };
    for (const r of first.rows) {
      const wav = join(root, "audio/voice/cuts", `${r.id}.wav`);
      if (!existsSync(wav)) continue;
      const d = decode(wav);
      expect(burstsOf(d.mono, d.rate).apart, r.id).toBe(false);
    }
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
    // With its bursts and its length in the record, the list says its length and what the four lines say; over 6.0 s it is marked (B612 (3), (5)).
    const short = measuredReasons({ of: REST9.of, made: "one line alone", seconds: 2.18, noWord: { bursts: { count: 1, lengths: [2.04], gaps: [] }, listenFirst: reason } }, "", null) as string[];
    expect(short).toHaveLength(1);
    expect(short[0]).toContain("2.18 s long; 1 burst of 2.04 s, no gap (MEASURED); not named stop-start");
    const long = measuredReasons({ of: REST9.of, made: "one line alone", seconds: 7.93, noWord: { bursts: { count: 2, lengths: [7.32, 0.06], gaps: [0.18] } } }, "", null) as string[];
    expect(long).toHaveLength(2);
    expect(long[1]).toContain("a wordless row over 6.0 s (the lead's mail B612 (5)): 7.93 s (MEASURED). It is kept whole");
    expect(noWordReasons({ count: 1, lengths: [6.0], gaps: [] }, 6.0)).toHaveLength(1);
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

describe("the two fields the faces read beside a row with no word: bursts and level30 (B612 (5), B622 (5))", () => {
  const ids = wordlessIds() as string[];
  it("every row with no word that has a cut carries them, in its record and in the copy beside its file in each set", () => {
    // The rows of today, at the least: the F1 rows kept, the D rows with no word, C6.21.
    for (const id of ["C6.21", "D1.r01", "D1.r03", "D2.r01", "D2.r04", "F1.03", "F1.04", "F1.32", "F1.33", "F1.34", "F1.35"]) expect(ids, id).toContain(id);
    for (const id of ids) {
      const cut = decode(join(root, "audio/voice/cuts", `${id}.wav`));
      const record = JSON.parse(readFileSync(join(root, "audio/voice/cuts", `${id}.json`), "utf8"));
      // `bursts` equals the check's own count.
      const b = burstsOf(cut.mono, cut.rate);
      expect(record.bursts.length, id).toBe(b.count);
      expect(record.bursts.map(([from, to]: number[]) => Math.round((to - from) * 100) / 100), id).toEqual(b.lengths);
      expect(record.bursts.slice(1).map(([from]: number[], i: number) => Math.round((from - record.bursts[i][1]) * 100) / 100), id).toEqual(b.gaps);
      // `level30` holds the row's length times 30 numbers, within 1.
      expect(Math.abs(record.level30.length - cut.seconds * 30), id).toBeLessThanOrEqual(1);
      expect(Math.abs(record.level30.length - record.seconds * 30), id).toBeLessThanOrEqual(1);
      for (const x of record.level30) { expect(Number.isFinite(x), id).toBe(true); expect(x, id).toBeLessThanOrEqual(0); expect(x, id).toBeGreaterThanOrEqual(FACE_FIELDS.floorDb); }
      // Measured again here they are the same, and the copies in the two sets are the record's own bytes.
      const again = faceFields(cut.mono, cut.rate);
      expect(record.bursts, id).toEqual(again.bursts);
      expect(record.level30, id).toEqual(again.level30);
      expect(record.faceFieldsBy.rule, id).toBe(FACE_FIELDS.rule);
      for (const set of ["opus", "mp3"]) {
        const beside = join(root, "public/audio", set, "voice", `${voiceStem(id)}.json`);
        if (existsSync(beside)) expect(readFileSync(beside, "utf8"), `${id} ${set}`).toBe(readFileSync(join(root, "audio/voice/cuts", `${id}.json`), "utf8"));
      }
    }
  });

  it("the level is loud inside a burst and low in the silence between two", () => {
    const d = sound(2.0, [[0.1, 0.8], [1.3, 1.9]]);
    const f = faceFields(d, rate);
    expect(f.bursts).toEqual([[0.1, 0.8], [1.3, 1.9]]);
    expect(f.level30).toHaveLength(60);
    expect(f.level30[12]).toBeGreaterThan(-30); // 0.40 to 0.43 s, inside the first burst
    expect(f.level30[30]).toBe(FACE_FIELDS.floorDb); // 1.00 to 1.03 s, in the silence
    expect(f.level30[45]).toBeGreaterThan(-30); // 1.50 to 1.53 s, inside the second
  });
});

describe("what B622 adds to the check and the list", () => {
  it("how near a row that is not named sits to the lines: F1.04 by its short bursts, F1.03 by its widest silence", () => {
    expect(nearTheLines({ lengths: [1.29, 0.17, 0.9, 0.08, 0.04], gaps: [0.17, 0.15, 0.15, 0.19] })).toEqual(["its bursts shorter than 0.25 s make 12 in 100 of the voiced time against (d)'s 15"]);
    expect(nearTheLines({ lengths: [1.1, 0.16, 0.14, 1.4, 1.47, 1.02, 0.58, 0.1, 0.18, 0.46], gaps: [0.18, 0.2, 0.19, 0.49, 0.25, 0.16, 0.18, 0.2, 0.15] })).toEqual(["its widest silence is 0.49 s against (a)'s 0.50 s"]);
    // Not near: F1.32, F1.33, F1.34, F1.35, D1.r01's 11 in 100 is near by the sound owner's 5 in 100.
    expect(nearTheLines({ lengths: [1.42, 1.06, 0.68, 2.06], gaps: [0.29, 0.15, 0.32] })).toEqual([]);
    expect(nearTheLines({ lengths: [7.32, 0.06], gaps: [0.18] })).toEqual([]);
    expect(nearTheLines({ lengths: [2.04], gaps: [] })).toEqual([]);
    expect(nearTheLines({ lengths: [0.77, 0.19, 0.82, 1.42, 1.14], gaps: [0.16, 0.19, 0.4, 0.17] })).toEqual([]);
    // A named cut is named, not near.
    expect(nearTheLines({ lengths: [0.44, 0.28, 0.06], gaps: [0.9, 0.15] })).toEqual([]);
    const reasons = noWordReasons({ count: 10, lengths: [1.1, 0.16, 0.14, 1.4, 1.47, 1.02, 0.58, 0.1, 0.18, 0.46], gaps: [0.18, 0.2, 0.19, 0.49, 0.25, 0.16, 0.18, 0.2, 0.15] }, 8.89) as string[];
    expect(reasons).toHaveLength(3);
    expect(reasons[1]).toContain("heard first among the rows with no word (the lead's mail B622 (3)): its widest silence is 0.49 s against (a)'s 0.50 s");
    expect(reasons[2]).toContain("a wordless row over 6.0 s (the lead's mail B612 (5)): 8.89 s");
  });

  it("the three first takes B612 (3) keeps whole are the only ones measured again, and each is in the list of what ships", () => {
    expect(MEASURED_AGAIN.keys).toEqual(["F1.32", "F1.35", "F1.03"]);
    const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { pieces: { seconds: number }[] }> };
    const whole: Record<string, number> = { "F1.32": 6.48, "F1.35": 5.68, "F1.03": 8.89 };
    for (const [id, seconds] of Object.entries(whole)) expect(m.items[id]?.pieces[0].seconds, id).toBe(seconds);
    const src = readFileSync(join(root, "pipeline/sound/sound.mjs"), "utf8");
    expect(src).toContain("if (!MEASURED_AGAIN.keys.includes(key)) fail(");
  });
});

describe("a row with no word inside a scene (the lead's mails B597 and B612 (2))", () => {
  // B2.r01 (Sal, a cue), the last row of the scene rest.B2.m03, sent as "[a short laugh through the nose] ...":
  // MEASURED on its cut of take 1 (Dec 5, 2026, 5:28 AM MT; 1.35 s): bursts 0.15-0.36, 0.80-0.96, 1.15-1.22 s.
  const b2r01 = { count: 3, lengths: [0.21, 0.16, 0.07], gaps: [0.44, 0.19] };
  it("the four lines read it as they read a row made alone: B2.r01's cut is named by (c) and (d)", () => {
    const ss = stopStartOf(b2r01) as { named: boolean; by: string[] };
    expect(ss.named).toBe(true);
    expect(ss.by).toEqual(["c", "d"]);
  });

  it("a named row leaves the scene's keep alone; the scene's lines and a row not named stay", () => {
    const one = { count: 1, lengths: [0.57], gaps: [] };
    const got = sceneKeep(["B2.12", "B2.13", "B2.14", "B2.r01", "X.r09"], [{ id: "B2.r01", bursts: b2r01 }, { id: "X.r09", bursts: one }]) as { keep: string[]; named: { id: string; stopStart: { by: string[] } }[]; kept: string[] };
    expect(got.keep).toEqual(["B2.12", "B2.13", "B2.14", "X.r09"]);
    expect(got.named.map((n) => n.id)).toEqual(["B2.r01"]);
    expect(got.named[0].stopStart.by).toEqual(["c", "d"]);
    expect(got.kept).toEqual(["X.r09"]);
    // A row with no word that the scene does not keep (it has its voice already) is not read at all.
    expect((sceneKeep(["B2.12"], [{ id: "B2.r01", bursts: b2r01 }]) as { keep: string[]; named: unknown[] }).named).toEqual([]);
    // A cut of one burst is never named, here as everywhere.
    expect((sceneKeep(["Y.r01"], [{ id: "Y.r01", bursts: { count: 1, lengths: [0.05], gaps: [] } }]) as { keep: string[] }).keep).toEqual(["Y.r01"]);
  });

  it("its listen-first reason says where it was made; the measure writes the rows not kept where the plan reads them", () => {
    const reasons = noWordReasons({ count: 1, lengths: [0.57], gaps: [] }, 0.74, { inScene: true }) as string[];
    expect(reasons[0]).toContain("made inside its scene and sent as its bracket and the filler");
    expect(reasons[0]).not.toContain("bought alone");
    expect((noWordReasons({ count: 1, lengths: [0.57], gaps: [] }, 0.74) as string[])[0]).toContain("bought alone and first on the lead's word");
    expect(SCENE_NOWORD9.file).toBe("pipeline/sound/rest/not-kept-in-scene.json");
    const src = readFileSync(join(root, "pipeline/sound/sound.mjs"), "utf8");
    expect(src).toContain("const inScene = sceneKeep(keepAsked, sceneWordless);");
    expect(src).toContain("const keep = inScene.keep;");
    expect(readFileSync(join(root, "pipeline/sound/restplan.mjs"), "utf8")).toContain("namedInScene");
  });

  it("every row the list of rows not kept names has no file and no cut, and the plan holds a scene left with only such rows", () => {
    const file = join(root, SCENE_NOWORD9.file);
    if (!existsSync(file)) return;
    const list = JSON.parse(readFileSync(file, "utf8")) as { rows: { id: string; lengths: number[]; gaps: number[]; by: string[] }[] };
    const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown> };
    const now = restNow() as { units: { key: string; keep: string[]; held: string[] }[] };
    const alone = (JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { cuesAlone: { ids: string[] } }).cuesAlone.ids;
    for (const r of list.rows) {
      expect((stopStartOf({ lengths: r.lengths, gaps: r.gaps }) as { by: string[] }).by, r.id).toEqual(r.by);
      expect(r.by.length, r.id).toBeGreaterThan(0);
      // The lead's mail B827 (6), Dec 5, 2026: three cues of this list, by name, are bought alone, once each, "an
      // exception to B687 (2)". Such a cue's unit is not held, and it may have a file: its own take's, never the
      // cut of the scene's take that the check named (a file it has is not named by the four lines, as measured below).
      if (alone.includes(r.id)) {
        const own = now.units.find((u) => u.key === r.id);
        if (own) expect(own.held, r.id).toEqual([]);
        const wav = join(root, "audio/voice/cuts", `${r.id}.wav`);
        if (existsSync(wav)) { const d = decode(wav); expect(burstsOf(d.mono, d.rate).apart, r.id).toBe(false); expect(m.items[r.id], r.id).toBeTruthy(); }
        else expect(m.items[r.id], r.id).toBeUndefined();
        continue;
      }
      expect(m.items[r.id], r.id).toBeUndefined();
      expect(existsSync(join(root, "audio/voice/cuts", `${r.id}.wav`)), r.id).toBe(false);
      expect(existsSync(join(root, "public/audio/opus/voice", `${r.id}.ogg`)), r.id).toBe(false);
      const unit = now.units.find((u) => u.keep.includes(r.id));
      if (unit && unit.keep.every((id) => list.rows.some((x) => x.id === id))) expect(unit.held.join(" "), unit.key).toContain("not bought twice in this pass");
    }
  });
});

describe("the record beside each shipped voice file (the lead's mail B915 (2), Dec 5, 2026)", () => {
  // The faces' store asks for public/audio/<set>/voice/<id>.json. What the sound owes it: every voice file that
  // ships has that record beside it in both sets, and a row with no word carries `bursts` and `level30` in it. A
  // row with NO voice file has no record: there is no sound to describe, and nothing is owed for it. (On the join of
  // Dec 5, 10:37 AM MT the page asked for 48 such records and got 404 for each in both sets: 45 rows with no file,
  // and B6.r01, C8.r01, D2.106 whose files were not merged yet.)
  const sets: [string, string][] = [["opus", "ogg"], ["mp3", "mp3"]];
  const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { kind: string; pieces: { file: string }[] }> };
  const voiceIds = Object.entries(m.items).filter(([, x]) => x.pieces.some((p) => p.file.startsWith("voice/"))).map(([id]) => id);

  it("every voice row of the list has its sound file and its record in both sets", () => {
    expect(voiceIds.length).toBeGreaterThan(380);
    for (const id of voiceIds) for (const [set, ext] of sets) {
      const stem = voiceStem(id);
      expect(m.items[id].pieces.map(p => p.file)).toContain("voice/" + stem);
      expect(existsSync(join(root, `public/audio/${set}/voice/${stem}.${ext}`)), `${set} ${id}`).toBe(true);
      expect(existsSync(join(root, `public/audio/${set}/voice/${stem}.json`)), `${set} ${id}.json`).toBe(true);
    }
  });

  it("every row with no word that has a cut carries bursts and level30 in the record of each set", () => {
    // A row the lead took out of the list by name keeps its cut and has no file in a set (the lead's mail B4697 (3),
    // Dec 8, 2026; pipeline/sound/rest/out-on-the-leads-word.json): no record is owed for it, as for any row with no
    // voice file. Seen red first with "ENOENT: no such file or directory, open '.../public/audio/opus/voice/F1.17.json'".
    // Only a row named there and not in the list is left out of this read.
    const out = (outOnTheLeadsWord((f: string) => (existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : null)) as { id: string }[]).map((r) => r.id).filter((id) => m.items[id] === undefined);
    const ids = (wordlessIds() as string[]).filter((id) => !out.includes(id));
    expect(ids.length).toBeGreaterThanOrEqual(15);
    for (const id of ids) for (const [set] of sets) {
      const r = JSON.parse(readFileSync(join(root, `public/audio/${set}/voice/${voiceStem(id)}.json`), "utf8")) as { bursts: number[][]; level30: number[]; seconds: number };
      expect(Array.isArray(r.bursts) && r.bursts.length > 0, `${set} ${id} bursts`).toBe(true);
      expect(r.level30.length, `${set} ${id} level30`).toBe(Math.floor(r.seconds * FACE_FIELDS.perSecond + 0.5));
    }
  });

  it("no record lies in a set without its sound file, and the three ids of the 48 that have a file now have their record", () => {
    for (const [set, ext] of sets) {
      const dir = join(root, `public/audio/${set}/voice`);
      const names = readdirSync(dir);
      for (const n of names.filter((x) => x.endsWith(".json"))) expect(names.includes(`${n.slice(0, -5)}.${ext}`), `${set} ${n}`).toBe(true);
    }
    for (const id of ["B6.r01", "C8.r01", "D2.106"]) expect(voiceIds, id).toContain(id);
  });
});

// The lead's mail B4173 (5), Dec 8, 2026: "The hums (F1.15, F1.40; later F1.12, F1.13, F1.39): a kind of their own.
// Before one is bought, the check's rule for the kind: no word heard, three notes or more, no silence over 0.6 s,
// the whole inside the row's length; seen red on three takes that are no hum."
describe("the hums, a kind of their own (B4173 (5))", () => {
  /** Notes of [hz, seconds] sung one after another (hz 0: silence), each with two overtones and a vibrato of 0.3 semitone. */
  const sung = (parts: [number, number][]) => {
    const mono = new Float32Array(Math.round(parts.reduce((t, p) => t + p[1], 0) * rate));
    let at = 0;
    let ph = 0;
    for (const [hz, sec] of parts) {
      const m = Math.round(sec * rate);
      for (let i = 0; i < m; i++) {
        ph += (2 * Math.PI * hz * 2 ** ((0.3 * Math.sin((2 * Math.PI * 5.5 * i) / rate)) / 12)) / rate;
        mono[at + i] = hz ? 0.3 * Math.min(1, i / 1440, (m - i) / 1440) * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph)) : 0;
      }
      at += m;
    }
    return mono;
  };
  const read = (mono: Float32Array, more: { words?: string[]; rowSeconds?: number | null } = {}) => humFaults({ notes: humNotes(mono, rate), bursts: burstsOf(mono, rate), words: more.words ?? [], seconds: mono.length / rate, rowSeconds: more.rowSeconds === undefined ? 3.53 : more.rowSeconds });
  const heardRows = JSON.parse(readFileSync(join(root, "audio/records/words-heard.json"), "utf8")).rows;

  it("the numbers are the lead's, and the guard knows the check by its name", () => {
    expect(HUM9.rule).toContain("B4173 (5)");
    expect([HUM9.minNotes, HUM9.maxSilenceSeconds]).toEqual([3, 0.6]);
    expect(REST9.b4173.humCheck).toBe(HUM9.name);
    expect(typeof humFaults).toBe("function");
  });
  it("red on three takes on record that are no hum, each a kept cut of one burst", () => {
    for (const id of ["F1.06", "F1.08", "F1.16"]) {
      const cut = decode(join(root, "audio/voice/cuts", `${id}.wav`));
      const rec = heardRows[id];
      const words = [...(rec.first?.got ?? []), ...(rec.second?.got ?? [])];
      const notes = humNotes(cut.mono, cut.rate);
      const faults = humFaults({ notes, bursts: burstsOf(cut.mono, cut.rate), words, seconds: cut.seconds, rowSeconds: 3.53 });
      expect(notes.length, id).toBeLessThan(3);
      expect(faults.join(" | "), id).toContain("under 3");
      expect(humLine({ notes, bursts: burstsOf(cut.mono, cut.rate), words, seconds: cut.seconds, rowSeconds: 3.53 }).pass, id).toBe(false);
    }
  });
  it("three held notes or more, no word, no long silence, inside the row's length: no line names it", () => {
    const three = sung([[0, 0.1], [130, 0.4], [146, 0.4], [110, 0.5], [0, 0.1]]);
    expect(humNotes(three, rate).map((n: { hz: number }) => n.hz)).toEqual([130, 146, 110]);
    expect(read(three)).toEqual([]);
    const breaks = sung([[0, 0.1], [130, 0.35], [0, 0.1], [146, 0.3], [0, 0.1], [123, 0.3], [130, 0.5], [0, 0.1]]);
    expect(humNotes(breaks, rate).length).toBe(4);
    expect(read(breaks)).toEqual([]);
    const line = humLine({ notes: humNotes(three, rate), bursts: burstsOf(three, rate), seconds: three.length / rate, rowSeconds: 3.53 });
    expect(line.pass).toBe(true);
    expect(line.detail).toContain("UNKNOWN");
  });
  it("each line of the rule names its own miss", () => {
    const three = sung([[0, 0.1], [130, 0.4], [146, 0.4], [110, 0.5], [0, 0.1]]);
    expect(read(three, { words: ["yeah"] }).join()).toContain("a word is heard (yeah");
    expect(read(sung([[0, 0.1], [130, 0.5], [110, 0.5], [0, 0.1]])).join()).toContain("2 notes, under 3");
    // one sound that slides (a sigh, a groan) is no note however long it is
    const slide = new Float32Array(Math.round(0.9 * rate));
    let ph = 0;
    for (let i = 0; i < slide.length; i++) { ph += (2 * Math.PI * 140 * (100 / 140) ** (i / slide.length)) / rate; slide[i] = 0.3 * Math.min(1, i / 480, (slide.length - i) / 480) * (Math.sin(ph) + 0.5 * Math.sin(2 * ph)); }
    expect(read(slide).join()).toContain("0 notes, under 3");
    expect(read(sung([[0, 0.1], [130, 0.4], [110, 0.4], [0, 0.7], [123, 0.4], [0, 0.1]])).join()).toContain("a silence of 0.70 s, over 0.6 s");
    expect(read(sung([[0, 0.1], [130, 0.4], [110, 0.4], [0, 0.55], [123, 0.4], [0, 0.1]]))).toEqual([]);
    expect(read(three, { rowSeconds: 1.2 }).join()).toContain("over the row's length of 1.20 s");
    expect(read(three, { rowSeconds: null }).join()).toContain("no length written");
  });
  // The lead's mail B4214 (B), Dec 8, 2026: "F1.15: 3.53 s stands. F1.40: 4.00 s, my number (no act fits it; it is the
  // length of Sal's middle shuffle clip)."
  it("the list's hums: F1.15 has its length from Sal's shortest shuffle; F1.40's is the lead's number, 4.00 s, the length of Sal's middle shuffle", () => {
    const file = JSON.parse(readFileSync(join(root, NOWORD9.file), "utf8"));
    const hums = file.rows.filter((r: { sound?: string }) => r.sound === HUM9.kind);
    expect(hums.map((r: { id: string }) => r.id)).toEqual(["F1.15", "F1.40"]);
    const built = JSON.parse(readFileSync(join(root, "src/scenes/sal/built/seconds.json"), "utf8"));
    const shuffles = ["sal.action.shuffle.1", "sal.action.shuffle.2", "sal.action.shuffle.3"].map((k) => built.steps[k] / built.stepHz);
    // the shortest of the three, rounded down to a hundredth: a hum inside it is inside each of them
    expect(Math.floor(Math.min(...shuffles) * 100) / 100).toBe(3.53);
    expect(Math.min(...shuffles)).toBe(built.steps["sal.action.shuffle.3"] / built.stepHz);
    expect(hums[0].seconds).toBe(3.53);
    expect(hums[0].secondsBy).toContain("sal.action.shuffle.3");
    expect(hums[1].seconds).toBe(4);
    expect(hums[1].seconds).toBe([...shuffles].sort((x, y) => x - y)[1]);
    expect(hums[1].secondsBy).toContain("B4214 (B)");
    expect(hums[1].secondsBy).toContain("sal.action.shuffle.1");
  });
});

// The lead's mail B4697 (3), Dec 8, 2026, 11:04 PM MT: "no pooled row of Vince that the script calls a breath reads
// over 5 pitched frames in 100". The measure and the list of rows he took out of the game's list by name.
describe("a row the script calls a breath, by the pitch tool's own frames (the lead's B4697 (3))", () => {
  const seconds = 0.8;
  /** A voice-like tone: a pitch and two overtones, faded in and out. */
  const tone = (hz: number) => {
    const mono = new Float32Array(Math.round(seconds * rate));
    for (let i = 0; i < mono.length; i++) {
      const ph = (2 * Math.PI * hz * i) / rate;
      mono[i] = 0.3 * Math.min(1, i / 1440, (mono.length - i) / 1440) * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph));
    }
    return mono;
  };
  /** Noise with no pitch, the same on every run (a seeded generator). */
  const noise = () => {
    const mono = new Float32Array(Math.round(seconds * rate));
    let s = 1987;
    for (let i = 0; i < mono.length; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) | 0;
      mono[i] = 0.3 * Math.min(1, i / 1440, (mono.length - i) / 1440) * (s / 2 ** 31);
    }
    return mono;
  };
  it("a tone reads over the bar, noise with no pitch reads under it, and silence reads no frame that sounds", () => {
    const pitched = pitchedShare(tone(110), rate);
    expect(pitched.sounding).toBeGreaterThan(100);
    expect(pitched.in100).toBeGreaterThan(90);
    const breath = pitchedShare(noise(), rate);
    expect(breath.sounding).toBeGreaterThan(100);
    expect(breath.in100).toBeLessThanOrEqual(BREATH9.maxPitchedIn100);
    expect(pitchedShare(new Float32Array(Math.round(seconds * rate)), rate)).toEqual({ sounding: 0, pitched: 0, in100: 0 });
    expect(BREATH9.maxPitchedIn100).toBe(5);
    expect(pitchedWords(pitched)).toContain("the bar for a row the script calls a breath is 5 in 100");
  });
  it("the script calls a row a breath by the word itself, in the row's text or in the text of the row a cue names", () => {
    expect(scriptCallsABreath("one breath out through the nose")).toBe(true);
    expect(scriptCallsABreath("a long slow breath out")).toBe(true);
    expect(scriptCallsABreath("a short laugh through the nose")).toBe(false);
    expect(scriptCallsABreath("Nobody move, nobody breathe.")).toBe(false);
    expect(scriptCallsABreath(undefined, "one breath out through the nose")).toBe(true);
    expect(scriptCallsABreath(undefined, undefined)).toBe(false);
  });
  it("the rows the lead took out by name are out of the list of files, each with its cut kept and a wav for Brandon's ear; F1.17 reads over the bar and the cue D2.r04 under it", () => {
    const read = (f: string) => (existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : null);
    expect(outOnTheLeadsWord(() => null)).toEqual([]);
    const out = outOnTheLeadsWord(read) as { id: string; take: string; by: string; said: string; why: string; ear: string }[];
    expect(out.map((r) => r.id)).toEqual(["F1.17"]);
    const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown>; notShipped: { row: string; outOnTheLeadsWord?: boolean; why: string }[] };
    for (const r of out) {
      expect(r.by, r.id).toContain("the lead's mail B");
      expect(manifest.items[r.id], r.id).toBeUndefined();
      expect(manifest.notShipped.filter((x) => x.row === r.id && x.outOnTheLeadsWord === true).length, r.id).toBe(1);
      expect(existsSync(join(root, "audio/voice/cuts", `${r.id}.wav`)), r.id).toBe(true);
      expect(existsSync(join(root, "audio/voice/source", `${r.take}.wav`)), r.take).toBe(true);
      expect(existsSync(join(root, r.ear)), r.ear).toBe(true);
      for (const set of ["opus", "mp3"]) expect(readdirSync(join(root, "public/audio", set, "voice")).filter((n) => n.startsWith(`${r.id}.`)), `${r.id} in ${set}`).toEqual([]);
    }
    // MEASURED on the cuts (the red print of tests/sound.laughpool before the row came out: "F1.17: 54 of 149 sounding
    // frames have a pitch found"). The cue that stands in for it reads under the bar.
    const f117 = decode(join(root, "audio/voice/cuts/F1.17.wav"));
    expect(pitchedShare(f117.mono, f117.rate)).toMatchObject({ sounding: 149, pitched: 54 });
    const d2r04 = decode(join(root, "audio/voice/cuts/D2.r04.wav"));
    const stands = pitchedShare(d2r04.mono, d2r04.rate);
    expect(stands.sounding).toBeGreaterThan(0);
    expect(stands.in100).toBeLessThanOrEqual(BREATH9.maxPitchedIn100);
    expect(manifest.items["D2.r04"]).toBeDefined();
  });
});
