# NOTES b4924 (Sal's scene, second): the one outline form O5, bars L7 and L8, the by-colour reading, the part print

Scratch only. Nothing here is in src, nothing is placed. Every number MEASURED on my machine by the command named,
unless marked STATED or UNKNOWN. The key of the sheet is not here and is not in any commit; it went to the lead alone.

## What was asked (B4919, B4924)
- ONE outline trial against four bars set before it: L1 lean at most 12 deg; L2 the end's middle at least 0.33 W from
  the centre column; L3 breadth at least 0.058 W; L4 the inner step at most 5 px at 13 eyes. L5 (the tip's longest run
  at most 1.00 of the run 0.03 W over it) taken by the lead.
- L7 and L8 to be set from the copy before the last form is read by them. ONE more form and none after it.
- The by-colour reading before any sheet. Then the sheet by lot through the clerk.
- ONE print, no mend, of today's parting px: which part shows there, which light gives the mauve.

## Told to the lead as it was
- Five outline forms were run in all (O1 to O5), not one. O5 was started before B4919 was read.
- O5 was drawn before L7 and L8 were written (4:32 AM, `b4924.l78.bars.txt`); the bars were set from the copy alone.
- Disk fell to 1,284 MB for a short time (bar 1,500); three old dumps were deleted.

## Bars L7, L8 (from the copy at R >= 175; the copy's worse side, 1 px of the copy = 0.0047 W allowed)
- L7 the outer edge's greatest inward bow at most 0.0100 W (copy 0.0043 left, 0.0053 right).
- L8 the run on the tip row itself at least 0.0280 W (copy 0.0327 both sides, 7 px).
- Command: `python3 leaf/leaf.py` (`b4924.leaf.py.txt`, print `b4924.leaf.copy.print.txt`).

## O5 (form `b4924.form.O5.json`, drawn by `b4924.draw34.mjs.txt`; `b4924.o5.result.txt`, `b4924.o5.13eyes.txt`)
- Bars (a) to (d), today -> O5: rough gap px 2770 -> 2770, slits 310 -> 302, pale 55 -> 55; film gap 3536 -> 3536,
  slits 255 -> 255. Run least rough 0.402 left / 0.167 right (today's own NOT MET eye), film 0.364 / 0.271.
- Bar (e) (`b4924.coat3.o5.txt`): 0 moved points nearer the coat AND under 1 mm, both tiers.
- By the kind maps: L1, L2, L3, L5 MET both tiers. L4 5.5 px rough, 9.0 film: NOT MET (as today).
  L7 rough left 0.0183 W (4.7 px, row y 601): NOT MET; the other three sides MET. L8 0.0273 / 0.0273 rough,
  0.0273 / 0.0234 film: NOT MET.
- By colour (`b4924.bycolour.o5.txt`): L7 rough left 0.0272 W (7.0 px, row y 588): NOT MET; L8 rough 0.0273,
  film 0.0230: NOT MET. Today by colour: L8 rough 0.0312 MET, film 0.0268 / 0.0230 NOT MET.
- In the same print, the draw's wing mask read with the by-colour chin row gives today rough right a bow of 0.0254 W
  (6.5 px, row y 603), where the kind-map reading with the head mask's chin row gives 0.0079. The two readings span
  different rows. Which is the outline's: UNKNOWN.
- A line 1 px broad of the wing's own px, brown (#9b623d; Lum 0.57 to 0.75 of the wing's), on O5 rough only:
  close eye 15 px on the left wing, x 246..259, y 552..589, 2 to 6 px inside the outer edge, and 1 px on the right
  wing; left eye 32 px; right eye 10 px; seat eye 0. Today's rough: 0 at every eye (`b4924.crease.o5.txt`).
  The line ends at row y 589; the kind map's greatest bow is at row y 601. The line is not shown to be the bow's cause.
  O2 (no keep rule) read 0.0057 W on rough left by the kind map.
- Film, both forms alike: 52 px at the centre column (x 347..360, y 547..550), not the wing mask's own, inside the
  closed outline only because the closing joins the two wings there; and 11 px at x 279..284, y 530..532.

## Verdict
The outline stays on the NOT MET list: L4 both tiers, L7 rough left, L8 both tiers. O5 is not carried. No further form.

## The by-colour reading's limits
- By the copy's skin rule the chin row of our stills is y 548 (rough) and y 517 (film); the head mask's is y 562.
  The tip row's distance under the chin row is then not comparable with the copy's 0.220 W.
- Two rules added to read our stills, neither changes a number of the copy: only the copy's cut is read; only joined
  cream shapes that reach the chin row are read (the cream rule takes part of his hand).

## The part print (`b4924.part.print.txt`; draw `b4924.part35.mjs.txt`, `b4924.part.sh.txt`, read `b4924.part.read.py.txt`)
- Today's parting px at the close eye, runs of 6 px or fewer: rough 425 px = 380 sal_jacket + 45 sal_body;
  film 399 px = 224 sal_jacket + 175 sal_waistcoat. No skin, no back faces, 0 px in runs of 7 to 40.
- Paint: jacket #5d4856, waistcoat #614d6d, the rough body there #776679 (mean). In the still: #70423c, #a07170 (rough);
  #835048, #875557 (film). Lum 0.43 to 0.51 of the wing's on the jacket and waistcoat.
- Lights that add there: man-fill-sal the most, then lamp-bounce, man-top-sal, fill. The neon and the other men's
  spots add 0. No light is mauve; the mauve is the paint.
- With every Light at 0 the jacket's px stand at #432b2d (rough), #3f282a (film); the waistcoat and the rough body are
  black. src/world/lights.ts line 1466 puts a shadow-gated felt-bounce on Sal's jacket (commit 13b9202f7, B4101 / m289).
  That it is this term that lights those px was read from the source, not measured by switching it off.
- The page's still differs from the renderer's plain draw in every px (mean +15 red, 0 green, -2 blue): the still has a
  last step the one-light draws do not pass through.

## The sheet
`sheets/sal2` commit dc1a499bff5e8512ee8e64e6dacb40a29d9c1976, `sheets/sal2/sheet_sal_collar_b4924.png`
(2,821,284 bytes, 1352 x 3598, sha256 4292a43e72d8549616fe7005068780370abe120ccacea244ac406fdd58f27ed4).
Built by `b4924.sheet11.py.txt` (the lot is drawn by the system's random source at run time; the file holds no lot).
