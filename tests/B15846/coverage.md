# B15846 · Exact laugh IDs and silent reactions · 21 Dec 2026 MT

Static archive review at [7efaebf13](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/parts/PARTS.json#L1728-L1762). Nine of ten shipped laugh IDs have an exact historical game observation in the records below. Four have documented player starts in a model. None of this proves audible output to a person, hardware playback, or the same ticks on the current build. No runs or media changes.

## Ten shipped laughs

The ticks are from different historical builds; do not join traces by tick. Each row cites the strongest observation located, not every occurrence.

| Exact ID | Actor | Seed and tick | Observation |
|---|---|---|---|
| F1.01 | Sal | No exact night located | [Shipped pool](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/tests/sound.laughpool.test.ts#L118-L123) only for this question. Seed 1 at 23674 in [B4493](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4493/nights.f102.txt#L11) is B2.r01, not F1.01. |
| F1.02 | Sal | 3 at 68951 | [Talk started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4493/nights.f102.txt#L13). The [older run](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4214/salrows.f105.txt#L7) has D1.r03 there instead. |
| F1.03 | Sal | 1987 at 24523 | [Player started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b3745/heldlines-before.txt#L1-L6), 33.3 ms into the file at decode ×1. |
| F1.04 | Sal | 3 at 58599 | [Talk started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4493/nights.f102.txt#L13). |
| F1.05 | Sal | 2 at 57527 | [Talk started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4493/nights.f102.txt#L12). |
| F1.31 | Donnie | 2 at 4066 | [Explicit play, line:Donnie](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/kit/PROGRESS.md#L7193), silent-length timing on 8330f588; not a player-start receipt. |
| F1.32 | Donnie | 2 at 21483 | [Player started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b3745/heldlines-before.txt#L38-L40), 66.7 ms into the file at decode ×4. |
| F1.33 | Donnie | 1987 at 11863 | [Player started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b3745/heldlines-before.txt#L1-L6), 16.7 ms into the file at decode ×1. |
| F1.34 | Donnie | 2, twice; ticks not given | [B702 list-read play report](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/kit/PROGRESS.md#L6909), not a player-start receipt. Separately [a historical failed count check](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/kit/PROGRESS.md#L806) reports a pick at 69451 on 7f344724; not the same run. |
| F1.35 | Donnie | 1987 at 50267 | [Player started](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b3745/heldlines-before.txt#L1-L6), 16.7 ms into the file at decode ×1. |

“Talk started” means a matching line ID and start tick in [world.talk.speaking](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4214/zz.scratch-sal-rows.test.ts.txt#L35-L79) during night.first autoplay with only moves, game, talk and men. The [Sal probe passed](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4493/nights.f102.txt#L26), but the [surrounding suite did not](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/scratch/look/mend/b4493/nights.f102.txt#L296-L344). “Player started” means a held line of a real night.first autoplay game reached the actual loader and player on a [modeled audio clock](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/pipeline/sound/lib/heldnight.mjs#L1-L20); the old before-fix report measures missed beginnings, not successful full playback. No sound event was inferred from file existence or talk alone.

Do not count cue IDs as independent F1 selections. [Pool and alias rules](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/scenes/sal/puppet/system.ts#L82-L153) and [the F1.01 pool change](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/tests/men.pacebefore.test.ts#L51-L57) distinguish B2.r01, D1.r01 and D2.r02 from F1.01. A missing receipt is not evidence that a line never plays.

## Donnie's quiet reactions are triggered, not voiced

The [packed performance register](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/parts/PARTS.json#L864-L871) records game-selected acts during waits, not just constructed worlds. [The archived night recipes](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/kit/notes/third_reader/backed22.ts#L42-L55) pause autoplay rather than inserting events. None started on the uninterrupted nights in that proof. Counts below compare above-mouth shapes with that file present versus removed.

| ID | Historical night.first observation | Ticks different |
|---|---|---|
| F1.39 | Radio off; seed 2, waits 3569–7852 and 12915–15113; one start | 67/72 |
| F1.40 | Radio on; seed 2, one start with autoplay off from tick 0 and another on the two-wait route | 116/144 |
| F1.46 | Late phase; seed 1987, wait 68583–70690; one start | 70/72 |

These are [visual triggers](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/faces/witness.ts#L54-L59), not voice starts. The corresponding voice files remain missing; the performance comparison does not establish a mouth change, rendered pixels or sound.
