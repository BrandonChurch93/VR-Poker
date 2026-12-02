// The trigger table: every line is in a moment, every moment has a trigger, every trigger is a
// happening the engine understands, and the list a person reads is printed from the same rows.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { CONDITION_NAMES } from "../src/talk/conditions";
import { CONDITION_WORDS, LINE, LINES, MOMENT, MOMENTS, SHOP_EVENT, SHOP_EVENTS } from "../src/talk/data";
import { TABLE_KINDS } from "../src/talk/facts";
import { KNOWN_KINDS, kindWords, triggerListMarkdown } from "../src/talk/list";
import startingRules from "../src/talk/starting-rules.json";
import { LOU_LINES, OWN_KINDS, RESUME_LINE, ROWS, ROWS_BY_KIND } from "../src/talk/triggers";
import { writeTriggerList } from "../src/talk/write-list";

describe("the script's data", () => {
  test("the counts the kit gives: 279 moments, 125 shop events, 29 conditions", () => {
    expect(MOMENTS.length).toBe(279);
    expect(SHOP_EVENTS.length).toBe(125);
    expect(Object.keys(CONDITION_WORDS).length).toBe(29);
  });
  test("every row of lines.json outside part F belongs to a moment, and the rows of part F to none", () => {
    const inMoment = new Set(MOMENTS.flatMap((m) => m.entries.map((e) => e.id)));
    for (const row of LINES) expect(inMoment.has(row.id), row.id).toBe(row.part !== "F");
  });
  test("every line id the engine can say is a row of lines.json, and each entry's speaker is the row's speaker", () => {
    for (const m of MOMENTS)
      for (const e of m.entries) {
        expect(LINE.has(e.id), e.id).toBe(true);
        expect(LINE.get(e.id)?.speaker, e.id).toBe(e.speaker);
        if (e.then) expect(LINE.has(e.then), `${e.id} then ${e.then}`).toBe(true);
      }
    for (const id of [...Object.values(RESUME_LINE), ...LOU_LINES]) expect(LINE.has(id), id).toBe(true);
  });
  test("the engine knows every condition the data names, and no other", () => {
    expect([...CONDITION_NAMES].sort()).toEqual(Object.keys(CONDITION_WORDS).sort());
    for (const m of MOMENTS) for (const need of [...m.needs, ...m.entries.flatMap((e) => e.needs)]) expect(CONDITION_NAMES.includes(need), `${m.id} needs ${need}`).toBe(true);
  });
});

describe("the trigger table", () => {
  test("every moment has a trigger row, and every row is for a moment of the script: none is unreachable", () => {
    const withRow = new Set(ROWS.map((r) => r.moment));
    for (const m of MOMENTS) expect(withRow.has(m.id), m.id).toBe(true);
    for (const r of ROWS) expect(MOMENT.has(r.moment), r.moment).toBe(true);
    expect(withRow.size).toBe(MOMENTS.length);
  });
  test("every row is set off by a happening the engine understands: one of the talk's own names, an event of shop_events.json, or the engine's own", () => {
    for (const r of ROWS) {
      expect(r.on.length, r.moment).toBeGreaterThan(0);
      expect(r.words.length, r.moment).toBeGreaterThan(5);
      for (const kind of r.on) {
        expect((TABLE_KINDS as readonly string[]).includes(kind) || SHOP_EVENT.has(kind) || kind in OWN_KINDS, `${r.moment} on ${kind}`).toBe(true);
        expect(kindWords(kind), kind).toBeTruthy();
        expect(ROWS_BY_KIND.get(kind)?.includes(r), `${r.moment} on ${kind}`).toBe(true);
      }
    }
    for (const kind of Object.keys(OWN_KINDS)) expect(kind.startsWith("talk."), kind).toBe(true);
    expect(new Set(KNOWN_KINDS).size).toBe(KNOWN_KINDS.length);
  });
  test("every event of shop_events.json that names a moment sets that moment off, under the file's own name", () => {
    for (const e of SHOP_EVENTS) {
      if (!e.moment) continue;
      const rows = ROWS.filter((r) => r.moment === e.moment);
      expect(rows.some((r) => r.on.includes(e.event)), `${e.event} for ${e.moment}`).toBe(true);
    }
    expect(SHOP_EVENTS.filter((e) => !e.moment).length).toBe(27);
  });
  test("the starting rules are the words of kit/11-TALK.md, section 4, for every moment the kit names there", () => {
    const kit = readFileSync("kit/11-TALK.md", "utf8");
    const section = kit.slice(kit.indexOf("\n## 4"), kit.indexOf("\n## 5"));
    const fromKit: Record<string, string> = {};
    for (const line of section.split("\n")) {
      const cells = line.split("|").map((c) => c.trim());
      if (cells.length < 4 || !/^[A-H]\d+\.m\d+/.test(cells[1])) continue;
      const ids: string[] = [];
      for (const part of cells[1].split(",").map((p) => p.trim())) {
        const range = /^([A-H]\d+)\.m(\d+) to \1\.m(\d+)$/.exec(part);
        if (range) for (let i = Number(range[2]); i <= Number(range[3]); i++) ids.push(`${range[1]}.m${String(i).padStart(2, "0")}`);
        else ids.push(part);
      }
      for (const id of ids) fromKit[id] = cells[2];
    }
    expect(Object.keys(fromKit).length).toBeGreaterThan(70);
    expect(startingRules).toEqual(fromKit);
    for (const id of Object.keys(fromKit)) {
      expect(MOMENT.has(id), id).toBe(true);
      expect(ROWS.find((r) => r.moment === id)?.rule, id).toBe(fromKit[id]);
    }
  });
});

describe("the trigger list a person reads", () => {
  const list = triggerListMarkdown();
  test("it has a row for every moment, with the When of the script, the happening and the test from the engine's own rows", () => {
    for (const m of MOMENTS) {
      const line = list.split("\n").find((l) => l.startsWith(`| ${m.id} |`));
      expect(line, m.id).toBeTruthy();
      const r = ROWS.find((x) => x.moment === m.id);
      for (const kind of r?.on ?? []) expect(line?.includes(`\`${kind}\``), `${m.id} on ${kind}`).toBe(true);
      for (const need of m.needs) expect(line?.includes(need), `${m.id} needs ${need}`).toBe(true);
    }
    expect(list.split("\n").filter((l) => /^\| [A-H]\d+\.m\d+ \|/.test(l)).length).toBe(MOMENTS.length);
  });
  test("printed twice it is the same, and the saved copy under out/work/talk/ is what the function prints", () => {
    expect(triggerListMarkdown()).toBe(list);
    const file = writeTriggerList();
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, "utf8")).toBe(list);
  });
});
