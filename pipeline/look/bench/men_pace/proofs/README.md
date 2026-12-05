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

# B520 (2): an action lasts as long as its clip; a change goes over; business begins only if it can end

Derived numbers. None is approved. No score is given here.

- Code commit of (2): `72d7d99b0212d44b1491e567459707cbaac60d35` on `agent/rough-bodies`.
- `turns_after2.json`: made in the repo at that commit; it names it at its start and at its end with 0 changes (MEASURED).
- `pace_after2.json`: the joiner's probe in a scratch copy whose `src`, `config` and `parts` compare equal to that
  commit's (`diff -rq`, no line; MEASURED); the file names the commit it was told.
- The same three nights, seeds 2, 5 and 9: 67,059 / 93,156 / 138,154 ticks, the same as before (1) and after (1) (MEASURED).

## Rebuild

    npx tsx src/scenes/men/clipsteps.tool.ts --check
    SEEDS=2,5,9 OUT=out/work/men_pace/turns_after2.json npx tsx pipeline/look/bench/men_pace/probe.ts
    python3 pipeline/look/bench/men_pace/turns_sum.py out/work/men_pace/turns_after2.json
    python3 pipeline/look/bench/men_pace/pace_sum.py pipeline/look/bench/men_pace/proofs/pace_after2.json

## What is read and from where (STATED, from the code)

- A clip's steps: `src/scenes/{vince,donnie}/built/seconds.json`, written by `src/scenes/men/clipsteps.tool.ts` from the
  clip files' own key tables (steps = last key x 15 + 1; Vince 33 clips, Donnie 47). `tests/men.clips.test.ts` reads the
  files again and fails if a number in the table is not the file's.
- The puppet asks the scene `clipSteps(action, variant)` and the action lasts steps x 4 ticks. What the game waits
  (`busyUntil`) is left on the engine's seconds; no number of `gaps.ts` is changed.
- Going over: `src/scenes/men/mix.ts`, 4 steps (0.267 s), from the pose shown at the change, never from the home pose.
- "Known": `src/scenes/men/known.ts` lists the game steps read as his own next action already known (his turn in the
  chain of antes, moves, draws and shows; the round's and the draw's opening; the pot's naming; the hand's end).
  Business is begun only if its longest variant ends before it.

## Each action, three nights (MEASURED)

asked seconds; the clip's seconds as the joiner's probe counts them (last key); share of the clip reached; cuts.
Before = after (1).

| Vince | n before -> after | asked before -> after | clip | share before -> after | cuts before -> after |
|---|---|---|---|---|---|
| ante | 53 -> 53 | 0.87 -> 1.73 | 1.67 | 0.50 -> 1.00 | 0 -> 0 |
| call | 66 -> 66 | 0.87 -> 1.60 | 1.53 | 0.54 -> 1.00 | 0 -> 0 |
| raise | 9 -> 9 | 0.93 -> 1.87 | 1.80 | 0.50 -> 1.00 | 0 -> 0 |
| push a bet | 5 -> 5 | 0.87 -> 1.73 | 1.67 | 0.50 -> 1.00 | 0 -> 0 |
| ask for cards | 40 -> 40 | 0.87 -> 1.60 | 1.53 | 0.54 -> 1.00 | 0 -> 0 |
| fold | 20 -> 20 | 0.80 -> 1.13 | 1.07 | 0.71 -> 1.00 | 0 -> 0 |
| knock | 19 -> 19 | 0.67 -> 1.40 | 1.33 | 0.48 -> 1.00 | 0 -> 0 |
| show his cards | 34 -> 34 | 1.20 -> 1.33 | 1.27 | 0.90 -> 1.00 | 0 -> 0 |
| look at his cards | 54 -> 54 | 1.33 -> 1.33 | 1.27 | 1.00 -> 1.00 | 0 -> 0 |
| pull in the pot | 12 -> 12 | 1.80 -> 1.73 | 1.67 | 1.00 -> 1.00 | 0 -> 0 |
| laugh | 12 -> 12 | 1.60 -> 1.87 | 1.80 | 0.86 -> 1.00 | 0 -> 0 |
| lean back | 51 -> 46 | 1.47 -> 1.60 | 1.53 | 0.92 -> 1.00 | 1 -> 3 |
| lean in | 5 -> 5 | 1.00 -> 1.33 | 1.27 | 0.75 -> 1.00 | 0 -> 0 |
| nod | 3 -> 3 | 0.80 -> 0.93 | 0.87 | 0.86 -> 1.00 | 0 -> 0 |
| sip | 61 -> 26 | 2.20 -> 2.20 | 2.13 | 1.00 -> 1.00 | 7 -> 4 |
| shoot his cuffs | 88 -> 78 | 1.60 -> 0.60 | 0.53 | 1.00 -> 1.00 | 2 -> 0 |
| smooth his jacket | 54 -> 54 | 1.60 -> 0.60 | 0.53 | 1.00 -> 1.00 | 5 -> 0 |
| match the keys | 1 -> 1 | 0.40 -> 1.47 | 1.40 | 0.27 -> 1.00 | 0 -> 0 |
| top up | 1 -> 1 | 0.40 -> 1.73, had 0.40 | 1.67 | 0.23 -> 0.23 | 0 -> 1 (the same 0.40 s, now counted as a cut) |

Donnie after (2): every drawn action's asked seconds are its clip's (ante, ask for cards, push a bet, raise,
pull in the pot, lean in 1.53; call, fold, fix his hair 1.40; knock 1.33; show, look at his cards, laugh 1.67;
lean back 1.93; drum the rail, eat a peanut 1.13; play with his chain 1.27; sip 2.40), share 1.00 in each
(before: 0.50 to 0.96 in fourteen of them). Sip 93 with 22 cuts -> 62 with 10 cuts. Top up 2 of 2 cut at 0.40 s (share 0.29), by his
own call and push a bet. Take stacks back, 2: not drawn (no part is named for it).

What still cuts, after (2) (MEASURED; cuts are now a going-over, not a jump to the home pose):
- by a game action of his own: top up only (Vince 1, by match the keys; Donnie 2). The top up is begun by the game
  0.40 s before his next action; it is not business and the gate does not hold it back.
- by a reaction (lean back, laugh; not known beforehand): Donnie sip 5, drum the rail 2, eat a peanut 1, fix his
  hair 1, play with his chain 3, lean back 2; Vince lean back 3.
- by his own spoken line (the puppet's `cutByHisOwnLine`, a mouth that is busy): Donnie sip 5, eat a peanut 3; Vince sip 4.

## The largest turn of any joint between two steps at a change of action (MEASURED)

| | changes | greatest before -> after (2) | where, after | over 30 deg before -> after | over 60 deg |
|---|---|---|---|---|---|
| Vince begins | 558 -> 511 | 17.1 -> 3.4 | idle -> knock, index_2_R | 0 -> 0 | 0 -> 0 |
| Vince ends | 556 -> 510 | 66.0 -> 11.5 | sip -> idle (sip.1 step 15 -> home), upper_arm_R | 213 -> 0 | 64 -> 0 |
| Vince cut | 30 -> 27 | 58.9 -> 10.5 | top up -> match the keys, forearm_R | 15 -> 0 | 0 -> 0 |
| Donnie begins | 1,020 -> 838 | 0.1 -> 0.1 | | 0 -> 0 | 0 -> 0 |
| Donnie ends | 1,017 -> 836 | 65.6 -> 13.1 | sip -> idle (sip.2 step 14 -> home), upper_arm_R | 332 -> 0 | 249 -> 0 |
| Donnie cut | 90 -> 107 | 65.6 -> 13.1 | sip -> lean back (sip.1 step 22), upper_arm_R | 32 -> 0 | 16 -> 0 |

During the steps of a going-over (a new row, "over"; the clip that is coming in keeps its own speed): Vince 4,215
steps, greatest 39.1 deg (show his cards, show-his-cards.1 step 1 -> 2, hand_L), 68 over 30; Donnie 7,061 steps,
greatest 37.7 deg (fold.3 step 3 -> 4, forearm_L), 198 over 30; none over 60. For scale, inside the clips
themselves between two neighbouring steps: Vince 52.5 deg, Donnie 42.6 deg (unchanged).

## The test, broken on purpose three times (MEASURED, `tests/men.clips.test.ts`)

- going-over switched off: "Vince at tick 904: idle -> nod with no going-over";
- Vince's scene without `clipSteps`: "expected 48 to be 56";
- Donnie's scene without the gate: "business cut by a known action: expected 3 to be 0".

## Waits against the acting hand's arrival, for the lead to rule (MEASURED; no number of `gaps.ts` is changed)

- `manAnte` 0.5 s (0.52 s measured, Vince after the player and Sal after Vince, 53 each): Vince's hand is at its
  farthest reach 0.60 s after his ante begins, Donnie's 0.80 s (his own wait is 1.22 s or more). The next seat's
  ante falls due 0.08 s before Vince's hand has arrived, and 1.21 s before his clip (1.73 s) has ended.
- `manMove` least 1.07 s (Donnie), 1.42 s (Vince): longer than the arrival (0.60 to 0.80 s), shorter than the clips
  (call 1.40 / 1.60 s, raise 1.53 / 1.87 s): the next seat's move can fall due while his hand is on its way back.
- `manDraw` least 2.07 s, `manShows` 2.02 s: longer than the clips (1.33 to 1.67 s).

## What differs, worst first (MEASURED unless said)

1. Vince's `shoot his cuffs` (78) and `smooth his jacket` (54) now last 0.60 s and draw `idle-at-the-table.1`, which
   holds the home pose only (the file's beats: `home` for 9 steps); `.2` is shoot_cuffs and `.3` is smooth_jacket
   (18 steps each). The two were not meant to share `.1`; that is (3).
2. Sips fall from 93 to 62 (Donnie) and from 61 to 26 (Vince): the gate lets fewer begin. Nine are still cut by
   his own line and five by a reaction.
3. A sip that is cut: the glass is back on the felt in one step while the arm goes over in 0.27 s (the glass is the
   table's or the hold's; with the holds of B505/B510).
4. The streams of business and looks shift against before (fewer are begun), so the nights' pictures differ tick by
   tick from those of (1); the game's own ticks are the same.
5. Donnie's `take stacks back` (2): still not drawn.

## B520 (3): one whole hand from the seat, rough tier (clip)

- `b520_hand_whole_rough.mp4`: 114 s, 3,420 frames at 30 a second, 640x360, view room.v1, preset hand.whole,
  seed 1987, tier rough, with the sound mix. 9,025,901 bytes, sha256 `f5a04b0bf777b7aa7c0683bf0aee941c775d49ab73b97140849026ce9c9dae4b` (MEASURED).
  It is a second encoding (libx264 at 560 kb/s, sound 64 kb/s) of the tool's own file, which is 28,732,493 bytes
  and so over the 10,000,000 a committed file may be; no frame was added, dropped or drawn again (3,420 in both, MEASURED).
- `b520_hand_whole_rough.source.record.json`: the tool's record of its own file. It names the site built at
  commit `72d7d99b` when the clip began (2:35 AM MT, Dec 5, 2026) and kept until it was done (3:56 AM MT); every
  frame was drawn from that built copy. The tree's `src` at `653e02ef` is the same as at `72d7d99b` (MEASURED: no
  file under src, tests or config differs).
- Rebuild: `node tools/clip.mjs --preset hand.whole --seed 1987 --view room.v1 --tier rough --name b520_hand_whole_rough --detached`
- UNKNOWN: how it looks to Brandon. Nothing here says.
