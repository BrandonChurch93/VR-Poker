# B16242 — Sal handing back a collected price

Base 3c16802f3796c57e62b0d9f06661f2b196bbc1b9, tree 3bdb4569612529ac0e55d29daf9ca40397ab4f9b. Red 0b5f8c39265a0a0001082f0c85e433d72281fd0f. Candidate 91911f28e6fd8d93a6c356fc3a70b712ceb21849 keeps the original test unchanged, adds the cut control, and refreshes both stock inventories.

The live night (night.first, seed 1987) uses the registered rough hand provider and reads the shipped timing list. Inputs are the boombox order at 4000 and Leave 200 ticks after the actual take at 4140. No injection of motion, refund, action or sound. The sound log and the table's numerical drawn positions are evidence, not a render or proof of playback at the speakers.

| Observation | Red | Candidate |
|---|---|---|
| Receipt, Sal gesture, empty grab | 4341, 4344, 4360 | unchanged |
| All five first held, released | 4373, 4387 | unchanged |
| money.handle after Leave | once at 4360, seat | once at 4373, first held stack |
| At rest on step 4401, observed through step 4501 | no second play | no second play |
| No refund pieces, gesture only | false positive | silent |
| Ordinary change | seat at grab | unchanged |

The additional cut control checks a stamped move cancelled one tick before contact. The stock refund bone checks independently measure hand support; their post-step world tick for lying is one higher than the input tick recorded here.

Three bounded starts, 5 GiB minimum and 15 external archived reference hashes, full output alongside (local working path replaced).

1. setup.log: 60/120 s. Pinned sparse worktree, npm ci --ignore-scripts --no-audit --no-fund. Exit 0.
2. red.log: 90/180 s. Vitest serial verbose tests/B16242. Exit 1, two expected failures and one passing control.
3. candidate.log: 210/420 s. Both stock played.mjs generators, serial verbose Vitest (B16242, men.refund, sound.moremarks, sound.finetaken, livesound.played), then played.mjs --check and --shop-music --check. 33/33 passed and both inventories current. Exit 0.

No separate typecheck or additional launch. No existing test, money movement, purchase logic, asset, puppet or visual timing changed.
