# B15087 · First outflow of a purchased whiskey glass

MEASURED on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 plus only tests/B15087/paid.test.ts, commit 7839885f88ad07e349c8e3ebfc47b86ca09f9866. Fresh night.later live nights, seed 1060, autoplay off. All 21 distinct trials passed the engine checks. Only seven, for Donnie, stayed within the 0.56 m arm bound during approach and tilt. No claim of headset usability, actual stream-face contact or audible speech.

Each night began with a physical finger tap sequence, one $10 debit, right-hand pickup of the settled bought.1, and no hold, collision, targeted shop command or game-state injection. The original glass.You at 0.5 fill and whiskey_bottle at 0.4 stayed at those fills at all four recorded checkpoints (initial, service, trigger and second hand). All five original vessels' fills and neck amounts are in cells.json, including changes to opponents' glasses. Sal served a separate half-full 240 mL capacity glass, i.e. 120 mL. Pre-tilt 46.5° below its loss threshold before play advances, then 48° on entry to the requested stage. This places the first spill and outflow on the very short deal stage as well. About 2.255 mL left on that first step and about 120 mL in all by upright return.

| Hand 1 stage | First outflow | Sal H1.10 | Donnie H1.12 | Vince H1.11 |
|---|---:|---:|---:|---:|
| ante | 1464 | 1595 | 1595 | 1595 |
| deal | 1836 | 1956 | 1837 | 1956 |
| before_draw | 1837 | 1957 | 1838 | 1957 |
| draw | 2943 | 3063 | 3044 | 3063 |
| after_draw | 3680 | 3930 | 3790 | 3930 |
| showdown | 4593 | 4732 | 4732 | 4732 |
| pot | 5123 | 5568 | 5568 | 5568 |

Reply columns are engine talk.started rows linked by moment and setOffTick; not audio checks. Trigger stage sampled pre-step. The named man's mark alone was set on that step with wetUntil = trigger + 480; the first subsequent all-clear post-step snapshot was at input tick trigger + 479. Mark arrays in Sal, Donnie, Vince order. The matching hands.drink event was dispatched at trigger and given to the game one tick later. Donnie's assigned physical reply was also receipted; no extra physical direction tested on the other two.

F uses spill proximity for shop recognition, not fluid collision. All recorded wet grounds are felt for Sal and floor for Vince and Donnie. These are held pours, not thrown glasses. Not the B14881 ownership case, B14886 mouse confiscation or B14901 separate jet build. During the rise through upright return the commanded wrist followed the drawn head, lean capped at 0.45 m. Peak wrist-to-leaned-shoulder distance: Donnie 0.550 m, Vince 0.637–0.714 m, Sal 0.842–0.944 m. All Sal and Vince input traces overextend. This metric excludes initial pickup and withdrawal.

In cells.json, reaches means purchased, gripped and tipped to physical outflow in the simulation, not anatomical reach. Responds means wet mark, matched dispatch and game receipt. Finishes means showdown, matching payout, per-seat ledger including purchase, physical stacks at hand end and redeal, 52 unique cards and matching seat cards on the next playable turn. Ordinary poker keys only. Each raw log retains its filter. The smoke and four disjoint five-cell batches ran for 27.49, 107.94, 113.68, 117.47 and 118.52 seconds. No reruns, edits to existing code, or deadline changes.

From repository root, use NO_COLOR=1 npm test -- --maxWorkers=1 tests/B15087/ -t with each selector:

```sh
"Donnie.*deal"
"'ante'|'(Sal|Vince)' 'deal'"
"'before_draw'|'(Sal|Vince)' 'draw'"
"'Donnie' 'draw'|'after_draw'|'Donnie' 'showdown'"
"'(Sal|Vince)' 'showdown'|'pot'"
```
