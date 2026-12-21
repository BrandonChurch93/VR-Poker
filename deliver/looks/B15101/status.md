# B15101 · Paid road flare through recovery and hand end

Seven of seven room uses passed across eight launches of individual cases on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. No changes to product or existing tests. B15075 009cae7e lists these as room actions, not three separate target hits per stage. C supplied actions and existing preset, direct-use and blast interactions do not establish this matrix. No lighter, firecracker, rocket or ignition #66 route.

Each independent night.later live hand uses seed 1987. Simulated controller taps the house card, spends $20 at tick 580, grips bought.1 in the left hand and works the trigger once with full grip blend. Poker uses shortcuts. Input stage immediately before the step is recorded; the same tick T must produce work flare.strike, dispatch use.flare.strike (G4.m08) and the strike sound. Poker receives thing_done at T+1 with happenedTick T. All 21 observed G4.12/13/14 starts name the corresponding T as cause.

| Strike stage | T | Poker told | Sal start / stage | Donnie start / stage | Vince start / stage |
|---|---:|---:|---|---|---|
| ante | 1362 | 1363 | 1363 ante | 1715 ante | 1921 before_draw |
| deal | 1663 | 1664 | 1664 before_draw | 1919 before_draw | 2125 before_draw |
| before_draw | 1664 | 1665 | 1665 before_draw | 1920 before_draw | 2126 before_draw |
| draw | 2916 | 2917 | 3017 draw | 3617 draw | 3967 after_draw |
| after_draw | 3670 | 3671 | 3780 after_draw | 4130 after_draw | 4537 after_draw |
| showdown | 4481 | 4482 | 4582 showdown | 4974 showdown | 5815 pot |
| pot | 5005 | 5006 | 5547 pot | 5802 pot | 6008 none |

The deal strike is not a deal line start. In pot the last line starts after hand end; this records starts, not finishes, actor motion or audio playback.

## Exposure and settlement

World publication is one tick after the input stamped in exposures. Shop receives the strike before engine.step (src/shop/system.ts:925,1074,1212). The deadline is T + 1200 (src/shop/items.ts:586). At 60 Hz the 20-second burn is followed by 10 seconds of smoke clearance. Every published sample was checked against the original deadline, held ID, tracked hand, light and smoke functions, room timer and burn voice. Each case has 1199 positive-light samples, 1799 smoke samples including 661 saturated, and one burn loop from thing:bought.1. Its stop input T+1199 publishes at T+1200. The flare disappears at T+1800. The hand opens only after both settlement and clearance.

| Stage | Light out (world) | Smoke gone (world) | Pot decided | Pushed | Hand ended | At hand end | Deck ticks |
|---|---:|---:|---:|---:|---:|---|---:|
| ante | 2562 | 3162 | 5155 | 6025 | 6164 | clear | 6195 |
| deal | 2863 | 3463 | 5004 | 5874 | 6012 | clear | 6043 |
| before_draw | 2864 | 3464 | 5004 | 5874 | 6012 | clear | 6043 |
| draw | 4116 | 4716 | 5264 | 6134 | 6272 | clear | 6303 |
| after_draw | 4870 | 5470 | 5403 | 6273 | 6412 | clear | 6443 |
| showdown | 5681 | 6281 | 5272 | 5815 | 6260 | smoke only | 6313 |
| pot | 6205 | 6805 | 5004 | 5757 | 5896 | burning | 6837 |

44177 passing ticks including post-hand recovery and grip release verified 52 unique card IDs and matching ranks and suits. Vince wins $160 each time. The four ledger balances including the purchase reconcile (You $140, Vince $320, Sal and Donnie $160 each), as do physical money and pot stacks at hand end. No refusals. This is not headset, rendered exposure, actual cap friction, anatomical comfort, physical poker or subsequent-hand proof.

## Attempts and jobs

flare-ante.log at 02c2b87349fd12a534019aaf7cbfc51372e916a2 preserves a red: the draft incorrectly used poker receipt time rather than strike time for expiry. flare-ante2.log and flare-later.log at fde5cefcfee36d4337c8e4acea2c714dbfb8d670 enforce the distinct clocks and exact full-smoke count. No input, seed, product clock or thresholds changed. No passing case relaunched. manifest.json includes both ante records; exposures state encodes [flare,deadline,burnSounding,lightPositive,smokePositive,smokeFull].

Dec 20 MT · job / time / estimate and cap seconds / free KiB:

- Inline 18:36:23 30/60 12343864 draft scoped TS syntax red from numbered lines, corrected before launch.
- 46479 18:36:29 30/60 12343864 scoped TS green; 18:36:33 30/60 12343780 ante red 18.32 s.
- 37598 18:37:04 30/60 12343772 scoped TS green; 18:37:08 30/60 12343688 ante green 17.61 s.
- 59093 18:37:29 120/240 12343688 six later cases green 80.80 s.

Commands and filters in order:

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15101/*.ts
node_modules/.bin/vitest run --project unit tests/B15101 -t "$filter" --maxWorkers=1 --reporter=verbose --no-color
paid flare ante
paid flare ante
paid flare (deal|before_draw|draw|after_draw|showdown|pot)
```
