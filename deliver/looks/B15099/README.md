# B15099 — Safe cutter, F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0

21 distinct routes passed across the jobs below. Initial 17 pass and 4 input failures; only the four affected routes were retried, all passed. No consolidated rerun. All 25 records are in attempts.jsonl, in job order. No gameplay edits. Seed 1060, night.later; fingers-only scripted pickup and measured wrist control. Not a headset/reach test or a rendered blade inspection.

The table's existing cigar_cutter is not a purchase. No named use presses. Each final route went from outside 80 mm to the man's right hand, with one trigger squeeze one tick later. Safety means no cutter activity cue, cut sound, or cigar cut state: src/shop/cigar.ts only cuts the player's own cigar; src/shop/items.ts names the stays-open response. Each raised one hands.cutter event with no moment, gave it to the game next tick and advanced temper by one. Kit/13-SHOP.md §6 requires pulling back OR pushing away, not a second palm gesture on top of a pullback. Motion is excursion during the named response, not a paired causal delta. Each hand finished with $160 to You, ledger and physical money matched, 52-card identity checked every tick.

First passes: Sal's rising shuffle hand touched early (ante tick 567, not deal); Donnie's chain hand touched during draw but one tick before lowering. The early pot approaches to Sal and Vince missed, with no event. For those four routes only: hover higher through shuffle, wait at home 64 ticks into draw or 160 ticks into pot. Same assertions. No changes to the game clock. Sparse typecheck passed before those input path adjustments.

| Stage | Man | Job | Contact | Squeeze mm | Action at contact | Response start | Named clip | Excursion mm | Extra palm share | End |
|---|---|---|---:|---:|---|---:|---|---:|---:|---:|
| ante | Sal | P | 516 | 48.08 | idle | 520 | sal.answer.hands.cutter.sal.1 | 72.7 | N/A | 4848 |
| ante | Vince | P | 527 | 48.08 | idle | 532 | vince.action.lean-back.3 | 305.8 | 1 | 4860 |
| ante | Donnie | P | 516 | 48.08 | idle | 520 | donnie.action.lean-back.2 | 253.4 | 1 | 4848 |
| deal | Sal | R1 | 749 | 48.08 | idle | 1132 | sal.answer.hands.cutter.sal.1 | 51.8 | N/A | 4780 |
| deal | Vince | P | 760 | 48.08 | idle | 764 | vince.action.lean-back.3 | 35.7 | 0 | 4792 |
| deal | Donnie | P | 749 | 48.08 | idle | 752 | donnie.action.lean-back.2 | 247.2 | 0 | 4780 |
| before_draw | Sal | M-Sal | 818 | 78.54 | deal | 1132 | sal.answer.hands.cutter.sal.1 | 51.8 | N/A | 4780 |
| draw | Sal | M-Sal | 1924 | 48.08 | idle | 1928 | sal.answer.hands.cutter.sal.1 | 73.1 | N/A | 4780 |
| after_draw | Sal | M-Sal | 2661 | 48.08 | dealer draws | 2676 | sal.answer.hands.cutter.sal.1 | 75.8 | N/A | 4780 |
| showdown | Sal | M-Sal | 3574 | 48.08 | idle | 3576 | sal.answer.hands.cutter.sal.1 | 72.2 | N/A | 4780 |
| pot | Sal | R2 | 4264 | 48.08 | idle | 4268 | sal.answer.hands.cutter.sal.1 | 71.9 | N/A | 4780 |
| before_draw | Vince | M-Vince | 829 | 48.08 | idle | 832 | vince.action.lean-back.3 | 294.2 | 1 | 4792 |
| draw | Vince | M-Vince | 1935 | 48.08 | idle | 1940 | vince.action.lean-back.2 | 292.5 | 1 | 4792 |
| after_draw | Vince | M-Vince | 2672 | 48.08 | idle | 2676 | vince.action.lean-back.2 | 295.0 | 1 | 4792 |
| showdown | Vince | M-Vince | 3585 | 48.08 | idle | 3588 | vince.action.lean-back.2 | 296.6 | 1 | 4792 |
| pot | Vince | R2 | 4275 | 48.08 | idle | 4280 | vince.action.lean-back.1 | 298.1 | 1 | 4792 |
| before_draw | Donnie | M-Donnie | 818 | 48.08 | idle | 820 | donnie.action.lean-back.2 | 265.9 | 1 | 4780 |
| draw | Donnie | R1 | 1988 | 48.08 | idle | 1992 | donnie.action.lean-back.3 | 245.3 | 1 | 4780 |
| after_draw | Donnie | M-Donnie | 2661 | 48.08 | play with his chain | 2664 | donnie.action.lean-back.1 | 227.0 | 1 | 4780 |
| showdown | Donnie | M-Donnie | 3574 | 48.08 | idle | 3576 | donnie.action.lean-back.2 | 269.0 | 1 | 4780 |
| pot | Donnie | M-Donnie | 4104 | 49.82 | lean back | 4108 | donnie.action.lean-back.2 | 259.2 | 1 | 4780 |

## Vitest excerpts

Skipped counts refer to other subsets in the same test file.

B99-P

```
   → expected 'deal' to be 'ante' // Object.is equality
 FAIL   unit  tests/B15099/cutter.test.ts > safe cutter deal Sal
      Tests  1 failed | 5 passed | 15 skipped (21)
   Duration  82.78s (transform 3.17s, setup 0ms, import 3.98s, tests 78.55s, environment 0ms)
```

B99-M-Sal

```
   → expected 'pot' to be undefined // Object.is equality
 FAIL   unit  tests/B15099/cutter.test.ts > safe cutter pot Sal
      Tests  1 failed | 4 passed | 16 skipped (21)
   Duration  73.54s (transform 5.58s, setup 0ms, import 6.79s, tests 66.35s, environment 0ms)
```

B99-M-Vince

```
   → expected 'pot' to be undefined // Object.is equality
 FAIL   unit  tests/B15099/cutter.test.ts > safe cutter pot Vince
      Tests  1 failed | 4 passed | 16 skipped (21)
   Duration  78.23s (transform 5.85s, setup 0ms, import 7.08s, tests 70.84s, environment 0ms)
```

B99-M-Donnie

```
   → expected 1895 to be greater than or equal to 1896
 FAIL   unit  tests/B15099/cutter.test.ts > safe cutter draw Donnie
      Tests  1 failed | 4 passed | 16 skipped (21)
   Duration  76.64s (transform 5.42s, setup 0ms, import 6.62s, tests 69.81s, environment 0ms)
```

B99-R1

```
      Tests  2 passed | 19 skipped (21)
   Duration  30.79s (transform 3.80s, setup 0ms, import 4.76s, tests 25.84s, environment 0ms)
```

B99-R2

```
      Tests  2 passed | 19 skipped (21)
   Duration  31.98s (transform 3.88s, setup 0ms, import 4.84s, tests 26.98s, environment 0ms)
```
