# B5863 (2) and (3): the still tool on the joined tip bfa3d3fa, and the dark piece at the collar

Written 6:59 AM MT, Dec 10, by the second builder. Reads alone: no head file changed, nothing built, no bar moved. The stills are
scratch (in /dev/shm, not in git, sent to no one). Every still's record says 0 page errors and 0 files differing in its tree.
Trees: the tip j3 = bfa3d3fa81434d2aed95b7bc658c187efdcc04c9 with ITS OWN pair (rough 6d6ee6fb, film db9ba1f1); my own j2 =
3ee7ed375 with the standing pair (rough 0ede6f9a, film ecafd11e) served over the page's. Drawer gl. Jobs 1085, 1086, 1087.

## Why the older tool read no head on the tip (by files)

MEASURED by reading the files: ring_still_with_the_looks_from_point_and_age.mjs lays its one line after the FIRST
"while (rootObj.parent) rootObj = rootObj.parent;" of src/world/lights.ts. At 2e3f4fe7 the first stands at line 828 (the hands'
scan, run on the first frames). At bfa3d3fa the first stands at line 1006, inside holdTopMaps (line 1004), called only at line
1077 "if (menCast) holdTopMaps();". So the scene's root was not named, the mount not found, the eye shapes null (job 1082).
The mend, the tool alone: ring_still_that_names_the_root_on_any_tip.mjs lays the line at every such place.
MEASURED (job 1085): places that held the line 6 (j2) and 8 (j3); root named in both; Donnie's look fields after the still are
the same in both trees (action idle, since 0, the four from-points, lookSince, tick 1260); the tip's man holds 49 fields, mine 45.
So the state DID hold on the tip. What differs is the page: with the look on the seat's eye the mount faces 59.33 degrees off +z
in j2 and 45.46 on the tip (from the close place 60.58 and 47.0); by my subtraction 13.87 and 13.58 degrees more toward the eye.
STATED (read, not proven by a switch): src/faces/live.ts at the tip, line 441 "YOU_LOOK_HEAD_SHARE = 0.96", used at line 646.
A young look (5 ticks old) stands within 0.11 degrees of the rest in each tree (59.22, 45.39).

## The sixteen stills and the px that differ, tip against my own tree (counts, no bar)

Close = place 0,1.32,0.85, aim 0.999,1.255,-0.205, 6.0 degrees, 640 by 640. Seat = place 0,1.25,0.898, aim 0.827,1.26,0, 26.3
degrees, 1600 by 900. Laugh = the peak's 14 shapes on the idle body; the peak read anew on the tip gives the same shapes as on j2.
MEASURED (stills_px_that_differ_with_their_places.py; b5863_px_tip_against_own_tree_eight_pairs.json):

| pair | px that differ | over 8 | greatest | box |
|---|---|---|---|---|
| rough close rest | 409,167 | 351,634 | 253 | 0,0 to 639,639 |
| rough close laugh | 409,141 | 345,801 | 250 | 0,0 to 639,639 |
| rough seat rest | 272,249 | 165,181 | 254 | 405,124 to 1200,899 |
| rough seat laugh | 272,806 | 167,773 | 255 | 405,124 to 1200,899 |
| film close rest | 408,571 | 353,509 | 255 | 0,0 to 639,639 |
| film close laugh | 408,784 | 350,179 | 255 | 0,0 to 639,639 |
| film seat rest | 278,420 | 174,926 | 255 | 405,122 to 1200,899 |
| film seat laugh | 278,986 | 177,527 | 255 | 405,122 to 1200,899 |

These pairs hold three differences at once: the head files, the head's turn (above) and whatever else the page changed. They do
not say what the head files alone change; that read (the standing pair served on the tip's tree) is not made here.

## The dark piece at the collar beside his neck (3)

My own draw: the tip, from the seat at 26.3 degrees (3x of the game's 70), the laugh's peak; the joiner's own still was not seen
by me. FOUND FIRST: the page does not give a flat colour back as set, so the first flat reader (flat_parts_px_in_a_box.py) named
no part; ring_still_root_named_flat_by_bit_planes.mjs draws one black and white still for each bit of the parts' numbers and
flat_parts_px_in_a_box_by_bit_planes.py reads a px's part from them.
MEASURED in the px box 860,575 to 1005,700 (18,396 px), dark = mean of r, g, b under 40:
- rough: 6,919 dark px; 6,569 of them are drawn by donnie_body (material donnie_painted, 5,187 points); 333 by the head's draw.
- film: 3,995 dark px; 2,841 by donnie_jacket_rib (material donnie_cloth_rib_black, 3,238 points); 769 by donnie_jacket_body
  (donnie_cloth_satin_black); 186 by the head file's hair; 93 by the head's draw.
- with the body's own laugh (176 ticks in of 476) the same parts: rough 6,571 of 6,919; film 2,735 and 761 of 3,871.
Whose file: public/assets/men/donnie-body.rough.glb (sha256 7244158f, meshes donnie_standin_head, donnie_sleeves, donnie_body)
and donnie-body.film.glb (5a7e3054); both last changed by b777b5ccd (the merge into agent/rough-bodies, Dec 7). They are the same
bytes in my own tree j2, and the piece stands there too (STATED by my look at the two stills). Not the head's file. Whether it
is a fault is UNKNOWN to me; the film's part is named a rib and its material a black rib cloth. No mend.
Not sure: 121 and 185 px of the box stand at an edge between two parts; of the draws that hold under 250 px of the box only the
hair is listed; all stand in the b5863_collar_box_parts files.

## Added 7:02 AM MT: the head files alone, on the tip's own page (job 1088)

The read the section above said was not made. The standing pair (rough 0ede6f9a, film ecafd11e) served on the tip's tree j3, the
same eight frames, same tool, against job 1086's stills of the tip's own pair (rough 6d6ee6fb, film db9ba1f1). Records: 0 page
errors, 0 files differing. MEASURED (b5863_px_standing_pair_against_the_tips_pair_on_the_tips_tree.json), counts, no bar:

| pair | px that differ | over 8 | over 32 | greatest | box of all that differ |
|---|---|---|---|---|---|
| rough close rest | 513 | 7 | 0 | 16 | 431,624 to 639,639 |
| rough close laugh | 11,423 | 7,909 | 5,843 | 240 | 256,582 to 639,639 |
| rough seat rest | 1,320 | 225 | 99 | 155 | 779,532 to 886,562 |
| rough seat laugh | 8,302 | 7,721 | 7,191 | 245 | 754,520 to 919,605 |
| film close rest | 35 | 4 | 0 | 10 | 383,505 to 626,526 |
| film close laugh | 26,438 | 20,639 | 17,158 | 229 | 220,485 to 639,639 |
| film seat rest | 1,786 | 485 | 175 | 124 | 773,497 to 897,565 |
| film seat laugh | 11,623 | 9,955 | 9,176 | 233 | 744,490 to 924,611 |

Outside each box 0 px differ (the box is the tool's box of every px that differs). STATED by my look at the stills: from the seat
each box lies on his mouth. The close frame was looked at on one still alone (the tip's rough at the laugh): with the head turned
as the tip turns it, the light's close place no longer frames both eyes; it shows one eye, the cheek, the nose and the top of the
mouth, and the boxes lie in its lower part. The film's close boxes were not looked at. Which bytes of the two pairs differ
is not read here. Nothing is mended; the mouth is not mine.
