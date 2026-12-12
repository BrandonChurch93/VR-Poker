# B6975 (3): px that differ between the third trial and the hair trial in each of the sheet's cells: forecast, pushed before the read

Written 6:03 AM MT, Dec 12. Root free 1681 MB (MEASURED: df -m /). By python (PIL, numpy) over the 36 stills already drawn; no start, no page, no build.
It is a count laid beside the readers' words when they come. It calls nothing MET and says nothing of a look.

## What is read

- The cell: the sheet's cut of a still, x 500..820, y 200..520 of 1280 x 960 (102,400 px), nine cells a night: night 21 +12 to +44, night 14 +48 to +68
  and +84 to +92. The third trial's still (dirs b6960/T, b6943/T) beside the hair trial's (b6960/H, b6943/H).
- THE THRESHOLD I NAME: a pixel differs when its grey difference (PIL: the RGB difference turned to L) is over 8 of 255. The threshold of the two strips.
- For each cell: the count of such px in the cell; the box they lie in, in the still's own x and y; whether the box touches an edge of the cell; and,
  beside it, the count over the whole still and the box there (so what lies outside the cell is said, not hidden).
- For scale only, one more column: the count in the cell at over 32 of 255. The named threshold stays 8.

## Bound and root

- One python process, under 20 s. Root: 1681 MB before and after the read; the print is a few KB. Nothing new on root but the commit.

## Forecast

M1. Night 14, +48 and +92: 0 px in the cell and in the whole still, no box.
M2. Every other cell: the cell holds 0.80 to 1.00 of the whole still's count (whole stills, read before: night 21: 24,138, 30,753, 30,632, 31,193,
    30,422, 30,039, 28,330, 22,794, 12,874; night 14: 22,062, 25,357, 25,835, 27,386, 26,158, 16,732, 11,385).
M3. The box in the cell is over 180 px wide and over 200 px tall on every cell that is not 0.
M4. The box touches the cell's right edge (x 819) or bottom edge (y 519) on some cells of each night (the whole still's box runs past them); it touches
    the left edge (x 500) and the top edge (y 200) on none.
M5. Over 32 of 255: a third to two thirds of the count over 8, on every cell that is not 0.
M6. Where it could fall: M4's top edge (the box of ANY difference at +12 on night 21 reached up to y 90, not read why); M2 on night 14's +84 and +88,
    where the head is turned away and more of the difference may lie outside the cut.
M7. What the count cannot say: the film tier; other nights; between whole steps; the one way of each night that was not drawn; which build a reader
    would name; anything of a look. Px that differ are not px that an eye marks.
