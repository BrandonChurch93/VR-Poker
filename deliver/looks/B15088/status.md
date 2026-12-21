# B15088 · Paid boombox through hand end

Seven independent live night.later hands (1060), one per Play stage, passed across eight attempts. F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, no product changes. Simulated headset frames, right controller fingertip over house card and floor keys, normal poker shortcuts. No injected purchase, use or settlement.

| Stage | Play | G3.19 / 20 / 21 starts | Pot settled / pushed | Hand ended | Live ticks to end | Later key |
|---|---:|---|---|---:|---:|---|
| ante | 1185 | 1369 / 1661 / 1830 | 4921 / 5527 | 5664 | 4480 | stop 5769 |
| deal | 1506 | 1518 / 1732 / 1901 | 4792 / 5398 | 5536 | 4031 | — |
| before_draw | 1599 | 1611 / 1825 / 1994 | 4846 / 5452 | 5592 | 3994 | — |
| draw | 2705 | 2717 / 3321 / 3634 | 5011 / 5617 | 5756 | 3052 | — |
| after_draw | 3442 | 3460 / 3757 / 4115 | 5061 / 5667 | 5804 | 2363 | — |
| showdown | 4355 | 4402 / 5440 / 5609 | 4994 / 5564 | 5859 | 1505 | — |
| pot | 4885 | 5238 / 5452 / — | 4792 / 5238 | 5376 | 492 | eject 5481 |

Each night pays $50 once to house, tick 421. Unit bought.1 served at 1007. Tracked empty hand, keyUnder, heard and dispatched events align on contact; thing_done one tick later. First Play starts tape.buttons, tape.hiss and tape.donnie at unit without tape.load. Unit playback and room radio duck stay active every tick through hand end with unchanged deadline Play + 1 + 11526. Stop and Eject after separate hands both stop tape/hiss, clear deadline and release duck; only Eject opens door fully. No refused actions.

39868 ticks across passing traces including post-hand controls check 52 unique card identities, rank and suit. All pay $160 to You; four-seat ledger incl purchase and physical seat/pot stacks reconcile at hand end ($270 You, $160 each opponent). G3 starts are observations only: no G3.18 observed in ante and no G3.21 observed in pot by trace end. No guarantee of dialogue completion, audible output, physical headset usability or continuity to tape expiry.

## Attempt record

ante.log and later.log at 6eef6242355400eea69fee2c11d5207d9ddf6def. The nominal shuffle prediction in later.log touched Play at 1394 in ante, not deal. Purchase lines started 1029 and 1321. Retained red; only deal relaunched at c1f58c843ea19ee91849e1b0bf7de2e513be06a7 (deal.log), waiting the last 9.375 mm above Play for actual deal before the final sample. Same assertions, clock and seed. See manifest.json for traces.

Dec 20 MT · job / time / estimate and cap seconds / free KiB / result:

- 23802 18:31:32 30/60 12778320 npm ci --ignore-scripts --no-audit --no-fund passed
- 29362 18:31:59 30/60 12420464 draft TS HandPose inference failed; annotated Pose
- 66989 18:32:08 30/60 12420464 scoped TS passed; 18:32:13 30/60 12420380 ante passed 13.23s
- 33751 18:32:31 110/220 12344100 later 5/6 passed 44.09s
- 37352 18:33:28 30/60 12344080 scoped TS passed; 18:33:32 25/50 12343992 deal passed 13.02s

Commands (filters in order):

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15088/*.ts
node_modules/.bin/vitest run --project unit tests/B15088 -t "$filter" --maxWorkers=1 --reporter=verbose --no-color
paid tape play ante
paid tape play (deal|before_draw|draw|after_draw|showdown|pot)
paid tape play deal
```
