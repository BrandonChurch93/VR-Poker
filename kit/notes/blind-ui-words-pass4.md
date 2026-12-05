# Blind review of the in-world words, Pass 4

- What was judged: Pass 4 of the in-world words (`agent/ui-words-phase7` `18ef34d0`), eleven pictures under neutral names with their metadata stripped: `view_01` to `view_08` (stills from the seat in the joined scene of the page, film tier, 1280x720) and `sheet_01` to `sheet_03` (the flat sheets of the caption lettering, the ranking card, the help card and the watch).
- Who: `ui_words_pass4_reviewer`, a fresh reviewer on its own machine, started by the lead Dec 4, 2026, 3:13 PM MT. Report received Dec 4, 2026, 3:44 PM MT.
- Scale: the written scale sent with the pictures; minimum 7, aim 9 (`config/showcase.json`).
- Which view shows what, as the report itself describes them: `view_01` and `view_02` Sal's caption in two parts of one line; `view_03` the left man's caption; `view_04` the right man's caption; `view_05` the watch on the raised left wrist; `view_06` and `view_07` the help card (07 with "Leave the table" held); `view_08` the ranking card raised.
- Everything below the line is the reviewer's report as received. MEASURED, BY EYE, DERIVED and JUDGED are its own labels.

---

REVIEW REPORT: eleven pictures (view_01–08, sheet_01–03)

How taken: PIL/numpy on the full-size PNGs (crops enlarged 4–8x, pixel rows/columns counted, colours averaged over stated boxes, plate corners from the difference between views). Camera worked out from five room uprights in view_08: about 514 px focal length (9 px per degree mid-picture), looking down about 10.4 degrees, room horizon at y≈266. Boxes are (x0, y0, x1, y1) in 1280x720 view pixels unless a sheet is named. I re-ran a sample of the numbers at the end (hand/sleeve colours, plate boxes, view 06/07 difference) and got the same values.

## A. Scores

1. Captions: 5.5. Worst fault: the two side men's plates are not level with the room; each is rolled about 10–12 degrees (left plate falls to the right, right plate rises to the right) while kegs, bottles and door frames beside them stay upright. Close second: the plate is a see-through flat sheet with no thickness, support or shadow, lit the same everywhere, lying over the men's hands and the cards they hold.
2. Face pictures: 6. Worst fault: Sal's picture does not look like the Sal sitting behind it (grey side hair and grey brows, wide round staring eyes, small nose, against dark hair and brows, heavy-lidded eyes, large nose), and all three are drawn in a different, smoother doll style than the room. At game size the face is about 22 px with 3 px eyes.
3. Watch: 5. Worst fault: the raised left hand and sleeve do not match the resting ones. Raised hand is brown (115,61,38) against pale peach (244,185,153); raised sleeve is near-black navy (15,21,29) against grey-blue (92,97,113); and the raised sleeve has pure black lens-shaped holes along its top.
4. Help card: 4.5. Worst fault: it is not a small card. It is 4 to 4.6 times the watch's width and about 10% of the whole view, standing on a gold bracket one sixth its width, lit evenly by itself while the hand next to it is in shade. It reads as a signboard, not a card on a wrist.
5. Ranking card: 3.5. Worst fault: in view 08 it hangs in the air; no hand holds it (both of the player's hands lie on the table). Letters are 5 px tall with black-on-paper contrast 3.8:1, and the card's outline is broken into three bands.

None of the five reaches 7.

## B. Faults, worst first

1. view_08 (757,378)–(900,555): ranking card is held by nothing. Player's hands are at y≈600–700 on the table; the card's old place on the table (859,606)–(943,654) is bare felt. MEASURED (old place mean colour changes from card to felt (80,102,61)); no hand near card BY EYE.
2. view_06 / view_07 (301,113)–(613,449): help card is 272–313 px wide by 287–336 px tall against a watch case of about 68 px (dial 42x44). "Small card" is not met. MEASURED.
3. view_05 (0,330)–(720,520) against (760,620)–(860,715): raised left arm does not match resting arm. Skin and sleeve colours as in A.3; the darkening is not one even shade (skin falls to 0.47/0.33/0.25 of resting R/G/B, sleeve to 0.16/0.22/0.26, the dial on the same wrist only to about 0.7). MEASURED.
4. view_03 (145,406)–(531,496) and view_04 (721,432)–(1143,524): side plates rolled against the room. Left plate's top and bottom edges meet at (1634,449), right plate's at (−486,480); lines level with the room must meet on y≈266. That puts the plates' long axis 9.3° (left) and 9.8° (right) off level, each sloping down toward the table middle. Re-drawn as if the head turned to look straight at each plate: left plate rolled +10.4°, right plate −11.8°, Sal's plate 0.4°. MEASURED corners; roll DERIVED from them and the camera model.
5. view_07 (471,330)–(597,405): the "Leave the table" box shows a red border and a bar about 75% full, but nothing touches it. The right hand is still flat on the table; no finger, pointer or ray. Only about 1,000 pixels differ between view 06 and 07, all inside this box. MEASURED.
6. view_05 (46,352)–(107,360), (308,361)–(360,368), (182,361)–(201,365), (212,335)–(230,345); view_06 (84,441)–(132,474), (139,441)–(163,462), (329,445)–(360,450): pure black patches on top of the raised sleeve, reading as holes in the arm. 473 near-black pixels in view 05, about 1,750 in view 06. MEASURED.
7. view_06 (301,113)–(613,449): help card paper is the same brightness corner to corner ((206,174,144) and (207,174,145)), close to its sheet colour (216,199,167), while the hand beside it is (127,67,43) and the ranking card drops from (245,208,178) on the table to (140,101,62) when raised to face the player. The help card looks lit by itself, not by the room. MEASURED.
8. view_08 (757,378)–(900,555): ranking card raised has black:paper contrast 3.8:1, red:paper 2.6:1, red:black 1.43:1. Red and black suits are close to the same dark brown. Capital letters 5 px. "Flush" reads as "Rush". MEASURED contrast and height; misreading BY EYE.
9. view_08 (757,378)–(900,400), (757,531)–(900,553), and the lower right corner from y≈500: the card outline is in three pieces: a top band at a different slant, the body, a bottom band, and a corner that juts about 6 px past the right edge. sheet_02 shows a plain bordered card. BY EYE (jut MEASURED).
10. view_01–04, all plates: about 20–25% of the scene brightness shows through the plate; the plate has no thickness, no edge, no stand, no cord and casts no shadow; text colour is the same (≈232,209,200) in all four views whatever the light where it hangs. It looks like an overlay placed in depth, not an object in the room. MEASURED (see-through share, text colour); "overlay" BY EYE.
11. view_03 (345,395)–(460,460) and view_04 (900,440)–(990,520): the plates lie across the side men's hands and the card fans they hold; view_02 (700,405)–(755,425) clips the lower edge of Sal's hand holding his cards. No rule forbids it, but the men's cards are what a poker player watches. MEASURED against the scene without captions.
12. view_04 (735,485)–(790,515): a face-down card pile shows through the plate right under the face picture and reads as a little stand or tray for the disc. BY EYE.
13. view_05 (503,380)–(545,470): watch strap is one flat brown (46,20,8) with zero variation across it, lug blocks are flat unshaded grey; the strap tab stands about 8 px above the arm's outline. Cut-out look beside a shaded case and dial. MEASURED (variation); look BY EYE.
14. view_01–04 face discs and sheet_01 (110,70)–(370,330): Sal's picture against Sal. Picture side hair (92,74,65) grey, room side hair (111,54,30) dark red-brown; picture brows pale grey-tan, room brows (36,15,6) near black; picture skin (176,124,94), room forehead (139,74,44). Wide open eyes against lowered lids. At game size the picture's eyes and brow line read as spectacles. MEASURED colours; likeness BY EYE.
15. view_06 (588,150)–(613,300): help card overlaps the left edge and ear of Sal's head, and hides the crates, keg, radio and most of the dartboard. MEASURED edge positions; BY EYE for what is behind.
16. view_01 vs view_02: between the two parts of one spoken line the plate shrinks from 314–320 px to 248 px wide and its left edge jumps from x≈472 to x≈511, so the face picture hops about 38 px (about 4°) sideways mid-sentence. MEASURED.
17. view_01–04 text: gaps between letters are about 1 px at this size, so neighbours touch ("ll", "rr", "th"); full stops are about 2 px and sit about 1 px from the last letter, so "cards.", "bad.", "all.", "that." lose the stop. Size alone; at 2.7x they separate. MEASURED.
18. view_04 text break: line 1 ends on a lone "I" ("... — forget I") and line 2 is "said that." alone (36 and 10 characters). BY EYE.
19. view_06 text: help card capitals are 13 px at the left edge and 11.5–12 px at the right (1.3–1.45°), baselines fan from +3.5° at the top line to −3.9° at the bottom line. Card is not square to the player. MEASURED.
20. sheet_02 whole card: the rule says "a worn card". The sheet shows faint mottling only: no creases, dog-ears, stains, rubbed corners. On the table it is the palest, brightest paper thing in the scene (245,208,178). BY EYE (colour MEASURED).
21. sheet_02 clubs and spades: every club has a small pale nick at its centre where the three lobes meet; spades have a faint dot in the same place. Visible at sheet size only. BY EYE.
22. sheet_02 "10": the two digits are set tighter than any other pair and the red "10♥" starts further left than every other rank in its column. BY EYE.
23. view_03 disc: 77.5 x 62.2 px (ratio 1.30), an oval. This is wide-angle stretch at the picture edge of a flat capture; it turns round when the plate is looked at straight. Not a headset fault. MEASURED.

## C. Measurements (all MEASURED unless marked)

### Caption plates

Words (read from sheet_01): v1 "Pinch the cards you don't want and / slide 'em to me, up to three." (34 / 29 characters); v2 "Love 'em all, keep 'em all." (27); v3 "I can see your cards. I wouldn't / worry, they're bad." (32 / 19); v4 "Check, I'm setting a trap – forget I / said that." (36 / 10). All within 2 lines and 38 characters.

Capital height (rows counted from first to last row of the letter in an 8x crop):

- view_01: "P" rows 419–433, 13–14 px (≈1.5°).
- view_02: "L" rows 431–443, 13 px (≈1.45°).
- view_03: "I" rows 428–444, 15–16 px at the left end (stretched by the wide angle); about 13 px when the plate is looked at straight.
- view_04: "C" and "I" 15–17 px (stretched); about 13 px looked at straight.
- From the sheet-to-view mapping, all four come to 12.9–13.3 px looked at straight = 1.45–1.5°. The rule's 1.4° is 12.6 px. Margin is under 1 px. x-height 10–11 px, strokes 2–3 px. In a headset: about 35–36 px.

Baseline slope in the picture (line through the feet of first and last letter; + means falls to the right):

- view_01: 0.0° / 0.0°. view_02: 0.0°.
- view_03: +0.5° (line 1), −0.6° (line 2).
- view_04: −0.6° (line 1), +0.4° (line 2).

(These are small because the roll and the perspective of a side plate nearly cancel in the flat picture; see fault 4 for the roll against the room.)

Lean of upright strokes from true upright (+ = top leans right; single-stem readings ±3°):

- view_01: +1.4° at the left end to −2.2° at the right end.
- view_02: +1.5° to −1.9°.
- view_03: +7.0° at x=272, +4.8° mid, +2.4° at x=514. Single stems: first capital "I" +6.6°, second "I" +3.7°, "l" +3.1°. Letters look italic.
- view_04: −3.8° at x=797, −5.7° mid, −10.6° at x=1096. Single stems: last capital "I" −11.1°, "f" −6.4°, "k" −3.2°. Letters look back-slanted.

Plate corners and shape:

- view_01: TL(475,404) TR(789,405) BR(792,472) BL(472,472). Top 314, bottom 320, sides 68 / 67. Slight trapezoid (wider at the bottom), side edges lean ±2.7°.
- view_02: TL(513,405) TR(760,405) BR(760,471) BL(511,471). About 248 x 66. Near rectangle.
- view_03: TL(156,406) TR(531,417) BR(528,484) BL(145,496). Left side 90, right side 67, top 375, bottom 383. Top edge +1.7°, bottom −1.7°; left edge leans +7.1°, right +2.3°. Irregular trapezoid, neither rectangle nor parallelogram.
- view_04: TL(722,444) TR(1121,432) BR(1143,523) BL(723,512). Left 68, right 94, top 400, bottom 419. Top −1.7°, bottom +1.6°; left edge −1.6°, right edge −13.2°. Irregular trapezoid.
- All plates lean back about 19–22° from upright and face the eye within 3–4° (DERIVED).
- How much of the odd shape is the flat wide-angle picture and how much is real: the unequal side lengths and italic look of views 03/04 are mostly edge stretch; the 10–12° roll is real.

Cover (plate area compared with the same scene without the caption):

- view_01: face no; player's cards no. Covers Sal's right hand (lower part, ring), his money stacks and roll, a face-down card, a whisky glass at x≈715–745.
- view_02: face no; player's cards no. Covers Sal's right hand, the lower edge of his left hand holding cards at (700,405)–(755,425), a glass.
- view_03: face no; player's cards no. Covers the left man's right hand and the card fan he holds (345,395)–(460,460), his forearm and jacket front, chips, a glass and money at the right end (500–531).
- view_04: face no; player's cards no. Covers the right man's held cards and hand (900–990), the whisky bottle neck, his glass with the pink drink, a money stack, a face-down card pile (735,485)–(790,515), and his white sleeve behind "forget I".
- Two speakers at once: the left man's plate ends at x=531 and Sal's starts at x=472; the right man's starts at x=722 and Sal's ends at x=792. They would overlap by 59 and 70 px.
- Contrast text to backing: median 12–13:1; worst 1% of the backing 5–8:1 where bright things show through.

### Face pictures

- Disc size: view_01 49.1 x 49.6 px, view_02 48.0 x 48.2, view_04 49.6 x 50.9, view_03 77.5 x 62.2. About 5.5° across; head about 22 px; eyes about 3 px.
- Views 01 and 02 use the same picture of Sal.
- Left man's picture: black swept-up hair, toothpick, grey jacket over tan top (in the room: black leather jacket, tan ribbed sweater). Right man's picture: brown mullet, moustache, grey vest and shirt, thin gold chain (in the room: black-and-cream jacket, white tee, gold chain). Clothes colours do not match the room for either. BY EYE.
- Discs have a flat tan ring, no depth, same brightness in all views.

### View 05, watch

- Skin: raised left hand back (610,400)–(700,470) mean (115,61,38); resting right hand (770,630)–(810,655) mean (244,185,153); resting left hand in view_01 (243,184,151). No match.
- Sleeve: raised sleeve (100,400)–(400,480) mean (15,21,29); raised cuff (18,22,30); resting right cuff (790,670)–(850,715) mean (92,97,113); resting left cuff in view_01 (78,83,98). No match in colour.
- Cloth: same twill weave and the same two red stitch lines on both. Match in pattern only. BY EYE.
- Dial on the raised wrist: about (165–171,134–141,107–114), about 0.7 of the sheet dial (213,197,165).
- At the edge of the cuff: yes. Case overlaps the cuff end by about 14 px; strap (x 503–545) lies on bare wrist just past the cuff.
- Size: case about 85 px (about 9.5°); dial 67 x 66 px at (498,394)–(564,459).
- Hour marks: numerals 12, 3, 6, 9 are 12–13 px tall with 1–2 px strokes and can be read. Eight bar marks 3–4 px, can be seen. Minute ticks are single-pixel dots and cannot be read at game size (size alone). Hands show about 10:10 with a red second hand near 7; sheet_03 shows a different time (not a fault if the watch runs).
- view_01: with the wrist down the watch is seen edge-on under the cuff and the dial does not show. Agrees with the rule.

### Views 06 / 07, help card

- Corners: TL(309,113) TR(580,135) BR(613,420) BL(301,449). Top 272, bottom 313, left 336, right 287 px. About 30–35° by 32–37°. 9.9% of the view.
- Watch in the same view: case about 68 px, dial 42 x 44. Card is 4.0–4.6 times the watch's width and 4.2–4.9 times its height.
- Top edge +4.5°, bottom −5.3°; upright lean +0.4° at the left to −6.0° at the right. Left edge is nearer the player.
- Capital height: "H" rows 132–144 = 13 px at the left; 11.5–12 px at the right. Strokes 1–2 px. Contrast black:paper 9.9:1; red labels:paper 5.6:1.
- Covers: crates, keg, radio, most of the dartboard, the left edge and ear of Sal's head (x≈588–610). Not the left man's head. Not the player's cards.
- Join: a thin gold T bracket, bar at about (444,432)–(498,437) with two posts down to the watch lugs. Card is about 5.7 times wider than the bar. No hinge, fold line or crease on the card. The bracket is absent in view_05.
- Light: see fault 7. Looks self-lit.
- View 07: red border and red bar about 75% full on "Leave the table"; nothing pressing it.

### View 08, ranking card

- Held, resting or hanging: hanging in the air.
- Size: about 125–140 px wide (14–15°), box (757,378)–(900,555).
- Capital height: about 5 px (title 5–6 px); rows 9–10 px apart. About 0.56°. At 2.7x: about 13.5 px.
- Colours raised: paper (140,101,62), black text (28,6,3), red (82,29,16). On the table: paper (245,208,178).
- Hand names at this size: "Poker hands", "Straight", "Pair", "Two pair", "High card" can be made out; "Straight flush", "Four of a kind", "Full house", "Three of a kind" are guessed from length and context; "Flush" reads "Rush". BY EYE.
- Suit marks at this size: about 5 x 5 px blobs. Spade against club not told apart reliably; heart against diamond not told apart reliably; red against black weak (1.43:1). BY EYE.
- At 2.7x: letter shapes and suit shapes should separate by size (JUDGED from the sheet shapes scaled down, not seen), but the contrast stays 3.8:1 and 2.6:1 and red against black stays weak. So size is the fault for letters; colour and light are a separate fault.
- Covers: whisky bottle neck and top of its label, the right man's glass, a money stack, part of the right man's left hand and forearm, a strip of the pink door. Not a face. Not the player's cards.
- On the table in the other views: letters about 2 px, not readable there (expected for a card lying flat at arm's length).

### Sheets

sheet_01 (caption lettering):

- Rounded hand-style sans; single-storey "a"; capital "I" has serifs and is distinct from "l".
- Apostrophes are plain slanted ticks, same shape in "don't", "wouldn't", "they're", "I'm" and before "'em".
- Full stops are small (about 9 sheet px) and sit about 3 sheet px from the last letter. Commas likewise tight.
- Dash is short (about 45 sheet px, the width of an "m"), thin, with a space each side.
- Letter spacing is tight (3–4 sheet px) throughout.
- Plate 2 is drawn with larger letters and a larger disc than plates 1, 3, 4 on the sheet; in the views the letter heights are equal, so this is sheet scale only.
- A fifth plate reads "Two pair" with no face picture. It breaks the rule "a small round picture of the speaker's face beside the words" if it is a caption; it is not shown in any view.

sheet_02 (ranking card), each example checked:

- Straight flush 9♠ 8♠ 7♠ 6♠ 5♠: correct.
- Four of a kind J♣ J♦ J♥ J♠ 4♦: correct.
- Full house K♥ K♣ K♠ 7♦ 7♣: correct.
- Flush A♦ J♦ 8♦ 6♦ 2♦: correct.
- Straight 8♣ 7♥ 6♠ 5♦ 4♣: correct, mixed suits.
- Three of a kind Q♠ Q♥ Q♣ 9♦ 3♠: correct.
- Two pair 10♥ 10♣ 5♠ 5♦ K♣: correct.
- Pair A♣ A♥ J♠ 8♦ 3♣: correct.
- High card K♦ J♣ 9♥ 6♠ 2♣: correct (no pair, not a straight, not a flush).
- Order best to worst: correct. No card is used twice within a row. Nine rows; no separate royal flush row.
- Footer "Ace is high, and low in A 2 3 4 5": true, but terse.
- Marks: club centre nick, spade centre dot, tight "10", red "10" out of column (faults 21, 22). Hearts and diamonds differ plainly at sheet size. "J" has no top bar; "Q" tail is short.
- Wear: faint mottling only (fault 20).

sheet_03 (help card and watch):

- Words: "How to play / Ante: push a stack past the line / Check: knock on the table / Bet: push stacks past the line / Fold: toss your cards past the line / Draw: slide cards to Sal, face down / Show: lay your cards face up / Press and hold / [Set my seat again] [Leave the table]".
- All six how-to items and both boxes are present. No spelling fault found.
- Wording: "Draw" does not say how many (Sal's own line says "up to three"). "Ante: push a stack" against "Bet: push stacks" differ only by a plural and do not say how much. "Press and hold" does not say for how long (rule: a second) or with what.
- Both box labels wrap to two lines ("Set my seat / again", "Leave the / table").
- Colons sit tight against the last letter ("Check:"); comma in "Sal," tight.
- "Leave the table" sits beside "Set my seat again" at equal size and weight with only the red border on hold to tell them apart; one ends the session.
- Lettering matches the captions' lettering.

## D. Other things a player would stop at

- The raised left forearm enters from the left picture edge and runs level for about 400 px (about 45°) in views 05 and 06; it looks very long and thick beside the resting forearms. BY EYE. (Arm is part of thing 3 only as far as matching goes.)
- Nothing casts a shadow: not the caption plates, not the help card on the arm, not the raised ranking card. Other table objects have shadows. (Belongs to things 1, 4, 5.)
- A second, larger printed card lies between the player's hands in every view, about (610,585)–(760,655): a drinks menu with red header and bottle pictures. It is bigger and brighter than the ranking card and sits where a player would look for the ranking card first. Outside the five things.
- The ranking card on the table lies to the right of the right hand and half behind a glass at about (859,606)–(943,654). Outside reach of an easy glance. Place on the table is partly inside thing 5.
- Magenta specks in view_04 near (795,452)–(810,478), in the scene, not the caption. Outside the five things.
- The men's poses differ between views (hands, cigar, cards), so what a caption covers will change from moment to moment; the cover lists above are for these frames only.

## E. Could not be judged, and the picture that would settle it

- Whether captions are readable in a headset as hung: a capture at 25 px per degree with the head turned straight at each of the three plates in turn (three pictures).
- Whether a caption stays in the room or follows the head: two captures of the same caption from two head positions about 30 cm apart, or head turned 30° away.
- Whether the roll of the side plates is intended to follow the table edge or the speaker's arm: a top-down picture of the table with all three plates shown.
- Two or three men speaking at once (overlap of plates): one view with all plates up together.
- "Lines shown in parts, in step with the voice": a frame strip with times and the sound track marks for views 01 → 02.
- How the help card folds out: five or six frames from closed to open, from the player's eye and from the side.
- How the press-and-hold is done: view 07 again with the pressing finger or pointer in the frame, and a frame at the end of the hold.
- Whether the help card stays on the wrist when the arm moves: the same card with the wrist turned 45° and with the arm lowered.
- The ranking card picked up: a view with a hand gripping it, and one with it brought to about 30 cm from the eyes at 25 px per degree.
- Whether the raised arm's colours are shade or a different material: view 05 with the arm lowered halfway, and a view with both hands raised side by side.
- What the "Two pair" plate on sheet_01 is, and where it appears: a view with it in the room.
- Likeness of the left and right men's face pictures: needs their heads built; then a side-by-side of picture and head for each.
- Wear on the ranking card and help card in the room light: a close view (card filling half the frame) under the table lamp, not a flat sheet.
- Watch hidden when the wrist is turned away, and the point at which it shows: three frames through the wrist turn.
- Whether the lettering stays sharp at headset size (the rule's "sharp"): 25 px per degree crops of one caption, the help card and the ranking card; the 9 px per degree views cannot show it and the sheets do not show it in the room.
