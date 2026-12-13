# RUN.B7761.6 — (5)(i): the ONE start of the 17-line test. RED, not forecast. The list is STOPPED; (5)(ii) NOT STARTED, its lines NOT TYPED.
The men's builder, 11:57 AM MT, Dec 13. Nothing named, offered, laid; nothing MET. A read on scratch calls nothing MET.

- Scratch: scratch/men_builder-b7761-pair = 8f502a004669fd8830fedcc1982f2c036c289b0f, one commit on 617c1049: tests/men.sheenbyskin.test.ts, 17 lines, the same as PAPER.B7755.6 by diff. Pushed, read back by ls-remote.
- Before the start: pgrep 0, root 1,700 MB, memory 6,816 MB. The start: timeout -k 5 60 npx vitest run tests/men.sheenbyskin.test.ts, 11:56:49 to 11:56:50 AM, whole 1.51 s, exit 1. After: root 1,700 MB, memory 6,819 MB, pgrep 0.
- MEASURED: 1 test, 1 failed, 14 ms. The line: tests/men.sheenbyskin.test.ts 11, column 39: expect(m.customProgramCacheKey()).toBe(`${keyBefore}|donnie.sheenBySkin.1:1:1`).
  - Expected: "onBeforeCompile( /* shaderobject, renderer */ ) {}|donnie.sheenBySkin.1:1:1".
  - Received: the text of P3W's own hook, "(shader, renderer) => { before.call(m, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace(…) }", then "|donnie.sheenBySkin.1:1:1".
  - l.10 (the table is skin 1, cloth 1) passed before it. l.12 to 15 (the shader text) were NOT REACHED.
- WHAT THE RED SAYS, by the print: the key of a material with no key of its own is the TEXT of its onBeforeCompile hook. The test took the key before the patch (the empty hook's text) and held the patched key against it; after the patch the key's first part is the new hook's text. The slip is in the test's l.11, my paper's (PAPER.B7755.6: "RECKONED, not run"). The ending "|donnie.sheenBySkin.1:1:1" is in the received key: P3W's numbers do reach the key. three's Material.js stays NOT READ; this is by the print alone.
- The mend, ON PAPER, NOT TYPED, not run: l.11 as expect(m.customProgramCacheKey().endsWith("|donnie.sheenBySkin.1:1:1")).toBe(true); l.8 then goes (16 lines).
- FORECASTS of PAPER.B7761.5: (i) GREEN 1 of 1: FELL (red 1 of 1). Its own time under 0.1 s: STOOD (14 ms). Whole 3 to 7 s: FELL on the better side (1.51 s). Root 0 MB: STOOD.
- NOT DONE by name: the two lines of (4) in wear.ts NOT TYPED; the start of (5)(ii) NOT MADE; no still drawn; no sheet; every forecast for the pair NOT HELD.
- The checkout is back on de06a74e, git status 0 lines.
