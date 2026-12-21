# Sal: thrown ball during payment (B15073), matching contact geometry (B15079)

Product and tests: e159e07f0abe481aa80e42072d84d1a88c2b644c on agent/sal-ball-b15073. This receipt is later. No script, game, hand, release or contact rule edits; no rendering. The geometry read by existing contact rules now includes the same local head motion as the visible rig, including for B15063 dice. Not a claim about other throws, catches or the separate use.ball.head.sal event.

## Payment

Baseline product 5831fc5a19f9e6603ef7ca5facb8b7877c4907f4 plus an untracked first version of the new test (blob e18ba79ce6a7396ddffd54506b2a0e2ae75632c4). The four paired measurements in baseline.jsonl failed only the missing start: rough and film, zero head and chest rotation difference to four decimals at all 22 samples per pair (-1 through +20). Offsets are world.tick minus the hit event tick; the event first appears after stepping that tick. The later test also checks two synthetic negatives at peak and the duration.

Clean intermediate e84ec8298fdf6400c7a1b19ae223bce8a1f8a5d0: 23/23, tsc --noEmit exit 0 before proxy sync. Final run: node_modules/.bin/vitest run tests/B15073 tests/B15063 tests/men.salanswercut.test.ts tests/men.salanswerwaits.test.ts tests/hands.head-ball.test.ts — 25/25 (85.59s), node_modules/.bin/tsc --noEmit exit 0. final.jsonl is the final test's JSON stdout rows only, including the unchanged paid dice neighbors. Full final test log SHA256 89600f9cfd32092d5041b3a614cfedd8aeb448d0c2bb88a231512e48d6bfe42e.

night.later 1987. The paid ball is thrown vs left in place. Same two lighter presses as men.salanswercut, whose game/sound/line and later wrist assertions are untouched.

| Press | Take | Hit | Shop receipt | First recoil | Back at baseline | Only answer | Knock cuts | Lighter |
|---|---|---|---|---|---|---|---|---|
| 1746 | 1752–2052 | 1982 | 1983 | 1984 | 2000 | 2052 | 2140 (88/108) | 2603 |
| 1794 | 1852–2152 | 2082 | 2083 | 2084 | 2100 | 2152 | 2156 (4/108) | 2619 |

Each hit has four puppet steps (16 ticks) of motion, peak 8.32645°. Holds, chest, gaze output, stakes, player cards and card/stack/roll/bill transforms and holds match quiet across the window. Isolating startledAt on a copy preserves face shapes and breath. Synthetic copies with where=man or no waiting answer have no extra head turn. The actual route has one Sal impact and one answer, +70; the knock may still cut that answer. Dice draw at 2580 gets its own answer at 2584, no added recoil.

## What the proxy measurement means

tests/B15079/proxy.ts compares the visible head bone, its carried center and fixed mouth point from headsteps.json, and the cigar's actual near end against the live smooth ellipsoid read. The disk test drawer uses its default stepped face. The no-impact control uses the same tick and state except startledAt. Across both tiers, local rotation change differs by at most 0.00002° (rounded); maximum differences of displacement vectors are 0.506 mm center, 0.655 mm mouth and 0.856 mm cigar. The live next read agrees with explicit next from the same state; this is not a prediction of future events. All measured radii match the authored values. One Sal contact per throw in the measured cases, none on the controls.

Those are incremental errors, not absolute alignment. Raw maxima including baseline pose approximation, stepped vs smooth and lip motion: 7.008 mm center, 3.312° orientation, 13.633 mm fixed mouth and 14.462 mm cigar. The head-slice 30 mm center and crown-angle limits hold here. No claim about skin contact or unrelated grabs.
