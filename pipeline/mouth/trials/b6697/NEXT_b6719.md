# B6719 (4): the next reads, on paper only. Nothing here is run, written as a drawer, or asked to be run

Written at 8:28 PM MT, Dec 11 (the clock, read as this file was written). Three reads are named: A for row 10, B for
row 9, C for row 2 of LIST_b6676_4.md. Each has its forecast (a forecast, not a bar), its cost, and what each outcome
would let the builder say. It names no cause. The costs are set from b6697's own log (out/log.txt): the scan ends at
226.6 s, the checks at 230.7 s, 36 stills then take to 339 s (3.01 s a still; single stills 2.84 to 3.79 s), 36 stills
are 53 MB under /dev/shm, the text prints 424 KB. So a run of N stills is forecast at about 231 + 3.01 x N seconds.

What stands under them (RESULT_b6697.md): at each of the six px one triangle of the painted part is named, MEASURED;
alone it moves that one px of the whole still. By sum, not measured: each is thin (0.0545 to 0.1877 px high, 6.43 to
19.77 px long) and its nearest corner lies 10.24 to 44.54 mm behind the skin.

What no read so far holds: the depth the page itself gives, at that px, to the named triangle and to the skin. Both
are known only from the lay. Reads A and B take them from the page by a flat pane at a known depth: a small square
of the page's own flat paint (as b6374's), laid square to the page's own camera at a view depth d, set from the
page's camera on the page, so the pane's depth rests on no lay. The lay's depths are set beside the pane's by the
lay's own measure of depth, to be read from r2_b6696.py first; it is NOT read here. One still answers one yes-or-no a cell: does the px
move. Whether a flat square can be built from the page's own classes as the paint was is by file likely and NOT tried.

## A. Row 10: the depth the page gives the named triangle at its px

The form. At c2, c3, c4, at frame 46: the plain still; one still of the named triangle(s) alone with the depth test
set to ALWAYS and no depth write (its whole footprint, MEASURED: is it thin on the page, and is the cell's px in
it); then nine stills, a halving in depth: over each named triangle a black pane covering its footprint and 4 px
more, drawn after the head with ALWAYS and depth write at depth d, then the triangle in green with LEQUAL as now.
The px shows green if and only if the page gives the triangle, at a sample of that px, a depth at or before d. The
halving runs between 16 mm before the lay's skin and 4 mm behind the lay's farthest corner (80 mm or less, so nine
steps end within 0.16 mm). In each still the footprint's other px are read too, at no cost.
Cost: 33 stills, forecast 325 to 345 s (the stop 400 s stands); about 49 MB under /dev/shm; root 0 MB during the
run, under 1 MB of text after if pushed.
The forecast, each line a guess:
- (a1) under ALWAYS the footprint is between 4 and 30 px at each of the six and holds the cell's px at 6 of 6.
- (a2) at 4 or more of the six, the cell's px still shows green with the pane 5 mm before the triangle's nearest
  corner (as the lay holds that corner).
- (a3) at 4 or more of the six, at that same level no other px of the footprint shows green.
What each outcome would let me say:
- (a2) and (a3) hold at a px: MEASURED, the page gives this triangle at this one px a depth at least 5 mm before
  its own nearest corner as the lay holds it, and nowhere else along it. Row 10 is then where the showing sits at
  that px. What in the rasteriser does it stays not read; the corners' depth still rests on the lay, tested only as
  far as the footprint's other px bracket it.
- the px stops showing green once the pane is before the corners' range: the page gives the triangle a depth
  inside its corners' range there. Row 10 as written falls for that px; the skin must then be drawn at or behind
  that depth at a sample of the px, 10 mm or more behind the lay's skin, and read B is the one that tells.
- the px never shows green, even with the pane behind the farthest corner: the pane or the lay is off; the read
  says nothing there, and that is said by its numbers.

## B. Row 9: the lay's depth of the skin at the six px, against the page's

The form. At c2, c3, c4: the plain still; then eleven stills with the head drawn as it is and, at each cell, a
green pane of 9 x 9 px about the px at depth d with LEQUAL. The px moves if and only if the pane lies at or before
the skin at a sample of that px. Eight stills halve between 8 mm before and 56 mm behind the lay's skin (ending
within 0.25 mm): the farthest of the skin's samples at the px. Three stills at 1, 2 and 4 mm before the lay's skin:
does the px hold the paint's whole colour (all samples pass), so the nearest sample is bracketed.
Cost: 36 stills, forecast 330 to 350 s; about 53 MB under /dev/shm; root 0 MB during the run.
The forecast: (b1) at 5 or more of the six the farthest sample lies within 1.0 mm of the lay's five places at that
px; (b2) at 6 of 6 the px holds the paint's whole colour with the pane 4 mm before the lay's skin.
What each outcome would let me say:
- (b1) holds at a px: MEASURED, the page's skin at that px is the lay's to 1 mm. Row 9 is closed there for the
  skin's depth. With A's first outcome, the two depths that the showing needs are both read on the page.
- the farthest sample lies 5 mm or more behind the lay's: MEASURED, at that px the page draws the skin, at a sample,
  that far behind the lay. Row 9 holds there, and the lay's gaps (12.12 to 72.43 mm) do not stand at that px.
- the px moves at every level: a sample of that px holds no skin's depth within 56 mm. For c3 that stands against
  the panes of b6596 and b6631 (all 4 samples skin by colour); it would be said by its numbers and left UNKNOWN.

## C. Row 2: a clear of the store between the head's draw and the paint's

The form. In one painted still, for the span of that still alone, the page's own gl calls clear, clearBufferfv,
clearBufferiv, clearBufferuiv, clearBufferfi, bindFramebuffer, blitFramebuffer, invalidateFramebuffer, depthMask and
depthFunc are wrapped to write a line each, in order, with their arguments; the head's and the paint's
onAfterRender write their lines into the same list. The wraps are taken off after the still, as the hook is, and
"taken off" is printed.
Cost: it rides on the first painted still of A or of B: 0 stills more, about 0 s, under 0.1 MB of text. As a run of
its own: 2 stills, about 240 s, 3 MB.
The forecast: (c1) 0 clears and 0 bindFramebuffer between the head's line and the paint's; (c2) the lines before the
head hold one clear or more.
What each outcome would let me say: (c1) holds: MEASURED, no clear and no other framebuffer between the two draws;
row 2 is closed by print, to the limit that the lines are the page's calls, not the driver's. (c1) falls: the call
is named with its arguments; row 2 holds, and nothing further is said.

## The order and the sum of the costs

A and C together are one run of about 331 s. B is a second run of about 340 s. A, B and C in one run with the scan
is 66 stills, about 430 s: over the stop, so it is not asked. If the scan of frames 0 to 52 were left out (it has
given frame 46, tick 92, jaw 0.35537 in b6697's run and, by their papers, in b6374's and b6676's) and the plain still's sha256 against b6374's were the gate
instead, the three would be one run of about 235 s; whether frame 46 asked by itself gives the same bytes is
UNKNOWN, and the gate would say so in about 35 s. That is a choice of the lead's, not taken here.
The builder would take A with C first: it reads the one thing rows 9 and 10 both turn on that no print holds.
