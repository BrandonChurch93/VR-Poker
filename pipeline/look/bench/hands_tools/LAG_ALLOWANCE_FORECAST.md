# The lag's allowance (REST_OVER_MORE_M, 4 mm) as a READ: words and FORECAST before the read. 07:09 MT Dec 11
The lead's B6238 (4). A read on the standing tree ad2d9f1e, no line of src changed, no standing test touched, one
process, a throwaway script outside the repo. It calls no bar MET and moves no row.

## What is read
hand.whole on seeds 1987, 2, 5 and 9, 9300 ticks each (the nights of tests/hands.keepoff.test.ts). On every tick,
for each hand that holds nothing and each thing that stands (not flat, on the table) and is not that hand's own
(held by it within 90 ticks before or after, the standing row's rule):
- A: the solid's clearance at the pose the SCRIPT asks on that tick (engine.lastInputs: wrist, pinch, curl), by a
  copy of solidClear's own sum (scripted.ts lines 592 to 611; the same sum as the keepoff row's).
- W: the same sum on the WORLD's hand (world.hands: wrist, pinch, curl).
- Two halves: Ww, the world's wrist with the asked fingers; Wf, the asked wrist with the world's fingers.
A PASS is a run of ticks of one hand at one thing with A or W under 40 mm (a gap of over 5 ticks ends it). For each
pass: the least A, the least W, and the due, least A less least W. The allowance is short on a pass whose due is
over 4 mm. What the nights can say of the bar itself: passes with least A at 14 mm or over and least W under 10 mm.

## Forecast
(L1) Hand-ticks with W under 10 mm at a thing not the hand's own: 0 on all four seeds (the standing keepoff row
     passes; this is that row's read again by my copy, the control of the copy).
(L2) Passes: 100 to 800 over the four nights.
(L3) The largest due: 5 to 12 mm. Passes with a due over 4 mm: 5 to 60. (The shop's 7.4 mm STATED on its own
     starts is why I forecast over 4.)
(L4) BY FILE (system.ts lines 619 to 648) the world's wrist is the asked wrist kept out of the table's solids, not
     a wrist that follows behind in time: so I forecast the wrists the SAME (under 0.01 mm apart) on over 90 in 100
     of the empty hand's ticks, and the due made by the FINGERS (the thumb shaped as the hand nears a thing,
     PRESHAPE_FROM 0.14 m; the blend of the grip) on most of the passes over 4 mm. If so the name "the lag" in
     scripted.ts line 699 is not what the 4 mm pays for.
(L5) Passes with least A at 14 or over and least W under 10: 0 (by (L1)).
(L6) The least allowance that would cover every pass read (the largest due among passes with least A under 30 mm):
     6 to 12 mm.
