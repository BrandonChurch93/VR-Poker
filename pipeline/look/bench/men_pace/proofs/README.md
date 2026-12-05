# B520 (1): Vince's nine actions drawn; the pace against what is drawn; the hand against the chips

Derived pictures and numbers. None is approved. No score is given here.

- Code commit of (1): `643f430c139e75f816b623e5cf73496f6e468a2d` on `agent/rough-bodies`.
- `vince_laugh_rough_strip.png` (+ `.json`, record) and `turns_after1.json`: made in the repo at that commit;
  each names it at its start and at its end with 0 changes (MEASURED).
- `turns_before.json`, `pace_before.json`, `pace_after1.json`: made in a scratch copy of the tree, not in the repo.
  `turns_before` and `pace_before`: the tree of `83cba7ff`. `pace_after1`: that tree with the `played.ts` of `643f430c`
  (the two files compared equal). The pace files are the joiner's probe (`kit/notes/pace-against-drawn.probe.ts`
  at `11bd7dc8` on `agent/whole-game`), changed only to take its output path from the environment; it is his
  file with his own time limit and is not put among this branch's tests.
- Three whole nights, seeds 2, 5 and 9, 67,059 / 93,156 / 138,154 ticks, the same before and after (MEASURED).

## Rebuild

    node pipeline/look/bench/men_pace/strip.mjs --man Vince --action laugh --seed 9 --tier rough --steps 6
    SEEDS=2,5,9 OUT=out/work/men_pace/turns_after1.json npx tsx pipeline/look/bench/men_pace/probe.ts
    python3 pipeline/look/bench/men_pace/turns_sum.py out/work/men_pace/turns_after1.json

## Vince's nine, before and after (1) (MEASURED)

count; asked seconds; the clip's seconds as the joiner's probe counts them (the last key's time; middle over the rows); share of the clip reached; cuts; drawn before -> after

| action | n | asked | clip | share | cuts | drawn |
|---|---|---|---|---|---|---|
| sip | 61 | 2.20 | 2.13 | 1.00 | 7 | 0 -> 61 |
| look at his cards | 54 | 1.33 | 1.27 | 1.00 | 0 | 0 -> 54 |
| lean back | 51 | 1.47 | 1.53 | 0.92 | 1 | 0 -> 51 |
| ask for cards | 40 | 0.87 | 1.53 | 0.54 | 0 | 0 -> 40 |
| show his cards | 34 | 1.20 | 1.27 | 0.90 | 0 | 0 -> 34 |
| fold | 20 | 0.80 | 1.07 | 0.71 | 0 | 0 -> 20 |
| knock | 19 | 0.67 | 1.33 | 0.48 | 0 | 0 -> 19 |
| laugh | 12 | 1.60 | 1.80 | 0.86 | 0 | 0 -> 12 |
| pull in the pot | 12 | 1.80 | 1.67 | 1.00 | 0 | 0 -> 12 |

Not changed by (1) (share of the clip reached): Vince ante 0.50, call 0.54, raise 0.50, push a bet 0.50, top up 0.23,
lean in 0.75, nod 0.86; shoot his cuffs (88) and smooth his jacket (54) both draw the 0.53 s clip inside an asked 1.6 s.
Donnie: ante 0.57, ask for cards 0.57, call 0.62, fold 0.52, knock 0.50, raise 0.61, push a bet 0.57, show 0.72,
look at his cards 0.80, laugh 0.96, lean back 0.76, sip 0.87 with 22 cuts of 93, top up 0.29; take stacks back (2) not drawn.

## The largest turn of any joint between two steps at a change of action (MEASURED)

The body's pose as the clip gives it; the face's turns of neck, head and shoulders and the breath are not in it.

| | changes | greatest | where | over 30 deg | over 60 deg |
|---|---|---|---|---|---|
| Vince begins, before | 276 | 7.9 | idle -> ante, forearm_R | 0 | 0 |
| Vince begins, after (1) | 558 | 17.1 | idle -> knock (check.1 step 0), little_2_R | 0 | 0 |
| Vince ends, before | 276 | 54.9 | match the keys -> idle (push-a-bet.1 step 5 -> home), forearm_R | 134 | 0 |
| Vince ends, after (1) | 556 | 66.0 | knock -> idle (check.1 step 9 -> home), index_2_R | 213 | 64 |
| Vince cut, before | 9 | 54.6 | ante -> smooth his jacket, forearm_R | 6 | 0 |
| Vince cut, after (1) | 30 | 58.9 | sip -> lean back (sip.1 step 15 -> lean-back.1 step 0), upper_arm_R | 15 | 0 |
| Donnie begins, both | 1,020 | 0.1 | | 0 | 0 |
| Donnie ends, both | 1,017 | 65.6 | sip -> idle (sip.1 step 15 -> home), upper_arm_R | 332 | 249 |
| Donnie cut, both | 90 | 65.6 | sip -> pull in the pot (sip.3 step 18), upper_arm_R | 32 | 16 |

So (1) draws nine more actions and, with them, more and larger jumps at their ends: each is still cut to the
home pose where the asked seconds run out before the clip does. That is (2)'s work.
For scale, between two neighbouring steps inside a clip: Vince greatest 52.5 deg (show-his-cards.1), middle 32.1;
Donnie greatest 42.6 (fold.1), middle 25.2.

## The acting hand against the chips or cards, as it is today (MEASURED, after (1); (1) does not touch it)

The chips are thrown by the game; no hand carries them. Rows read: those whose stack is in the air 5 ticks or more
(in the other rows the probe took a stack of his that moved in one tick; which stack that is: UNKNOWN).

| | n | read | stack leaves, s after the action begins (ticks, range) | lands | hand moved when it leaves | hand to stack then | hand's farthest reach, at | hand to stack at that step (least, middle, greatest) |
|---|---|---|---|---|---|---|---|---|
| Vince ante | 53 | 36 | -0.02 (-7..31) | 0.48 s | 0 mm | 142 mm | 116 mm at 0.60 s | 355, 384, 404 mm |
| Vince call | 66 | 36 | 0.02 (-2..11) | 0.52 s | 0 mm | 132 mm | 123 mm at 0.67 s | 331, 436, 495 mm |
| Vince raise | 9 | 7 | 0.10 (0..8) | 0.62 s | 57 mm | 139 mm | 128 mm at 0.60 s | 332, 448, 498 mm |
| Vince push a bet | 5 | 3 | -0.02 (-2..3) | 0.48 s | 0 mm | 126 mm | 116 mm at 0.60 s | 332, 365, 365 mm |
| Donnie ante | 53 | 18 | 0.02 (-2..31) | 0.52 s | 0 mm | 236 mm | 202 mm at 0.80 s | 389, 389, 554 mm |
| Donnie call | 40 | 15 | 0.00 (-2..3) | 0.50 s | 0 mm | 261 mm | 202 mm at 0.73 s | 33, 404, 471 mm |
| Donnie raise | 15 | 7 | 0.08 (-1..8) | 0.57 s | 25 mm | 228 mm | 200 mm at 0.80 s | 424, 433, 474 mm |
| Donnie push a bet | 70 | 18 | -0.01 (-7..5) | 0.50 s | 0 mm | 249 mm | 202 mm at 0.80 s | 50, 421, 449 mm |
| Vince fold (cards) | 20 | 20 | -0.02; the cards move 453 mm in one tick | same tick | 0 mm | 153 mm | 84 mm at 0.13 s | 252, 277, 509 mm |
| Donnie fold (cards) | 7 | 7 | 0.00; the cards move 473 mm in one tick | same tick | 0 mm | 215 mm | 154 mm at 0.33 s | 323, 340, 358 mm |

The chips leave before the hand: on the action's first tick, when the hand has not moved, 126 to 261 mm from it.
They land about 0.5 s later, before the hand is at its farthest (0.60 to 0.80 s), and lie 330 to 450 mm from it then.

## The strip

`vince_laugh_rough_strip.png`: Vince's body laugh (the puppet's 2 of 3, the file's `vince.action.laugh.1`), seed 9,
ticks 14900 to 14996, six steps 19 ticks apart, from the seat's eye, rough tier. Before (1) every one of these
steps was the home pose. Seen: step 1 he sits upright; in steps 2 to 6 the trunk is forward and the head goes down
and up; the right hold moves between 765 and 831 mm in height. The asked 1.6 s shows 24 of the clip's 28 steps.
