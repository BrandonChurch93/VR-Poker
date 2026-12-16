// README.md's table of the mouse hands is src/hands/mouse-keys.json, word for word (the lead's B8086: the
// visitor's text holds the final bindings and no invented key). Red here: run node tools/lib/keys-table.mjs --write.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import mouseKeys from "../src/hands/mouse-keys.json";
// @ts-expect-error a plain module of tools/
import { BEGIN, END, keysTable, clashes, blockOf, withTable } from "../tools/lib/keys-table.mjs";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");

describe("README.md's table of the mouse hands", () => {
  it("is the game's own file, row for row and word for word", () => {
    expect(blockOf(readme)).toBe(keysTable(mouseKeys).join("\n"));
  });
  it("has one row for each entry of the file, the mouse's first", () => {
    const rows = keysTable(mouseKeys);
    expect(rows).toHaveLength(2 + mouseKeys.mouse.length + mouseKeys.keys.length);
    expect(rows[2]).toBe(`| ${mouseKeys.mouse[0].input} | ${mouseKeys.mouse[0].says} |`);
    expect(rows.at(-1)).toBe(`| ${mouseKeys.keys.at(-1)!.label} | ${mouseKeys.keys.at(-1)!.says} |`);
  });
  it("no key is on two things: not within the file, and not with the keys the page takes beside the hands", () => {
    expect(clashes(mouseKeys)).toEqual([]);
    expect(clashes({ keys: [{ do: "a", codes: ["KeyD"] }, { do: "b", codes: ["KeyD", "KeyE"] }] })).toEqual(["KeyD: a and b"]);
    // the keys of moveOf (src/main.ts): the letters of its cases, and 1 to 5
    const letters = [...main.slice(main.indexOf("const moveOf"), main.indexOf("const canvas")).matchAll(/case "([a-z])":/g)].map((m) => `Key${m[1].toUpperCase()}`);
    expect(letters.length).toBeGreaterThan(0);
    const beside = [...letters, "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Backquote"];
    const taken = mouseKeys.keys.flatMap((k) => k.codes);
    expect(beside.filter((code) => taken.includes(code))).toEqual([]);
  });
  it("the block is found only between the two marks, once each, and writing it changes nothing else", () => {
    expect(blockOf("no marks")).toBeNull();
    expect(blockOf(`${BEGIN}\nx\n${END}\n${BEGIN}\ny\n${END}`)).toBeNull();
    const paper = `before\n${BEGIN}\nold\n${END}\nafter\n`;
    const next = withTable(paper, mouseKeys);
    expect(blockOf(next)).toBe(keysTable(mouseKeys).join("\n"));
    expect(next.startsWith("before\n")).toBe(true);
    expect(next.endsWith(`${END}\nafter\n`)).toBe(true);
    expect(withTable(next, mouseKeys)).toBe(next);
    expect(() => withTable("no marks", mouseKeys)).toThrow();
  });
});
