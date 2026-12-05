# B843 (2): how far a wrist of Vince's and Donnie's goes in one tick

Written 9:42 AM MT, Dec 5, 2026 (the clock read 9:41:42 before the last two runs and 9:42:52 at the commit). Made on commit `4f81dcf137e58f80a617563b0b78075ffb953dec` (the merge of the join's tip `4a1e7ed3` into `agent/rough-bodies`, the giver `920940b7` in it); `git status --short` listed only this folder's three probes before the runs. Numbers, not pictures; nothing here is approved.

LIST READ: the nights are nights of the page (`readTheList()` before `startNight`); the list read is the tree's at `4f81dcf1`.

Rebuild:

    npx tsx pipeline/look/bench/men_pace/proofs/b843_wrist/wrist.ts <out stem> <rough|film> 2 1987 3
    npx tsx pipeline/look/bench/men_pace/proofs/b843_wrist/clipway.ts <out stem> <rough|film>
    npx tsx pipeline/look/bench/men_pace/proofs/b843_wrist/reachway.ts <out stem> <rough|film>

- `*_night_first_2_1987_3.tsv`: every tick of three whole nights drawn (night.first, seeds 2 / 1987 / 3, over at ticks 70,864 / 120,390 / 101,226), both men, both wrists (bones `hand_R`, `hand_L`); a row a man, hand, clip, step and whether a going-over is mixed in, worst first. `.txt`: by clip.
- `*_clips.tsv`: each clip's own poses, no reach, no going-over, no breath: a row a man, hand and clip.
- `*_reach.tsv`: the push clips with the reach, a stack lying 3 mm and 183 mm over the felt on his first pile.

## MEASURED

The wrist moves on one tick in four (a puppet step): 60 mm a tick is 60 mm a puppet step, 0.9 m a second.

Three nights, 292,477 ticks, rough (film the same but Vince's right, 508):

| wrist | ticks over 60 mm |
|---|---|
| Donnie right | 2,021 |
| Vince right | 507 |
| Vince left | 125 |
| Donnie left | 122 |

By the kind of clip the step arrives in (rough; film differs by 1 tick, in push going over): ticks over 60 mm, most mm.

| clips | the clip's own steps | in a going-over (4 steps after a change) |
|---|---|---|
| push (call, raise, push a bet), with the reach | 546, 139.2 | 341, 175.5 |
| sip | 770, 128.7 | 38, 96.2 |
| idle | 550, 116.1 | 97, 89.3 |
| fold | 70, 97.3 | 16, 74.8 |
| top up | 6, 110.5 | 6, 102.4 |
| all others | 265, 86.8 | 70, 79.0 |

All: 2,775 ticks in 197 of 3,130 rows; 568 of them in a going-over.

The clips' own poses (the same on both tiers): 37 of 160 (man, hand, clip) have a step over 60 mm: Vince right 12 of 33 clips, left 4; Donnie right 16 of 47, left 5. Worst: Vince's sip.1 and sip.2 128.7 mm (the glass's way up 370 mm in 4 steps, down 344 mm in 3), Donnie's three sips 97.6 mm (408 mm in 5), Vince's fold.2 left 97.2, Vince's top up 95.1, Donnie's top up 84.0, Donnie's idle-at-the-table.2 82.1, Donnie's call.2 / push-a-bet.2 / raise.3 80.2 (the way in), the way home of every push clip 67.9 (Vince) and 69 to 73 (Donnie) in one step.

What each would need for no step over 60 mm on the same way, counting each run of fast steps alone (a run of L mm needs ceil(L / 60) steps): 73 puppet steps in all (Vince right 29, left 8; Donnie right 31, left 5). By clip: Vince sip.2 +9 (42 steps now), sip.1 +8 (33); Donnie sip.1 +4, sip.2 +4, sip.3 +3; Vince top up +3; Vince's left in swap-cards.1, fold.1, fold.2, ask-for-cards.1 +2 each; Donnie's raise.1, raise.2, raise.3, push-a-bet.1, push-a-bet.2, call.1, idle-at-the-table.2 +2 each; every other one +1 (`*_clips.tsv`, column `more_steps_for_60mm`).

The push clips with the reach, from the clip's own first step (no going-over):

| | stack 3 mm over the felt | stack 183 mm over |
|---|---|---|
| Vince, way in to the touch | 114 to 162 mm in 3 to 9 steps: 60 mm a step is enough steps | 278 to 317 mm in 3 to 9: 5 to 6 steps needed, 2 more than there are (touch at step 3 or 4) |
| Vince, most in a step | 67.9 mm (the way home) | 130.9 / 130.8 mm at the touch |
| Donnie, way in | 215 to 220 mm in 4 to 6 steps: enough | 336 to 369 mm in 4 to 6: 6 to 7 needed, 1 to 2 more |
| Donnie, most in a step | 81.0 mm (way in, step 2) | 107.3 / 107.2 mm |

## WHAT DIFFERS MOST, worst first

1. The push clips going over from an idle: 175.5 mm (Vince, push-a-bet.3, step 3, mix 0.80, seed 3 tick 23,140). The reach is whole at the touch on step 3 while the going-over is still mixing the idle in; the way in is not paced.
2. The sips' own poses: 128.7 and 97.6 mm.
3. Donnie's idle-at-the-table.2: 116.1 mm in the night, 82.1 in its own poses; 550 ticks, because it is played often.
4. The going-over itself: 568 ticks. It mixes over 4 steps whatever the distance between the two poses.

## UNKNOWN

- Whether the sips can hold 60 mm inside their present lengths by taking steps from their still stretches: it moves the steps of the grab, the lips and the set down, which the holds and the faces read.
