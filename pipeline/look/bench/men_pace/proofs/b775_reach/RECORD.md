# B775 (2)(a),(b): the pushes at their release marks, as they stand

Written 8:12 AM MT, Dec 5, 2026 (clock read). Game code measured: `46ff51d5` (the commits after it on the branch to `9faa3cd8` add tools only). Nothing here is approved; these are measurements and two derived pictures.

## Rebuild
`npx tsx pipeline/look/bench/men_pace/proofs/b775_reach/release_pads.ts /tmp/release_stacks.tsv 2 1987 3` (the numbers; about 90 s);
`node pipeline/look/bench/men_pace/push_mark.mjs --man Vince --seed 2 --action raise --variant any --at 0.8,0.86,0.81 --aim -0.267,0.78,0.099 --name vince_raise_mark` and
`node pipeline/look/bench/men_pace/push_mark.mjs --man Donnie --seed 2 --action call --variant any --at 0.68,0.8,0.7 --aim 0.253,0.78,-0.074 --name donnie_call_mark` (the pictures).

## MEASURED (rough tier, whole nights night.first of seeds 2 / 1987 / 3 by startNight, autoplay; 485 release marks: Vince 146, Donnie 188, Sal 151)
Full rows: `release_stacks.tsv`; the sums as printed: `release_stacks.txt`.
- The stacks of a push begin their way on the world's tick (`mvFirst`), not at the mark: 40 to 114 ticks before the mark on Vince, 31 to 82 on Donnie, 19 to 49 on Sal (the world's way; no giver is registered in this probe, so Sal's are not what his page draws).
- On the mark's tick the nearest stack of the push to his right pads lies 0.018 to 0.094 m from the table's middle on Vince (all 113 at rest there), 0.000 to 0.093 m on Donnie (134 at rest, 6 still on their way), 0.025 to 0.198 m on Sal.
- Nearest right finger pad to that stack on the mark's tick: Vince 165.7 to 316.4 mm (median 246.2); Donnie 220.7 to 393.9 mm (median 307.8); Sal 110.1 to 449.2 mm (median 297.0). Over 30 mm: 113 of 113, 140 of 140, 109 of 109.
- Nearest right pad to where that stack lay before its way, on the mark's tick: Vince 10.2 to 195.1 mm (median 69.3); Donnie 5.2 to 222.1 mm (median 66.7); Sal 2.2 to 327.3 mm.
- Releases with no stack stamped for the action (`mvFirst` at or after the action's start less 2 ticks): Vince 33 of 146, Donnie 48 of 188, Sal 42 of 151. UNKNOWN which of these are the first release of a raise whose stacks were stamped for the call part, and which have none.
- The arm (`arm_reach.txt`, rest pose): Vince's upper arm 0.258 m, forearm 0.242 m, hand joint to the farthest pad 0.198 m: 0.698 m in a straight line from the arm's joint, which stands 0.855 m from the nearest point 0.094 m from the middle at felt height. Donnie: 0.255 + 0.245 + 0.165 = 0.665 m against 0.814 m.

## The pictures (derived, not approved; seat's eye, 3 times the seat view's size, rough, 1280x720)
- `vince_raise_mark_rough_3x.png`: the page's night of seed 2, Vince's first raise (variant 2, the slide) on the tick of its second release's mark, tick 31,607 (91 ticks into it). Built right hold at (-0.385, 0.779, 0.097).
- `donnie_call_mark_rough_3x.png`: the same night, Donnie's first call (variant 0) on its release's mark, tick 10,961 (57 ticks in). Built right hold at (0.386, 0.792, -0.003).
- Each has a .json (the man's slice, the hold, the camera) and a .record.json naming commit `9faa3cd8`, no uncommitted changes.

## What differs from what was asked
- The pictures are not of the ticks named from the tests' nights (seed 2 ticks 29,732 and 53,505). MEASURED: the page's night of seed 2 (reset, then autoplay, one tick a step) is not the tests' night tick for tick: Vince stands idle on its tick 29,732, it holds no raise of his of variant 1, and it is over on tick 70,768. UNKNOWN why. So the pictures show the first raise and the first call of the page's own night, whatever their variant.
- Sal's pushes are measured against the world's way of the stacks, not against his giver's drawing.
