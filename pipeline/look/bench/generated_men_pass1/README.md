# Generated men, Pass 1: Sal's generated trial body beside the hand-built one

**Standing.** The generated mesh is a Hunyuan3D-2mv mesh (Tencent Hunyuan 3D 2.0 Community License): **stand-in,
never shipped**, not under `public/`. It was made from a **derived working input (lead, Dec 4, 3:00 PM MT)**, not from
approved pictures. Its colour is **projected, not generated** (the two derived pictures, their painted light kept).
Hands and head are ours (Pass 26 files). No score is given here; a fresh reviewer scores from `blind/`
(`blind_key.json` says which of A and B is which; it is not in `blind/`).

Code: stills at `d9cd7da6` and `d93e6d1c`, sheets at `cf137ef3`, each with no uncommitted change (in each
`stills/*/*.capture.json` and in `picture_metrics.json`). Site tree: `agent/blender-sal` `2a7d9c65`, tracked files
unchanged. Same light, grade, camera, take and rest face for both men (the flow of Sal's Pass 26 capture; this unit's
hand-built rest still equals Pass 26's `v1_rest.film.png` pixel for pixel, MEASURED).

Rebuild the trial body: `bash pipeline/generated/build_body.sh sal` (see `pipeline/generated/RECORD.md`).

## Sheets

1. `1_seat_rest_vs_V1.png` seated at rest from the player's eye
2. `2_hands_2x_vs_V1.png` the two hands and cuffs
3. `3_collar_tie_3x_vs_V1.png` collar and tie
4. `4_three_moments.png` sip, deal, push the pot (hand-built row: Pass 26's own stills of the same steps)
5. `5_side_rest_vs_P1.png` at rest from his left side
6. `6_side_moments.png` the three moments from the side

## Counts (MEASURED; all in `metrics.json`)

| | generated trial | hand-built |
|---|---|---|
| body film: triangles / bytes | 54,346 / 5,706,976 | 55,038 / 5,444,764 |
| body rough: triangles / bytes | 17,840 / 3,890,032 | 22,494 / 4,121,496 |
| seat still, film: draw calls / frame triangles | 229 / 568,698 | 243 / 570,082 |
| seat still, rough: draw calls / frame triangles | 229 / 121,413 | 243 / 130,721 |
| second build, same bytes | yes, film and rough | (not this unit's) |
| skeleton and 143 performances | byte-for-byte the hand-built file's | — |

The rough frame's draw calls are over the 100 budget for both men (the whole scene's count, not the body's).

## Widths against V1 (seat still, pixels; `picture_metrics.json`)

| row | V1 (STATED by Sal Pass 26) | generated | hand-built |
|---|---|---|---|
| 700 | 510 | 603 (+18.2%) | 531 (+4.1%) |
| 760 | 558 | 608 (+9.0%) | 577 (+3.4%) |
| 820 | 632 | 623 (−1.4%) | 634 (+0.3%) |
| 840 | 667 | 648 (−2.9%) | 651 (−2.4%) |

This unit's rule gives the hand-built man 531 / 577 / 634 / 651 where Sal's Pass 26 states 530 / 578 / 636 / 650.

## Colour patches against V1 (median RGB, distance in RGB; places drawn on `patches_drawn.png`)

| patch | V1 | generated (distance) | hand-built (distance) |
|---|---|---|---|
| sleeve, his right upper arm | 83, 48, 55 | 30, 13, 11 (77.3) | 19, 6, 6 (90.9) |
| lapel | 106, 63, 66 | 99, 54, 51 (18.8) | 100, 58, 55 (13.5) |
| waistcoat | 68, 35, 41 | 86, 46, 43 (21.2) | 30, 14, 13 (51.7) |
| shirt | 243, 166, 129 | 245, 210, 184 (70.5) | 239, 202, 172 (56.2) |
| tie | 140, 57, 72 | 173, 81, 75 (40.9) | 101, 28, 48 (54.2) |
| back of his right hand (the same hands) | 247, 165, 118 | 229, 114, 81 (65.5) | 230, 114, 81 (65.3) |

## What broke in the 143 performances (2,436 key times played; `performances.*.json`)

| | generated | hand-built |
|---|---|---|
| sleeve cloth through the table top, worst | **3.5 cm**, forearm_L, `sal.action.sip.1` step 20; 65 performances over 5 mm | 0.4 cm, spine_2; 0 performances over 5 mm |
| upper-arm cloth, longest edge stretch (99.5th percentile) | x3.35 upper_arm_R (`sal.action.pull-in-the-pot.1` step 4), x3.15 upper_arm_L | x2.40, x2.42 |
| chest cloth, longest stretch | x2.55 (`pull-in-the-pot.1` step 4) | x1.48 |
| shoulder cloth, longest stretch | x2.49 L, x2.32 R (`sal.act.E5.04.1` step 3) | x1.96, x1.96 |
| forearm cloth, longest stretch | x1.68, x1.67 | x1.53, x1.57 |
| hand in trunk cloth, worst | 1.4 cm, thumb_3_R, `sal.act.G5.07.1` step 7; 3 performances over 5 mm | 5.7 cm, hand_L, `look-at-his-cards.1` step 3; 40 performances |
| sleeve in trunk cloth, worst (the measure reads about 5 cm at rest for both: the armpit seam counts) | 6.0 cm, upper_arm_R, `idle-at-the-table.2` step 3 | 5.2 cm, forearm_L |
| hand in hand / hand in head / hand skin through table | 1.0 cm / 0.4 cm / 1.5 cm | the same (the same hands and head) |

## The five largest differences from the approved pictures, worst first (STATED by eye unless a number is given)

**Generated trial**

1. Collar and tie (sheet 3). The collar's wings are behind the chin: two small cream corners show beside the jaw
   where V1 has a wide soft collar with points down to the lapels. The tie is a small flat triangle and a short
   wedge that ends at the waistcoat's V; V1's is a large loose knot with folds, hanging askew. Tie patch redder than
   V1 (distance 40.9).
2. Shoulders (sheets 1, 5). They stand high and wide: 603 px at row 700 against V1's 510 (+18.2%), 608 against 558
   at row 760 (+9.0%). From the side the collar and shoulder reach the ear and hide the back of the neck.
3. Sleeves and cuffs (sheet 2). No white shirt cuff shows at either wrist; V1 shows one on both. The sleeve ends in
   a wide opening around a thinner wrist, with a gap at his left wrist. His right forearm sleeve is lumpy and its
   stripes run into streaks.
4. Surface and colour (sheets 1, 5, 6). The stripes are soft and the lapel has no edge thickness; from the side and
   under the arms the colour is stretched into streaks and there is a pale blotch on the upper arm (the colour is
   laid on from front and back only); the trousers read pale pink from the side. Sleeve patch darker than V1 by 77.3.
5. In the playing moments (sheets 4, 6). In the sip the lifted arm's elbow collapses and a dark gap opens at his
   right armpit; upper-arm cloth stretches up to x3.35; forearm cloth goes 3.5 cm through the table top in
   `sal.action.sip.1`.

**Hand-built (Pass 26)**

1. Collar and tie (sheet 3). The collar is two flat cream wings with hard edges standing wide of the neck; the knot
   is a lumpy rosette over a flat panel; V1 has a soft rolled collar and a folded knot. Tie patch distance 54.2.
2. Cloth surface and colour (sheets 1, 4). The jacket and waistcoat are near black-brown (waistcoat distance 51.7,
   sleeve 90.9), the stripes thin and even like drawn lines, and there is no fold or crease anywhere; V1's cloth is
   grey-violet with creases at the elbows and chest.
3. Sleeves and shoulders (sheets 1, 4). Smooth tubes and round shoulders with no elbow crease; flat lapels with a
   thin edge. Widths are within 4.1% of V1 on all four rows.
4. Cuffs and hands (sheet 2). The cuff is a plain cream ring; V1's is a soft white cuff inside a sleeve with
   buttons. The hands (the same in both built men) are thin-fingered and orange-red with one gold ring where V1's are
   plump and pale with two pink rings (distance 65).
5. From the side (sheets 5, 6). The trunk is a smooth barrel with a flat back and no jacket hem or front edge; P1
   shows a jacket that hangs open-edged with a pocket flap and sleeve creases. (The generated trial shows a pocket
   flap and a jacket front edge from the side.)

**The same in both built men, different from V1:** the head and its rest face (ours; V1 smiles), the hands, the
pose, and the framing (V1's Sal sits lower and larger in the frame).

## What could not be done

- No generated colour (the Space's colour road was closed), so the colour is the two pictures projected.
- No generated Vince or Donnie (free GPU allowance used up; a CPU run of Hunyuan ruled out by the lead).
- The generated fingers were not used (curled and fused on the mesh); our rigged hands are joined at the cuff.
- Side stills are 1360x765, not 2720x1530 (time: a full-size still takes 170 to 300 s on this machine).
