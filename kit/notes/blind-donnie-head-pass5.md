# Blind review of Donnie's head, Pass 5

- What was judged: Pass 5 of Donnie's head (`agent/head-donnie` head `7b549853`; the renders are of `86a9179d`, the head files from code `ff86e24d`; the pack at `pipeline/look/bench/donnie_head_pass5/pack/`), six pictures with no word or mark in them: five pairs, the Target (a cut of F3's tile, or of P3 for the side view) on the left and the render on the right, each half 600 x 680, and a three-quarter view of the render alone. The pack was made before the width commit `dc745c5a` (B382), so the widths it shows are the earlier ones.
- Who: `donnie_head_blind_reviewer`, a fresh reviewer on its own machine, started by the lead Dec 4, 2026, at about 6:50 PM MT. Report received Dec 4, 2026, 7:09 PM MT.
- Scale: the written scale sent with the pictures; minimum 7, aim 9 (`config/showcase.json`).
- Which view shows what: `rest_front`, `rest_side`, `laugh`, `scowl` and `side_eye` are the pairs; `three_quarter` is the render alone. The key is `KEY.json` in the pack.
- Scores: rest front 5.5, rest side 5, laugh 4, scowl 4.5, side-eye 4. None reaches 7.
- Everything below the line is the reviewer's report as received.

---

BLIND REVIEW OF THE SIX PICTURES

All positions are pixels inside each 600 x 680 half (x from that half's left edge). "Left/right" always means the viewer's left/right. Measurements were taken from the pixels; where I only read them off a zoomed crop I say "about".

SCORES: rest_front 5.5 | rest_side 5 | laugh 4 | scowl 4.5 | side_eye 4

=====================================================
1. rest_front.png — score 5.5
=====================================================
What matches (so you know what I checked): eye spacing (iris centres about 180 px apart in both), iris size (about 35-37 px), brow span and height (tops at y 176-179 in both), mustache span (target x 190-420, attempt x 180-419), forehead width at y 150-200 (about 376-397 px in both), face width at mouth level (within 10 px), fringe tip height (lowest tips y 108-118 in both).

LIGHT
- The light comes from the opposite side. Target is lit from the left: forehead brightness falls from about 205 on the left to about 142 on the right. Attempt is lit from the right: about 114 on the left rising to about 200 on the right. Same reversal on the cheeks and jaw. This is the first thing seen.
- The attempt's shadow side is much darker and goes grey-brown: left forehead RGB about (160,127,111) against the target's (234,197,178); left jaw (167,132,115) against (215,175,153). The target has no part of the face that dark except under the chin.
- Attempt shadows have firmer edges (beside the nose, under the nose, beside the mouth). Target shading is soft everywhere.

SHAPE
- Eyes. Target has a thick upper lid band (about 8-10 px between crease and lash line) and a large puffy bag under each eye reaching about 25 px below the lower lid (to y about 292) with a clear curved crease. Attempt has a faint crease only and no bag; the eye reads as an opening cut in a smooth surface. Eye opening is about 60 px wide by 30 tall in the attempt against about 77 wide by 26 tall in the target: about 20% narrower and rounder.
- Iris. Target: dark textured iris, large pupil, one small crisp white highlight about 6 px. Attempt: flat brown disc with a flat grey patch about 20 x 17 px sitting over it and a small black pupil half hidden under that patch. It looks like a sticker or a cloudy eye. Eye whites are clean bright white with a hard dark line in the corners; the target's are dimmer and shaded.
- Hair fringe. Target: about 8 fat rounded clumps, each roughly 25-40 px wide. Attempt: about 13 thin sharp flat blades, 10-20 px wide, with knife points. Reads as spikes, not locks.
- Hairline corners. At y 100 the bare forehead is about 360 px wide in the target and about 305 px in the attempt (about 15% narrower): the attempt's hair closes in at the upper corners and gives an arched hairline where the target's is wide and square.
- Hair lower ends. Target ends in soft rounded outward flips at y about 545-575. Attempt ends in a jagged saw-tooth edge at y about 555-580 and is wider there (x 42-566 at y 560 against the target's 67-547).
- Nose. Attempt is about 131 px across the wings (x 232-363) against the target's 112 px (x 244-356): about 17% wider. Target is a round ball tip with clear wings and two dark nostril holes. Attempt is a flat wedge with a dark band along the whole underside and only weak nostril marks.
- Jaw. Below the mouth the attempt narrows faster: skin width at y 500 is 351 against 363, at y 530 is 305 against 330, at y 560 is 284 against 319. The target's lower face is a broad heavy U; the attempt's tapers.
- Chin. Target: soft shadow under the chin and a vertical dimple line at about x 357, y 515-560. Attempt: no dimple, two hard horizontal creases at y about 578 and 602.
- Ears. Target ears stand out to x 42 and x 557 (516 px across at y 300). Attempt: x 56 and x 543 (488 px). About 14 px less each side.
- Brows. Attempt inner ends are about 30 px thick and cut square; target about 20-22 px with rounded ends. The attempt brows are raised slabs with sharp edges.
- Mustache. Target tapers to rounded tips. Attempt keeps full thickness to the ends, which are chopped flat. The centre gap is about 6 px of bare skin in the attempt; in the target it is a 2-3 px line.
- Mouth. Target lower lip has a clear lower edge at y about 462. Attempt lower lip has no edge. A grey-blue sliver about 3 px tall shows between the attempt's lips from x about 262 to 345; the target's lips meet in a dark red line.

COLOUR
- Brows and mustache are far darker in the attempt: about RGB (62-69, 50-58, 48-57) against the target's (117-135, 84-106, 77-99). Near-black against warm mid-brown.
- Hair is greyer: saturation about 10-11 against 14-21. Charcoal against warm chestnut.
- Nose tip: target is pink-red; attempt is the same peach as the forehead.
- Cheek blush: target has a clear pink patch on both cheeks. Attempt shows one only on the right; the left is lost in grey shadow.
- Lips: attempt is a blurred pink smudge spreading to y about 470.

MATERIAL
- See the overall line at the end. On this picture: skin on the shadow side shows directional scratchy streaks; target skin has a fine even stipple. Hair is covered in stacked parallel ridges like contour lines, with ring-shaped whorls at the upper left and upper right (about x 60-180 and 440-550, y 0-50).

MOOD
Target: a tired, pouchy, slightly wary middle-aged man, deadpan. Attempt: a younger, leaner, alert man with a blank stare. The missing eye bags and lids take away the weariness.

=====================================================
2. rest_side.png — score 5
=====================================================
What matches: the profile outline from forehead to chin sits within 6-9 px of the target once a uniform shift of about 6 px is allowed (nose tip x 50 against 56 at y 343-344; chin x 93-104 against 92-109). Nose projection beyond the brow is about 40 px in both.

SHAPE
- Eye. In the attempt the eye is a blank white wedge (about x 127-143, y 280-298) with no iris showing. The target shows a dark iris, lids, a bag below and crow's-foot creases behind. Worst single fault in this view.
- Mouth. Target mouth is open: cream upper teeth show at about x 93-122, y 395-410, lips parted about 15 px, lower lip pushed out to x 87 at y 440. Attempt mouth is shut, lower lip 9 px further back (x 96 at y 440).
- Nose. Target is a round bulb with a rounded underside and a distinct wing. Attempt is a straight wedge to a sharper point with a flat underside at y about 355-358 and almost no wing.
- Ear. Target ear is upright, about 55 wide by 106 tall (x about 300-356, y 270-378), a clean C. Attempt ear leans backward by roughly 20-25 degrees, is about 92 tall, sits about 20 px further back (rear edge x about 378), and its lobe runs into the jaw as a long smeared ramp.
- Fringe. Target: a thick tuft curling forward and down to x 95 at y 200. Attempt: thin flat blades ending at x about 113-125, about 19-23 px less forward, with a gap of background visible between blades and forehead.
- Hair top. Attempt is 14 px taller (top at y 51 against 65) with a hump.
- Hair back and bottom. Attempt sticks out further at the bottom (x 505 at y 513 against x 483 at y 468) and ends in a flat cut with saw-teeth. The target curls under softly.
- Sideburn. Target: a rounded lobe of hair in front of the ear (about x 263-300, y 270-325). Attempt: a sharp triangular notch.
- Brow tail ends in a sharp spike at about x 175, y 272; the target's ends blunt.
- Mustache. Attempt is a thick ridged roll; target is a thinner band with fine comb lines that droops past the mouth corner.

COLOUR
- Mustache and brow much darker: about (60,50,48) against (131,94,83).
- Hair greyer (saturation about 10 against 18-21) with no lighter strands. The target has light streaks along the strands.
- Target nose and cheek are pinker.

MATERIAL
- Hair: target has deep grooves and separate overlapping locks. Attempt is one smooth shell covered with fine parallel ridges.

LIGHT
- Similar direction here. The attempt's forehead is dimmer (about 214,171,149 against 236,200,180).

MOOD
Target: mouth ajar with teeth showing, eye creased, mid-word or half-grinning. Attempt: mouth shut, blank white eye, lifeless.

=====================================================
3. laugh.png — score 4
=====================================================
SHAPE / MOOD-CARRYING
- Mouth shape. Target corners are pulled out and up to about x 172 and x 408 at y about 425: about 235 px wide, a broad smile. Attempt corners are at about x 212 and x 390, lower (y about 440) and hidden under the mustache ends: about 180 px wide, about 23% narrower, no upturn. The attempt's opening is a dropped round hole.
- Mouth height. On the centre line the target opening runs y 424-494 (70 px); the attempt's runs y 412-504 (92 px), about 30% taller. Attempt lower lip is 36 px thick (y 506-542) against 24 px (y 496-520), and its lower edge is about 20 px lower.
- Teeth. Target: even upper row about 27 px tall, x about 185-378, warm cream (about 190,163,136), plus a neat arc of lower teeth at y about 470-495. Attempt: upper teeth about 37 px tall (10 px longer), whiter and greyer (about 178,170,152), dark gaps between them, no lower front teeth, and grey blocks at both sides (about x 218-240 and 388-412, y 448-480) that look like stray back teeth.
- Eyes. Target: lower lids pushed up into a straight line with fat bags beneath (to y about 285), creases at the outer corners, raised cheeks; the eyes smile. Attempt: upper lids simply lowered (opening about 17-19 px), no lower-lid lift, no bags, no creases; the eyes look sleepy.
- Brows. The target's brows stay where they are at rest (tops y 180-183; rest 177-179). The attempt's go up 20 px (tops y 157). In this picture they sit about 25 px higher than the target's.
- Cheeks. Target has deep folds from nose wings to mouth corners and bulging cheeks. Attempt folds are faint and the cheeks do not rise.
- Mustache. Target stretches thin and wide and follows the smile (x 174-436). Attempt is a thick downward arch (x 159-439) that reads as a frown line over the mouth and covers the upper lip and corners.

COLOUR
- Mouth interior: target is rich dark red (about 76,27,25); attempt is duller brown-black (about 50,30,30).
- Brows and mustache near-black, as before.

LIGHT
- Reversed side to side, as in rest_front.

MATERIAL
- The teeth look like hard separate dentures.

MOOD
Target: a big warm belly laugh, eyes creased with pleasure. Attempt: a man shouting or singing "aah" with drowsy eyes and raised brows; startled or yelling, not amused.

=====================================================
4. scowl.png — score 4.5
=====================================================
SHAPE / MOOD-CARRYING
- Mouth. Target has a clear closed mouth line bent into a strong downward arch (x about 221-378, corners about 20-28 px lower than the centre) with pressed lips. The attempt has no mouth line at all, only a blurred pink patch and a soft shadow arc at y about 440-450. I cannot tell what the attempt's lips are doing.
- Mustache lower edge. In the attempt it is a zigzag saw-tooth (about y 400-415 across the width) and it covers the upper lip. The target's edge is smooth and the lip shows beneath.
- Chin. Target chin is bunched up into a dimpled lump with a vertical cleft. Attempt chin is smooth with a horizontal fold at y about 520-530.
- Brows. Target brows keep their arch and drop as a whole, with heavy skin bulges above the inner ends and two deep vertical furrows between. Attempt brows tilt into a steep straight V (outer top y about 186, inner bottom y 249, about 16 px lower than the target's inner ends at y 233); furrows are three shallow lines; no bulges.
- Eyes. Target has thick lids and big bags. Attempt opening is about 19 px against about 25 px, with no bags.
- Folds beside the mouth and nose are deep in the target, faint in the attempt.

COLOUR / LIGHT
- Same as rest_front: brows and mustache near-black, light reversed, left side of the face grey.

MOOD
Target: sour, disgusted, deeply unimpressed; the mouth does most of it. Attempt: a stern cartoon-angry glare from the brows with an unreadable mouth; more "cross" than "disgusted".

=====================================================
5. side_eye.png — score 4
=====================================================
SHAPE
- Head attitude. The target's head is cocked: the line through the two irises slopes about 7 degrees (right eye about 23 px higher than the left), the top of the head sits about 30 px further left than the attempt's (outline x 24-510 against 56-543 at y 120), and the iris centres are about 177 px apart against 187, so the head is also slightly turned. The attempt's head is dead upright and square-on: 0 degrees slope. This changes the whole read.
- Mouth. Target: closed lips in a lopsided slanted smirk, full lower lip pushed out and pulled to the lower left, a clear dark lip line. Attempt: no lip line, a pink smudge under the mustache. The mustache is slanted to imitate it (left end down to y about 462, right end to y about 431).
- Lower brow (left). Attempt top is at y 183; target at y 206. About 23 px higher in the attempt, so it does not press down on the eye the way the target's does.
- Raised brow (right) matches in height (tops y 142 and 144), but the attempt's is a thick bent slab.
- Eyes. Gaze direction matches (both irises pushed to the right). Squint asymmetry is there (attempt left about 17 px, right about 29 px), but the wide-open right eye with clean white and the flat grey patch looks startled. The target's right eye is hooded with a bag under it.
- Chin. Target is bunched with a dimple and a fold; attempt is smooth.

LIGHT / COLOUR
- As rest_front.

MOOD
Target: a sceptical, knowing sidelong look with a smirk, head cocked; "oh really?". Attempt: a stiff head-on stare to the side with one brow up; alarmed or annoyed, no smirk, no humour.

=====================================================
three_quarter.png (attempt alone) — what looks wrong or unfinished
=====================================================
- Fringe: flat sharp blades like cut paper, standing off the forehead.
- Hair surface: stacked ridges like contour lines or layer lines everywhere; a whorl-shaped dent above the temple (about x 330-380, y 140-170); a lump on the side of the hair at about x 400, y 260.
- Hair bottom: a flat cut underside with saw-tooth spikes at the back (about x 460-560, y 460-510). It looks like a helmet shell, not hair.
- Hair edge in front of the ear ends in a hard stepped corner (about x 430, y 320).
- Brows: thick dark slabs with a square-cut inner end and a knife-point tail. The far brow wraps round the edge of the face as a blob.
- Mustache: two ridged rolls with a visible seam and gap in the middle and flat chopped ends. It sits on the face like something stuck on.
- Nose: a straight-sided wedge with a hard flat underside and no nostril visible.
- Eyes: no lids to speak of, no bags; irises are flat dark discs with no highlight; whites very clean. They look like glass inserts.
- Mouth: lower lip is a pink airbrushed patch with no edge; a dark slit between the lips.
- Ear: almost no inner detail; the front of the ear runs into the cheek as a smooth ramp with no clear join; it looks large and set back.
- Cheek and jaw: smooth flat planes with one airbrushed blush spot. The face is noticeably lean.
- I cannot tell from this picture whether the back of the head is finished.

=====================================================
OVER ALL THE PICTURES
=====================================================
Five largest differences, in order:
1. Eyes: the target's thick lids and big under-eye bags are missing in every view. The irises are flat discs with a flat grey patch instead of a small sharp highlight, and in profile the eye is a blank white wedge with no iris.
2. Mouth and expression: closed-mouth expressions have no lip line (scowl, side_eye), the laugh is a narrow dropped hole about 23% narrower and about 30% taller than the target's wide upturned laugh, and the side_eye head is upright where the target's is cocked about 7 degrees. Faces do not bunch (no cheek lift, no chin lump, weak folds). The moods come out as shouting, stern and startled where the target is laughing, disgusted and sceptical.
3. Hair, brows and mustache: near-black slabs (about RGB 62-69, 50-58, 48-57) with square-cut ends against the target's warm mid-brown (about 117-135, 84-106, 77-99) with rounded ends. Fringe is about 13 thin blades instead of about 8 fat clumps. Hair is a ridged shell with saw-tooth lower edges and a narrower forehead at the top corners (about 305 against 360 px at y 100).
4. Light: reversed left to right in all four front views, with a much darker, greyer shadow side (left forehead about 160,127,111 against 234,197,178) and firmer shadow edges.
5. Face shapes: nose about 17% wider across the wings and a flat wedge instead of a round pink ball; jaw 12 to 35 px narrower below the mouth; ears about 14 px less proud each side and, in profile, leaning back and smeared into the jaw; no chin dimple.

Same man: nearly. Same haircut, mustache and layout, but leaner, younger and blank-eyed. In the three expression pictures a viewer would call him a different person.

Same material: no. It looks like a computer-rendered smooth matte plastic or digital-sculpt figure with stuck-on rubber brows and mustache, glass-bead eyes, denture-like teeth and a ridged moulded hair shell, under a harder light, not soft-lit modelling clay with fine surface stipple.
