# B4765 (4), B4778: VT79, ONE trial on VT78's own red row (lower gum px in sight at the lower row's end)

Said to the lead with its bars at 12:17 AM MT, Dec 9, before the fit; taken by B4778 as written.

The cause, MEASURED (../b4703/vt78.gum_px_where.txt and the fits' reports): VT78's lowerBackSink.toZ -20 to -12 sinks the canine 4.11 mm (VT69: 0.67)
and the first premolar 6.0 (4.26), each tooth whole; the lower gum does not sink with them, and its rim then stands level with the sunk teeth's tops.

The ONE change (../vince.VT79.json = VT78 with lowerBackSink.gumSigmaMm 3.0 on both tiers; the tool change is lowerBackSinkGum.patch on the trial
tool /tmp/vtool; a fit without the number is left byte for byte): each lower-gum point is lowered by the sinks of the lower teeth near it, weighted by
exp(-(d / 3 mm)^2) of its distance in x, z to each tooth's middle.

Fitted on pair x (be506651): film sha256 bdf9a11844f3525d190e2abf7aa9db6146c52bcf479c1b3f104925d4a04aa21c (8,460,216 B), rough
ff07e91cfcd0b534d2544728bdbb9c7147769fdce35c1f764b632c9877e935bd (3,143,128 B). On one machine, scratch; not named, not placed.

## The bars as written, and what the fit gave (12:28 AM MT). VT79 FALLS AT THE FIT: no draw was made.

- (g3) only the lower gum's points move, each only down, none by more than 6.0 mm; the rows, the tongue and the hollow the same to 0.001 mm.
  MEASURED (glbsame.vt78.vt79.txt, samepoints.vt78.vt79.txt): only part 4's rows differ, in the rest place (film 152 rows, rough 45) and in 18 and 15
  shapes; parts 1, 2, 3, 5 the same; each row only down (x 0, z 0). But the greatest is 11.04 mm in the head, not 6.0: the 6.0 is the piece's own mm
  and the piece is laid in at scale 1.84. My bar did not say which mm. As written: NOT MET (11.04 against 6.0); in the piece's mm it is 6.0.
- (g4) the fit's count of points through the skin not above VT78's. MEASURED: throughTheFlesh the same on both tiers (film laugh 1, the standing
  one; rough 0). But the gum's own count, gumKeptBehindTheSkinByItsTriangles, film, face aaWidest: places out before the keep 17 to 43, after it
  0 to 2, farthest 2.5 to 4.0 mm. Two places of the gum stand outside the skin in that face where VT78 has none: NOT MET.
- (g7) triangles: the piece's 4,234 film and 848 rough, the same as VT78's: MET.
- (g1), (g2), (g5), (g6): NOT READ. I wrote that the draws are made only if (g3) and (g4)'s count hold; they do not, so none was made.

What the fit's report says besides: the gum's lowering reached all 162 film and 52 rough gum points by some amount (mean 3.94 and 3.53 of the
piece's mm), not only those under the sunk teeth; room was made for more gum points in jawOpen1 (13 to 21) and aaWidest (4 to 6) on film.

NOT MET stays as it was on VT78: lower gum px in the laugh on film 85 / 18; in the spoken frame film 284 / 63, rough 10 / 2.
