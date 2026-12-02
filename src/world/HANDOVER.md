# src/world and the room's light: hand-over from the fourth builder of the look

Written 11:00 AM, Dec 2, 2026 (Mountain Time); last words at 11:14 AM at the end of this part. Branch `agent/world`. My start
was 9:59 AM, my limit 11:59 AM. Read first: `pipeline/look/bench/MEN-LIGHT-BUILT.md` (the whole record of this
part, every table), then `src/world/README.md` ("Lights", the men's light). Nothing here has been judged: every line
says what was MEASURED (on my machine: 4 cores, software drawing, no headset), what is STATED, and what is UNKNOWN.
The third owner's hand-over (9:47 AM), the second's (8:08 AM) and the first's (6:26 AM) are kept below this one,
as written; I only put "(third owner)" in front of the third's first heading.

## What is pushed

- `b981c52e`, then the merges `14f938e3` (main 1af50601) and `adf7c048` (main c5438246), pushed 10:43 AM: the
  men's light, M46, by the lead's word B167.
  - `config/look.json`: the new key `lightGroups.lamp.wide` (strength 3.0, angleDegrees 89, softness 0.1, decay 0)
    and `lightGroups.lamp.bounce.strength` 4.0 -> 1.0. `lightGroups.fill.live` stays 1.5 (M46: not raised).
  - `src/world/look.ts`: `liveStrengths` gives `wide` = the lamp's level times the key.
  - `src/world/lights.ts`: a second spot `world.light.lamp-wide` at the lamp's place and aim, NO shadow; it goes out
    with the lamp. No second live shadow was built.
  - `src/world/bench.ts`, `src/scenes/room/shapes.ts`: the bench word `men` (ruling B157): the game's room stays
    drawn, no grey card; read only from a still's address.
  - `src/world/bench/men.mjs` (stands the head's file at the three places and draws tries), `boxes.py` (L* a* b* of
    boxes, the table), `sheet.py` (stills side by side for a mail).
  - Tests: `tests/world.lights.test.ts` (5), `tests/world.bench.test.ts` (4). The baked groups' test is untouched.
  - The record `pipeline/look/bench/MEN-LIGHT-BUILT.md` and its files in `pipeline/look/bench/m46/`.
- `29a957fb` and the merge `452de949` (main bee133db), pushed 11:01 AM: `insideOut()` out of `src/world/bench.ts`,
  the record's two added parts, `m46/eyes.lamp-on.jpg`, this file's first form.
- `c82b8572` and `41b21360`, pushed 11:04 AM: `census.sh` and `census.patch` deleted on the lead's word,
  `pipeline/blender/room/same_light.py` (new), the proof's commands and my word on the looks in this file, and
  what the code says of the table's things.
- The last push of this part (see "Last words"): words in this file only (the second whole test run, and the
  line that none of the first owner's steps could be done).

## What was measured (a worse number first; the whole tables are in the record)

1. WORSE: one line of M46 holds in no try. M46 wants the boxes under the brow, the nose and the chin darker than
   the lit boxes. Only the chin is. At 3.0 / 1.0, lamp on: under the brow 66.2, 65.5, 66.9 against the forehead
   67.7, 67.5, 68.2 (Sal, Vince, Donnie). MEASURED cause: the bulb is 0.25 to 0.31 m above the eyes and 0.83 to
   0.87 m away, so its light comes 17 to 21 degrees above level, and the wide light has no shadow. The lead took
   this to the manager at 10:27 AM. No answer had reached me when I wrote this.
2. WORSE: the wide light puts pixels at 255 into the EYE boxes (close film stills, 1280 x 1280). Sal 0 -> 4 in
   each eye; Vince 5 -> 12; Donnie 16 -> 13. The skin boxes hold 0 at 255 in every try. Whether a spot of a light
   in an eye counts under M46's "nothing clipping" is UNKNOWN: the manager's reading (sent to the lead at 10:58 AM
   with `m46/eyes.lamp-on.jpg`).
3. WORSE: the head throws no shadow on the table or the wall today (kit/03's check). V1 with the head at the three
   places against V1 with no head: 6.28 % of the pixels change, all inside the three heads. The lamp's shadow
   picture covers about 50 degrees from straight down; the heads sit about 71 degrees out. NOT MEASURED: the shadow
   of a body, an arm or a hand; V2; V3. A second shadow's cost on each tier: UNKNOWN (none built).
4. The lit side against the wall, lamp on, L* forehead / cheek / wall: before 32.8 / 49.9 / 60.8 (Sal), 37.1 /
   39.4 / 28.4 (Vince), 35.6 / 56.9 / 52.9 (Donnie); in the game now 67.7 / 72.0 / 60.8, 67.5 / 66.2 / 28.4,
   68.2 / 73.3 / 52.9. Under the chin 47 to 50 before, 34.1, 42.9, 34.5 now. The next pair (2.3 / 1.0) left Sal's
   forehead 0.8 over the wall; twice the bench's amount (1.528) left it under the wall.
5. Lamp off: the same picture to the pixel before and after. Sal forehead 3.7, wall 17.5. The eyes' lightest
   twentieth: 5.8, 12.0, 6.6 against the skin round them 2.4, 4.6, 2.7. M46 gives no number for "found"; the still
   went to the lead for the manager (10:25 AM). If he says they are not found, M46 says it is the head's to mend.
6. The game's seat stills with the stand-in men, patches' mean before -> after: V1 14.686 -> 16.053, V2 15.333 ->
   15.873, V3 18.859 -> 19.145. Every patch that rose lies on a stand-in man (V1 r1c1 15.6 -> 26.9, r1c5 12.0 ->
   18.4); no patch of the room moved. With the built heads standing in V1: 14.032 -> 13.761.
7. The frame's cost, `cost.mjs`, alone: film 12.51 -> 12.44 s, preview 4.42 -> 4.41 s, rough 1.92 and 1.93 -> 2.03
   and 1.88 s; draws, triangles, textures and programs the same before and after. No change can be read from
   these seconds (two rough stills of one run differ by 0.15 s). On the merged tree: 234 draws a sample (main's
   work on the table; 638 before), film 12.35 s, rough 2.07 and 1.97 s. A headset: UNKNOWN.
8. A FACT outside M46's words, not built, not proposed: the same wide light 0.5 m above the bulb gives under the
   brow 58.0, 56.0, 58.0 with the forehead unchanged (`m46/fact.light-0.5m-higher.jpg`). The manager's call.

Eye heights, with their source: Sal 1.302 m (STATED by the lead); Vince 1.368 m and Donnie 1.305 m (MEASURED:
the stand-in head's middle plus 0.020 m; the lead's 1.370 and 1.310 are these rounded).

## Seen, and not this folder's to mend

- The dark block on the side of the head by the ear is the head's relief "fringe" (STATED by the head's builder
  through the lead, B169). Not lit for, not hidden, in no box.
- In V1 with the lamp off the table's stand-in things (the felt, the chips, the cards, the papers) stay light.
  SEEN; cause UNKNOWN; the lead said at 10:27 AM that it is not this folder's to mend.
  Added 11:04 AM, READ in the code, not proven by a still: `src/scenes/table/draw.ts` draws the table's stand-in
  things with `THREE.MeshBasicMaterial` (lines 38 to 42 and 290), and no file under `src/scenes/table/` names
  `worldMaterial`. STATED from three.js's own description: that material takes no light. So the likely cause is
  that these things do not wear the look's material yet (kit/REQUESTS.md row 5 asks it of their owners). It is
  the table's owner's; nothing of it was changed here.

## The third owner's next steps, from step 2 on: what I did

- Step 2, the two looks left: NOT DONE. No look was spent (2 of 12 left; look 9 is the kept one). A look needs a
  bake or a mix, and Blender (`.tools/blender/blender`) and the kept parts (`out/work/room-bake/`) are not on this
  machine. It also needs the lead's word on which look (V2's floor makes V3 pay).
  WHICH I WOULD SPEND FIRST (asked by the lead, 11:02 AM; STATED, my reading of the third owner's numbers, nothing
  new measured): the kegs' steel colour, `config/look.json` `materials.steel.colourA` and `colourB`, more red.
  The reason in one line: it is the only one of the three where both copies ask for the same move (a* 4 in the
  frame against 11 to 16 in V1 and in V2, distances 14.4 and 7.7), while the floor makes V3 pay and V1's dark
  crate is the light's and not the wood's colour. Before it is kept: V3 with patches (UNKNOWN what V3 pays), and
  the lamp's bake in both sets, since `room.kegs` is in `bake.lamp.greys` (MEASURED by reading `config/look.json`).
- Step 3, why a mix does not give the bake's picture back: NOT SOLVED. One fact more, MEASURED from git with PIL:
  between look 8's picture (`ffba554b:public/models/room/room.film.light.png`) and look 9's (`36d4f373`) the lamp's
  and the fill's channels are the same texel for texel; the neon's channel differs on 952,545 texels; the set of
  texels with any channel above 0 differs on 1,214 texels (1,062 only at look 8, 152 only at look 9). `finish` in
  `bake_light.py` smooths every group over that set (`held`), 5 texels each way (`SMOOTH_TEXELS` 2.0). 5,060 held
  texels lie in reach of a changed one, 4,044 of them with the lamp above 0. The third owner counted 7,450 texels
  that differ. STATED, not proven: the lamp's channel was last written with look 8's neon beside it, and a mix
  after look 9 smooths over look 9's set, so it cannot give the same edges back; the rest may come from the
  0.999 `top` moving a little with the set. The proof is the list of commands below ("The proof for step 3").
  If it holds, the honest "before" of any look by a mix is a mix at today's weights, not the file in git.
- Step 4, V1's wall upper right: NOT DONE (needs bakes).
- Step 5, the first owner's steps 3 to 9: only its step 4, the eye. The head the lead gave has its eyeballs facing
  out (696 of 696 triangles and every normal, each eye, both files; MEASURED), 54bcf06 is in main, and
  `tests/look.winding.test.ts` holds it. So `insideOut()` is out of `src/world/bench.ts`: three close stills before
  and after, 0 pixels differ. "Check the lamp's highlight from a seat": it is seen from the seat on the built
  head at Sal's place (point 2 above). The other steps: not started.
  The lead asked at 11:07 AM whether one of the first owner's steps 3 and 5 to 9 needs no Blender, no bake and
  no reading of the manager's. NONE DOES: 3 (the clay's marks) and 7 (the smoke) are changes of the look read by
  eye; 5 waits on the table's and the hands' owners; 6 (the neon) is a bake; 8 names where to cut the cost "if it
  has to come down", and nobody has said so; 9 is the push rule. So none was done.
- Step 6, `npm run draws` is on main: I ran it (47 s, exit 0). At the player's turn the page drew 236 draws at the
  rough tier; the six moments give 202 to 236; the room's own parts are 16 of them (walls 1, floor 1, door 1,
  kegs 1, lamp 3, chain 1, fan 2, beads 1, neon 1, smoke 4). `src/world/bench/census.sh` still runs (9 s; 234
  draws at room.v1), but it gives nothing by part that `npm run draws` does not, and it puts a patch into
  `src/capture/gamescene.ts` for its run, which is not this folder's. The lead's word at 11:02 AM: they go. Both
  files are deleted and `src/world/README.md` names `npm run draws` in their place.

### The proof for step 3 (for an owner with Blender and the kept parts; NOT RUN by me)

What it asks: does the lamp's channel of a mix differ from the bake's only because the neon beside it changed?
One bake of the lamp's group (film, 481 s by the third owner's table) and two mixes (5 s each). From the repo's
root, on a clean tree, nothing else heavy running:

```
mkdir -p out/work/world/mixwhy
M=out/work/world/mixwhy; P=public/models/room/room.film.light
git show ffba554b:$P.png > $M/l8.png;  git show ffba554b:$P.json > $M/l8.json
cp $P.png $M/l9.png;  cp $P.json $M/l9.json
python3 pipeline/blender/room/same_light.py $M/l8.png $M/l9.png
cp $M/l8.png $P.png;  cp $M/l8.json $P.json
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light $P.png --light-groups lamp
cp $P.png $M/bake-on-8.png;  cp $P.json $M/bake-on-8.json
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- $P.png --set film
cp $P.png $M/mix-on-8.png
cp $M/l9.png $P.png;  cp $M/l9.json $P.json
.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- $P.png --set film
cp $P.png $M/mix-on-9.png
python3 pipeline/blender/room/same_light.py $M/bake-on-8.png $M/mix-on-8.png
python3 pipeline/blender/room/same_light.py $M/bake-on-8.png $M/mix-on-9.png
git checkout -- public/models/room/;  rm -rf pipeline/blender/room/__pycache__;  git status --short
```

How to read it. Line 5 (no Blender; I ran it): lamp 0 texels differ, neon 952,545, held in one only 1,214, in
reach 5,060 (4,044 with the lamp above 0). The first of the last two compares: the bake and a mix with the SAME
neon beside them. "lamp: 0 texels differ" says a mix does give the bake back when nothing beside it changed.
The second: the same bake against a mix with look 9's neon beside it. If the lamp's texels that differ are a
few thousand and the tool's last line puts them within reach of the changed texels, the cause is the one
STATED above. If the first compare is not 0, the cause is somewhere else (the parts kept on disk, or Blender's
writer), and this record's guess is wrong. If the second shows many texels far from the changed ones, the
0.999 `top` moved: compare `groups.lamp.top` in `$M/bake-on-8.json` with the top that the mix prints ("MIX film
{...}"). MEASURED today by reading the two json files: the lamp's record is the same at look 8 and at look 9
(`top` 0.687346, `mean` 0.066658, the `mix` keys equal to `config/look.json` `bake.lamp`), so `mix_light.py`
has no cause to stop with "that needs a new bake"; `heldShare` reads 0.4205 at look 8 and 0.4203 at look 9.
The last line puts the room's files back: `git status --short` must then print nothing under `public/`.

## The whole test run (`npx vitest run`, alone on the machine)

MEASURED on `adf7c048` (the pushed tip, a clean tree), started 10:45:27 AM, nothing else running: 0 failed, 1,424
passed, 22 skipped (1,446 tests; 128 files passed, 3 skipped), 430 s. After it I changed `src/world/bench.ts`
(`insideOut()` out), deleted `census.sh` and `census.patch`, added `same_light.py` (Python, no test reads it),
words and one JPEG, and merged main's bee133db (two files of the kit's records); then `tsc` and the look's 65
tests again.

Second whole run, MEASURED on `41b21360` (the pushed tip with all of that in it, a clean tree), started 11:07:24
AM, nothing else running: 0 failed, 1,424 passed, 22 skipped (1,446 tests; 128 files passed, 3 skipped), 409 s.
After it only this file's words changed, and main's 861cb5da was merged (three files of the kit's records:
`kit/CLOCK.json`, `kit/PROGRESS.md`, `kit/addenda/011-levelled-as-heard.md`); then `tsc` and the look's 65 tests
again, no third whole run.

## Commands, with their minutes (MEASURED on this machine unless said)

| Command | Time |
| --- | --- |
| `node src/world/bench/men.mjs --head out/work/sal-head.film.glb --trials pipeline/look/bench/m46/tries1.json --out out/work/world/m46` (13 tries, lamp on, three close film stills a try) | 460 s for 39 stills: 10 to 13 s a still after the page's load |
| the same with `--trials pipeline/look/bench/m46/built.json --lamp 1 --views close` (the game's own lights, three close stills) | 64 to 65 s |
| the same with `--views v1` (the seat's V1, 2720 x 1530, built heads) | 34 to 36 s a still; a run of one still 84 s, of two 169 s, of six 308 s |
| `--heads 0` (no head stood), `--standins 1` (today's page), `--lamp 1,0`, `--tier rough --head out/work/sal-head.rough.glb` | as above; the rough tier was not timed |
| `python3 src/world/bench/boxes.py table out/work/world/m46 on TRIAL ...` (also `read`, `box`, `draw`) | a few seconds |
| `python3 src/world/bench/sheet.py OUT.jpg --cols N STILL=words ...` | a few seconds |
| `bash pipeline/look/bench/m46/game.sh NAME` (V1 to V3 film stills, patches against the copies in `out/work/world/refs/`, then `cost.mjs`) | 2 min 40 s alone |
| `python3 pipeline/look/bench/m46/patches.py out/work/world/m46/game` (the patches of two names side by side) | a few seconds |
| `node src/world/bench/cost.mjs` | about 54 s (read from the clock of `game.sh merged`: 10:43:58 to 10:44:52 AM) |
| `npm run -s draws` | 47 s |
| `python3 pipeline/blender/room/same_light.py A.png B.png` (two light pictures, texel for texel; no Blender) | under 1 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/world tests/room` | 2.6 s (65 tests in 9 files) |
| `npx vitest run` (alone) | 409 and 430 s: 1,424 passed, 22 skipped, 0 failed, both times |

Before the stills: copy the approved pictures once (`mkdir -p out/work/world/refs; cp references/approved/V1.png
out/work/world/refs/` and so on) and hand tools only the copies. `tools/measure.mjs patches --key V1` opens the
approved file itself: use `--picture` with the copy. The two head files stay in `out/work/` (git ignores them).

## What differed from the brief or the hand-over, and faults of mine (said, not hidden)

- My first fetch and merge ran at the same moment in one step, so the merge took the main of before the fetch
  (1af50601). I merged again (c5438246). Two merge commits stand where one would do. Run `git fetch origin`, wait,
  then the merge as a command of its own.
- The "after" cost was first drawn with a small copy and a short script beside it (film 12.93 s). I drew it again
  alone (12.44 s) and kept both in the record.
- My tables said "0 pixels at 255" and meant the skin boxes. The eye boxes hold pixels at 255 (point 2 above). I
  found it at 10:57 AM, after the push, and told the lead at 10:58 AM. That mail carries "10:59 AM" at its head:
  the clock read 10:58.
- A still freezes its own copy of the site when it starts: I changed nothing in `src/` or `config/` while a stills
  job was starting (the third owner's lesson; it held).
- The third owner's minutes for "one try of a pair on built heads, about 5 minutes" (STATED there): MEASURED here,
  one close film still takes 10 to 13 s after the load, so a try with lamp on and off (six stills) is about 66 s
  (STATED from those seconds), and 13 tries with the lamp on took 460 s in one run, because a run loads the page
  once.

## Next steps for a fresh owner, in order

1. Wait for the manager's words through the lead on three things, and change no number before them: the line no
   try holds (point 1), the eyes with the lamp off (point 5), the spot at 255 in the eyes (point 2). If he lets
   the wide light's place move, the try is ready: `"wide": { "strength": 3, "decay": 0, "up": 0.5 }` in a trials
   file for `men.mjs`; in the game it is a new number beside `lightGroups.lamp.wide` and one line in
   `src/world/lights.ts` where the wide light takes the lamp's place, with a test.
2. When the men are built (bodies, arms, hands): the same boxes and V1 to V3 again with the real men
   (`men.mjs --standins 1` draws the page as it is), and kit/03's shadow check again with a body. If a shadow of
   a man is still not there, the cost of a second live shadow on each tier first, as numbers to the lead (M46).
3. The third owner's steps 2 to 4, with Blender on the machine: run "The proof for step 3" above (its one bake
   also leaves the kept parts on the machine) before any mix is kept; then the looks by the lead's word (2 of 12
   left; my first would be the kegs' steel colour, the reason is above).
4. The first owner's steps 3 and 5 to 9 (below, as written).
5. Before every push: `git fetch origin`; then `git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity
   <noreply@perplexity.ai>" origin/main` as a command of its own; `npx tsc --noEmit`; `npx vitest run tests/world
   tests/room`; `git status --short references/approved` prints nothing; read `git log -1`; then the push as a
   command of its own.

## Last words

Written 11:14 AM. The last commit of this part is the one that holds this file: `git log -1 --format=%h --
src/world/HANDOVER.md`. Its mail to the lead says the commit, the whole test count and what is not done. The work
files of this part (`out/work/world/m46/`, `out/work/world/eye/`, `out/work/world/mixwhy/`, the logs) are local
and go with this machine; every still that a table rests on has its sheet in `pipeline/look/bench/m46/`, and
every still can be drawn again with the commands above and the lead's two head files.

---

# (third owner) src/world and the room's light: hand-over from the third builder of the look

Written 9:47 AM, last words 9:55 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` ("Looks 7 and 8",
"Look 9"), `pipeline/blender/room/README.md` and `pipeline/look/bench/MEN-LIGHT.md` first. Nothing here has been
judged: every line says what was MEASURED, what is STATED, and what is UNKNOWN. The second owner's hand-over (8:08 AM)
and the first owner's (6:26 AM) are kept below this one, as written.

## The next owner's FIRST job: M46, the men's light

The manager's word came at 9:28 AM (M46; whole in `kit/PROGRESS.md` on main c503bc4f under "Calls by the manager":
`grep -n '^- M46 and M47' kit/PROGRESS.md`). In short: yes to change 1 (a live wide light at the bulb for what
moves, dimming and going out with the lamp, WITHOUT a shadow) and to change 2 (the bounce from below lowered); no to
change 3 (the fill times 4 or 7); the amounts are set on a built head from the seat, not on the stand-ins and not by
V1's mean; the numbers go in by the lead's word. I did NOT start building it (the lead's word of 9:35 AM). What a
fresh owner needs, so that nothing is found twice:

(a) THE KEYS AND THE LINES.

- Change 2, the bounce: `config/look.json` `lightGroups.lamp.bounce.strength` (4.0 today, line 23). Nothing in
  `src/world/lights.ts` changes for it: `liveStrengths` in `src/world/look.ts` (lines 52 to 57) makes
  `bounce = level of the lamp x baked 2.4 x bounce.strength`, and `lights.ts` line 63 sets it each frame. The bench
  tried it times 0.5 (strength 2.0) and times 0.25 (strength 1.0).
- Change 1, the wide light: a NEW key is needed, for example `lightGroups.lamp.wide` = { strength, angleDegrees,
  softness } (no such key today). In `src/world/lights.ts`: the lights are built at lines 26 to 43 (the lamp's
  `SpotLight` line 26, its shadow line 28, the fill line 39, the bounce's `HemisphereLight` line 41, `group.add`
  line 43) and set each frame at lines 59 to 63; the interface `WorldLights` is at lines 15 to 20. The wide light
  is a second `SpotLight` at the bulb, added at line 43, with `castShadow = false`, its strength set beside line 59
  as `level of the lamp x wide.strength` (a new field of `liveStrengths`), and its place kept on the lamp's (the
  lamp swings).
- NOT to be raised: `lightGroups.fill.live` (1.5). M46 (3) says no to the fill times 4.
- What the bench did in their place (`src/world/bench/trial.mjs`, on the page only, gone when the page closes):
  it copies the lamp's own light and names the copy `bench.trial.wide`: angle 89 degrees, softness (penumbra) 0.1,
  decay 0 and distance 0 (it does not fall with distance), `castShadow` false, strength = `wide.strength` x the
  lamp's strength now / (2.4 x 3.98), and it follows the lamp's place before each drawing. `"bounce": 0.25` and
  `"fill": 4` multiply the colours of `world.light.lamp-bounce` and `world.light.fill`. The trial is JSON:
  `--trial '{"wide":{"strength":0.764},"bounce":0.25}'`.
- M46 (2) says more than 1.528 may be needed: the trial's wide light has decay 0 and the strength of the bake's
  wide light 2.5 m away (0.5 x 2.4 x 3.98 / 2.5^2 = 0.764), and a face sits about 0.9 m from the bulb (a plain
  bulb at that weight would give 0.5 x 2.4 x 3.98 / 0.9^2 = 5.9 there: arithmetic, not tried).
- MEASURED (`rg -ln "world/lights|world/look|config/look" tests/` prints nothing): no test reads
  `config/look.json`'s live strengths or `lights.ts` today. `tests/room.light.test.ts` holds the names of the three
  baked groups (lamp, neon, fill): the wide light is live, not a baked group, so it must not be added to that
  list. A new test `tests/world.lights.test.ts` for the new key (no shadow; out when the lamp's level is 0) is the
  next owner's to write.

(b) A BUILT HEAD AT EACH MAN'S PLACE: NOT TRIED, and what is missing.

- The lead's answer (9:50 AM): no built head is in the repo (B91: the head files are not committed; the page draws
  the stand-in puppet). The next owner gets the film and rough `.glb` of 5700592e from the head's builder through
  the lead, with the origin, the axis and the height, and builds `addHead(bytes, at, turnY)` in
  `src/world/bench.ts` with the switch in `still.mjs`, as proposed below.

- MEASURED at 9:40 AM: no built head is in the repo. `git ls-tree -r origin/main` (c503bc4f) has under
  `public/models/` only `room/` and `test/` (`test-head.film.glb`, `test-head.rough.glb`: Phase 0's test head, not
  Sal). 5700592e changes one file (`pipeline/blender/look/HANDOVER.md`); no `.glb` of a head is on
  `agent/blender-look`, `agent/blender-sal`, `agent/faces` or `join/29`. `pipeline/blender/look/README.md` line 5:
  "No built head is in the repo yet"; it is built from text into `out/work/look/<template id>/sal-head.film.glb`
  by `pipeline/blender/look/rebuild_all.sh --not=AB` (STATED there: about 6 minutes on 4 cores, after
  `fetch_templates.sh`). `out/work/look/` is not on my machine. So one try was more than ten minutes (and the whole
  test run was on the machine): not tried.
- What works today: `node src/world/bench/still.mjs --bench ball,head,cloths --head FILE.glb ...` hands the file's
  bytes to `window.vrPokerWorld.bench.addHead` (`src/world/bench.ts` line 64). It puts the look's clay on the head
  and the look's eye on the eyeballs and stands the head at the BENCH's place (`config/look.json` `bench.at` =
  0, 1.12, -0.6: under the lamp, in front of Sal), not at a man's place.
- What is missing: (1) the head's file on the machine (build it, or the lead names where 5700592e's built files
  are); (2) a place and a turn for the head. Smallest change, all in the look's folders: `addHead(bytes, at,
  turnY)` in `src/world/bench.ts` that sets `gltf.scene.position` and `rotation.y` (the bench's group sits at
  `bench.at`, so take that off), and a switch `--heads-at men` in `still.mjs` that calls it three times. The
  places are found on the page as `heads.mjs` does (lines 59 to 86: the middle of each mesh whose
  `userData.standIn` is `sal.head`, `vince.head`, `donnie.head`). MEASURED there: Sal 0.00, 1.29, -0.88; Vince
  -0.86, 1.35, 0.01; Donnie 0.84, 1.29, -0.01. Each head is turned to face the table's middle (0, y, 0). Then hide
  the stand-ins' heads with the trial's `"hide"` (it takes the start of a name: check the stand-ins' head names on
  the page first; `"hide":["sal","vince","donnie"]` hides the whole men).
  UNKNOWN: where the head file's own origin is (neck or middle) and its size against the stand-in: read
  `record.json` beside the built file before placing it.
- The still from the seat: `--view room.v1` (the player's eyes at 0, 1.2, 0.9), film, 2720 by 1530; and one close
  still a head with the free camera, on the line from the seat: `--place 0,1.2,0.9 --aim X,Y,Z --fov 12`.

(c) THE BOXES, and the tool.

- In the repo: `tools/lib/measures.mjs` (the arithmetic of the patches: mean in linear light, then L* a* b*).
  `src/world/bench/heads.mjs` reads a ball's disc and its upper and lower halves the same way; it knows balls, not
  faces.
- Local, NOT in the repo (`out/work/world/look.py`, written to the same arithmetic in Python: STATED): `mean_lin(im, x, y, w, h)` gives the mean of a box in linear light and `lab()` its L* a* b*; boxes are
  shares of the still (0 to 1), as in `out/work/world/men.py` (the stand-ins' heads) and `named3.py` (floor, keg,
  wood). A fresh owner writes the same in twenty lines: sRGB to linear, mean over the box, to L* a* b*.
- How I would read a face: make the close still of each head (above), so that a box is at least 40 pixels a side.
  Five boxes on each: the forehead (middle, above the brows); the cheek toward the lamp (each man faces the table's
  middle, so the bulb is in front of him and about 20 degrees above level: take the cheek the still shows, and say
  which); under the brow (the eye socket on the lamp's
  side); under the nose; under the chin (the neck's top). Read each as L* a* b*. The same five boxes on the copies
  `out/work/world/refs/V1.png` and `F1.png` (copies of the approved pictures; never the files in
  `references/approved/`), and one box of the wall behind each man in the same still.
- M46's lines to hold, each a number: lit boxes above the wall behind him and against the copies' same boxes;
  shadow boxes below the lit boxes and above black (say the L* of each); nothing on the skin clips (count the
  pixels at 255 in any channel inside the skin boxes; say the count); lamp off: head below the wall behind it, the
  pink edge the lightest box, the eyes found (a box on each eye against the socket round it).
- The manager's own reads of V1's copy (STATED in M46): foreheads L* 66.5 (Vince) and 74.4 (Sal), the cheek toward
  the lamp 52.1 to 57.6, the wall behind the men 44.6 to 46.0; lit skin a* +21 to +33, b* +24 to +35.
- M46 (5): when the table's things answer light, read V1's r3c2 to r3c4 with the wide light on and off (today
  73.1, 65.9, 62.0, unchanged by the trial).

(d) THE MINUTES OF ONE TRY (MEASURED on this machine unless said).

- One film still alone, 2720 by 1530: 30 s. Two at once: 53 to 73 s for both. Lamp on and lamp off of V1: about
  1 min. Three close stills of the heads, lamp on and off: about 3 min (STATED: six stills, two at a time).
- The boxes with `look.py`: about 10 s. `heads.mjs` on balls: film 149 to 153 s, rough 8 to 28 s.
- V1, V2, V3 with patches (`stills.sh`): 108 to 111 s. The cost of a row at the rough tier: STATED 10 to 15 s a
  still. Building the head once: STATED about 6 min by its README. `tsc` 10 s; the look's tests 2.3 to 5 s.
- So one try of a pair of numbers on built heads, lamp on and off, with its boxes: about 5 minutes once the head
  stands.

(e) THE BENCH'S NUMBERS IN ONE PLACE (MEASURED; film; L* of a grey ball at each man's head place from the player's
side, with (upper half, lower half); "clay" is the look's skin-like ball; whole table and the stills are in
`pipeline/look/bench/MEN-LIGHT.md`).

| trial | Sal | Vince | Donnie | clay Sal / Vince / Donnie |
| --- | --- | --- | --- | --- |
| base (today) | 38.2 (32, 43) | 34.1 (30, 38) | 39.3 (34, 44) | 48.5 / 44.1 / 49.1 |
| base, lamp off | 1.3 | 2.1 | 1.2 | |
| bounce x0.5 alone | 27.4 | 21.2 | 28.8 | |
| bounce x0.25 alone | 20.6 | 12.8 | 22.6 | |
| wide 0.764 alone | 46.3 (43, 49) | 40.5 (39, 42) | 44.8 (42, 47) | 57.3 / 51.2 / 54.8 |
| wide 0.764 + bounce x0.5 | 37.9 (36, 40) | 30.1 (30, 30) | 36.1 (35, 38) | 49.2 / 40.4 / 46.0 |
| wide 0.764 + bounce x0.25 (M46's two changes) | 32.8 (32, 34) | 23.9 (25, 23) | 31.2 (30, 32) | 44.1 / 33.7 / 40.9 |
| wide 0.764 + bounce x0.25 + fill x4 | 38.3 (39, 38) | 30.4 (33, 27) | 36.5 (38, 35) | 49.9 / 40.9 / 46.7 |
| wide 1.528 + bounce x0.25 + fill x4 | 46.6 (49, 44) | 37.7 (42, 33) | 42.6 (45, 40) | 58.3 / 48.5 / 52.7 |

Worse first: with M46's two changes alone at the bench's amounts (no fill) every ball is DARKER than today (Vince
34.1 -> 23.9) and the upper half does not lead on Sal or Donnie (32, 34 and 30, 32): the wide light must be
stronger than 0.764 with the fill left alone. No row without the fill times 4 was made at 1.528 or above: that is
the first try to make.

V1 with the stand-in heads, L* (upper, lower): base Vince 37.5, 49.4; Sal 40.5, 59.4; Donnie 39.6, 47.1. Together
(0.764, x0.25, fill x4): 42.6, 34.4; 50.6, 53.4; 46.0, 30.0. Wide doubled: 50.8, 37.2; 60.1, 57.7; 54.2, 31.3.
V1's mean 14.679 -> 15.300 -> 15.729 (M46: the rise is r1c1 and r1c5, which the heads fill). Pixels of V1 that
differ from the base: 1,778,353 (together), 1,798,297 (doubled), lamp off 1,191,238 (that is the fill times 4,
which M46 refuses). The copies' faces, L* of my three boxes: V1 Vince 69.9 / 65.6 / 24.9, Sal 76.0 / 41.2 / 37.5,
Donnie 64.3 / 52.3 / 23.2; F1 76.3 / 49.5 / 55.0. Cost at the rough tier, 1280 by 720: 447 to 493 ms on every row,
the machine's own spread about 45 ms, so no row's cost could be told apart; one live shadow more adds 6 draws,
72,576 triangles and 2 textures a sample (M46 (4): no shadow on the wide light). The bulb sits 0.26 to 0.33 m above
head height and about 0.85 m to the side (STATED from the layout), so its light reaches a head about 20 degrees
above level: the wide light alone comes from the front more than from above, at any strength.

## What is pushed

Branch `agent/world`. The last commit is the one that carries this file. Before it, in order:

- `ffba554b` LOOK 8: `config/look.json` `bake.lamp.sides` = left 0.0, right 0.78, power 4, leftPower 1.0 (new key;
  `bake_light.py` reads it for the left wall alone). Both sets' light pictures. The bench: `src/world/bench/heads.mjs`
  (a grey and a skin-like ball at each man's head), `trial.mjs` (a light tried on the page), `still.mjs --trial`;
  `src/world/index.ts` `showLights` (the page hands its lights to the bench; changes no light).
- `eb1b91f0` B129: `pipeline/look/bench/MEN-LIGHT.md` and seven JPEGs, at the lead's word of 9:01 AM (that folder
  is outside the look's folders; the lead named the path).
- `1ff018e7` ITEM 2: the room's still shapes joined by material in `src/scenes/room/shapes.ts`; the test
  `tests/room.light.test.ts` reads the joined names and holds three things more (the lead read it: it stands).
- `36d4f373` LOOK 9 (kept by B144): the neon's group baked again in both sets; `trial.mjs` takes `"hide"`.
- `c22942d6` a mend: the light map's record names its groups lamp, neon, fill again (see "Faults of mine").
- Merges of `origin/main` before each push (the last at 2d3cd43a) and one of `origin/agent/world` (a544d1db, the
  second owner's last line).
- No paid service, no credential, nothing bought. `references/approved` untouched (`git status --short
  references/approved` printed nothing before every commit).

## What is not pushed, or not done

- LOOK 10 (the pass line by a mix: wide 0.53, back 0.45) was drawn and counted and NOT KEPT: every mean rose (below).
- A bench try of the floor's colours: numbers below. Not pushed. The lead's word (9:50 AM): not kept and not a
  look; no for now: V3 does not pay for V2 without a still that shows why.
- Nothing of the men's light is in `config/look.json`'s live groups or `src/world/lights.ts`. The manager's word
  (M46) came at 9:28 AM; building it is the next owner's first job (below), at the lead's word.
- NOT DONE of the order of work: V2's floor, the keg's band and rims, the wood's colour (item 3: numbers and keys
  below); item 5, the first owner's steps 3 to 9 (the clay's fine marks on Sal's head, the eye, the neon's width,
  the smoke, the rough tier's cost): not started; their words stand below as written.
- `npm run draws` is not on main (no such script at 2d3cd43a), so `src/world/bench/census.sh` stays.
- `out/work/` is local only: stills, sheets, helper scripts, the kept parts of the bake.

## Looks of round 6: 10 of 12 used

All MEASURED: film tier, 2720 by 1530, frame 33 of hand.before-draw, seed 1987; mean distance of 15 patches to the
copy of the approved picture (lower is nearer).

| look | what | V1 | V2 | V3 |
| --- | --- | --- | --- | --- |
| 6 (second owner) | `sides` left 0.55 | 18.777 | 16.385 | 24.298 |
| 7 | left 0.1, leftPower 1.5 | 18.293 | 16.363 | 21.576 |
| 8 | left 0.0, leftPower 1.0 | 18.012 | 16.355 | 20.573 |
| 8, on the tree with join 27 | the same room; the stand-in men answer light | 14.679 | 15.294 | 19.132 |
| 9 (kept, B144) | the neon's group baked again | 14.686 | 15.333 | 18.859 |
| 10 (NOT KEPT) | mix wide 0.53, back 0.45 | 14.724 | 15.415 | 18.878 |
| bench try (not pushed) | floor `#77564c` / `#352522`, no new bake | 14.686 | 14.814 | 19.176 |

From look 8's fourth row on, the frames are made on the tree with join 27 in it. Compare only within the same tree.

Item 1, V3 with the lamp off (MEASURED, V3's left wall, L* of r1c1/r1c2/r1c3): the picture 36.2/38.8/38.0; look 6
56.1/57.1/59.0; lamp off 19.4/22.3/24.4; the fill alone 16.0/18.6/19.7; the wide light's weight at 0 (a test, not a
look) 22.6/26.0/35.0. So the lamp's baked group, and in it the wide light, held that wall up. Look 8 reads
40.7/39.4/40.5, look 9 40.2/38.9/39.9.

Worse numbers, said first each time:

- Look 8 against look 6: V3 r1c5 L* 29.6 -> 21.5 (picture 44.8); V1 r2c1 31.6 -> 29.7 (41.5); V1's crop of the wall
  beside the door 0.254 -> 0.252 (copy 0.272); the back wall's top strip 0.078 -> 0.075 (copy 0.080).
- Look 9 against look 8: V2 15.294 -> 15.333 (r1c1 33.3 -> 33.6); V1 14.679 -> 14.686 (r2c2 12.1 -> 12.3); the wall
  beside the door 0.252 -> 0.251.
- Look 10 against look 9: all three means rose; the pass line 3.367 -> 3.523 (copy 3.382); wall upper right 0.121
  -> 0.126 (copy 0.097); top strip 0.075 -> 0.074. Only the wall beside the door came nearer (0.251 -> 0.261). The
  forecast was made at look 6, when the line read 3.28; looks 7 to 9 had already brought it to 3.367.
- The bench try of the floor: V3 18.859 -> 19.176 (V3 pays for V2: that needs the lead's word).

The four crops of V1 at look 9 (linear light; copy | frame): wall beside the door 0.272 | 0.251; back wall, top
strip 0.080 | 0.075; wall upper right 0.097 | 0.121; the door's pink 0.134 | 0.136; the pass line 3.382 | 3.367.

Still far at look 9 on V3 (L* frame | picture): r3c1 distance 40.8; r2c1 44.8 | 18.0 (distance 29.5). SEEN: the
stand-in man's head and coat stand in front of V3's r1c4 to r2c5 and Vince's and Donnie's heads fill V1's r1c1 and
r1c5: those patches measure the men, not the room.

One thing MEASURED, cause UNKNOWN: a mix at the same weights (`mix_light.py`, wide 0.5, back 0.5) from the kept
parts does not give the bake's own picture back: 7,450 of 4,194,304 texels of the lamp's channel differ (worst 22
of 255; the record's mean 0.066658 from the bake, 0.066755 from the mix). So a look made by a mix carries that with
it. Find the cause before the next mix is kept (first place to look: `finish` spreads the held texels over all
groups; a bake of one group and a mix may hold different texels).

## Item 2, the room's draws

MEASURED: film stills of V1, V2 and V3 before and after the join: 0 of 4,161,600 pixels differ on each.
`census.sh` at the rough tier: 645 draws a sample before, 638 after; 55,291 triangles both times. The twelve still
objects of the room's file: 12 draws before, 5 after (wood: door, crates, shelf; plain: fan, sign, dartboard,
radio, phone, calendar; walls, floor and kegs alone). The joined mesh hangs under the part of its first object, so
the census gives 0 draws to the parts joined into it; a thing that hides one of those parts alone would no longer
hide it (SEEN in the code: nothing does today).

## The men's light (B129): on the bench only

Everything is in `pipeline/look/bench/MEN-LIGHT.md` (the tables, the cost, six V1 stills, worse numbers first). In
short, MEASURED: a grey ball at head height reads L* 34 to 39 with all lights and 1 to 2 with the lamp off; the
lower half is lighter than the upper. Wide 0.764 + bounce x0.25 + fill x4 is the first set where the upper half
leads on the player's side of all three; it raises V1's mean 14.679 -> 15.300. The cost in milliseconds could not
be told from the machine's own spread; one shadow adds 6 draws, 72,576 triangles and 2 textures a sample. The
manager's word came at 9:28 AM (M46: see the first job above). Nothing of it is in the live groups or `lights.ts`
yet: the lead's word of 9:35 AM was not to start building it.

## The band's two ends (Review stop 1's card), at look 9, men, table and hands off

Local: `out/work/world/bandend9.right.png/.jpg`, `bandend9.left.png/.jpg` (sent to the lead at 9:27 AM). Made with
`node src/world/bench/still.mjs --view room.v1 --format 2720x1530 --tier film --trial '{"hide":["sal","vince","donnie","table","hand"]}' --place 0.9,1.75,0.9 --aim 2.5,0.95,-0.9 --out ...`
(right) and `--place -0.5,2.3,0.3 --aim -1.3,0.6,-0.2` (left). No scratch camera in `views.ts` is needed any more.
SEEN: right: the band runs along the back wall under the phone to the corner and the right wall is plain from the
corner on. Left: the wall is lightest under the shelf; no sharp band's edge shows on the left wall in that still;
the table's round shadow stays on the floor (it is in the bake). `"hide"` with "table" also hides the side table.

## For the next owner: V2's floor, the keg, the wood (not done; what I measured)

Boxes set by eye on the copies and on frames with the men off (`out/work/world/named3.py NAME`; frames
`out/work/world/l9off.v1.png`, `l9off.v2.png`). MEASURED at look 9, L* a b, copy | frame:

| thing | copy | frame | distance |
| --- | --- | --- | --- |
| V2 floor | 27.6, 18.3, 13.1 | 18.4, 13.7, 19.3 | 12.0 |
| V2 wood, a crate | 27.2, 16.2, 17.9 | 24.3, 17.7, 25.1 | 7.9 |
| V1 wood, a crate by the left wall | 26.6, 20.3, 18.8 | 9.2, 12.0, 11.8 | 20.5 |
| V2 keg, plain steel | 34.0, 11.0, 10.6 | 32.3, 4.0, 13.2 | 7.7 |
| V1 keg, plain steel | 49.4, 15.8, 12.8 | 41.5, 3.9, 14.7 | 14.4 |
| V2 keg, the yellow band (copy only) | 27.8, 12.1, 29.3 | no band in the frame | |

- V2's FLOOR. File and key: `config/look.json`, `materials.floor.colourA` (`#5e4636`) and `colourB` (`#2a1e18`).
  Two tries on the bench, the men off, no new bake: `#8d6452` / `#402c26` gave the floor box L 35.2, a 21.7, b 27.4
  (distance 16.5: too light, too yellow); `#77564c` / `#352522` gave L 27.5, a 18.9, b 21.2 (distance 8.1; b is
  still 8 too yellow: more blue in both colours is the next try). With the men on, that second try reads V1 14.686
  (the same), V2 14.814 (from 15.333), V3 19.176 (from 18.859: worse; V3's lower patches see the floor and their
  picture is dark there). Sheets: `out/work/world/sheet.floortry2m.v1/v2/v3.jpg`. A try costs 30 s for one film
  still alone, about 2 min for the three views with patches (`stills.sh`). To KEEP a floor colour the lamp's group
  must be baked again in both sets (the floor's grey is read from the material for what comes back off it:
  `bake.lamp.greys`), 8 min film and 9 min rough, and V3's rise needs the lead's word first.
  V2's patch r3c5 (distance 26.2) is not the floor: the picture has the side table's top there.
- THE KEG'S BAND AND RIMS. The frame's kegs are plain grey (a 4 where the copies read 11 to 16: the steel is short
  of red) with no yellow band and no bright rims. Files and keys: the colour is `config/look.json`
  `materials.steel.colourA` / `colourB` (a 30 s try); the band and rims are not in the look at all: either a
  `band` step in `materials.steel.layer.steps` drawn by `src/world/` (the plaster's band in `materials.ts` and
  `look.ts` is the pattern to follow; needs the keg's UVs to run round it: check `build_kegs` in
  `pipeline/blender/room/build_room.py`), or rims marked in the shape (`build_kegs`, then both sets built again
  with a full bake, about 17 min). STATED: I did not read `build_kegs`; which road is shorter is UNKNOWN.
- THE WOOD'S COLOUR. File and key: `materials.wood.colourA` (`#a57a58`) and `colourB` (`#3a2418`). V2's crate is
  7 too yellow in b (25.1 against 17.9) and near in L; V1's crate by the left wall is dark (L 9.2 against 26.6)
  because look 8 took the wide light off that wall, so that one is the light's, not the colour's. A try is 30 s a
  still; keeping it needs the lamp's bake again (wood is in `greys` for the door, crates and shelf).

## The whole test run (`npx vitest run`, alone on the machine)

MEASURED on `c22942d6` (the pushed tip; a clean tree), twice. A worse number first:

- First run, started 9:32 AM: 1 FAILED, 1,389 passed, 14 skipped (1,404 tests; 123 files passed, 1 failed, 2
  skipped), 411 s. The one that failed is not the look's: `tests/sound.ship.test.ts`, "a row of several pieces: one
  cut a piece, named <row>.piece<N>.wav ...", "Test timed out in 5000ms" (it took 5,206 ms). Run alone straight
  after, that file gave 16 of 16 passed and that test took 2,940 ms. While the first run went I read files and ran
  `git` and `rg` beside it (no bake, no still).
- Second run, started 9:40 AM, nothing else running: 0 failed, 1,390 passed, 14 skipped (124 files passed, 2
  skipped), 399 s.
- So that test's time sits near its own limit of 5 s on this machine when the whole run is going: it is the sound
  owner's to look at. I changed nothing for it.
- Third run, started 9:47 AM on the merged tip `31b51d7a` (main c503bc4f in it), nothing else running: 0 failed,
  1,390 passed, 14 skipped (124 files passed, 2 skipped), 397 s. After it only this file's words changed, and main's
  3fdfcb2c was merged (two files of the kit's records: `kit/CLOCK.json`, `kit/PROGRESS.md`); then `tsc` and the
  look's 56 tests again, no whole run.
- The lead passed the test near its limit on to the sound files' owner (9:50 AM).

## Commands, with their minutes (MEASURED on this machine, 4 cores, software drawing)

| Command | Time |
| --- | --- |
| the lamp's group, all four parts: `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light public/models/room/room.film.light.png --light-groups lamp` | film 481 s (stills beside it); rough (`--set rough`, `room.rough.*`) 524 s |
| the same with `--lamp-lights wide` | film 230 s |
| the same with `--light-groups neon` | film 248 s; rough 328 s (stills beside it) |
| `mix_light.py -- public/models/room/room.film.light.png --set film` | 5 s a set |
| `out/work/world/stills.sh NAME` (V1, V2, V3 film, then patches) | 108 to 111 s alone; 250 s beside a bake |
| one film still alone (`tools/still.mjs` or `src/world/bench/still.mjs`) | 30 s; two at a time 53 to 73 s for both |
| `python3 out/work/world/look.py sheet NAME BEFORE "TITLE"` (three sheets, PNG and 1568-wide JPEG), `patches`, `crops`, `diff A B` | about 10 s |
| `node src/world/bench/heads.mjs --tier film --balls grey,clay --states all,lampOff [--trial JSON]` | film 149 to 153 s; rough 8 to 28 s |
| the cost of a trial: `still.mjs --tier rough --format 1280x720 --timing 1 --bench ball,head,cloths [--trial JSON]` | STATED: about 10 to 15 s a still (not timed on its own) |
| `src/world/bench/census.sh` | 7 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.3 to 5 s (56 tests in 7 files) |
| `npx vitest run` (alone) | 399 to 411 s. Second run 9:40 AM MT on c22942d6: 1,390 passed, 14 skipped, 0 failed. First run 9:32 AM: 1 failed (a 5 s time limit in tests/sound.ship.test.ts), 1,389 passed, 14 skipped |

After every bake delete `pipeline/blender/room/__pycache__/` (Blender writes it; it is not for the repo). Run
`npx vitest run tests/room tests/world` after every bake and before every commit, not only before the push. At most
two render processes at a time (a bake is one). A still freezes its own copy of the site when it starts: do not
change `src/` or `config/` while stills are starting. `/usr/bin/time` is not on this machine (`date +%s`).
The kept parts of the bake are local (`out/work/room-bake/`): on a fresh machine bake all four parts once before a
mix or a wide-only bake.

Kept files on the third owner's machine (local, `out/work/world/`): look 8's whole light pictures
`l8.room.film.light.png/.json`, `l8.room.rough.light.png/.json` (in git they are the files at fed97ec6; B144 asks
that look 8's neon channel be kept until this hand-over); look 7's `l7.room.film.light.png/.json`; look 9's
`l9.room.film.light.png/.json`; stills `l6.*`, `l7.*`, `l8.*` (before join 27), `l8j.*`, `l8m.*`, `l9.*`, `l10.*`,
`floortry2m.*`; sheets `sheet.*`; `men/` (the six V1 stills of B129); `try/` (the balls' reads).

## Faults of mine (said, not hidden)

- I pushed `edeaad71` at 9:24 AM with one of my 56 tests failing (`tests/room.light.test.ts`, the order of the
  record's groups after a bake of the neon alone). I had committed look 9 without running my tests after the bake,
  and my push line did not stop on the failure. Mended in `c22942d6` two minutes later; the test was not touched.
- Look 8's commit message carries two of its four worse numbers; all four are in `src/world/README.md`.
- Heartbeat 3 was four minutes late (stills beside a bake).

## Next steps for a fresh owner, in order

1. M46, the men's light: the first job above. Build the head, stand it at each man's place, then the wide light
   and the lower bounce by the lead's numbers; boxes on built heads, lamp on and off; V1, V2, V3 sheets, a worse
   number first; the cost table on each tier before any second shadow.
2. Two looks are left of 12 in round 6. Candidates, each with its cost above: V2's floor (V3 pays: the lead's word
   first; then the lamp's bake in both sets); the keg's steel colour; the wood's yellow.
3. Find why a mix does not give the bake's picture back (above) before any look is made by a mix.
4. V1's wall upper right reads 0.121 against the copy's 0.097, the wall beside the door 0.251 against 0.272, the top
   strip 0.075 against 0.080. A mix moves the first two together (look 10 showed it), so the upper right needs its
   own means: `sides.right` reaches the right wall, not the back wall's right end. UNKNOWN which key; a test of
   small planes round the light (the second owner's way, README) says it.
5. The first owner's steps 3 to 9, in their order (below, as written). Join 27 is on main, so the clay's fine marks
   on Sal's head can be looked at as built from main.
6. When `npm run draws` is on main, use it and tell the lead whether `census.sh` may go.

---

# (second owner) src/world and the room's light: hand-over from the second builder of the look

Written 8:08 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` ("Round 6") and
`pipeline/blender/room/README.md` ("The lamp's group in parts") first. Nothing here has been judged: every line says
what was MEASURED, what is STATED, and what is UNKNOWN. The first owner's hand-over (6:26 AM) is kept below this one.

## What is pushed

Branch `agent/world`, last commit: the one that carries this file. Before it: `b17fec1` (look 6 and the merge of `origin/main` c31e17d), and before that `2828c3d`.

- `pipeline/blender/room/bake_light.py`: the lamp's group is baked as four parts (the cone straight on a surface, the
  wide light straight on a surface, what comes back from each) and mixed by `bake.lamp` of `config/look.json`. The
  wide light is a point at the bulb: full to 4 degrees above level, gone by 24, the same strength at every distance
  (`evenAtM` 2.5), weaker towards the side walls (`sides`). A sheet across the doorway stops 0.9 of the lamp
  (`doorCover`). The shade throws no shadow of the lamp; the pull chain throws none of the wide light.
- `pipeline/blender/room/mix_light.py`: a new mix from the kept parts in 5.2 s. `build_room.py`: `--light-groups lamp`,
  `--lamp-lights wide`. `room.layout.json`. The README.
- `config/look.json`: `lightGroups.lamp.baked` 2.4; `bake.lamp`; `materials.plaster`: `colourA` `#cbad9c`, `bandY` 1.05,
  `bandColour` `#938182`, `bandOff`, `bandOffLeft`.
- `src/world/materials.ts`, `src/world/look.ts` (the band's two ends), `src/scenes/room/layout.ts` (`bulbAboveRim` 0.08).
- `src/world/bench/cost.mjs`: the frame's cost as one command.
- `public/models/room/room.{film,rough}.{glb,light.png,light.json}`.
- No file from anyone else was added. No paid service, no credential, nothing bought.

## What is not pushed, or not done

- `out/work/` is local only, by the rules: the stills, sheets, kept parts of the bake and helper scripts named below.
- Steps 3 to 9 of the first owner's hand-over are NOT done: the clay's fine marks on Sal's head, the eye, the neon's
  width, the smoke, the rough tier's cost in the layer reads. Not started. Their words stand below as written.
- The neon's group was not baked again. It is 233 s at film (the record's own number).
- The men, hands and table do not wear the look (not my folders; kit/REQUESTS.md row 5, the first owner's).

## Measured in round 6 (all MEASURED unless said)

Film tier, 2720x1530, frame 33 of `hand.before-draw`, seed 1987. Looks used: 6 of 12 for the room in round 6.

The pass line (wall beside the door over the back wall's top strip, first seat): V1's copy 3.39; before (8cbfbbd) 0.91;
look 5: 3.27; look 6: 3.28.

| Crop of V1 (linear light) | V1's copy | before (8cbfbbd) | look 5 | look 6 |
| --- | --- | --- | --- | --- |
| wall beside the door | 0.272 | 0.116 | 0.262 | 0.255 |
| back wall, top strip (the request's "ceiling") | 0.080 | 0.128 | 0.080 | 0.078 |
| wall upper right | 0.097 | 0.065 | 0.136 | 0.123 |
| the door's pink | 0.134 | 0.174 | 0.130 | 0.130 |

| Patch mean | before (8cbfbbd) | bake1 | mix2 | mix3 | look 5 | look 6 |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | 18.473 | 22.043 | 20.781 | 19.495 | 18.862 | 18.777 |
| V2 | 20.638 | 16.958 | 17.126 | 16.694 | 16.785 | 16.385 |
| V3 | 19.559 | 27.904 | 24.990 | 21.266 | 25.197 | 24.298 |

Look 6 is road (a) of the lead: `bake.lamp.sides` left 0.55, right 0.78 (the wide light weaker towards the side
walls), and the pull chain's shadow out of the wide light's parts (SEEN: the dotted line up the left wall is in
`bandend.left.over.png` of look 5 and not in `bandend6.left.png` of look 6). The lamp's baked light, MEASURED on the
kept parts, look 5 -> look 6: left wall 1.5 m up at z 0.56 0.2214 -> 0.1585, at z -0.6 0.1011 -> 0.0703; right wall
1.4 m up at z 0.65 0.2203 -> 0.1811; the wall beside the door 0.1836 -> 0.1777. The frames against the pictures at
look 6: V1 7.0 L* lighter, V2 1.4 L* lighter, V3 14.5 L* lighter. V3's largest patch is r3c1 at 47.9: the picture
has a dark crate there (L 4.3), the frame the lit wall (L 47.6).
Sheets (local): `out/work/world/sheet.bake5.v1|v2|v3.{jpg,png}` (look 6), `sheet.bake4.*` (look 5), `sheet.mix3.*`.
The parts the bake has on every sheet: the lamp's four parts mixed cone 1.0, wide 0.5, back 0.5, drawn at
`lightGroups.lamp.baked` 2.4; the neon's and the fill's groups as the first bake left them (their channels are equal
byte for byte before and after, MEASURED in both sets).

The bake: the lamp's four parts 7 min 3 s at film, 8 min 51 s at rough (with stills beside it); the wide light's two
parts alone 3 min 45 s at film, 4 min 50 s at rough. Before this round the lamp's group was 2 min 44 s at film. The light
picture: film 2,103,138 bytes before, 1,964,802 now; rough 2,051,421 before, 1,887,683 now. The shapes files kept their
size (film 6,946,868, rough 1,070,256). Against `budgets` (config/showcase.json): every file is under
`site.largestFileMb` 10; the light picture is 2048 by 2048 as before, so its share of `rough.textureMb` did not move.

Named crops at look 6 (picture | frame, as L a b, and the distance; in brackets the distance before, at 8cbfbbd):
V1 wall right of the door, upper 50.5/8.8/20.3 | 49.9/12.7/24.7, 5.8 (13.4). V1 wood, a crate's face 27.0/20.7/19.3 |
26.4/13.1/18.0, 7.7 (12.4). V1 steel, the upper keg 45.4/15.4/18.4 | 35.2/3.9/13.7, 16.0 (16.3): the frame's keg has no
yellow band and no bright rims. V2 right wall, upper 55.0/11.0/23.0 | 60.5/12.0/26.0, 6.4 (12.7; 8.9 at look 5). V2
wood, the top crate 29.7/17.0/17.3 | 25.6/18.2/25.8, 9.5 (11.0). V2 floor 24.4/18.1/11.4 | 9.6/10.6/11.4, 16.6 (22.9):
the frame's floor is far darker. V2 steel: the frame shows no keg there.
The sheet: `out/work/world/sheet.bake5.named.{jpg,png}`; `python3 out/work/world/named.py NAME "TITLE"` makes it again.
The boxes were set by looking at grids laid over the copies and the frames.

Where two approved pictures disagree (written in `pipeline/blender/room/README.md`; nothing is built for them): the band
(V1 has it on the back wall, V2 has none on the right wall, V3 none on the left: the lead's B93, each wall follows the
picture that shows it most fully); the side table (T: 0.459 by 0.457 m; V2: 1.2 m or more and turned about 45 degrees;
it follows T).

## The frame's cost

One command, run alone on the machine, 30 s: `node src/world/bench/cost.mjs`. It prints the table below for the
tree it stands in. Run it before and after every pass of the look and keep both prints.

How every number here was taken: software drawing (SwiftShader in headless Chrome, 4 cores), the first seat's view,
1280x720, the page's own counters through `tools/still.mjs`. No machine with a graphics chip. A headset: UNKNOWN.

| line | c9c370d (before the look's pass) | 8cbfbbd (the pass) | 2828c3d (this round) | the aim |
| --- | --- | --- | --- | --- |
| `budgets.rough.drawCalls` | 616 | 615 | 615 | 100: OVER, before and after |
| `budgets.rough.triangles` | 51,878 | 53,696 | 53,695 | 200,000: under |
| `budgets.rough.textureMb` | UNKNOWN | about 42 MB added (STATED by arithmetic) | the same | 256 |
| film tier, one sample | 616 draws, 386,508 triangles | 615, 390,014 | 615, 390,010 | none |
| textures / programs / geometries | 4 / 11 / 139 | 14 / 15 / 139 | 14 / 15 / 139 | no key |
| lights | UNKNOWN | 1 spot, 1 point, 2 sky lights | the same | no key |
| shadow maps | 0 seen | 1 (2048 px) | the same | no key |
| film still, 16 samples | 4.12 s | 10.61 s | 10.62 s | none |
| rough still, 1 sample, fresh page (two runs) | 1.06, 0.91 s | 1.52, 1.55 s | 1.57, 1.50 s | none |

This round's work is in the baked picture and in colours: it costs the frame nothing (10.62 against 10.61 s).
The pass, one part off at a time (film, 16 samples; the pass adds 6.49 s): the four live lights 1.27 s; the smoke
1.15 s; the lamp's shadow 1.10 s; the surface pictures and their code 0.77 s. No one part is the cost. The rest (2.2 s
or more) was not split off; STATED: the lit material on every shape, where c9c370d drew flat unlit shapes.
The scripts of those runs: `out/work/cost/alone.sh` (local).

## The 615 draws, by part (MEASURED at 8cbfbbd, whose count is the tip's)

One command, 7 s: `src/world/bench/census.sh`. It puts a count into `src/capture/gamescene.ts` for one rough
still of the first seat (`src/world/bench/census.patch`), prints it, and takes it out again; it is never committed.
It counts every shape that is switched on, those outside the camera's view too, so it sums to 625 where the page's
counter says 615.

| part | shapes | draws | materials |
| --- | --- | --- | --- |
| the table and what lies on it (`table (stand-ins)`) | 190 | 450 | 34 |
| the two hands | 101 | 101 | 3 |
| the three men (Sal 18, Vince 18, Donnie 17) | 53 | 53 | 53 |
| the room's file | 19 | 19 | 19 |
| the smoke | 2 | 2 | 2 |

So the room is 21 of the draws and is not where they are made: the table's things are 450 (190 shapes that carry
more than one material each), the hands 101. The table and the hands are the engine's and the hands' owners'.
The room's 19: walls, floor, door, kegs, crates, shelf, beads, lamp chain, dartboard, radio, phone, calendar one
each; lamp 3; fan 2; neon sign 2. No two of them share a material object now. By recipe they could: door, crates and
shelf all wear `wood` (3 draws into 1 if their shapes were one mesh in the file); fan, sign, dartboard, radio, phone
and calendar wear `plain` with their own colours (8 draws; into 1 only if the colour went into the points' colours).
That would take the room from 19 to about 11 (the neon tube glows and stays its own). It was not done. (The 139 the page calls "geometries" is the whole
scene's, not the room's.)

## The stills for Review stop 1 (the band's ends; local files)

- `out/work/world/bandend6.right.png` (and `.jpg`), look 6; `bandend.right.png` is the same place at look 5 (the one
  the lead took for the room's card at 7:51). SEEN: the band runs along the back wall under the phone, turns the
  back right corner and ends on the right wall behind the tall crates; the right wall beyond is plain.
- `out/work/world/bandend6.left.png` (and `.jpg`), look 6; `bandend.left.over.png` is the same place at look 5. SEEN:
  the band shows on the left wall under the shelf, between the calendar and the kegs; the wall on the near side of
  Vince is plain down to the skirting. The soft end itself (z -0.2) lies behind Vince's head and the calendar from
  there. A still with the men switched off would show it; `tools/still.mjs` has no switch for that (not my folder).
- Made with scratch cameras in `src/scenes/room/views.ts`, put back after (`out/work/world/bandend6.sh`): room.v2
  from 0.9, 1.75, 0.9 to 2.5, 0.95, -0.9; room.v3 from -0.5, 2.3, 0.3 to -1.3, 0.6, -0.2.

## Commands, with their minutes (MEASURED on this machine, 4 cores)

| Command | Time |
| --- | --- |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light public/models/room/room.film.light.png --light-groups lamp` | 7 min 3 s (the lamp's four parts). `--set rough` and the rough file names: 8 min 51 s with stills beside it |
| the same with `--lamp-lights wide` added | 3 min 45 s at film, 4 min 50 s at rough (the wide light's two parts; the cone's are read from `out/work/room-bake/<set>.parts.npz`) |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- public/models/room/room.film.light.png --set film` | 5.2 s: a new mix of `cone`, `wide`, `back` from the kept parts |
| `out/work/world/stills.sh NAME` (V1, V2, V3 at film, two at a time, then the patches) | 1 min 50 s. `stills1.sh NAME` (one at a time, beside a bake): about 4.5 min |
| `out/work/world/sheets.sh NAME "TITLE"` (three sheets, the four crops, the patch lines; keep the title short so it is whole) | about 10 s |
| `python3 out/work/world/named.py NAME "TITLE"` (the sheet of named crops) | about 5 s |
| `node src/world/bench/cost.mjs` | 30 s, alone (at look 6: film 10.77 s, rough 1.57 and 1.57 s, 615 draws: the same as before it) |
| `src/world/bench/census.sh` | 7 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.4 to 4.2 s (56 tests in 7 files) |
| `npm run -s determinism -- --preset hand.whole` | 38 s |
| `npx vitest run` (alone) | 5 min 33 s (332 s). Run at 8:01 AM MT on 2828c3d with look 6's changes in the tree (before `cost.mjs`, `census.sh` and the READMEs' last words were added): 1,181 passed, 0 failed, 10 skipped (1,191 tests in 99 files; 98 files passed, 1 skipped). Again at 8:09 AM MT on the pushed b17fec1 (origin/main c31e17d merged in), alone: 6 min 12 s (371 s), 1,252 passed, 0 failed, 10 skipped (1,262 tests in 110 files; 109 files passed, 1 skipped). |

At most two render processes at a time (a bake is one). A still builds its own frozen copy of the site when it
starts: do not change `src/` or `config/` while stills are starting. The approved pictures: copies only
(`out/work/world/refs/`); `git status --short references/approved` must print nothing before every commit.
The kept parts of the bake are local (`out/work/room-bake/`): on a fresh machine bake all four parts once (no
`--lamp-lights`) before a mix or a wide-only bake.

## Next steps for a fresh owner, in order

1. Road (a) of the lead (7:51 AM MT) is DONE as look 6: `bake.lamp.sides` (left 0.55, right 0.78, power 4) and the
   wide light's two parts baked again in both sets. It moved the left wall less than hoped: the lamp's baked light
   there fell by 28 to 30 percent (MEASURED on the kept parts), V3's wall patches by 8 to 20 percent in linear light,
   and they are still L 56 to 59 against the picture's 36 to 39. So first: one still of V3 with the lamp off
   (`node src/world/bench/still.mjs --view room.v3 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.v3.lampoff.png`,
   about 60 s) to see what share of that wall's light is not the lamp's baked group (the fill, the neon, the live
   lights). Then either `sides.left` lower (one config number, `--lamp-lights wide`, 3 min 45 s film and 4 min 50 s
   rough) or the fill on that wall. Five of V3's 15 patches lie on things the frame does not have (the picture's
   big crate and chair; the men's stand-ins), so the wall alone will not bring V3's mean to its picture.
   Road (b) (the band back on the left wall) is NOT to be taken: B93 stands.
2. The draws: the room is 21 of 615 (the table above; `src/world/bench/census.sh` counts them again). The table's
   things and the hands (551) went to the engine's owner (the lead, 8:00 AM MT). The room's 19 are the look's: merge
   by recipe at build (door, crates and shelf into one `wood` mesh; the `plain` things into about two with the
   colour in the points), 19 to about 11. The manager's bound on it (B109, 7:53 AM MT): "cutting draws changes
   nothing that is seen; a cut that would comes to me first with a still before and after. The count against the
   aim stays a record, not a gate". So: draw V1, V2 and V3 before and after the merge and compare them pixel for
   pixel; the same bytes, or the worst difference named in 255ths. A cut that changes what is seen is not made: the
   two stills go to the lead. Not started.
3. The rest of the 12 looks of round 6 (6 used). In this order, one thing a look, the three sheets and the four
   crops each time:
   - The neon's group baked again (233 s at film): the bead strands' copies stood at the room's middle in every bake
     before 7:22 AM, so the neon's channel was baked with them in the wrong place. Take the door's pink crop after.
   - The wall upper right on V1 reads 0.123 against 0.097 at look 6, and the pass line 3.28 against 3.39 (the
     wall beside the door 0.255 against 0.272). A mix of
     `wide` 0.53 and `back` 0.45 was forecast (not drawn) to bring the line to about 3.40 and lighten the side walls
     about 4 percent. It is a 5.2 s mix a set.
   - V2's floor: L 9.6 against the picture's 24.4. `materials.floor` and the cone's light on the floor.
   - The keg: no yellow band and no bright rims (`materials.steel` has neither; the shape has no rims marked).
   - V2's wood is too yellow (b 25.8 against 17.3); V1's wood is short of red (a 13.1 against 20.7).
4. The live lamp (the app's spot light, 72 degrees) does not reach the seated men's faces; the baked wide light is
   only on the room's still shapes. When the men wear the look (kit/REQUESTS.md row 5), their light at head height
   has to come from somewhere: a live light like the wide one, or a number from the bake. UNKNOWN which; ask the lead.
5. Then the first owner's steps 3 to 9 below, in their order (the clay's fine marks on Sal's head as built from
   `origin/agent/blender-look`; the eye; the neon's width; the smoke; the rough tier's cost).
6. Before every push: `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, `npx vitest run tests/room tests/world`,
   `npm run -s determinism -- --preset hand.whole`, `git status --short references/approved` (nothing), then
   `git push origin agent/world`. Merge only; the commit trailer once.

---

# The first owner's hand-over (6:26 AM), kept as written

Its step 1 (the bake) and step 2 (the band) are done in round 6 above. Its numbers are of round 5.

## (first owner) src/world: hand-over from the look builder

Written 6:26 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` first: it holds the recipes,
the measured cost and the known gaps. Nothing here has been judged. MEASURED, STATED and UNKNOWN are said on each line.

### What is pushed

Branch `agent/world`, last commit `the commit that carries this file (the pushed one before it was fbd6883)`, on top of `origin/main` as fetched at 6:19 AM.

- `config/look.json`: every number of the look. `lightGroups` (lamp, neon, fill: colour, baked gain, live strength, shadow,
  glows), `bake`, `materials` (14 recipes, the eye, layer sizes for each tier), `smoke`, `bench`, the grade.
- `src/world/look.ts`: reads the file. `groupGains`, `addGroups`, `liveStrengths`, `gradeNumbers`, `materialNumbers`, `layerPixels`.
- `src/world/lights.ts`: `buildLights(parent, neonAt)`: the lamp (spot, one 2048 px shadow), the neon (point), the fill and a
  STAND-IN for the lamp's bounce (a sky light that follows the lamp).
- `src/world/materials.ts`: `worldMaterial(name, tier, options)`, `eyeMaterial()`, `bakedLight(map, tops)`.
- `src/world/textures.ts`: `makeLayer(recipe, px)`: the surface layers, made in code from a seed (no Math.random, no clock).
- `src/world/smoke.ts`: `buildSmoke(parent, tier, middle, neonAt)`: sheets and threads, a function of tick and seed.
- `src/world/bench.ts`, `src/world/bench/still.mjs`: the test ball, the cloth balls, Sal's head; the bench's still command.
- `src/scenes/room/shapes.ts`: the room wears the shared look: walls `plaster`, floor `floor`, door, crates and shelf `wood`,
  kegs `steel`, the shade `enamel`; fan, sign, dartboard, radio, phone, calendar `plain`. The three baked groups are added with
  the file's gains; the lamp dims and goes out; the live lights and the smoke are in the scene.
- No file from anyone else was added: nothing new for `ASSETS.md`. No paid service, no credential, nothing bought.

### What is not pushed, or not done

- Nothing is left uncommitted in my folders. `out/work/world/` (stills, sheets, helper scripts) is local only, by the rules.
- Job 1: done as a first pass. NOT done: the call from `grade()` in `src/capture/api.ts` (not my folder; kit/REQUESTS.md row 5);
  the men, hands, table and loose things do not wear the look yet (other folders; same row).
- Job 2 (clay): a first pass. Fine stipple and tool marks are faint; no seams. The eye's lamp highlight is not seen from the front.
  Sal's head as built on this branch has its eyeballs inside out; the bench tests for it and draws their backs.
- Job 3 (room materials): a first pass on walls, wood, steel, floor. There is no bar shape in the room's file and the table's
  edge is not the room's: neither wears anything of mine.
- Job 4 (cloths): a first pass on balls. No folds (a ball has none). The wool's stripes pinch at the ball's poles.
- Job 5 (smoke): tick and seed only. The sheets were raised from eye height to the lamp and thinned in round 5 (the lead's
  word: streaks at eye height stand against V1). NOT DONE: disturbance by hands and thrown things; thickening over the night;
  threads from the cigars' own tips (two stand-in starts in `smoke.thread.starts`).
- The stand-in flag: every material of the look takes `flagged` and the stand-in colour (`flagMaterial`); my own test of it
  is `tests/world.flag.test.ts`, a NEW file in `tests/`, which is not my folder: the lead asked for the test. No other
  file of `tests/` was touched.
- `npx vitest run` whole: one test fails on this machine, and it is not of this folder: `tests/faces.head.test.ts`, "lids
  close fully in a blink", on the rough head I built here from this branch's pipeline (`out/work/look/ict_facekit/`, not in
  the repo): 1 point of the right eyeball shows. The test is skipped where the head is not built. The head's builder
  mended the head at `agent/blender-look` 54bcf06 (the lead's word); that is not on `main` yet.
- One merge commit, `549d3e6`, has git's own message and NO `Co-authored-by` trailer. It is pushed and cannot be changed
  without a rewrite, which the rules forbid. Every other commit of mine has the trailer once.

### Measured, last round (round 5)

Film tier, 2720x1530, frame 33 of `hand.before-draw`, seed 1987. All MEASURED.

| View | c9c370d (mean / largest) | round 5 (mean / largest) | the frame against the picture |
| --- | --- | --- | --- |
| V1 | 21.195 / 40.343 | 18.473 / 40.352 | 4.622 L* lighter |
| V2 | 18.139 / 36.249 | 20.638 / 36.249 | 6.315 L* darker |
| V3 | 26.911 / 47.528 | 19.559 / 35.696 | 7.578 L* lighter |

The three means together: 66.245 at c9c370d, 58.670 now (58.656 in round 3, 58.509 in round 4). V2 is further from its
picture than at c9c370d. Most of V1's patches lie on the men's stand-ins.

Wall crops of the first seat's frame, mean linear light (V1's copy / c9c370d / round 5 / round 5, lamp off): wall beside the
door 0.271 / 0.061 / 0.114 / 0.022; ceiling 0.080 / 0.081 / 0.127 / 0.015; wall upper right 0.095 / 0.024 / 0.064 / 0.008; the
door's pink 0.130 / 0.119 / 0.166 / 0.076.

One frame's cost (software GL, 1360x765, second drawing; c9c370d / now): rough 0.2 / 0.5 s; preview 0.9 / 2.6 s; film 3.6 / 11.0 s.
A sample now: rough 53,696 triangles and 615 draws; film 390,014 and 615. Against `budgets.rough` (200,000 triangles, 100
draws, 256 MB of textures, STATED): triangles under; draws over, as they were before the look (616 at c9c370d); the look's
layers are about 20 MB at 512 px in the rough tier (STATED from the measured size of one, 5,592,405 bytes at 1024 px).

The `standins` view at the first seat (preview, 1360x765): 99.89% of the picture is #f71fcc, the smoke among it, the same
before and after the materials took the flag (the scene swaps every marked mesh's material in that view); 1,109 pixels are
other colours (13 red marks on the table, a 2 pixel row at the door's top, 25 pixels at the table's edge): whose they are is UNKNOWN to me.

Looks by count, all rounds: room 12 of 12 (used up); clay and eye 10; cloths 4; smoke 5.
Sheets (local, sent to the lead): `out/work/world/sheet.r5.v1|v2|v3|lampoff|smoke.{jpg,png}`, `sheet.r3.clay|cloths.{jpg,png}`.
Job 3's sheet of named crops (wall, wood, steel, floor beside V1 and V2) was made once (`out/work/world/mat.py`) and NOT sent:
its crop boxes were set without looking and fall on the wrong things (a tray, a chair, a shoe). Setting the boxes is a next step.

### Commands, with their minutes (MEASURED on this machine unless said)

| Command | Time |
| --- | --- |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.5 s (56 tests in 7 files) |
| `npx vitest run` (alone) | 6 min 4 s (364 s). Run at 6:20 AM MT on fbd6883 (join 23 merged in): 1,159 passed, 1 failed, 2 skipped (1,162 tests in 96 files, 95 files passed). The one failure is not of this folder (see above). Before the merge, at 6:10: 1,106 passed, 1 failed (the same one), 2 skipped in 89 files, 343 s. |
| `npm run -s determinism -- --preset hand.whole` | 36 to 43 s |
| `node tools/still.mjs --view room.v1 --preset hand.before-draw --format 2720x1530 --tier film --out out/work/world/NAME.v1.png` | about 60 s, two at a time |
| `node tools/measure.mjs patches --frame out/work/world/NAME.v1.png --key V1 --view room.v1` | about 2 s |
| `node src/world/bench/still.mjs --view room.v1 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.lampoff.png` | about 60 s |
| `node src/world/bench/still.mjs --bench ball --lamp 0.2 --place 0,1.12,0.0 --aim 0,1.12,-0.6 --fov 30 --format 1200x896 --tier film --out out/work/world/NAME.ball.png` | about 20 s |
| `node src/world/bench/still.mjs --bench head --head out/work/look/ict_facekit/sal-head.film.glb --lamp 0.2 --place 0,1.13,-0.3 --aim 0,1.13,-0.6 --fov 30 --format 1600x900 --tier film --out out/work/world/NAME.face.png` | about 25 s |
| `node src/world/bench/still.mjs --bench cloths --lamp 0.2 --place 0,1.12,0.3 --aim 0,1.12,-0.6 --fov 14 --format 2000x600 --tier film --out out/work/world/NAME.cloths.png` | about 20 s |
| `node src/world/bench/still.mjs --view room.v1 --timing 1 --format 1360x765 --tier rough --out out/work/world/cost.png` | about 10 s; prints the second drawing's seconds and each layer's making time |
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (Sal's head; not mine) | 147 s (its own record) |
| `node tools/sheet.mjs --out P.png --title T --labels "a\|b\|c" A.png B.png C.png` then `ffmpeg -i P.png -vf "scale='min(1568,iw)':-2" -q:v 3 P.jpg` | about 3 s |

At most two stills at a time on this machine. A still builds its own frozen copy of the site when it starts: do not change
`src/` or `config/` while a batch of stills is starting, or the later ones draw the changed look.
The approved pictures: copy to `out/work/` first (`out/work/world/refs/` holds my copies); `git status --short references/approved`
must print nothing before every commit.

### The request for the room's bake (the lead said: write it; the room's next owner gets it)

ROW FOR kit/REQUESTS.md (exact words)

From: the look builder (agent/world), Dec 2, 2026, 6:19 AM MT.
Whose folder: `pipeline/blender/room/` (the room's light map; the room's next owner). Nothing in `src/world/` or `config/look.json` can do it.
What is needed: bake the lamp's group again so that the lamp lights the walls at head height more and the ceiling less. In V1 the wall beside the door is 3.4 times as light as the ceiling; in the frame it is 0.9 times. The shade is closed above and open below: the ceiling should get only what comes back off the table and the walls. After the bake, give the three groups' tops as now; the look's gains are then set again in `config/look.json` (`lightGroups.lamp.baked`, now 2.8).
Why: the browser adds each baked group with one gain (`config/look.json`), so it cannot move the wall and the ceiling apart. Raising the lamp's gain until the wall is V1's would make the ceiling 3.8 times V1's.
The numbers, MEASURED: mean linear light (Y) of four crops of V1's copy and of the frame from the first seat (room.v1, film tier, 2720x1530, frame 33, hand.before-draw, seed 1987). Each crop is given as parts of the picture's width and height (x0, y0, x1, y1).

| Crop (x0, y0, x1, y1) | V1 (copy) | frame at c9c370d | frame now (round 5) | now, lamp off |
| --- | --- | --- | --- | --- |
| wall beside the door (0.70, 0.30, 0.715, 0.40) | 0.271 | 0.061 | 0.114 | 0.022 |
| ceiling (0.62, 0.01, 0.75, 0.04) | 0.080 | 0.081 | 0.127 | 0.015 |
| wall, upper right (0.80, 0.03, 0.93, 0.12) | 0.095 | 0.024 | 0.064 | 0.008 |
| the door's pink (0.56, 0.30, 0.60, 0.40) | 0.130 | 0.119 | 0.166 | 0.076 |

So now: the ceiling is 1.6 times V1's, the wall beside the door 0.42 of V1's, the wall upper right 0.67 of V1's. (In round 3 the ceiling read 0.162 and the wall upper right 0.107: the smoke's sheets lay between the eye and those crops then and added their light. They are out of that line now.)
Also for the same owner, smaller: the bulb hangs below the shade's rim in the room's shapes (`lamp.bulbAboveRim` 0.04 in `src/scenes/room/layout.ts` is above, the shape in the file is seen below from the first seat); V1 hides the bulb.
Not asked: any change to a kit number, to a test, or to the look's file.

### Next steps for a fresh owner, in order

1. The room's bake: the request above is the room's next owner's. When the map is baked again, set `lightGroups.lamp.baked`
   again and take the four wall crops again (the table above).
2. Walls: the lower band. Now `materials.plaster.bandY` 0.98 (metres up), `bandSoft` 0.02, `bandColour` `#8c836b`; the wall
   above is `colourA` `#c6b08d`, `colourB` `#aba293`, marks `tileM` 1.7, `depthM` 0.004, `stain` 0.25. The height 0.98 was read
   off V1 by eye, once: it is NOT MEASURED. Measure the band's top edge on V1's copy under the fitted view
   (`src/scenes/room/fit.ts`) on the back wall and on the left wall, and set `bandY`. V1's wall is more olive and its peeled
   patches are smaller and paler; V2's has long streaks down it. Change `materials.plaster` only; keep the wall crops on every sheet.
3. Clay: the fine marks. Now `materials.clay`: `tileM` 0.08, `depthM` 0.0009, `cavity` 0.34; the layer's steps: stipple
   `dots` 140 cells a tile (0.57 mm a dot cell) at amount -0.1 under a mask of 4 cells; dents `dots` 5 cells at -0.45; tool
   marks `strokes` 7 a tile, 0.1 to 0.35 of the tile long, 0.006 to 0.014 wide, amount -0.3, tone 0. SEEN at film tier on the
   ball and on Sal's head beside F1 and P1 (sheet r3, clay): the dents are seen; the stipple and the tool marks are faint; there
   are no seams (no step makes one). Next: raise `depthM` or the stipple's amount one at a time, add a `seams` step to
   `textures.ts` (a soft groove along a path, a few in a tile), and look at the head at film tier each time. 10 looks used of 12.
4. The eye: when the head of `agent/blender-look` 54bcf06 (eyeballs turned out) is on `main` and is the one the bench loads,
   take `insideOut()` out of `src/world/bench.ts` (it only turns a file that tests inside out; it does nothing to a file that
   is right). The lamp's highlight is not seen from the front at the bench: check it from a seat once Sal sits under the lamp.
5. When the engine's owner has done kit/REQUESTS.md row 5 (men, hands and table wear `worldMaterial`, `grade()` reads
   `gradeNumbers()`): run the three seat stills again and log the patches; most of V1's patches lie on the men.
6. Neon: V1's glow on the door and beads is wider than the bake's neon group gives. The gain is `lightGroups.neon.baked`;
   the width is the bake's (pipeline).
7. Smoke: the sheets are now at the lamp (`smoke.sheet`: 8 sheets, 1.38 to 1.56 m, 1.3 m across, density 0.03); the haze is
   not seen as a haze from the first seat. Then the two things not done (disturbance, thickening): the sim already writes
   the smoke's disturbances down (tests/sim.test.ts). The threads' starts move to the cigars' own tips when the men have them.
   It stays flagged a stand-in part.
8. Cost: the rough frame is 0.5 s against 0.2 s at c9c370d on software GL. If it has to come down, the place is the three
   layer reads a pixel on the still shapes (`materials.ts`, the `W_BAKED` path), not the shadow.
9. Before every push: `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, `npx vitest run tests/room tests/world`,
   `npm run -s determinism -- --preset hand.whole`, then `git push origin agent/world`. Merge only; the commit trailer once.
