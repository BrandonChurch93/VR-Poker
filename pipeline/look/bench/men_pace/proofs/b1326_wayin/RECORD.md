# B1326 (3) (b) / B1337 (3): the way in to Donnie's standing glass

Written Dec 6, 2026, 12:46 AM MT by the men's builder. Every line is MEASURED unless it says STATED or UNKNOWN.
These pictures are derived and NOT approved.

- Code commit: 8b199ba229031d0fd6c88724bf6ffc96e6891349 on agent/rough-bodies (parent 4313fcd3).
- The rows were read on local scratch merges, never pushed and not for joining (B989 (3)):
  - before: 1a04f57563afb4bdc6e932339d7edccfc94ed399 = heads' merge 9 (28322425) + holds' surface (f280aa52)
    + rough-bodies 4313fcd3 + the holds' builder's glassnight.tool.ts of 28117d83 laid over, measured files made again.
  - after: 0a74e85f4a6abbf891d5fa362ac853f9ddb96553 = 1a04f575 + 8b199ba2, measured files made again; tree without
    uncommitted changes when the rows and pictures were made.
- The nights' lines: THE LIST READ, the list of commit 9167775f (703 items), seeds and tiers named in each row.

## Correction to the commit message of 8b199ba2

The message says the wrist's largest step in the way in "was 39.3 | 39.3 | 38.5" mm. That is wrong.
MEASURED before (4313fcd3, clip alone, rough, sip.1 | sip.2 | sip.3): 38.8 | 38.8 | 38.8 mm. After: 46.9 | 46.9 | 47.9 mm (bar 60).

## Rebuild

    LIPS=<the holds' builder's lips.measured.json of scratch 21b93bb7, sha256 5b46f773...1489> LIPS_FROM="..." bash pipeline/blender/donnie/make_body.sh quick
    cp out/work/donnie/donnie-body.{film,rough}.glb public/assets/men/ && npx tsx src/scenes/men/clipsteps.tool.ts && npm run men:holds

No copy of the lips' file is in this branch (B1310 (2)).

## The holds' reader's rows (src/scenes/men/glassnight.tool.ts of 28117d83, --man Donnie --lines list --hands-glass --reach)

Bar (B1337 (3)): no finger and no palm over 2 mm inside the standing glass at any tick.

| row | tier | before (1a04f575) | after (0a74e85f) |
|---|---|---|---|
| seed 2 to tick 12,300: right hand against glass.Donnie, ticks with a point over 2 mm inside the glass's own surface | rough | 4 of 11,839; deepest 14.4 mm (middle_3_R, tick 12216, sip.2 step 2) | 0 of 11,839 |
| same | film | 4 of 11,839; deepest 14.2 mm | 0 of 11,839 |
| seeds 2, 5, 9 whole nights: same count | rough | not run with the holds' reader (my round-bar probe: 140 of 7,288 ticks read in 65 sips) | 0 of 300,633 |
| same | film | not run with the holds' reader (my probe: 140) | 0 of 300,633 |

Files: rows/row1_{before9,after9}_{rough,film}.txt, rows/whole_after9_{rough,film}.txt, rows/night_before9_{rough,film}.txt (my probe).

The whole nights after hold 64 pick-ups and 1 cut (seed 9 tick 70324, sip.3 step 31). A cut from sip.1 into lean-back.2
(8 ticks on the old list c77a25cf, seed 5) did not come up on this list in these three nights: UNKNOWN whether it still enters.

## Rows of the same runs that this commit does not change (NOT MET, next in the order)

- Right forearm and cuff over 2 mm inside the standing glass, seeds 2, 5, 9: 3,552 ticks of 306,689 (rough), 3,608 (film);
  deepest 33.9 mm against the glass's own surface (rough, seed 2 tick 12104, ask-for-cards.3 step 11), 35.3 mm (film).
  By clip (rough | film): show-his-cards.1 1,140 | 1,140; show-his-cards.3 760 | 816; ask-for-cards.3 560 | 560;
  pull-in-the-pot.3 360 | 360; pull-in-the-pot.1 336 | 336; show-his-cards.2 220 | 220; pull-in-the-pot.2 176 | 176.
- The carried glass in one tick: over 60 mm at 128 of 5,856 ticks on both tiers; farthest 60.436 mm (rough), 60.457 mm (film); most turned 8.9 degrees (bar 10).
- The level's top at the lips' step: 4.0 mm under the rim's lowest point in 64 of 64 sips (bar 0 to 2); the fill is 0.500 in every sip of these nights.

## The clip alone (rough, sip.1 | sip.2 | sip.3)

- Least distance of the right hand from the standing glass on the ways in and out: before 14.2 | 8.9 | 80.7 mm, after 41.6 | 41.3 | 80.7 mm.
- Wrist's largest step in the way: before 38.8 | 38.8 | 38.8 mm, after 46.9 | 46.9 | 47.9 mm. Wrist's bend: before 23 | 37 | 46, after 20 | 29 | 46 degrees.
- tests/men.sipcuthome.test.ts longest step 53.7 mm (bar 60).
- Lips' rows on 0a74e85f, both tiers: rim's lowest point 0.1 mm, tilt 50, nearest pad 1.7 mm, deepest 1.1 | 1.0 mm outside; lips' steps 19, 18, 18. The same as the holds' builder's row on 21b93bb7.
  STATED by the holds' builder (12:42 AM MT, his scratch d1d4a74e on heads' merge 11): the same four numbers with 8b199ba2; film's sip.3 lips' step 21 there (moved with merge 10's head).

## The test that fails first

tests/men.wayin.test.ts (seed 2, the list read, both tiers; bars 0 ticks over 2 mm inside the bar, 0 ticks with a fingertip over the mouth off the grab's and the set-down's steps).
- On 4313fcd3 (its own list): 2 of 2 fail; 4 ticks, 10.6 | 10.4 mm inside (rows/failfirst_rb_4313fcd3.txt).
- On scratch 65b7ba28 (heads' merge 8, list c77a25cf): 2 of 2 fail; 8 ticks, 14.4 | 14.2 mm (rows/failfirst_65b7ba28.txt).
- On 8b199ba2: 2 of 2 pass; nearest +1.7 mm outside, at the grab.

## The men's files on 8b199ba2

4 failed | 173 passed | 1 skipped (rows/mens_rb_after.txt). The 4 are the same 4 as on 8f32be8b: men.lookstand seed 3 (28 against 30)
and seed 1987 (38 against 36), men.rowswhole seed 2's chain, ui.portraits (vince-body.film's sha256; the joiner's file).

## Pictures (rough tier only; JPEG q90 of PNGs drawn on 0a74e85f; the film tier was not drawn)

- wayin_donnie_R_b1326_after_rough_s2_t12212.jpg: seed 2, ticks 12212 to 12228 of sip.2 (begun 12208), left from the seat's eye,
  right from 0.6 m over the glass's middle. What I see: at 12212 and 12216 the hand is beside the glass toward the rail, no finger over the drink;
  at 12220 and 12224 the fingers lie open past the glass's far side; at 12228 (sip.2's step 5, the grab's step) the thumb and two fingertips stand at the rim's edge
  in the view from above (the reader's count at that tick: 0 points over 2 mm inside).
- wayin_rough_ticks_12208_to_12228.jpg, wayoff_rough_ticks_12316_to_12343.jpg: tiles from the seat cut from the 35-step strip
  (the strip's PNG is 16.6 MB and is not committed; its records are here). The bottle stands in front of part of the glass from the seat.
- Made with: node pipeline/look/bench/men_glass_holds/wayin.mjs --seed 2 --at 12212,12216,12220,12224,12228 --man Donnie --hold R --tier rough --eye 0,1.2,0.9 --eye2 "+0,0.6,0.001" --aim 0.398,0.783,-0.143 --tag b1326_after
