# B15090 — Paid lighter, F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0

16 passed, 5 failed. This is a diagnostic branch, not a green gate. No gameplay changes. Seed 1060, night.later, fingers-only scripted take and measured wrist guidance, rough models. No headset or physical reach claim. All 21 rows ran once. The ante subset and three actor subsets of the six other stages are disjoint; skipped counts within each command are the other subsets. Sparse tsc --noEmit passed.

The purchase is shop.buy:lighter ($10); the two finger squeezes are not shop use presses. Each case starts with an unlit approach before the flick. The shop compares the held centre against the drawn head (src/shop/hears.ts, manAt, placeOf, HEAD_REACH_M = 0.4); rows include the wick separately. No targeted lighter event during 55–3803 unlit near ticks per run. Every second squeeze gave one use.lighter.flame event in the requested stage, received next tick. All 21 paid out $160 to You, completed the first hand with physical money matching the ledger and checked all 52 cards per tick.

Sal's C9.03 lean is the named answer. Vince has C9.04. Donnie gets +1 temper, no targeted line per kit/addenda/001-shop-lines.md §4 and script/shop_events.json, and a heat.donnie palm path in src/scenes/men/contactbeats.ts. C9.01 is the separate general flick (script/moments.json C9.m01), not the targeted event. Lines recorded are only C9 starts by the subject within this hand.

The five failures below are stricter than a check for any visible answer. Each has a named lean back with wrist motion but no measured additional C9.04 or heat.donnie palm share. Gesture scheduling checks freedom and enough time before poker in src/scenes/men/gesture.ts and known.ts. The traces do not establish which condition blocked a specific palm or that a palm is required despite the lean. Motion is the maximum excursion from the first response sample, not a causal delta versus a separate no-flame hand. No gameplay timing change recommended from this evidence alone.

| Stage | Man | Contact | Start | Head (Sal) or wrist mm | Palm share | Strict result |
|---|---|---:|---:|---:|---:|---|
| ante | Sal | 1071 | 1076 | 34.8 | N/A | pass |
| ante | Vince | 1076 | 1080 | 253.2 | 1 | pass |
| ante | Donnie | 1071 | 1076 | 301.9 | 1 | pass |
| deal | Sal | 1510 | 1892 | 45.5 | N/A | pass |
| before_draw | Sal | 1516 | 1892 | 45.5 | N/A | pass |
| draw | Sal | 2622 | 2624 | 31.2 | N/A | pass |
| after_draw | Sal | 3359 | 3436 | 23.5 | N/A | pass |
| showdown | Sal | 4272 | 4320 | 30.3 | N/A | pass |
| pot | Sal | 4802 | 4804 | 24.7 | N/A | pass |
| deal | Vince | 1424 | 1428 | 40.8 | 0 | FAIL |
| before_draw | Vince | 1430 | 1432 | 40.8 | 0 | FAIL |
| draw | Vince | 2536 | 2540 | 252.0 | 1 | pass |
| after_draw | Vince | 3273 | 3276 | 247.2 | 1 | pass |
| showdown | Vince | 4186 | 4188 | 257.4 | 1 | pass |
| pot | Vince | 4716 | 4720 | 255.0 | 1 | pass |
| deal | Donnie | 1510 | 1512 | 256.8 | 0 | FAIL |
| before_draw | Donnie | 1516 | 1520 | 290.6 | 1 | pass |
| draw | Donnie | 2622 | 2624 | 300.9 | 1 | pass |
| after_draw | Donnie | 3359 | 3364 | 91.0 | 0 | FAIL |
| showdown | Donnie | 4272 | 4276 | 91.1 | 0 | FAIL |
| pot | Donnie | 4802 | 4804 | 309.4 | 1 | pass |

## Vitest result excerpts

B90-A

```
      Tests  3 passed | 18 skipped (21)
   Duration  51.36s (transform 3.19s, setup 0ms, import 4.00s, tests 47.20s, environment 0ms)
```

B90-M-Sal

```
      Tests  6 passed | 15 skipped (21)
   Duration  98.29s (transform 4.52s, setup 0ms, import 5.57s, tests 92.56s, environment 0ms)
```

B90-M-Vince

```
   → expected 0 to be greater than 0.5
   → expected 0 to be greater than 0.5
 FAIL   unit  tests/B15090/flame.test.ts > paid flame deal Vince
 FAIL   unit  tests/B15090/flame.test.ts > paid flame before_draw Vince
      Tests  2 failed | 4 passed | 15 skipped (21)
   Duration  97.26s (transform 4.60s, setup 0ms, import 5.70s, tests 91.37s, environment 0ms)
```

B90-M-Donnie

```
   → expected 0 to be greater than 0.5
   → expected 0 to be greater than 0.5
   → expected 0 to be greater than 0.5
 FAIL   unit  tests/B15090/flame.test.ts > paid flame deal Donnie
 FAIL   unit  tests/B15090/flame.test.ts > paid flame after_draw Donnie
 FAIL   unit  tests/B15090/flame.test.ts > paid flame showdown Donnie
      Tests  3 failed | 3 passed | 15 skipped (21)
   Duration  103.21s (transform 4.60s, setup 0ms, import 5.74s, tests 97.28s, environment 0ms)
```
