# PAPER.B7712.3 (men_builder, 9:47 AM MT, Dec 13) — answer to B7712 (6) and (7): ONE start, and reads by file

Tree: de06a74e (scratch, CLOSED), seed 1987, rough. A read on scratch calls nothing MET. Headset: UNKNOWN by name; the emulator is not a headset. Nothing typed under src, config or tests but the throwaway copy tests/zz_men.b7712.test.ts, removed at once. The 90 lines N1 to N5 as printed are pushed beside this paper: n.b7712.txt.

## 0. Misses and corrections, mine, first
1. C74, a correction to PAPER.B7707.3 (ed19380d) part 2 and to my mail of 9:36 AM, which you carried on: I wrote "stack n begins on count 1 + 4n; Vince's 19 on counts 1 to 73, Donnie's 16 on 1 to 61; 6 of 19 and 6 of 16 begin inside the 24 counts". MEASURED now (N3): the stacks left to the top up begin on counts 5 to 77 for Vince (19, ids 21 to 39) and 17 to 77 for Donnie (16, ids 24 to 39), 4 apart; inside the 24 drawn counts begin 5 of 19 for Vince and 2 of 16 for Donnie. The finding stands and is stronger: 14 of 19 and 14 of 16 begin after the cut. Why: RECKONED from the ids and the path's first ticks, each top up is 20 stacks (config/showcase.json l.604 menTopUp 200); Vince's stack 20 and Donnie's 20 to 23 carry no top up's stamp on any kept count (my kept print has Donnie's 20 to 23 off a pile on count 0: his payment took them from the hand).
2. A forecast number missed on the worse side with the check green, no red and no limit nearer (B7282): "under 1 MB written" FELL: the whole print is 3,761,554 bytes on /dev/shm (the 90 new lines are 30 KB; I forecast the new lines, not the file). Root was not touched by it: lowest root 1,700 MB.
3. A forecast number missed on the better side: 58 to 75 s forecast, 55.937 s MEASURED.
4. Reads made before a pushed line named them: rg and cat of my own words file and runner (said in FORECAST.B7712.1); an rg of run.sh in my own PAPER.B7698.6.md (said in FORECAST.B7712.2); an rg of menTopUp under config and sed of pipeline/blender/donnie/rough_pack.json l.14 to 37 beyond "12 lines round each hit" (said here).
5. The tool's column "a payment's" was a false one for Donnie: see N1.

## 1. THE ONE START (B7712 6) — MEASURED
Gates before: pgrep 0; root 1,714 MB; memory 6,818 MB. One process: npx vitest run tests/zz_men.b7712.test.ts through run.sh, bound 90 s. Exit 0; 55.937 s (9:42:45 to 9:43:41 AM MT); 1 row green, 0 red; lowest root 1,700 MB, lowest memory 6,239 MB; after: root 1,714, memory 6,823; pgrep 0; git status 0 lines; references/approved 0 lines. Print wide.b7712.txt, 10,909 lines (10,819 as before and 90 new), 0 lines NOT READ among the new. No retry.

Forecast lines:
- exit 0, 1 green, 0 red: STOOD. 91 lines (90 and the check): STOOD.
- N2 = stack.Vince.22, .24, .26: STOOD, now MEASURED (was RECKONED).
- N1 one id, the same on all three counts, not a stack: STOOD.
- N3 first counts 1 + 4n: FELL as I worded it (C74 above).
- N5 24 counts, 4 a step: STOOD.
- N4 no posed step of 0 to 5 within 60 mm of the hold point: STOOD, and no step of either whole clip is.
- 58 to 75 s: FELL, better side (55.937 s). Lowest memory 6,200 to 6,420 MB: STOOD (6,239). Lowest root 1,690 to 1,715 MB: STOOD (1,700). Under 1 MB written: FELL (miss 2).

### N1 (Donnie, counts 0, 68, 124; hand held on posed step 0; 242 pad points)
The same on all three: roll.Donnie.0, kind roll, where "away", spot "gone", at (0.497, 0.767, 0.000): 11 points. No other thing of his 47 holds a point.
Reading: it is a roll that has left the game (spot gone, where away), lying in the world's list under his hold point's flat place; the tool laid a stack's box round it. RECKONED: nothing drawn holds those 11 points; whether an "away" roll is ever drawn is NOT READ by file. So Donnie's hand held on posed step 0 has 0 points inside any stack and, by this reckoning, inside any thing drawn.

### N2 (Vince, counts 21, 29, 37; 229 pad points)
stack.Vince.22 at (−0.446, 0.790, 0.013), stack.Vince.24 at (−0.446, 0.790, 0.012), stack.Vince.26 at (−0.445, 0.791, 0.012): each where "air", spot pile, on its way, as the world has it, 1 point each. No other thing holds a point on those counts.

### N3 (each stack that carries a top up's stamp)
- Vince, 19: stack.Vince.21 to .39. All first seen on count 0 at the hold point (−0.499, 0.940, 0.000). Path's first tick on counts 5, 9, … 77 (4 apart); the place first moves 2 counts later (7 to 79); each lands 29 counts after it first moves (36 to 108). Piles 1 and 0 by turns. From the hold point to its place: whole 182.6 to 260.8 mm, flat 103.7 to 110.9 mm (pile 0) and 170.7 to 176.1 mm (pile 1); the fall is 143 to 197 mm.
- Donnie, 16: stack.Donnie.24 to .39. First seen on count 0 at (0.497, 0.940, 0.000). Path's first tick on counts 17, 21, … 77; first moves on 19 to 79; lands on 48 to 108. Whole 195.1 to 243.4 mm, flat 124.1 to 131.4 mm (pile 1) and 151.8 to 158.2 mm (pile 0).
- Inside the 24 drawn counts begin: Vince's 21 to 25 (5), Donnie's 24 and 25 (2).

### N4 (each step of the top-up clip as the file poses it: no reach, no rise, no breath)
Vince, vince.action.top-up-his-money.1, 26 steps:
- To the hold point: the nearest any pad point comes is 148.0 mm, on step 1 (flat 19.2 mm; pads' middle 183.8 mm). On no step is a pad point within 148 mm. Flat it passes 3.8 mm from it on step 22, 194 mm away whole: the hand goes under the point.
- To his pile's top (pile 0, bare felt on count 0): nearest 4.4 mm on step 15 (flat 2.2); steps 16 to 19 are one held pose at 20.6 mm (pads' middle 21.9 mm); step 22 8.3 mm.
- Steps 6 to 9 are one held pose at his pocket (pads' middle −0.730, 0.833, −0.183): 277.8 mm from the hold point, 339.9 mm from the pile.
- As the file poses it the pads' lowest point is under the felt's level on steps 12 to 23 (−39.5 mm on step 15, −37.3 mm on steps 16 to 19): the clip alone; the night draws none of these steps.
Donnie, donnie.action.top-up-his-money.1, 21 steps:
- To the hold point: nearest 151.0 mm on steps 0 and 20 (flat 17.6; pads' middle 172.4). Flat 0.3 mm on step 11, 265.6 mm whole: under the point.
- To his pile's top (pile 1, one stack, 6.3 mm over the felt on count 0): nearest 14.6 mm on step 14 (flat 1.6); steps 13 to 16 within 34.8 mm (19.1 on step 16).
- Step 6 is the far pose at his pocket (pads' middle 0.691, 0.538, −0.116; pads' low 231.6 mm under the felt's level, beside him).
What the clips hold now: a pocket pose (Vince steps 6 to 9, Donnie step 6) and a pose at his pile (Vince steps 15 to 19, Donnie 13 to 16). Neither clip ever brings the hand to the hold point where the table makes the stacks. Both poses lie after step 5: the night draws neither.

### N5
- Vince: "top up" since tick 68,312; its own end (actionUntil) on count 104; drawn in it counts 0 to 23 (24 counts): steps 0 to 5, 4 counts each; the next action "ante" variant 2 since count 24. tickHz 60.
- Donnie: "top up" since tick 38,868; its own end on count 84; drawn counts 0 to 23, steps 0 to 5, 4 counts each; next "call" variant 0 since count 24. tickHz 60.
So the top up is not 24 counts long by itself: its own end is the whole clip (26 x 4 = 104; 21 x 4 = 84). It is CUT on count 24 by his payment's action.
WHERE THE 24 IS SET (BY FILE, de06a74e): src/scenes/sal/puppet/system.ts l.734 to 739 and src/scenes/sal/puppet/actions.ts l.76 to 82. Two actions of the game on one step (he tops up, then he pays) are done one after the other; the run takes the seconds of the LAST of them (runMostSeconds, actions.ts l.82) and each is squeezed by its share (system.ts l.738, 739). The comment at actions.ts l.78 to 80 gives the reason: "the game's pace runs on from the last thing it asked and gives no more time for the ones before." No 24 is typed; it is the top up's share of his payment's seconds. The file is under src/scenes/sal (the men's puppet), not src/game or src/talk; but the time it shares out is the game's pace. More counts for the top up need either more time from the game between the top up and the next thing it asks (the engine's), or another sharing in the puppet (which shortens his payment's drawing by as much): paper, not typed, B6419.

## 2. What this does to the forecast of (ii)
- A giver in the reach alone still falls: 5 of 19 and 2 of 16 stacks begin inside the drawn counts, and no drawn step (0 to 5) has the hand at the pocket, at the pile or within 148 mm of the hold point.
- D is smaller than I wrote: the clips as built already hold a pocket pose and a pile pose a top-up branch could name as touch and let go (Vince 6 to 9 and 15 or 16; Donnie 6 and 14). What they lack is the counts to be drawn in (B) and, as posed, the height at the pile (Vince 37 to 40 mm under the felt's level at his pile pose; the reach's rise answers that in the night for the steps it draws).
- A stands and is plainer: the table makes all 20 at a point 200 mm over the felt that no pose of either clip comes within 148 mm of. For a hand to carry them the stacks must be made at the hand (the pocket pose) or the point moved to where a pose is.
- The carry itself is short: 183 to 261 mm whole from the hold point; from a pocket pose it would be the hand's own way, 340 mm (Vince) by the pads.

## 3. (7) BY FILE: the sheen in my six body files (python3 with struct and json, read only; rg; no start)
Counted as "on a hand": points of a mesh part that hang most on a bone whose name holds hand, thumb, index, middle, ring, little, pinky, finger or palm, both hands.
- donnie-body.rough.glb (1,644,264 bytes), 3 materials, ALL THREE with KHR_materials_sheen, colour [1, 1, 1]:
  - donnie_painted: sheen roughness 0.28, roughness 0.4; part donnie_body; 5,187 points, 1,181 on a hand. THE ONLY ONE ON HANDS.
  - donnie_cloth_satin_cream: sheen roughness 0.32, roughness 0.34 (and KHR_materials_specular); part donnie_sleeves; 1,016 points, 0 on a hand.
  - donnie_clay_standin_head: sheen roughness 0.5, roughness 0.8; part donnie_standin_head; 146 points, 0 on a hand.
- donnie-body.film.glb (2,760,148 bytes), 11 materials, 9 with a sheen of colour [1, 1, 1]: donnie_clay_skin (sheen roughness 0.5; part donnie_skin; 1,450 points, 1,300 ON A HAND), donnie_clay_standin_head (0.5), donnie_cloth_satin_black (0.28; jacket body and sleeve stripes), donnie_cloth_satin_cream (0.32; pockets and sleeves), donnie_cloth_rib_black, donnie_cloth_denim, donnie_thread_denim, donnie_leather_sneaker, donnie_cloth_tee (0.5 each). None: donnie_metal_chain, donnie_metal_zipper.
- vince-body.film.glb (1,949,620 bytes), 9 materials, ONE with a sheen: vince_knit_turtleneck (colour [1, 1, 1], roughness 0.5; 3,314 points, 0 on a hand). vince_clay_skin: none.
- vince-body.rough.glb (1,365,800 bytes), 3 materials: NONE with a sheen (vince_painted roughness 0.82, 1,438 of 4,668 points on a hand).
- sal-body.film.glb (6,702,452 bytes) and sal-body.rough.glb (4,391,100 bytes): NONE; the extension is not named in either file.
Where my make sets it (BY FILE):
- The rough file's painted material: pipeline/blender/donnie/rough_pack.json l.19 to 36, the plan the pack reads (its note l.3 names pipeline/blender/rough_pack.mjs): material donnie_painted, roughness 0.4, KHR_materials_sheen colour [1, 1, 1], roughness 0.28. Those are the black satin's numbers (film: donnie_cloth_satin_black sheen roughness 0.28), laid on the one painted material that also wears his skin and hands. Vince's painted material has none and roughness 0.82.
- The film file: pipeline/blender/donnie/body.json l.220 to 230 gives each material a "sheen" weight (skin 0.20, stand-in head 0.20, satin black 0.28, satin cream 0.52, rib 0.20, tee 0.18, denim 0.20, thread 0.10, sneaker 0.08, the two metals 0.0); pipeline/blender/donnie/build_body.py l.1290 to 1296 writes it as Sheen Weight, with Sheen Roughness 0.28 and 0.32 for the two satins. In the file every one of the nine reads colour [1, 1, 1]: the weights are not in the file. Why the weight is lost: NOT READ.
- Vince: pipeline/blender/vince/build_body.py l.1163, 1164 (Sheen Weight 0.35, one place). No line under src/scenes/sal, vince, donnie or men names a sheen.
So the light's reading agrees BY FILE: the ridge and stripes on Donnie's rough left hand are the sheen of donnie_painted, typed in rough_pack.json. FOUND, NOT MENDED, mine: Donnie's painted body, hands with it, wears the satin's sheen on the rough tier, and his clay skin wears a full sheen on film; Vince's and Sal's hands wear none.

## 4. Forecast, nothing made: a scratch copy of Donnie's rough file with the sheen at 0 on the painted material ALONE
- Steps: (1) one python3 process (struct and json) reads public/assets/men/donnie-body.rough.glb; (2) in the JSON part sets materials[2] (donnie_painted) sheenColorFactor to [0, 0, 0], leaving its sheen roughness, and the satin cream and the stand-in head untouched; (3) pads the JSON part to 4 bytes, writes the two lengths anew, lays the binary part back byte for byte; (4) writes the copy to /dev/shm/men_builder-b6106/, outside the repo; (5) reads it back: the binary part's sha256 the same as the source's, 3 materials, one changed. The source is opened for reading only.
- Seconds: under 2. Bytes: 1,644,264, give or take 64 (the JSON part written anew); 1.6 MB on /dev/shm, 0 on root.
- A still of it would need one start more (a words file that seats Donnie from the copy): about 56 s by this turn's start. Not asked here.
- The lasting way is one number in rough_pack.json and the pack run: the pack run is not granted and its seconds are UNKNOWN to me.

## 5. NOT DONE by name
Whether an "away" roll is drawn; why the film file loses the sheen's weight; the pack's seconds; a scratch copy of a body file; a still with the sheen at 0; Donnie's still with words off; stills of counts 0 and 92; which row holds touchMostM; stepsOnMove; pileAt; a second start; any way typed; anything on 796aa9b7 or 07307998.
