import re
def sub(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:60], s.count(a))
        s = s.replace(a, b)
    open(path, "w").write(s)

# (4)(b) the note in sip.ts: comment alone
sub("src/scenes/men/sip.ts", [(
' * head. His value: the same six steps (the lead\'s B706 (1): "nothing again 6 steps after it"), each giving back\n'
' * the same sixth, so that no step carries more than 0.167 of the turn.\n',
' * head. His value WAS the same six steps (the lead\'s B706 (1): "nothing again 6 steps after it"), each giving back\n'
' * the same sixth, so that no step carried more than 0.167 of the turn; it stood so till b6d9ada6.\n'
' * NOW EIGHT (the lead\'s B6036 (3), Dec 10, 2026: "for Vince\'s release after back the eight stands in the place of\n'
' * the six. ... B706 (1) stands for every other release, Donnie\'s among them"): the list below, written for the\n'
' * clip of bb21df51 (B5762 (3); the note above VINCE_MINUS_RISE says its bars and its cost). The look is all back\n'
' * at `back` + 8, two drawn steps later than with six; the largest step is 0.1959 of the turn. The lead\'s reason,\n'
' * MEASURED on bb21df51 with six sixths: his right wrist over 60 mm at seven looks (to 70.1 mm), six second-start\n'
' * rows 43 to 59 over, the money far at yaw -20 on 312 of 468 cuts; the eight reads 0 on each. tests/men.siprelease\n'
' * holds the eight by value and holds each of his sips to 8 drawn steps after `back`, so that his list is read.\n',
)])

# (4)(a), (c) tests/men.siprelease
old_row_start = '  it("Vince\'s own release is the six drawn steps after `back`, each giving back the same sixth; nothing up to `back` is changed", () => {\n'
s = open("tests/men.siprelease.test.ts").read()
i = s.index(old_row_start)
j = s.index("    // A clip with fewer steps after `back` than his release has: the common share.\n", i)
new_head = (
'  // VINCE\'S RELEASE IS EIGHT (the lead\'s B6036 (3), Dec 10, 2026: "for Vince\'s release after back the eight stands in\n'
'  // the place of the six. ... B706 (1) stands for every other release, Donnie\'s among them"). THE OLD PIN: "Vince\'s\n'
'  // own release is the six drawn steps after `back`, each giving back the same sixth" (six sixths, B706 (1)\'s six),\n'
'  // which stood till b6d9ada6 wrote the eight for the clip of bb21df51 (B5762 (3)) and read red from then ("expected\n'
'  // 8 to be 6"). The 0.24 rad rows below are not touched by this.\n'
'  const VINCE_EIGHT = [0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748];\n'
'  it("Vince\'s own release is the eight drawn steps after `back` (B6036 (3); six sixths till b6d9ada6): 0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748 of the turn, the largest 0.1959; all of the look is back at `back` + 8; nothing up to `back` is changed", () => {\n'
'    const row: SipRow = { grab: 12, back: 39, steps: 60, top: 25, lowers: 30 };\n'
'    const own = SIP_RELEASE.Vince!;\n'
'    expect(own.fall, "his release, entry by entry").toEqual(VINCE_EIGHT);\n'
'    expect(own.fall.length).toBe(8);\n'
'    expect(own.fall.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);\n'
'    expect(Math.max(...own.fall), "the largest part of the turn given back in one drawn step").toBe(0.1959);\n'
'    for (let s = 0; s <= row.back; s++) expect(sipShareAt(row, s, own), `step ${s}`).toBe(sipShareAt(row, s));\n'
'    for (let s = row.back + 1; s < row.steps; s++) {\n'
'      const gaveBack = sipShareAt(row, s - 1, own) - sipShareAt(row, s, own);\n'
'      expect(gaveBack, `step ${s}`).toBeCloseTo(VINCE_EIGHT[s - row.back - 1] ?? 0, 12);\n'
'    }\n'
'    // What the eight costs the look: 0.1503 of the turn still off at `back` + 6 and 0.0748 at `back` + 7, where six\n'
'    // sixths left none; all of it is back from `back` + 8 on.\n'
'    expect(sipShareAt(row, row.back + 6, own), "still off at `back` + 6").toBeCloseTo(0.1503, 12);\n'
'    expect(sipShareAt(row, row.back + 7, own), "still off at `back` + 7").toBeCloseTo(0.0748, 12);\n'
'    for (let s = row.back + 8; s < row.steps; s++) expect(sipShareAt(row, s, own), `step ${s}: all back from \\`back\\` + 8`).toBe(0);\n'
'    // The common share\'s largest step after `back`, for the two to be read side by side.\n'
'    let common = 0;\n'
'    for (let s = row.back + 1; s < row.steps; s++) common = Math.max(common, sipShareAt(row, s - 1) - sipShareAt(row, s));\n'
'    console.log(`MEASURED the largest part of the look\'s turn given back in one drawn step: the common share ${common.toFixed(3)}, Vince\'s own ${Math.max(...own.fall).toFixed(4)}`);\n'
'    expect(common).toBeGreaterThan(Math.max(...own.fall));\n'
)
s = s[:i] + new_head + s[j:]
# (c) the new row, after Vince's row (before Donnie's own release row)
donnie = '  it("Donnie\'s own release: a tenth each on a sip\'s last two fast steps'
assert s.count(donnie) == 1
new_row = (
'  // HIS LIST IS READ ONLY BY A CLIP LONG ENOUGH FOR IT (the lead\'s B6036 (4)(c), Dec 10, 2026: "each of Vince\'s two\n'
'  // sips has at least 8 drawn steps after back, so that a shorter clip turns red by name and does not fall to the\n'
'  // common share unseen"). `sipShareAt` gives a man\'s own release only to a clip with at least as many steps after\n'
'  // `back` as the list has entries; a shorter one takes the common share (largest step 0.241) and says nothing.\n'
'  // MEASURED Dec 10, 2026: both have exactly 8 (43 steps, `back` 34): no room.\n'
'  it("each of Vince\'s two sips has at least 8 drawn steps after `back`, as many as his release has entries: a shorter clip would fall to the common share unseen (B6036 (4)(c))", () => {\n'
'    const his = Object.entries((JSON.parse(readFileSync(new URL("../src/scenes/vince/built/seconds.json", import.meta.url), "utf8")) as { sips: Record<string, SipRow> }).sips);\n'
'    expect(his.map(([name]) => name)).toEqual(["vince.action.sip.1", "vince.action.sip.2"]);\n'
'    const need = 8;\n'
'    expect(SIP_RELEASE.Vince!.fall.length, "the entries of his release").toBe(need);\n'
'    for (const [name, row] of his) {\n'
'      const left = row.steps - 1 - row.back;\n'
'      console.log(`MEASURED ${name}: ${left} drawn steps after \\`back\\` (${row.steps} steps, back ${row.back}); his release has ${need} entries`);\n'
'      expect(left, `${name}: drawn steps after \\`back\\``).toBeGreaterThanOrEqual(need);\n'
'      expect(releaseFallOf(row, SIP_RELEASE.Vince!), `${name}: the list this clip reads`).toBe(SIP_RELEASE.Vince!.fall);\n'
'      // His list is the one read: one step after `back` the share is 1 less its first entry, not the common ease\'s.\n'
'      expect(sipShareAt(row, row.back + 1, SIP_RELEASE.Vince!), `${name}: the share one step after \\`back\\``).toBeCloseTo(1 - SIP_RELEASE.Vince!.fall[0]!, 12);\n'
'    }\n'
'  });\n\n'
)
s = s.replace(donnie, new_row + donnie)
open("tests/men.siprelease.test.ts", "w").write(s)

# (5) rows 3, 4: men.pacestep
NEW = "36 starts: 9 19 19 16 9 19 19 17 9 19 19 16 9 19 19 16 9 19 19 17 9 19 19 17 9 19 19 16 9 19 19 17 14 24 24 17"
OLD1 = "36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 26 17"
OLD2 = "36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 27 17"
sub("tests/men.pacestep.test.ts", [
 (f'  "Vince sip.1": "{OLD1}",\n  "Vince sip.2": "{OLD2}",\n',
  f'  "Vince sip.1": "{NEW}",\n  "Vince sip.2": "{NEW}",\n'),
 ('/** Where n0 moved with the faces\' two commits: the starts on which it stands one drawn step later than before them. */\n',
  '/**\n'
  ' * VINCE\'S TWO START LISTS RE-PINNED (the lead\'s B6036 (5), Dec 10, 2026: rows with no bar behind them, "rewritten to\n'
  ' * the read now"; scratch). THE MOVER: bb21df51, his sips on an 18-step way home (B5749 (2)); the list was not what\n'
  ' * that commit was made for, and why each start moved is NOT TRACED. The old lists stay in the rows\' titles. Of the\n'
  ' * 36 starts 27 stand earlier (by 1 to 3 drawn steps), 7 the same and 2 ONE DRAWN STEP LATER: the 12th, push-a-bet.3\n'
  ' * begun as the cutter after the sip\'s last cut of four (after its step 36 on this clip), 15 to 16; the 24th,\n'
  ' * call.3 after the same cut, 16 to 17. The same two on sip.1 and on sip.2. MEASURED 9:50 PM MT Dec 10, 2026.\n'
  ' * THE TWO COUNTS beside them (64 of 549 and 63 of 550; they read 27 of 551) are NOT re-pinned here: B3598 (2), above.\n'
  ' */\n'
  f'const N0_OLD: Record<string, string> = {{\n  "Vince sip.1": "{OLD1}",\n  "Vince sip.2": "{OLD2}",\n}};\n'
  'const N0_MOVED = "re-pinned by B6036 (5) to the read after bb21df51 (his 18-step way home): 27 starts earlier, 7 the same, 2 one drawn step later (the 12th, push-a-bet.3 after the sip\'s last cut, 15 to 16; the 24th, call.3 after the same cut, 16 to 17)";\n'
  '/** Where n0 moved with the faces\' two commits: the starts on which it stands one drawn step later than before them. */\n'),
 ('${N0_LATER[key] ? `; one drawn step later than before the faces\' c1c16b694 and 2bad8517 on ${N0_LATER[key]} starts` : ""})`, async () => {',
  '${N0_LATER[key] ? `; one drawn step later than before the faces\' c1c16b694 and 2bad8517 on ${N0_LATER[key]} starts` : ""}${N0_OLD[key] ? `; ${N0_MOVED}; before bb21df51: ${N0_OLD[key]}` : ""})`, async () => {'),
])

# (5) rows 7, 8: men.headcost
sub("tests/men.headcost.test.ts", [
 ('const said = (x: Read): string =>',
  '/**\n'
  ' * THE PIN PARTED FROM THE NOT MET ROW\'S STRING AND RE-PINNED (the lead\'s B6036 (5), (6), Dec 10, 2026; scratch):\n'
  ' * "rewritten to the read now"; "the old pin and its commit stay in the row\'s own words"; "no NOT MET line touched".\n'
  ' * The NOT MET row keeps `WAS`, which is what the line reads (the joined tip 0743e0b4 reads it, MEASURED Dec 10).\n'
  ' * The plain row beside it holds what this tree reads. THE MOVER: bb21df51, Vince\'s sips on an 18-step way home\n'
  ' * (B5749 (2)); the count was not what that commit was made for, and why it moved is NOT TRACED. Vince\'s whole asks\n'
  ' * a sum 4.65 -> 4.53 (seed 2) and 4.96 -> 4.75 (seed 1987); the most in one sum and Donnie\'s numbers the same.\n'
  ' */\n'
  'const NOW: Record<number, string> = {\n'
  '  2: "Vince 4.53 a sum, 10 at the most; Donnie 5.80 a sum, 20 at the most",\n'
  '  1987: "Vince 4.75 a sum, 12 at the most; Donnie 5.82 a sum, 20 at the most",\n'
  '};\n'
  'const said = (x: Read): string =>'),
 ('    it(`night.first seed ${seed}, ${TICKS} ticks: the read is made, and its counts are the ones the row below says (${WAS[seed]})`, async () => {\n'
  '      const x = await readOf(seed);\n'
  '      expect(said(x)).toBe(WAS[seed]);\n',
  '    it(`night.first seed ${seed}, ${TICKS} ticks: the read is made, and its counts are the ones pinned (${NOW[seed]}; re-pinned by B6036 (5) to the read after bb21df51; before bb21df51, and on the line as the row below says: ${WAS[seed]})`, async () => {\n'
  '      const x = await readOf(seed);\n'
  '      expect(said(x)).toBe(NOW[seed]);\n'),
])

# (5) row 9: men.headturn
sub("tests/men.headturn.test.ts", [
 ('const TODAY: Record<"Vince" | "Donnie", Record<number, number>> = {\n  Vince: { 2: 0.2388, 1987: 0.2597, 3: 0.2389 },\n',
  '//\n'
  '// VINCE\'S SEED 1987 PIN RETAKEN, 0.2597 -> 0.2241 (the lead\'s B6036 (5), Dec 10, 2026, scratch: a row that moved inside\n'
  '// its bar, "rewritten to the read now"; "the old pin and its commit stay in the row\'s own words"). THE MOVER:\n'
  '// bb21df51, his sips on an 18-step way home (B5749 (2)); the pin was not what that commit was made for, and why\n'
  '// his largest step moved is NOT TRACED. The 0.2597 was the step at tick 96,348 (idle); his largest step of that\n'
  '// night is now 0.2241 rad at tick 19,984 (pull in the pot). SEEN RED from bb21df51 on (1 failed | 1 passed (2):\n'
  '// "seed 1987 Vince: 0.2241 rad at tick 19984, pinned 0.2597"). The bar 0.30 rad and the width 0.005 rad are not\n'
  '// moved; the other five pins and Sal\'s three read as before.\n'
  'const TODAY: Record<"Vince" | "Donnie", Record<number, number>> = {\n  Vince: { 2: 0.2388, 1987: 0.2241, 3: 0.2389 },\n'),
])

# (5) row 10: men.lookbound
sub("tests/men.lookbound.test.ts", [
 ('    expect(SIP_EASE_MINUS.Vince).toEqual({ steps: 9, before: 0, rise: [0.03, 0.04, 0.04, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6] });\n',
  '    // THE LIST RE-PINNED (the lead\'s B6036 (5), Dec 10, 2026, scratch: "rewritten to the read now, since b6d9ada6 was made\n'
  '    // to write those lists"). THE OLD PIN: 0.03, 0.04, 0.04 and six of 0.89 / 6, the largest step 0.89 / 6 (0.1483),\n'
  '    // which stood till b6d9ada6 wrote this list for the clip of bb21df51 (B5762 (3)). The bar is not moved.\n'
  '    expect(SIP_EASE_MINUS.Vince).toEqual({ steps: 9, before: 0, rise: [0.0631, 0.0638, 0.0642, 0.0642, 0.146, 0.15, 0.1487, 0.15, 0.15] });\n'),
 ('    // The share\'s largest step on that side: 0.89 / 6 (0.1483), so that 20 degrees of the shoulders come off at under 3 a step.\n',
  '    // The share\'s largest step on that side: 0.15 (0.89 / 6, 0.1483, till b6d9ada6), so that 20 degrees of the shoulders come\n'
  '    // off at 3.0 a step: at the bar, with no room.\n'),
 ('    expect(Math.max(...steps)).toBeCloseTo(0.89 / 6, 12);\n',
  '    expect(Math.max(...steps)).toBeCloseTo(0.15, 12);\n'),
])

# (5) row 11: men.sip
sub("tests/men.sip.test.ts", [
 ('    const rise = [0.03, 0.04, 0.04, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6, 0.89 / 6];\n',
  '    // THE LIST RE-PINNED (the lead\'s B6036 (5), Dec 10, 2026, scratch: "rewritten to the read now, since b6d9ada6 was made\n'
  '    // to write those lists"). THE OLD PIN: 0.03, 0.04, 0.04 and six of 0.89 / 6, and the share 0.11 at step 6, which\n'
  '    // stood till b6d9ada6 wrote this list for the clip of bb21df51 (B5762 (3)). The bar is not moved.\n'
  '    const rise = [0.0631, 0.0638, 0.0642, 0.0642, 0.146, 0.15, 0.1487, 0.15, 0.15];\n'),
 ('    expect(both.minus).toBeCloseTo(0.11, 12);\n',
  '    expect(both.minus).toBeCloseTo(0.1911, 12);\n'),
])
print("edited")
