# PAPER.B7716.4 (men_builder, 9:56 AM MT, Dec 13) — B7716 (5) and (6), reading only, nothing typed, no start

Labels: BY FILE (read in the file at the line named), MEASURED (my own print of an earlier start), SUM (arithmetic on numbers printed here), RECKONED (my reasoning, not read), STATED, NOT READ, UNKNOWN. Tree read: my checkout de06a74e (scratch, CLOSED). Nothing here calls anything MET.

## Misses, mine, first
- M1. Three small reads were made before they were named (said in FORECAST.B7716.3, 89659664): an rg -l under tests of the names of the files that hold the body's hash and an rg of sha256, bodies, files, blob in nine of those tests; ls of out/work/donnie and of .tools/blender/blender. Kept as readings.
- M2. make_body.sh has 82 lines; I read l.1 to 70. The rest is NOT READ.
- M3. src/scenes/vince/built/wear.ts l.1 to 45 was named in FORECAST.B7716.2 and NOT READ. Nothing is said here of what Vince wears.
- M4. C75, a correction of my own FOUND line as I worded it in e1aaf9ec and in my mails: "his clay skin a full sheen on film" is true of the FILE only. By file the game does not draw that material on film (5 (i) below). The line should read: "Donnie's painted body, hands with it, wears the satin's sheen on rough; on film his skin's file sheen is replaced by the world's clay."
- M5. Forecast lines. (i) "the weight is lost at the export": STOOD by file as far as the files tell, the writer's own code NOT READ. "the page draws a sheen on film unless src replaces the material": STOOD, and src does replace three of them. (ii) "the pack writes the rough file and a record; at least one row of record pins bytes or a count of the rough body": STOOD for the hash (three made files and one test compare sha256), FELL for bytes (no row found that holds the size; the number itself was not searched). (iii) "an away thing is not drawn": STOOD. (6) "another sharing turns rows of tests/men.squeeze.test.ts red": FELL, none of its three rows reads the sharing. "and rows that pin night ticks": STOOD (five rows of tests/men.topuprise.test.ts by their own words).

## 5 (i) Why the film file holds colour [1, 1, 1] and no weight; does the page draw a sheen on film
- BY FILE: pipeline/blender/donnie/build_body.py writes both files itself: l.1606 to 1616, bpy.ops.export_scene.gltf to donnie-body.{LEVEL}.glb (export_format GLB, export_extras True). make_body.sh l.26 to 35 calls it once for film, once for rough (l.38 film again, for the sameness check).
- BY FILE: l.1290 to 1296 set two inputs of the shader only: "Sheen Weight" (from body.json "sheen") and "Sheen Roughness" (0.28 and 0.32 for the satins). No line of the file sets a tint (rg of Tint: no hit).
- BY FILE: both files' asset line reads generator "Khronos glTF Blender I/O v5.3.43"; extensionsUsed KHR_materials_specular, KHR_materials_sheen. film: 2,760,148 bytes, sha256 5a7e3054…2c8737. rough: 1,644,264 bytes, sha256 7244158f…b6f62c.
- BY FILE (the page's reader, node_modules/three/examples/jsm/loaders/GLTFLoader.js l.1095 to 1126): the extension is read as a colour (sheenColorFactor), a roughness and two pictures. There is no weight to read: the loader sets sheen = 1 (l.1109) and the colour is the whole strength. So "no weight" is the form of the extension as the page reads it, not a loss in one file.
- RECKONED, not read: Blender's writer puts the shader's tint (left at its own default, white) into sheenColorFactor and does not multiply the weight in. What the files tell: the weights in body.json are 0.20 to 0.52 and every colour written is [1, 1, 1], so the weight was not multiplied in. The writer's own code (under .tools/blender) is NOT READ: UNKNOWN by file.
- So on the page a body.json weight of 0.20 (skin) or 0.28 (black satin) arrives as a full sheen (weight 1, white) on every material the game keeps as the file has it.
- Does the page draw it on film. BY FILE: src/scenes/donnie/built/load.ts l.57 calls wearWorld unless fileMaterials is set; src/scenes/donnie/built/wear.ts l.10 to 14 replaces three materials by the world's own: donnie_cloth_satin_cream as "satin", donnie_cloth_denim as "denim", donnie_clay_skin as "clay". l.17 to 43 keep the rest as the file has them, donnie_painted among them (l.37).
- So, BY FILE: on FILM his hands (donnie_clay_skin) are NOT drawn with the file's sheen; they wear the world's clay: config/look.json l.234 clay, l.247 to 248 sheen 0.25, colour #ffd8c0 (that l.247 lies inside the clay block is RECKONED from the line numbers; the block's end was not read), made by src/world/materials.ts l.260 to 270 (sheen roughness 0.5). On ROUGH his hands are in donnie_painted, kept as the file has it: full white sheen, roughness 0.28.
- On film the kept materials that carry the extension in the file (black satin and the others of the nine not worn) are drawn with the full sheen. Which of the nine by name: in my B7712 print, not opened again here.
- UNKNOWN by file: whether any page start sets fileMaterials; what the drawer's light then makes of it (a picture, not granted).

## 5 (ii) The lasting way, on paper
- BY FILE: pipeline/blender/donnie/rough_pack.json l.24 to 37 is the painted material: l.26 roughness 0.4, l.27 metalness 0, l.28 to 36 the extension, l.30 to 34 sheenColorFactor [1, 1, 1] (three numbers on l.31, 32, 33), l.35 sheenRoughnessFactor 0.28. Since the page takes the colour as the strength, the sheen's strength is those three numbers, not one. Taking l.28 to 36 out whole is the other form (no extension, no sheen).
- BY FILE: the pack (pipeline/blender/rough_pack.mjs, 466 lines) writes two files: the packed body (l.447) and, with --record, a record (l.465) that holds the plan's sha256, the input's bytes and sha256 and the output's bytes and sha256 (l.454 to 455). "Same input and same plan give the same bytes" (head comment). "The film file is not read and not written."
- BY FILE: make_body.sh l.55 to 56: the pack reads out/work/donnie/donnie-body.rough.parts.glb (the rough file as Blender wrote it) and writes out/work/donnie/donnie-body.rough.glb and out/work/donnie/rough_pack.record.json; public/assets/men/donnie-body.rough.glb "is a copy of the packed one" (l.53). The copy's own line is past l.70 or by hand: NOT READ.
- BY FILE: out/work/donnie is not on this machine (ls). So the parts file is not here: the pack cannot be run alone today; it wants Blender's rough build first (.tools/blender/blender is there). make_body.sh quick runs three Blender builds (film, rough, film again), the winding check, the pack, and writes pipeline/blender/donnie/sip_aim.record.json anew (l.58 on).
- The pack's seconds: UNKNOWN. No kept log on this machine (the record is gone with out/work/donnie); the hits in kit/PROGRESS.md were headings, no seconds read in them.
- Each file and row that holds the rough body's bytes, hash or size, BY FILE:
  - src/scenes/men/sipyaw.rows.json l.7: sha256 7244158f… (made by src/scenes/men/sipyaw.tool.ts --write).
  - src/scenes/men/sipcuts.rows.json l.7: the same sha256; tests/men.sipcuts.test.ts l.52 to 56 compares each body's sha256 with the file as it is: RED on new bytes until the rows are made again.
  - src/scenes/men/holds.measured.json l.8: the same sha256 (made by npm run men:holds); tests/scene.men.holds.test.ts l.22 ("glass.json is what his two body files give (rows, hand, sha256)") and l.60: RED on new bytes until made again; Donnie's glass.json with it (its line NOT READ).
  - src/scenes/donnie/built/head.json l.5: "body.rough … blob 1d932e15…" (made by src/scenes/men/headtable.tool.ts). It is a head's file (B7042). Which row compares the blob: NOT READ.
  - pipeline/mouth/fit/donnie.json l.124: names sha256 cb459396… for the rough body, which is NOT today's 7244158f: an older reading in words.
  - comments only: tests/men.headdrawn.test.ts l.329 (blob 1d932e15).
  - tests/men.collarband.test.ts l.333 to 336 holds the file to the plan's triangle limit (10,000), not to bytes.
  - pipeline/blender/donnie/sip_aim.record.json: written anew by the build; whether it holds the bodies' sha256 is past l.70: NOT READ.
  - the size 1,644,264: no row found by the names searched; the number itself was not searched: UNKNOWN.
- RECKONED: a change of the three numbers changes only the file's JSON part; every hash above moves; no corner, bone or animation moves. Tests that read the sips, holds and cuts from the body's corners would then read the same numbers: RECKONED, not run.

## 5 (iii) Is a roll that has left the game drawn
- BY FILE: src/scenes/table/money.ts l.137 sets the roll's spot "gone"; l.140 starts its path with then "away". src/scenes/table/cards.ts l.363 to 367: on the tick its path is done the thing's where becomes "away"; while the path runs it is "air" (l.370). src/scenes/table/draw.ts l.1956 to 1957: the drawer's walk over the things passes over every thing whose where is "away".
- So: NOT DRAWN once its path is done; DRAWN while it rides that path (unless his scene's steps hide it, l.1960 to 1961). roll.Donnie.0 in my N1 was where "away", spot "gone": not drawn. That l.1956 is the walk that draws is RECKONED from l.1946 to 1962; the loop's body past l.1962 was not read this time.

## 6 Another sharing of the step's seconds, so that the top up is drawn through its pile pose — forecasts by file, nothing typed
What stands now, BY FILE:
- seconds (src/scenes/sal/puppet/actions.ts; src/game/gaps.ts l.20 beforeShuffle 1, l.27 manMove [1, 3.5]): "top up" 0.9 (l.386), ante 0.9 (l.379), "push a bet" 0.9 (l.380), call 0.9 (l.381), raise 0.95 (l.382), "match the keys" 0.9 (l.383).
- the run takes the seconds of its LAST action (actions.ts l.82, comment l.76 to 81: "the game's pace runs on from the last thing it asked and gives no more time for the ones before"); each action gets its share (src/scenes/sal/puppet/system.ts l.736 to 739); the ticks are floored to a puppet step of 4 (l.525; tickHz 60, puppetStepHz 15, config/showcase.json l.640, 642).
- SUM: top up then ante or call: 0.9 × 0.9 / 1.8 = 0.45 s = 27 ticks, floored 24, each. Top up then raise: 0.9 × 0.95 / 1.85 = 0.4622 s, 28 ticks; the raise 0.4878 s, 29, floored 28. This is the 24 my N5 measured.
- MEASURED (N4, N5): the men's top up is drawn at one step each 4 counts and cut; its pile pose is step 15 (Vince), step 14 (Donnie).

What it would take, SUM:
- Vince: step 15 is first drawn on count 60, so the top up must still be his action on count 60: 64 ticks on the step grid (1.067 s). Donnie: step 14 on count 56: 60 ticks (1.0 s).
- FINDING BY SUM: the whole run is 54 ticks (ante, call) or 57 (raise). The top up's own seconds unsqueezed are 54 ticks, floored 52: steps 0 to 12. So NO sharing of the run's seconds draws the top up through its pile pose: the pose lies 64 (Vince) and 60 (Donnie) ticks in, past the whole run. It takes a longer run, not another sharing.
- With the top up given 64 / 60 ticks his payment begins 40 (Vince) / 36 (Donnie) counts later than today (0.667 s / 0.6 s), on count 64 / 60 after the game's ask, where the game's own gap is 60 ticks at the least by gaps.ts l.20 and l.27 (which gap follows each ask: NOT READ).

The lines, all on paper, none typed (B6419, B6323):
- L1 actions.ts l.82, runMostSeconds: the run's seconds no longer the last's alone.
- L2 system.ts l.736 to 739: the top up given its need and not its share. The need differs by man (64, 60) and is a step of his clip: it would be read from his scene's table (src/scenes/men, where the kit names no agent, B7684) or written as a number.
- L3 actions.ts l.386, the top up's seconds 0.9 to 1.067 at the least (it is also Sal's and the stand-in's).
- K, the other form: config/showcase.json l.617 orderedRowsWhole true: system.ts l.532 to 545 then lets an ordered action last its row's own length and the queue waits (l.754). The top up would run 104 (Vince) / 84 (Donnie) ticks. It is every man's and every ordered action's, and is "lent to the engine's owner by the lead" (l.618).

Each row of record it turns red by its own words (as the rows stand on my checkout; whether each is on the joined line is not read here):
- tests/men.topuprise.test.ts, five rows (l.239, 243, 247, 252, 265): RED. Their read says so itself: l.193 "on tick to + 1 he is still in a top up" fills moved, and l.232 and l.258 expect it empty; the titles name ticks 28,624 to 28,647, 68,312 to 68,335, 93,680 to 93,703 (24 each).
- tests/men.test.ts l.418 ("every action of the game a happening asks for starts on the next puppet step"): RED without L3. Its l.426 to 427 let the second action start no later than the ask plus the first's own seconds, 54 ticks; 64 and 60 are over it. With L3 at 1.067 s the bound is 64. Its words are the lead's (B6772).
- tests/men.test.ts l.434 ("every action of the game ends before the game asks the same man for the next one"): AT RISK; its check past l.440 NOT READ.
- tests/scene.sal.ended-pace.test.ts rows 1 to 4 (l.70, 79, the third, 113): RECKONED green, they build their own state with GIVEN 24 (l.38, 50, 52); their titles would name a number the game no longer gives. Row 5 (l.119): pins no number, RECKONED green.
- tests/men.squeeze.test.ts, its three rows (l.47, 64, 80) and l.77: NOT red; they read the table of least ticks, the pick and the pose at ticks they give themselves.
- Vince's two red rows of tests/men.pacestep.test.ts and every row that pins a start of the night tick by tick (l.284, 291 pin counts and steps start by start): AT RISK, each payment after a top up starts 40 / 36 counts later; not counted (B6295).
- tests/men.reach-aftertopup.test.ts l.38: its words already read "every push clip from every step of every top-up clip": RECKONED green.
- T5, T7, the rail on the held payments, the 855: UNKNOWN.

What it does to his payment's drawing:
- BY FILE and MEASURED: today the payment is a cut over the top up at step 5 (the pocket pose, steps 6 to 9, is never drawn). After, it would be a cut over step 15 / 14: the hand already at his pile (nearest pad 4.4 mm from the pile's top for Vince, 14.6 mm for Donnie, N4), so the payment begins from where the money is and not from the air over his lap. For Vince step 15 as posed has pads 39.5 mm under the felt's level (N4): the cut begins from there; what the rise makes of it is NOT READ.
- BY FILE: the pick. system.ts l.508 gives a squeezed push the variant its ticks can draw, but only for a man without clipSteps. Whether Vince and Donnie carry clipSteps was not read: UNKNOWN. If the payment keeps its own 52 or 56 ticks, every variant's least (actions.ts l.96 to 99: 24, 15, 8; raise 23, 47, 22) is met and the pick stands; today a raise's toss in 28 ticks is drawn as the slide for a man the line applies to.
- SUM on my C74: with 64 / 60 counts drawn, 15 of Vince's 19 stacks and 11 of Donnie's 16 have begun their path (today 5 and 2) and 7 and 3 have landed (today none inside 24 counts). The last lands on count 108 for both: 4 and 5 stacks have not begun, 12 and 13 have not landed, when his payment starts. Through the pile pose is not through the stacks' landing.
- UNKNOWN by file: whether the payment's own stacks wait for a hand that starts 40 counts late (the late count stays paper, B7615); the drawn look; any picture.

## NOT DONE by name
Vince's wear.ts; make_body.sh l.71 to 82; Blender's writer's code; the names of the nine on film; which row compares head.json's blob; glass.json's line; sip_aim.record.json's rows; the size as a searched number; the pack's seconds; draw.ts past l.1962; which gap follows each ask; men.test.ts past l.440; whether the two men carry clipSteps; the payment's stacks on a late start; any start, copy of a body file, pack run, Blender, picture, build, film, browser, fetch; any line under src, config, tests or pipeline; any word to another builder, an owner, a reader or the clerk.

Processes of this paper: python3 twice (the two files' asset lines; a print of rough_pack.json), rg, sed, wc, ls, cat, df, free, pgrep, git plumbing for four pushes. No repo process, no start. Root 1,714 MB free, memory 6,826 MB, read at 9:55 AM MT.
