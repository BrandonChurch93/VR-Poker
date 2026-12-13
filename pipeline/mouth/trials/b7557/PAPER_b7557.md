# PAPER b7557: four questions by file alone, no start

Written 1:15 AM MT, Dec 13, on the lead's ruling B7557 (4) of 1:11 AM. Root 1934 MB free. Words 658ce5e0f; the two readers f4b797372; their prints e68c13537 (out/files_1.txt 653 lines, 3 s; out/px_1.txt 89 lines). No start, no page, no test run.
GUARD: B7557 (1) says "THREE tests gate the whole rough frame", from my Report 519. My paper now differs: see the first line of section 0.

## 0. Falls and faults, first

- FAULT of Report 519 and PAPER_b7552 section 5, set right here: tests/room.audio-and-perf.test.ts 514 is NOT a gate of the whole rough frame. It counts the room alone (section 2). The whole rough frame is gated by tests/table.wholehand.browser.test.ts and tests/shop.flaredraws.browser.test.ts, and by its own head by tests/table.far.browser.test.ts (found now; its limit line NOT READ).
- FALL in part (J1): the flag is the cull flag, as forecast. But Sal's mesh head is NOT skinned, and src/scenes/sal/built/load.ts 58 is not the line. I named the wrong line.
- HELD: (J2), (J3) (the file is tools/lib/paths.mjs, which page.mjs brings in; I had said page.mjs or vite.config.ts), (J4) (949 of 949 hold OFF's bytes, at the high edge; 946 lighter; 12 groups), (J5) (653 lines in 250 to 800; 89 in 20 to 200; 3 s; root moved 0 MB).
- Said: of the 31 lines under src that hold the cull flag, the reader listed the 6 in the men's, faces' and world's folders; the other 25 are NOT READ.

## 1. (a) Why Sal's mesh head is drawn into the lamp's map and Vince's and Donnie's are not

It is the cull flag. Not the cast flag, not a layer, not a list.
- Three's own line: node_modules/three/src/renderers/webgl/WebGLShadowMap.js 515 (three 0.185.0): a mesh is taken into a map if it casts AND (it is not culled by its box OR the map's bounds meet its box). Line 511 tests the eye's layers, the same for every map.
- MEASURED in the page (my print of b7552): Sal's head holds "culled by its box" FALSE; Vince's head, Donnie's head and all six eyeballs hold it TRUE. None of the 9 is skinned. At ON all 9 cast alike.
- MEASURED at ON: Sal's head was asked by all four maps (drawn in the lamp's and in his own; drawn 0 in the other two by lights.ts 1021 to 1023). Each of the other 8 was asked by its own top map alone. That is what line 515 gives for those flags.
- Cast flag: the same for all 9 at ON. Layer: no line under src sets a layer on a mesh or a light but src/capture/gamescene.ts 148 and 157. List: every map walks the one scene (lights.ts 997).
- Which line under src sets Sal's flag: the one line found in his folder that sets it with no test of skin is src/scenes/sal/built/man.ts 428 ("mesh.frustumCulled = false;"). Which mesh that line reaches was not printed: trust 6 in 10 that it is the head. No such line in src/scenes/vince, src/scenes/donnie or src/faces. Whose by path: src/scenes/sal; the lead rules.
- The lamp's map's bounds: lights.ts 905 to 915 (the cone, near 0.05, far the lamp's reach). Why they do not meet the other 8 boxes at this frame: by the numbers of the cone, NOT READ.

## 2. (b) The tests: frame, tier, how each counts; ON RECKONED, not run

My ON: 81 draws and 216,314 triangles, night.first, frame 46, the seat's eye, my counter (two draws and four triangles more than the page's own way, by Report 517's STATED line).

| test | tier, take, frames, view | how it counts | limit | ON, RECKONED |
|---|---|---|---|---|
| tests/table.wholehand.browser.test.ts 28 to 33, 47, 78 to 80, 109 to 110 | rough; hand.whole; every 10th frame, 343 frames in 7 parts; room.v1; 160 by 90 | vrPoker.stats() calls and triangles of one drawing, less the drawing with "the game" not shown (1 draw, 2 triangles) | 100 draws; 200,000 triangles | at my frame: draws STAND (81); triangles DO NOT STAND (16,314 over) |
| tests/shop.flaredraws.browser.test.ts 25 to 29, 37, 54 to 72, 90, 94 | rough; gag.use.flare.strike; ticks 380, 670, 950, 1550, 1800; room.v1; 320 by 180 | stats().calls less the same frame with every shape masked; "both passes: the main pass and the lamp's" (15) | frame 100 draws; shop 10 | at my frame: STANDS (81) |
| tests/table.far.browser.test.ts 1 to 9, 25 to 29 | rough; hand.before-draw; frame 33; 320 by 180 | stats().calls, all shown less none shown | by its head: frame 100 draws, table 6 in the lamp's pass; the limit lines NOT READ | at my frame: STANDS (81) |
| tests/room.audio-and-perf.test.ts 183 to 209, 498 to 514, 566 to 575 | no page; the room alone; rough, film and blockout; tick 0 | one draw for each seen mesh of the room's stage | 120 rough, 180 film | ON does not enter it: STANDS as it stood |
| tests/table.pack.top-maps.test.ts 21, 39 to 56, 63 to 89, 92 to 110, 137 to 151 | no page; a stand-in scene of boxes with the game's names; film; tick 0 | calls each caster's shadow hooks with a light's shadow camera and three's rule for the range | each top map 5; the lamp's 14, 15 | ON types nothing and is another scene: the film lines STAND as they stood. Its line 154, "rough: no top light casts and no shape is given a hook": by its title that would NOT STAND with a top light casting on rough; its expects (156 to 170) NOT READ |
| tests/table.far.test.ts 97 to 125 | no page; the table alone at rest; rough | the table's draws into the lamp's pass by its own shapes' flags | 6 or fewer, table.caster among them | ON does not enter it: STANDS. My OFF agrees: table.caster is ONE draw of the lamp's map |

Further, RECKONED with an IF: the whole hand's own most, STATED in its lines 19 to 20, is 99 draws and 182,911 triangles (frames 260 and 910). IF ON added there what it adds at my frame (+15 and +55,306; NOT READ there), that is 114 and 238,217: neither would stand. Whether stats() counts the top maps' passes: by its words "the renderer's own for one drawing", trust 7 in 10. HEADS ALONE on the same IF: 108 and 221,210.

## 3. (c) The line "fatal: not a git repository (or any of the parent directories): .git"

- The command: git, started by tools/lib/paths.mjs 31 (execFileSync("git", args, { cwd: root, encoding: "utf8" })); it leaves git's own error line to pass to the log. tools/lib/page.mjs 8 brings root, commit and dirty from paths.mjs. The other line that starts git, tools/lib/diststamp.mjs 22, silences that line, so it is not the one.
- The folder: /tmp/b7419. It holds 26 names and no .git, and /tmp holds none. The page's lib there built its site under /tmp/b7419/out/work/site (the log's own line), so its root is /tmp/b7419. The chain stands in /dev/shm/c79 when it starts the drawer; that folder is a git tree and is not the one.
- Which words git was given (the commit or the state of the tree) and how paths.mjs sets root: NOT READ. Trust 8 in 10 for line 31 in /tmp/b7419.
- The line stands once in each log of a page from that copy: b7419, b7493, b7529, b7543, b7552. In each the exit was 0.

## 4. (d) The 949 px

Which meshes lie under them CANNOT be told by file: the stills hold colours and no names, and no still with a colour for each mesh was made. What the files do tell:
- At all 949 HEADS ALONE holds OFF's bytes, and ON does not at any. So the 949 are px that ON changes and HEADS ALONE leaves as OFF.
- ON differs from OFF at 20,375 px (columns 375 to 1011, rows 431 to 888). HEADS ALONE differs from OFF at 19,426 px (columns 425 to 617, rows 431 to 833). 20,375 less 19,426 is 949.
- At 946 of them HEADS ALONE is lighter than ON; at 3 darker. Mean Lum: ON 113.15; HEADS ALONE and OFF 115.55.
- The two draws differ by six cuts alone (PAPER_b7552 section 2): Sal's head out of the lamp's map; sal_jacket, cigar, cigar_3, vince_body and donnie_body out of their own top maps. Which of the six darkens which px: NOT READ.
- 12 groups. The four largest: 345 px, columns 742 to 792, rows 780 to 840, mean colour (202, 125, 101); 206 px, columns 738 to 760, rows 760 to 793, (183, 108, 84); 179 px, columns 1000 to 1011, rows 695 to 728, (79, 40, 41); 146 px, columns 702 to 721, rows 744 to 784, (225, 151, 126). The other eight hold 73 px together. The full list is in out/px_1.txt.

## 5. Not read, by name

Which mesh src/scenes/sal/built/man.ts 428 reaches. The 25 other lines under src with the cull flag. The limit lines of tests/table.far.browser.test.ts. Lines 156 to 170 of tests/table.pack.top-maps.test.ts. The counts of the gating tests at their own frames with ON. Which mesh lies under any of the 949 px. Time on a headset. Memory in bytes.

## 6. Standing

4 (b) of B7445 on paper, not granted. B588 (1) not moved. A reading, no mend, no cause named past the lines, no cost in time MEASURED, nothing MET. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. Half A closed as a reading; half B a road held. Limit of 32 not changed. No start. No line under src. No head's file opened or changed. No film. Neither the group nor film's head named for rough. No process stopped; /tmp/wt26 and its vite stay as they are; no tool of mine asks port 4607. No word to another builder or reader. Found, not mended: the list of PAPER_b7445.md; /tmp/b7419's 18 links and its want of a .git; the vite of /tmp/wt26. Nothing called MET on scratch. Nothing named, placed, offered or laid. I wait on the lead's word.
