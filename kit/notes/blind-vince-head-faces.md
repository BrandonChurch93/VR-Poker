# Blind review of Vince's head, the faces pack

- What was judged: Vince's head on `agent/head-vince` (code `da36d993`; the pack `a16f2ebc` at `pipeline/look/bench/vince_head_blind/0157utc_da36d993/`), six pictures with nothing written on them: A rest from the front, B rest in left profile, C the laugh, D the scowl, E the sideways look, each the Target (a copy of F2's tile; for B a tile of P2 enlarged by 2) on the left and the render on the right, 1200 x 896 a half; and F, a three-quarter view of the render alone.
- Who: `vince_head_blind_reviewer`, a fresh reviewer on its own machine, started by the lead Dec 4, 2026, at about 7:06 PM MT. Report received Dec 4, 2026, 7:25 PM MT.
- Scale: the written scale sent with the pictures; minimum 7, aim 9 (`config/showcase.json`).
- Which view shows what: as above; the key is `key.json` beside the pack.
- Scores: A 5.5, B 4.5, C 5, D 5.5, E 4.5. None reaches 7.
- Everything below the line is the reviewer's report as received. MEASURED, BY EYE and DERIVED are its own labels.

---

BLIND REVIEW OF A.png TO F.png

Conventions. "Left/right" means the viewer's left/right. "Target" is the left half, "build" the right half. Coordinates are whole-picture pixels (x0, y0, x1, y1). Pupil distance (PD) is 166.9 px in the target and 167.0 px in the build (picture A), so 1 PD = 167 px in both halves. Eye rows in A: target 386, build 391 (build sits 4 to 5 px lower). In B only one eye shows, so I used the same 167 px and the nose-root column (deepest point of the outline between brow and nose: x=370 target, x=1570 build) as the shared reference.

A. SCORES

- A (rest, front): 5.5. Worst: the nose is a different nose, a narrow pointed tip with black nostril slits where the target has a round ball tip with round, crisply outlined wings.
- B (rest, profile): 4.5. Worst: the neck is 70 to 78 px (0.42 to 0.47 PD) thicker at the back with no jaw line, and the nose sticks out 22 px further and ends in a low point.
- C (laugh): 5. Worst: the brows go up where the target's come down, and the teeth are separate cream blocks with grey side teeth where the target has two smooth white bands.
- D (scowl): 5.5. Worst: the same rest differences (nose, faint mouth, thin pick), plus the build narrows its eyes where the target does not.
- E (sideways look): 4.5. Worst: the target tilts its head 5.6 degrees, squints one eye and pulls the mouth up on one side; the build only moves its eyes and one brow.

None of the five reaches 7. Zero of five.

F (no score). It holds together as the same built head seen in the right halves of A to E: same brows, nose, hair mass and ears, and it reads as one solid head. What breaks: the nose wing reads as a separate lump with a dark gap above the nostril at about (565,474,583,480) and a pale notch inside the nostril at about (540,497,552,503). The pick reads as a 35 px near-vertical peg lying on the lower lip (83 degrees from horizontal, from (573,560) to (578,595)), not something held in the corner of the mouth. The brows are flat stripes with no thickness, the hair behind the ear has a zigzag crack pattern at about (850,300,900,340) and a ragged lower edge at rows 555 to 565, and the cheek has a dent at about (735,540) and scratch-like lines.

B. DIFFERENCES, WORST FIRST

1. Nose, front. Picture A (also C, D, E). Build box (1730,440,1870,530). Target box (530,440,670,530).
- Target: round ball tip, round wings with a crisp crease around each, no nostril holes showing. Build: narrow pointed tip, two black nostril slits, wings with no edge.
- Wing crease strength at rows 480 to 490: about 22 lum per px in the target, about 5 in the build. MEASURED.
- Wing-to-wing width is the same: 116 px target, 113 px build (0.70 and 0.68 PD). MEASURED.
- Nostril slits darker than lum 85: build has two, at (1752,495,1782,511) and (1823,495,1844,505). Target has none. MEASURED.
- Tip width at row 510: about 45 px target (0.27 PD), about 28 px build (0.17 PD). BY EYE off an 8x crop, plus or minus 3 px.
- Tip bottom is 13 px lower in the file, 9 px lower against the eye row (0.05 PD). DERIVED.

2. Nose, profile. Picture B. Build box (1455,480,1600,640). Target box (275,480,420,620).
- Sticks out from the nose root 110 px in the build, 88 px in the target (0.66 against 0.53 PD). MEASURED.
- Target tip is blunt: the outline stays within 2 px of its front over rows 554 to 592 (39 rows). Build tip is a point: rows 587 to 604 (18 rows), centred about 23 px lower (0.14 PD). MEASURED.
- Target wing is a round swelling. Build wing is a sausage-shaped lump with a dark slit at about (1565,558,1578,562), and the tip has flat corners. BY EYE.

3. Neck and nape, profile. Picture B. Build box (1880,620,2160,820). Target box (680,620,900,760).
- Back edge measured from the nose-root column: row 700, 517 px build against 439 px target; row 720, 511 against 441. That is 70 to 78 px thicker (0.42 to 0.47 PD). MEASURED.
- Target hair curls in under at the nape. Build hair is cut off square at about row 695 between x=1985 and x=2150. BY EYE.
- Target has a shaded jaw edge running from about (690,600) to (560,720). Build has none; cheek runs straight into neck. BY EYE.
- Build neck has a vertical groove at about x=1905, rows 640 to 780. Target has none. BY EYE.

4. Brow, profile. Picture B. Build box (1545,300,1750,382). Target box (376,312,498,384).
- Length 196 px build, 118 px target (1.17 against 0.71 PD). MEASURED.
- Build brow starts 21 px in front of the nose-root column, on the outline itself. Target brow starts 8 px behind it. MEASURED.
- Target brow is a short peaked arch (peak at about (440,314)). Build brow is a long even band trailing onto the temple. BY EYE.
- Target shows the far brow poking past the forehead at (354,349,366,384). Build shows none. MEASURED.

5. Eye, profile. Picture B. Build box (1585,428,1645,468). Target box (418,430,488,466).
- Eye front sits 20 px behind the nose-root column in the build, 53 px in the target. The build eye is 33 px (0.20 PD) nearer the front outline. MEASURED, plus or minus 3.
- Opening 50 px long by 34 high in the build, 60 by 30 in the target. Visible iris band 8 px wide against 14. MEASURED off a 7x crop, plus or minus 2.
- Eye white sRGB (231,217,203) build, (178,160,150) target, averaged over the white area. MEASURED.
- Target lids are thick and folded with wrinkles behind the eye. Build lids are thin and smooth. BY EYE.

6. Mouth at rest. Picture A. Build box (1715,535,1900,610). Target box (515,540,700,610).
- Lip line: darkest lum along it about 45 in the target, about 100 in the build, against surroundings of 120 to 150 in both. The build's mouth line is faint. MEASURED.
- Upper lip: target sRGB (153,96,81) over (560,558,620,564); build (167,122,105) over (1760,552,1820,558), which is the build's skin colour. The build has no distinct upper lip. MEASURED.
- Line shape: target centre at row 571 with corners at 566 to 568 (centre 3 to 5 px lower than corners). Build centre at 559 to 561 with corners at 565 to 569 (centre 5 to 9 px higher). MEASURED.
- Lip centre to eye row: 185 px target (1.11 PD), 170 px build (1.02 PD). DERIVED.
- Mouth width is about the same (about 158 against 160 px). MEASURED.
- Build has a soft second band under the lower lip at about rows 590 to 600. BY EYE.

7. The pick. All pictures. In A: build box (1840,558,1906,594), target box (642,560,712,606).
- A: thickness about 9 px target, about 5 px build. Angle below horizontal 30 degrees target, 25 degrees build. Colour sRGB (223,178,144) target, (204,154,110) build. MEASURED from a colour mask.
- B: pick area 1007 px target, 373 px build. Length 99 against 92 px. Angle 23 against 22 degrees. MEASURED.
- C: target pick comes out from between the teeth and crosses the lower lip, starting at about (627,568). Build pick starts at (1858,584), on the outer slope of the lower lip, outside the opening. Start point MEASURED; "outside the opening" BY EYE.
- Build pick has the same length (62 to 64 px) and angle (24.6 to 25.0 degrees) in A, C, D and E. MEASURED.

8. Hair, front. Picture A (same in C, D, E). Build box (1590,95,2010,300). Target box (395,80,805,300).
- Top of hair at row 100 build, row 86 target: 14 px lower (0.08 PD). MEASURED.
- Crown width at row 120: 141 px build, 196 target. At row 140: 214 against 264. That is 50 to 55 px narrower (0.30 to 0.33 PD). MEASURED.
- Hairline: target dips about 23 px at the centre (row 209 against about 186 at x=500 and x=700). Build dips about 12 px. BY EYE off a 3x crop.
- Build outline is a regular saw-tooth. Side outline roughness 1.27 px sd build, 0.80 target. MEASURED.
- Sideburns in front view: target tapers to a point at about row 460. Build ends blunt at rows 432 to 447, about 30 px wide. BY EYE.
- Build shows dark hair slivers beside the jaw under each ear at (1641,525,1649,558) and (1949,525,1957,559). Target shows none. MEASURED.

9. Hair, profile. Picture B. Build box (1600,60,2160,700). Target box (400,60,960,700).
- The top outline matches within 2 px. MEASURED.
- Brightness spread inside the hair: side box 5.3 lum sd build against 33.1 target; top box 3.6 against 19.8. The build hair has no strand sheen. MEASURED over (1920,250,2020,330) and (700,250,800,330); (1720,90,1820,115) and (520,110,620,150).
- Temple: target hairline is a round bay. Build is a straight line at about row 190, then a stepped corner from about (1835,200) to (1800,290). BY EYE.
- Build hair is coarse stair-stepped ridges. Target is fine strands. BY EYE.

10. Neck, front. Picture A (same in C, D, E). Build box (1690,636,1910,670). Target box (480,630,720,700).
- Build shows a bare straight-sided neck post 196 px wide (1.17 PD), edges at x=1702 and x=1898, rows 644 to 662, with background showing between jaw and collar on both sides. MEASURED.
- Target shows no neck at all; the collar meets the jaw.
- This reads wrong: a post with hard corners under the jaw, and daylight either side of it.
- The build chin hangs about 22 px over the collar front (collar top row 667, chin bottom row 689). MEASURED.

11. Chin. Picture A. Build box (1740,640,1860,692). Target box (540,640,660,700).
- Chin bottom at row 689 build, 698 target. Eye row to chin: 299 px build (1.79 PD), 312 px target (1.87 PD). MEASURED and DERIVED.
- Target has a dimple at about (603,662) (lum drops from 223 to 155 there). Build has none. MEASURED.
- Right side of the chin outline is about 15 px higher in the build. BY EYE.

12. Eyes at rest. Picture A. Build box (1665,370,1935,408). Target box (470,368,725,406).
- Iris: target is one near-black disc (lum 21 to 25). Build is a brown ring (lum 45 to 49) around a black pupil (lum 36 to 39). MEASURED.
- Target has a white glint on the right iris. Build has none. BY EYE.
- Opening widths 77 and 77 px build, 69 and 73 target. MEASURED.
- White showing outside the iris: 30 to 31 px build, 22 to 23 target. Inside: 13 to 14 build, 15 to 19 target. The build's irises sit toward the nose; it reads slightly cross-eyed. MEASURED.
- Right eye white lum about 231 build, about 204 target. MEASURED.
- Opening height is the same (25 to 27 against 26). MEASURED.

13. Brows, front. Picture A. Build box (1640,280,1960,350). Target box (440,282,756,345).
- Area 3569 and 3368 px build, about 2933 and 2512 target (22% and 34% more). Mean thickness 27 and 25 px against 24 and 20. Length 132 to 134 px against about 126 to 127. MEASURED.
- Colour: build sRGB (61,56,59) and (79,75,79), neutral grey. Target (73,59,60) and (80,66,68), warmer. MEASURED.
- Build brows are flat, untextured, with square-cut inner ends. Target brows are ridged with rounded ends. BY EYE.
- Tops sit at the same rows within 2 px. MEASURED.

14. Forehead lines. Picture A. Build box (1700,215,1900,285). Target box (500,235,700,280).
- Build: three lines at rows 229, 249, 277, each 8 to 12 lum deep. Target: two, at row 244 (4 lum, faint) and row 272 (11.5 lum). MEASURED.
- Build has short vertical scratch marks at about (1705,235) and (1718,262). BY EYE.

15. Marks on the build's nose and cheeks. Picture C worst (also A, D, E, F). Build box (1725,435,1880,495). Target box (525,435,680,495).
- Black specks 3 to 8 px across at about (1745,442), (1735,464), (1846,441), (1862,465), (1750,488), (1847,488), and a grey smudge about 25 by 15 px at (1730,455,1755,470). BY EYE off a 6x crop.
- Minimum lum 55 against a local median of 130 in the left wing box. MEASURED.
- Target has no such marks. Build cheeks also carry thin scratch-like lines. BY EYE.

16. Skin colour and light. Pictures A and B.
- A, lit cheek over (1890,450,1940,490) and (690,450,740,490): build sRGB (235,171,147), target (214,159,138). Brighter and more saturated (0.69 against 0.48). MEASURED.
- A, shadow side above the mouth over (1770,530,1830,550) and (570,530,630,550): build (169,124,106), target (195,148,128). Left ear: build (122,92,80), target (166,112,98). The build has harder light-to-dark contrast across the face. MEASURED.
- B, forehead: build (244,188,165), target (225,187,166). B, cheek over (1700,560,1780,640) and (500,560,580,640): build (202,152,132) with lum sd 3.9, target (172,124,103) with lum sd 15.9. The build's side face is flat and pale where the target is shaded and textured. MEASURED.

17. Ears. Pictures A and B. A build boxes (1578,365,1645,525) and (1955,365,2020,525). A target boxes (376,365,445,530) and (755,365,822,528).
- Outline matches: tops at rows 369 build, 367 to 370 target. Lobes end at row 519 build, 525 to 528 target (6 to 9 px shorter). MEASURED.
- Target ears have a rolled rim and an inner bowl. Build ears are plain flaps in front view. BY EYE.
- B: build ear has a pointed back corner at about (2047,490). Target ear is a round C. Size about 152 by 207 px build, 143 by 204 target, read off plus or minus 4. BY EYE.

18. Under-eye bags and crow's feet. Pictures A and C. Build box (1665,400,1940,445). Target box (465,400,735,445).
- Bag crease is in the same place (rows 432 to 435) with similar depth (lum range 79 to 86 build, 92 to 103 target). MEASURED.
- Target has wrinkle lines fanning from the outer eye corners. Build has almost none. BY EYE.

C. THE FACE BEING MADE (apart from rest differences)

Picture C, laugh.
- Mouth opening matches: 174 px wide build (1712 to 1886), 177 target (509 to 686); about 52 against 50 px high at the centre. MEASURED off 6x crops, plus or minus 3.
- Jaw drop matches: chin goes down 15 px build (689 to 704), 14 target (698 to 712). MEASURED.
- Lids match: opening 12 to 13 px build, 13 to 14 target. MEASURED.
- Brows go the wrong way. Target brow tops drop 10 and 15 px from rest (292 to 302, 284 to 299). Build brow tops rise 10 and 4 px (294 to 284, 282 to 278). In C the build's brows sit 18 and 21 px higher than the target's (0.11 to 0.13 PD). MEASURED.
- Mouth shape: target opening is lopsided, deepest left of centre, with the lower lip riding up under the pick. Build opening is a symmetric crescent. BY EYE.
- Teeth: target shows about 8 upper teeth as one smooth band and a thin lower band of 3 or 4. Build shows about 11 or 12 separate upper blocks with dark gaps, 4 large lower front teeth, and grey side teeth climbing both sides at about (1738,560,1760,585) and (1845,560,1868,585). BY EYE.
- Tooth colour on a front tooth: build sRGB (236,223,197), target (189,170,157). Brighter and yellower. MEASURED.
- Target shows a pink tongue. Build shows a flat maroon patch. BY EYE.
- Cheeks: target cheek pads push up under the eyes with deep folds and crow's feet. Build folds are fainter. BY EYE.
- Gaze: straight in both.

Picture D, scowl.
- Inner brow ends drop the same: 17 and 20 px target, 20 and 21 build. MEASURED.
- Right brow top is 7 px higher in the build (292 against 299). MEASURED.
- Lids: target opening stays at 26 to 27 px, as at rest. Build opening shrinks to 20 to 21 px from 25 to 27. The build squints about 6 px (0.04 PD); the target does not. MEASURED.
- Mouth: lip centre rises 18 px target (571 to 553), 22 px build (560 to 538). Target corners stay put; build left corner rises 14 px. Downward arc 15 px target; 17 px (left) and 27 to 31 px (right) build. MEASURED.
- Lip centre to eye row: 156 px build (0.93 PD), 174 target (1.04 PD). The build's mouth sits 18 px nearer the eyes. DERIVED.
- Chin rises 13 px target, 10 build. MEASURED.
- Gaze: straight in both. Both show two vertical furrows between the brows. BY EYE.

Picture E, sideways look.
- Head: target is tilted 5.6 degrees (ear tops at rows 381 and 338) and shifted about 12 px left. Build is upright (0.3 degrees). MEASURED. This is pose, but it is most of what a viewer sees.
- Gaze: both look to the viewer's right. Left iris touches the inner corner in both. Right iris touches the outer corner in the target; the build leaves about 11 px of white (0.07 PD). MEASURED, plus or minus 3.
- Lids: target squints the left eye to about 18 to 20 px (BY EYE off crop), right eye 24 px (MEASURED). Build opens both to 28 and 29 px, wider than its own rest. MEASURED.
- Brows: the two brow tops differ by 61 px in the target (rows 319 and 258), 34 px in the build (300 and 266). MEASURED. Taking out the head tilt (about 20 px) and what is already uneven at rest, the added split is about 33 px target, about 22 px build. DERIVED.
- The lowered brow drops 27 px from rest in the target, 6 px in the build. MEASURED.
- Mouth: target lip line slopes 15.2 degrees in the file, about 9 degrees after taking out the tilt. Build slopes 6.8 degrees, 4.9 more than its rest. DERIVED.
- Target upper lip lifts on the right and the lips part slightly on the left. Build lips look as at rest. BY EYE.

D. WHAT I COULD NOT JUDGE

- The back, top and right side of the head. Only front, left profile and one three-quarter view are given.
- F against a target. There is no target for the three-quarter view, so F is judged only against the build's own other pictures.
- Whether the tilt in E was meant to be matched or is only how the target was posed.
- Teeth and tongue at rest, and the inside of the mouth beyond what C shows.
- How the face moves between poses. These are stills.
- The neck below the collar line, and the neck's true front in the target, which the collar hides.
- Whether the colour and contrast differences come from the surface of the head or from how each picture was lit.
- The far side of the nose and the far ear in profile.
- Fine skin texture in the build's shadow side; A's left ear and left cheek are too dark to read.

CHECK. I ran a sample of the numbers a second time with fresh code: pupil distance (166.9 and 167.0), eye rows (386 and 391), hair top rows (86 and 100 in A; 85 and 97 in C), profile nose projection (88 and 110), profile back edge at rows 700 and 720 (439/441 and 517/511), head tilt in E (5.6 and 0.3 degrees), chin bottom row (698 and 689), pick angle in A (30.4 and 24.7 degrees). All came back the same. One number did not hold: the gap between the brows. Measured between brow bounding boxes it is 62 px target against 51 px build; measured along rows 318 and 322 it is 61 against 56 to 59. I therefore left it out of the list as a difference.
