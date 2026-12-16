#!/usr/bin/env node
// THE MOUSE HANDS' TABLE OF README.md, MADE FROM THE GAME'S OWN FILE (the lead's B8086: the visitor's text holds
// the final bindings and no invented key). The rows are src/hands/mouse-keys.json, word for word: its "input" or
// "label" and its "says". README.md holds them between two marks; this tool writes them there, and
// tests/tools.keystable.test.ts is red while README.md and the file differ.
//
//   node tools/lib/keys-table.mjs            prints the table
//   node tools/lib/keys-table.mjs --write    writes it into README.md between the marks
//   node tools/lib/keys-table.mjs --check    exit 1 when README.md does not hold it
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const BEGIN = "<!-- keys:begin (made by node tools/lib/keys-table.mjs --write from src/hands/mouse-keys.json; do not edit by hand) -->";
export const END = "<!-- keys:end -->";

const cell = (text) => String(text).replace(/\|/g, "\\|").trim();
/** The table's lines from the parsed file: the mouse's rows, then the keys' rows, in the file's order. */
export const keysTable = (keys) => [
  "| Mouse or key | What it does |",
  "| --- | --- |",
  ...keys.mouse.map((m) => `| ${cell(m.input)} | ${cell(m.says)} |`),
  ...keys.keys.map((k) => `| ${cell(k.label)} | ${cell(k.says)} |`),
];
/** The key codes that more than one row claims: [] when each key is on one thing only. */
export const clashes = (keys) => {
  const seen = new Map();
  for (const k of keys.keys) for (const code of k.codes) seen.set(code, [...(seen.get(code) ?? []), k.do]);
  return [...seen].filter(([, does]) => does.length > 1).map(([code, does]) => `${code}: ${does.join(" and ")}`);
};
/** The text between the marks of a paper, or null where the marks are not there once each, in order. */
export const blockOf = (paper) => {
  const a = paper.indexOf(BEGIN);
  const b = paper.indexOf(END);
  if (a < 0 || b < a || paper.indexOf(BEGIN, a + 1) >= 0 || paper.indexOf(END, b + 1) >= 0) return null;
  return paper.slice(a + BEGIN.length, b).trim();
};
/** The paper with the table between its marks. */
export const withTable = (paper, keys) => {
  if (blockOf(paper) === null) throw new Error("the paper does not hold the two marks, once each");
  const a = paper.indexOf(BEGIN);
  const b = paper.indexOf(END);
  return `${paper.slice(0, a)}${BEGIN}\n${keysTable(keys).join("\n")}\n${paper.slice(b)}`;
};
export const readKeys = () => JSON.parse(readFileSync(join(root, "src", "hands", "mouse-keys.json"), "utf8"));

if (import.meta.url === `file://${process.argv[1]}`) {
  const keys = readKeys();
  const file = join(root, "README.md");
  const paper = readFileSync(file, "utf8");
  const table = keysTable(keys).join("\n");
  if (process.argv.includes("--write")) {
    writeFileSync(file, withTable(paper, keys));
    console.log(`README.md: the mouse hands' table written, ${keys.mouse.length} rows of the mouse and ${keys.keys.length} of the keys.`);
  } else if (process.argv.includes("--check")) {
    const same = blockOf(paper) === table;
    console.log(same ? "README.md holds the table of src/hands/mouse-keys.json." : "README.md does NOT hold the table of src/hands/mouse-keys.json: run node tools/lib/keys-table.mjs --write");
    process.exit(same ? 0 : 1);
  } else console.log(table);
}
