// Applies the silent-lengths night to pipeline/sound/marknumbers.mjs and its test. Run in the clone, once.
import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const edit = (file, pairs) => {
  let t = fs.readFileSync(`${root}/${file}`, "utf8");
  for (const [from, to] of pairs) {
    const n = t.split(from).length - 1;
    if (n !== 1) throw new Error(`${file}: not found exactly once (${n}): ${from.slice(0, 80)}`);
    t = t.replace(from, () => to);
  }
  fs.writeFileSync(`${root}/${file}`, t);
};
edit("pipeline/sound/marknumbers.mjs", [
  [
    `// when the lines last their files' lengths, and its sound rows. Every line that gets its own file moves both.`,
    `// when the lines last their files' lengths, and its sound rows. Every line that gets its own file moves both.\n// It pins a second night too, Node's old one with \`--silent-lengths\`, where no line takes its length from the list:\n// no sound file moves it, only the game's code does (on the join it moved at the faces' merge; the joiner's mail,\n// Dec 5, 2026, 8:53 AM MT). \`--write\` reads that night as well and writes its tick and rows where they moved.`,
  ],
  [
    `const night = (list) => {\n  // As tests/livesound.listread.test.ts does: the guard's night of seed 2, the take only.\n`,
    `const night = (list, silent = false) => {\n  // As tests/livesound.listread.test.ts does: the guard's night of seed 2, the take only. \`silent\`: the night with\n  // --silent-lengths, kept under its own name.\n`,
  ],
  [`"--seeds", "2", "--take-only", "--takes-dir", dir], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });`, `"--seeds", "2", "--take-only", "--takes-dir", dir, ...(silent ? ["--silent-lengths"] : [])], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });`],
  [`const a = JSON.parse(fs.readFileSync(path.join(dir, "night.first.s2.take.json"), "utf8"));\n  fs.rmSync(dir, { recursive: true, force: true });`, `const a = JSON.parse(fs.readFileSync(path.join(dir, silent ? "night.first.s2.silent.take.json" : "night.first.s2.take.json"), "utf8"));\n  fs.rmSync(dir, { recursive: true, force: true });`],
  [
    `  return { wordText: w, listText: l };\n};`,
    `  // The night with silent lengths: written only where it is handed in (\`n.silent\`: { tick, rows }).\n  if (n.silent) {\n    l = once(l, /with \`--silent-lengths\` \\(tick [\\d,]+\\)/, \`with \\\`--silent-lengths\\\` (tick \${commas(n.silent.tick)})\`, "the head comment's tick with silent lengths");\n    l = once(l, /silent lengths in tick [\\d,]+ with [\\d,]+;/, \`silent lengths in tick \${commas(n.silent.tick)} with \${commas(n.silent.rows)};\`, "the title's night with silent lengths");\n    l = once(l, /expect\\(first\\(silent\\)\\)\\.toContain\\("ends in tick \\d+"\\);/, \`expect(first(silent)).toContain("ends in tick \${n.silent.tick}");\`, "the first line's tick with silent lengths");\n    l = once(l, /(\\.toEqual\\(\\{ endedAt: )\\d+(, over: true, linesTimed: "silent lengths", linesTimedFromList: 0, lines: lines\\.length, rows: )\\d+( \\}\\);)/, \`$1\${n.silent.tick}$2\${n.silent.rows}$3\`, "the take's tick and rows with silent lengths");\n  }\n  return { wordText: w, listText: l };\n};`,
  ],
  [
    `  num("seed 2's sound rows", a.soundRows, b.soundRows);\n`,
    `  num("seed 2's sound rows", a.soundRows, b.soundRows);\n  const listMoved = moved.length;\n  if (a.silent && b.silent) {\n    num("seed 2's last tick with silent lengths", a.silent.tick, b.silent.tick);\n    num("seed 2's sound rows with silent lengths", a.silent.rows, b.silent.rows);\n  }\n  const silentMoved = moved.length > listMoved;\n`,
  ],
  [
    `, \${lengths.sum >= 0 ? "+" : ""}\${lengths.sum.toFixed(3)} s in all.\`;\n};`,
    `, \${lengths.sum >= 0 ? "+" : ""}\${lengths.sum.toFixed(3)} s in all.\${silentMoved ? " The night with silent lengths takes no line's length from the list: no sound file moves it, only the game's code." : ""}\`;\n};`,
  ],
  [
    `/** The tick and the sound rows a text of tests/livesound.listread.test.ts pins for seed 2, the list read. Pure. */`,
    `/** The tick and the sound rows a text of tests/livesound.listread.test.ts pins for seed 2 with silent lengths. Pure. */\nexport const pinnedSilentNight = (listText) => {\n  const m = /\\.toEqual\\(\\{ endedAt: (\\d+), over: true, linesTimed: "silent lengths", linesTimedFromList: 0, lines: lines\\.length, rows: (\\d+) \\}\\);/.exec(listText);\n  return m ? { endedAt: Number(m[1]), rows: Number(m[2]) } : null;\n};\n\n/** The tick and the sound rows a text of tests/livesound.listread.test.ts pins for seed 2, the list read. Pure. */`,
  ],
  [
    `    const a = pinsOf(listBefore, nightBefore);\n    const b = pinsOf(listNow, nightNow);\n`,
    `    const a = pinsOf(listBefore, nightBefore);\n    const b = pinsOf(listNow, nightNow);\n    // The night with silent lengths: pinned in the same test, moved by the game's code and never by the list.\n    const silentBefore = pinnedSilentNight(git("show", \`\${before}:\${LIST_TEST}\`).stdout);\n    if (!silentBefore) { console.error(\`No pinned night with silent lengths in \${LIST_TEST} at \${before}.\`); process.exit(2); }\n    const silentNow = night(listNow, true);\n    if (silentNow.fault) { console.error(silentNow.fault); process.exit(3); }\n    a.silent = { tick: silentBefore.endedAt, rows: silentBefore.rows };\n    b.silent = { tick: silentNow.endedAt, rows: silentNow.rows };\n`,
  ],
]);
edit("tests/sound.marknumbers.test.ts", [
  [`import { writePins, pinsLine, pinnedNight, lateOfList,`, `import { writePins, pinsLine, pinnedNight, pinnedSilentNight, lateOfList,`],
  [
    `    // The silent lengths' pins are not the list's: they stay.\n    expect(out.listText).toContain('expect(first(silent)).toContain("ends in tick 67059");');\n`,
    `    // The silent lengths' pins are not the list's: they stay where no night with silent lengths is handed in.\n    expect(out.listText).toContain('expect(first(silent)).toContain("ends in tick 67059");');\n    expect(pinnedSilentNight(out.listText)).toEqual(pinnedSilentNight(listText));\n`,
  ],
  [
    `  it("written twice with the same numbers, the texts do not move", () => {`,
    `  it("the night with silent lengths is written where it is handed in: its tick and rows, in four places, and nothing else (the joiner's mail, Dec 5, 2026, 8:53 AM MT)", () => {\n    const out = writePins(wordText, listText, { ...pins, silent: { tick: 67123, rows: 1866 } });\n    expect(shape(out.listText)).toBe(shape(listText));\n    expect(out.wordText).toBe(writePins(wordText, listText, pins).wordText);\n    expect(out.listText).toContain("with \`--silent-lengths\` (tick 67,123)");\n    expect(out.listText).toContain("silent lengths in tick 67,123 with 1,866;");\n    expect(out.listText).toContain('expect(first(silent)).toContain("ends in tick 67123");');\n    expect(pinnedSilentNight(out.listText)).toEqual({ endedAt: 67123, rows: 1866 });\n    // The list read's own pins are the ones handed in, not the silent night's.\n    expect(pinnedNight(out.listText)).toEqual({ endedAt: 71234, rows: 2001 });\n    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;\n    expect(count(out.listText, /expect\\(/g)).toBe(count(listText, /expect\\(/g));\n    expect(() => writePins(wordText, listText.replace('linesTimed: "silent lengths", linesTimedFromList: 0', 'linesTimed: "silent lengths", linesTimedFromList: 1'), { ...pins, silent: { tick: 1, rows: 1 } })).toThrow(/with silent lengths/);\n    // The commit's line names it, with what moves it; a silent night that did not move is not named.\n    const a = { ...pins, silent: { tick: 67059, rows: 1869 } };\n    const line = pinsLine(a, { ...pins, silent: { tick: 67059, rows: 1866 } }, { moved: [], sum: 0 }, "the faces' merge");\n    expect(line).toContain("seed 2's sound rows with silent lengths 1,869 -> 1,866.");\n    expect(line).not.toContain("last tick with silent lengths");\n    expect(line).toContain("no sound file moves it, only the game's code.");\n    expect(pinsLine(a, a, { moved: [], sum: 0 }, "")).toBe("Pinned numbers (B565 (4)): none moved.");\n    expect(pinsLine(a, { ...a, tick: 71300 }, { moved: [], sum: 0 }, "")).not.toContain("silent lengths");\n  });\n\n  it("written twice with the same numbers, the texts do not move", () => {`,
  ],
]);
console.log("applied");
