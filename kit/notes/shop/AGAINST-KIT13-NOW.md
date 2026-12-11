# src/shop/AGAINST-KIT13.md, line by line, against the files of 9a228d22

Written 4:56 PM MT, Dec 10, 2026, by the shop's builder, on the notes branch. Notes only.

**What this is.** src/shop/AGAINST-KIT13.md is the shop's own read of kit/13-SHOP.md, made on Dec 4 and 5. This
file lists the lines of it that the files of 9a228d22 (scratch/shop_wire_builder-litcarry) no longer bear out,
each with what stands there now, so that the file in src can be made current in one commit when the lead says on
which branch. The reads are sections 40 to 44 of LENS-FRAMES-WAYS.md beside this file. No run was made for any
of it: every line is STATED from the file and line named, and a "none found" is MEASURED by the grep named in
that section and no more. Line numbers on the left are the old file's at 9a228d22.

The file in src is not changed by this. Nothing here says how a thing looks or sounds.

## Lines that no longer hold

| old line | what it says | what the files hold now |
| --- | --- | --- |
| 13 (item 1) | "No use is read from the hand that holds a thing" and no bought thing is in the room | src/shop/hears.ts reads throws, touches and grabs on a man from the table's and the hands' slices (B2793, B2801); src/shop/system.ts lines 647 to 659 take them each step. src/scenes/table/bought.ts makes, carries and takes away every bought thing (B357). |
| 14 (item 2) | "Almost nothing a thing does is drawn" | Drawn by the shop now: the struck flare's glare, sparks and smoke (src/shop/flare3d.ts, pieces3d.ts); the camera's paper in the slot (slotpaper3d.ts) and the picture on a kept print (printpicture3d.ts). Still with no drawer found: see the next table. |
| 15 (item 3) | "one line outside the shop reads the shop's state for a man" | Sal's built scene reads `serve` and `takeOff` (src/scenes/sal/built/headdrawn.ts, serve.ts, takeoff.ts; src/scenes/sal/index.ts); his puppet reads `serve` and `temper`. The talk reads `salBald`. |
| 16 (item 4), 62 | "The serve is half drawn"; "The acts: not drawn" | src/scenes/sal/built/serve.ts: Sal's arm and lean from `world.shop.serve` through its three phases (B368). |
| 17 (item 5), 41 | "4 of the 124 have a voice file (C14.01 to C14.04), 120 have none" | MEASURED from the files of 9a228d22 (python over script/shop_events.json, script/moments.json, script/lines.json, public/audio/manifest.json and `git ls-tree -r 9a228d22 public/audio`): 125 events, 98 with a moment, 95 distinct moments, 126 entries, 124 lines and 2 cues, as the old line counts them; 124 of the 124 lines have an item in the manifest, and the 124 voice files it names are in the tree in both sets (opus 124 of 124, mp3 124 of 124). Whether the game plays them where the old line says captions: not read, no run. Nothing is said of how they sound. |
| 18 (item 6) | "33 start their own first line more than 2 s after the use, 6 more than 5 s, 2 more than 10 s" | MEASURED on 9a228d22 with the same tool (section 46 of LENS-FRAMES-WAYS.md): 34, 7 and 3. 97 of 98 events read the same seconds as on 4e648464; the one more in each count is `buy.short` in its gag's night, 12.62 s where 1.25, behind the keys' exchange; in the night apart 0.2 s as before. |
| 48 | the card "at x 0.055, z 0.29" | src/scenes/table/layout.ts line 349: at [0.005, 0.286]. The size is as the line says (src/scenes/table/kinds.ts line 53). |
| 51 | the grip: "Not built; the generic pinch is used" | src/hands/grips.ts line 494: the house card's own hold (B1347 (4)), inside the grip named pinch (`GripName` is "pinch" or "fist", line 11). Whether that is the core grip the card asks for is the hands'. |
| 52 | "no other text" | The card carries OWNED and SHORT (src/shop/draw3d.ts; B980 (2a), B1820 (4b)) and the plate's ORDERED, TABLE'S FULL and BUY (tests/shop.card-layout.test.ts line 1383), by the lead's rulings. |
| 65 | running out by spending: "STATED by tests/shop.economy-stress.test.ts" | src/game/game.ts lines 1170 to 1175 (the keys at the ante, or `playerIsAllIn("spending")`); tests/shop.wiring.test.ts line 598 spends the pile out. |
| 66 | "'Out of view' is a flag nothing sets from the player's eyes: UNKNOWN in play" | src/shop/buying.ts `headSees` (line 686) and `readLooseFromWorld` (line 703); tests/shop.serve.test.ts line 177. |
| 81 | camera: "no flash, no print" | The print is drawn (line 14 above). The flash: no reader of `flashTick` found. |
| 84 | flare: "no red light, no smoke" | src/shop/flare3d.ts; the room reads the flare (src/scenes/room/shapes.ts line 717). |
| 97 | "No hand is read on a man in play (item 1)" | As line 13 above. |

## Lines that still hold, by a grep for a reader

| old line | what it says | what was looked for |
| --- | --- | --- |
| 54 | the tiles' pictures are drawn in code, not made from the models | `drawItemIcon`, src/shop/draw3d.ts line 631 |
| 83 | hairspray: none drawn | no reader of `marks` found |
| 85 | firecrackers: nothing jumps | no reader of `bangTick` found; whether cards and money jump is the table's, not read |
| 87 | extinguisher: no blast, no frost | `BLAST_CLOUD_CLEAR_SECONDS` is used in src/shop/engine.ts and flare.ts alone; "cloud" and "blast" are in none of the shop's three drawers; no reader of `marks` found |
| 88, 89 | clippers, tonic: no hair changes | `hair` is read by src/shop/hears.ts and, as `salBald`, by the talk; by no scene |
| 99 | Sal's fine: his hand not drawn | `fineStacks` is read in src/shop/temper.ts alone |
| 100 | Vince's take and dodge: the act not drawn | no reader of `vinceDodging` outside src/shop; the talk reads that a thing was taken |
| 22 (item 10) | the judged views | `shop.things` is in src/scenes/phase0/scene.ts alone; `shop.card`, `shop.big`, `shop.hair`, `shop.clip` in no file of src or config; src/capture/views.ts holds no name beginning `shop.` |

## Lines read with nothing found that differs

49, 50, 53, 55, 61, 63, 64, 67 (the list, the taps, the ring, the two sounds, the stacks, the pot's money, the
gates and the turn, what is not sold), 112 to 114 (coming back), and the count of 125 events.

## Lines not read

19 to 21 and 23 (the card in the hands beyond the grip; the
things' look; where a thing lands; the men as blocks), 71 to 80, 82 and 86 (prices; the six of Buy it again;
darts, ball, quarters, boombox, rocket: things the table moves since B357), 98 and 101 to 106, lines 25 to 42
("Ruled on Dec 4, 2026, and what is settled"), and everything from the old file's line 124 on (the rulings in
hand of Dec 4 and 5 and the B586, B605, B656 parts). Those two are a record of their days and would be kept as
they are.
