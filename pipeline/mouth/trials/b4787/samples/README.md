# The print of B4787 (3): the rows' paint in single px on the lip's skin on rough (no fit, nothing mended)

Read at 2:23 AM MT, Dec 9. The still: Vince, rough, the laugh, 26.3 degrees upright, the carried base fitted over pair x's rough (sha256 410213fe), the
three px at x 512, y 552..554 painted (220, 175, 175) in the parts still. Two draws of that one still were made for the print, both of the same file:
one with 1 sample a px (`config/showcase.json` tiers.rough.samples 4 to 1 in the scratch tree /tmp/wt231, put back after, its sha256 the same before and
after; nothing committed there), one with 4 samples and the material's flags printed by a scratch line in the parts step (put back after; its parts still
came out the same bytes as the base's).

(i) MEASURED, `mix.read.txt`: NO part is painted 255, 127, 127 and no px of the still is within 6 of it. The parts picture's paints are flat colours set in
linear light before the page's grade (skin 0.5 grey, upper row red, lower row green, tongue yellow, gum magenta, hollow white, the loop orange), so two
paints sharing a px do not mix by plain arithmetic on the still's numbers. Read instead where the still itself shows it: of the 132 px that touch both a
pure skin px and a pure upper-row px and are neither, 47 are (220, 175, 175), 41 are (234, 152, 150), 41 are (250, 113, 107): the three steps of 1, 2 and
3 samples of four. Of the still's 50 px painted (220, 175, 175), 47 lie on that border and 3 are the px on the lip. So the mark IS one sample of four of
the upper row's paint over three of the skin's. The same by the hollow at the right corner: (220, 202, 202), (228, 209, 209), (234, 215, 215) are 1, 2
and 3 samples of four of the hollow's paint over the skin's.

(ii) MEASURED, `s1.read.txt`: with 1 sample a px the three px are NOT there: x 512, y 552..554 is the skin's pure paint and the lit still runs
(168, 98, 74), (169, 99, 75), (170, 100, 76) where the 4-sample still held (183, 130, 103). The px beside the right corner's rim behave otherwise: the
10 mixed px at x 629..630, y 549..556 become 4 px of the hollow's PURE paint (x 630, y 550..552; x 629, y 554), and on the lit still those 4 px are
near black. The single px at (637, 530), (629, 559) and (629, 571) are not there at 1 sample.

(iii) MEASURED, `flags.page.txt` (as the page holds them, the three heads' materials alike) and `matflags.files.txt` (the files): MeshStandardMaterial,
alphaToCoverage false, alphaTest 0, alphaHash false, transparent false, opacity 1, depthWrite true, depthTest true, side 0 (front only), no alpha map.
The skin's colour picture is a JPEG (Vince) / PNG (Sal) of 1,024 px in RGB, with no alpha channel: alpha under every px is 1. The files' materials name no
alpha mode and no double side.

What the print names: the skin is drawn opaque with its depth written, so no flag lets the row through. The mark on the lip is geometry seen by ONE of
four sample places in each of three px in one column, and by no px's middle. It stands 8 px above the lip's lower edge, ringed by skin. Whether the
skin has a hairline gap there or a corner of the row's shell reaches the skin's front by less than a px: UNKNOWN. Against a gap, `hairline.vince.rough.txt`
(`hairline.py`, files only): in the upper lip's middle band the skin's twins hold the same bytes at rest and in every shape's delta (0 of 11 places part)
and no skin point lies on an edge it is no end of (0 T joints), in pair x's unfitted rough and in the fitted file alike; the skin's points and triangles
there are the head's own, unchanged by the fit. The right corner's px are another matter: there the hollow is nearest to the eye at the px's middle,
outside the opening.
NOT DONE: Sal's px (1 px and 3 px) were not drawn again; the px were not traced to a triangle.
