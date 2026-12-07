# Donnie's right hand at rest by his standing glass (B1257 (1), B1276 (2))

Written Dec 5, 2026, 9:49 PM MT (the clock's reading). Derived pictures; none is approved.

- Code commits: aceca5117e1edbfe8684fb589ac06b0386260536 (the rest place, both body files, tests/men.restglass.test.ts) and a2758a69645775411e1e22dc9a81c6535e53c3b0 (test only: tests/men.headturn.test.ts), both on agent/rough-bodies.
- Tree the pictures, the night and the men's files were read on: 4138f35e8a71a55da3c552ff20b52577945ee141, a local scratch merge never pushed (the joiner's 54efb254 + ea0dbaac + aceca511 + the holds' 8c214ec3; merge 5's heads). No uncommitted change when each was made (the strips' record.json: commit and commitWhenWritten the same).
- Rebuild of a strip: `node pipeline/look/bench/men_pace/strip.mjs --man Donnie --action sip --tier <rough|film> --fov 26.28 --steps 13 --down 0.794 --aside -0.911 --tag c_glass` (seed 9, ticks 5588 to 5724, the seat's eye at 3 times).

## Files
- donnie_rest_closing_3x_rough.jpg, donnie_rest_closing_3x_film.jpg: tiles 1 and 3 of 13 of each strip (at rest, tick 5588; the closing, tick 5611), JPEG q90, 1280 x 754. No head is in either picture.
- donnie_sip_{rough,film}_strip_c_glass.json and .png.record.json: the strips' own records (made 9:09 PM and 9:26 PM MT). The strips' PNG files (7.1 and 9.6 MB) are not committed.
- night_rough_4138f35e.txt: the page's nights, rough, seeds 2, 5, 9, THE LIST READ (703 items; 568 of 657 lines; the list's commit on that tree 7bcb9def), 8:55 to 9:36 PM MT. The film night was stopped unread at 9:30 PM (merge 6 made that tree's heads old; the holds' builder reads the rows on merge 6).
- failfirst.txt: tests/men.restglass.test.ts on the body files before aceca511: 2 failed of 2 (at rest the nearest point 25.0 | 25.1 mm INSIDE the glass, rough | film; the bar 10 mm clear).
- men_files_4138f35e.txt: the men's files on that tree, 9:38 to 9:48 PM MT.

## MEASURED
- The files' own steps (tests/men.restglass.test.ts, 1,054 steps a tier): the rest hand 56.1 | 55.9 mm clear of the standing glass, rough | film; steps with a point over 2 mm inside 0 | 0.
- The night (rough, list read, list commit 7bcb9def, seeds 2, 5, 9, tier rough): his right hand by his standing glass 300,633 ticks near, a point over 2 mm inside at 0; carrying, 5,792 ticks, over 2 mm inside at 0 (the hand's points; the holds' surface measure is another reader and is not in this night); at rest 253,555 ticks, a pad over 2 mm inside a pile of stacks at 0, inside any money at 1,136, deepest 21.3 mm; pick-ups 64, set-downs 64, cuts 1 (48.0 mm, 10.3 degrees).
- The men's files on 4138f35e: 2 failed | 34 passed files; 3 failed | 172 passed | 1 skipped tests. The 3: tests/ui.portraits.test.ts (the joiner's), tests/men.lookstand.test.ts seed 3 and seed 1987 (the same two as on the tree without aceca511).
- tests/men.headturn.test.ts (a2758a69's file) on 4138f35e: 2 passed of 2, silent lengths.

## What is seen, no more
- At rest (tile 1) his right hand lies short of the glass with its fingertips at the roll of bills; a whiskey bottle stands between the seat's eye and his glass and covers part of the hand in both tiles. Whether a fingertip is inside the roll cannot be read from these pictures.
- At the closing (tile 3) the hand is over the glass from his side with the fingers hanging toward it.

## Not done
- No 3x pair on merge 6's heads: none of these pictures holds a head; the sip's pictures follow with the new hold.
