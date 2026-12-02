# VR Poker - Lines Repeated Inside The Lockout

- Made: Dec 1, 2026, 11:57 PM MT
- Commit: 1d851c5 (the talk engine after the manager's call M8)
- Nights: the 12 paper nights of the rules test (kit/11-TALK.md, section 9), seeds 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20 hands each, 240 hands in all
- The lockout: talk.lockoutSeconds = 150 s (config/showcase.json)
- Made by: `npx tsx src/talk/write-repeats.ts` (see the end of this file)
- All numbers here are MEASURED by that command on that commit. The nights are played on paper by `src/talk/paper-night.ts`, a made-up table that plays no real poker.

## What is counted

A line counts once each time it starts less than 150 s after it last started in the same night. The gap is from start to start. Only spoken lines are counted, not wordless sounds or cues.

564 different lines were said in the 240 hands. 69 of them came again inside the lockout at least once, 2103 times in all.
Every one of them is a line of level 1.

## The two nudges between the men (M8)

| Line | Speaker | Words | Moment | Before M8: times inside the lockout | Before M8: shortest gap | After M8: times inside the lockout | After M8: shortest gap | Said in all, before then after |
|---|---|---|---|---|---|---|---|---|
| A4.03 | Sal | Kid, today! | A4.m01 | 52 | 3.0 s | 0 | 163.6 s | 102 then 55 |
| A4.07 | Vince | Sal, it's you. | A4.m02 | 14 | 6.7 s | 0 | 216.0 s | 38 then 24 |

Before M8 was measured on commit 5139c1b (Dec 1, 2026, 11:54 PM MT), with the same seeds and hands. The two files src/talk/repeats.ts and src/talk/write-repeats.ts were copied, with no other change, into a scratch copy of the repo at that commit and run there with --json, so the count is the same count over that commit's own engine.

## Every line said twice inside the lockout, worst first

| # | Line | Speaker | Words | Moment | Level | Times inside the lockout | Shortest gap | Said in all |
|---|---|---|---|---|---|---|---|---|
| 1 | A5.01 | Sal | Cards, how many? | A5.m01 | 1 | 201 | 43.1 s | 237 |
| 2 | A5.33 | Sal | Bets are twenty now. | A5.m07 | 1 | 200 | 43.8 s | 236 |
| 3 | A6.08 | Donnie | Check. | A6.m01 | 1 | 179 | 19.9 s | 230 |
| 4 | A6.29 | Sal | Call. | A6.m03 | 1 | 169 | 7.7 s | 220 |
| 5 | A6.39 | Donnie | Call. | A6.m03 | 1 | 150 | 7.3 s | 210 |
| 6 | A3.10 | Sal | Twenty to you. | A3.m03 | 1 | 147 | 7.4 s | 201 |
| 7 | A3.07 | Sal | Ten to you. | A3.m02 | 1 | 140 | 8.2 s | 202 |
| 8 | A6.23 | Donnie | Bet! | A6.m02 | 1 | 124 | 17.6 s | 189 |
| 9 | A5.05 | Sal | New guy, how many? | A5.m01 | 1 | 113 | 46.5 s | 179 |
| 10 | B1.07 | Sal | New guy calls. | B1.m03 | 1 | 51 | 9.7 s | 123 |
| 11 | B1.01 | Sal | New guy checks. | B1.m01 | 1 | 46 | 27.0 s | 110 |
| 12 | B1.04 | Sal | New guy bets. | B1.m02 | 1 | 45 | 23.9 s | 100 |
| 13 | B1.09 | Sal | New guy pays to see it. | B1.m03 | 1 | 44 | 10.1 s | 127 |
| 14 | A3.02 | Sal | Your move, new guy. | A3.m01 | 1 | 40 | 21.3 s | 127 |
| 15 | A1.10 | Sal | One stack past the line, new guy. | A1.m02 | 1 | 36 | 65.7 s | 95 |
| 16 | A3.01 | Sal | On you, new guy. Knock or bet. | A3.m01 | 1 | 34 | 36.6 s | 119 |
| 17 | B1.13 | Sal | New guy's out. | B1.m05 | 1 | 31 | 20.6 s | 88 |
| 18 | A6.64 | Sal | Fold. | A6.m06 | 1 | 31 | 24.2 s | 88 |
| 19 | A6.45 | Sal | Raise. | A6.m04 | 1 | 20 | 29.7 s | 61 |
| 20 | A6.54 | Donnie | Raise! | A6.m04, A6.m05 | 1 | 16 | 44.3 s | 55 |
| 21 | A5.14 | Donnie | Two. | A5.m03 | 1 | 14 | 46.5 s | 57 |
| 22 | A1.01 | Sal | Ante up. | A1.m01 | 1 | 13 | 34.3 s | 112 |
| 23 | A1.02 | Sal | Ante up, gentlemen. | A1.m01 | 1 | 13 | 36.5 s | 119 |
| 24 | A5.21 | Sal | Dealer takes two. | A5.m04 | 1 | 13 | 59.1 s | 49 |
| 25 | A7.05 | Sal | Moment of truth. | A7.m01 | 1 | 12 | 57.8 s | 108 |
| 26 | A7.06 | Sal | Kid takes it. | A7.m02 | 1 | 11 | 30.6 s | 52 |
| 27 | A6.58 | Sal | Again, and that's the cap. | A6.m05 | 1 | 11 | 33.1 s | 39 |
| 28 | A5.22 | Sal | Dealer takes three. | A5.m04 | 1 | 11 | 57.6 s | 50 |
| 29 | A5.27 | Sal | Two for the new guy. | A5.m05 | 1 | 11 | 77.5 s | 45 |
| 30 | A9.09 | Vince | Pair. | A9.m02 | 1 | 10 | 61.9 s | 48 |
| 31 | A5.24 | Sal | Dealer stands pat. | A5.m04 | 1 | 8 | 59.1 s | 46 |
| 32 | A5.20 | Sal | Dealer takes one. | A5.m04 | 1 | 8 | 67.8 s | 44 |
| 33 | A7.01 | Sal | Show 'em. | A7.m01 | 1 | 8 | 112.2 s | 106 |
| 34 | A5.15 | Donnie | Three. | A5.m03 | 1 | 7 | 57.1 s | 40 |
| 35 | A5.11 | Vince | I'm good. | A5.m02 | 1 | 7 | 57.4 s | 46 |
| 36 | A5.09 | Vince | Three. | A5.m02 | 1 | 7 | 60.9 s | 40 |
| 37 | A1.11 | Sal | We're all waiting on your ten, new guy. | A1.m03 | 1 | 7 | 67.4 s | 39 |
| 38 | A5.28 | Sal | Three for the new guy. | A5.m05 | 1 | 7 | 68.7 s | 49 |
| 39 | A5.08 | Vince | Two. | A5.m02 | 1 | 7 | 70.6 s | 53 |
| 40 | A6.12 | Sal | Bet. | A6.m02 | 1 | 6 | 54.2 s | 33 |
| 41 | A6.01 | Sal | Check. | A6.m01 | 1 | 6 | 59.8 s | 33 |
| 42 | A5.13 | Donnie | One. | A5.m03 | 1 | 6 | 64.8 s | 45 |
| 43 | A5.07 | Vince | One. | A5.m02 | 1 | 6 | 71.5 s | 48 |
| 44 | A9.11 | Donnie | Pair! | A9.m02 | 1 | 6 | 76.2 s | 39 |
| 45 | A13.01 | Sal | Who dealt this? | A13.m01 | 1 | 6 | 81.7 s | 40 |
| 46 | A6.38 | Vince | I'll pay to look. | A6.m03 | 1 | 5 | 13.9 s | 54 |
| 47 | A5.18 | Donnie | I'm good. Yeah, I'm good. | A5.m03 | 1 | 5 | 52.0 s | 45 |
| 48 | A8.03 | Sal | Pair for the new guy. | A8.m02 | 1 | 5 | 52.6 s | 35 |
| 49 | A9.07 | Sal | Pair. | A9.m02 | 1 | 5 | 61.0 s | 36 |
| 50 | A5.26 | Sal | One for the new guy. | A5.m05 | 1 | 5 | 69.8 s | 42 |
| 51 | A5.31 | Sal | New guy stands pat. Somebody likes his cards. | A5.m05 | 1 | 4 | 74.2 s | 44 |
| 52 | A6.34 | Vince | Call. | A6.m03 | 1 | 4 | 81.6 s | 46 |
| 53 | A9.03 | Vince | Nothing. | A9.m01 | 1 | 4 | 98.0 s | 36 |
| 54 | B1.10 | Sal | New guy raises. | B1.m04 | 1 | 3 | 29.8 s | 45 |
| 55 | A6.76 | Donnie | Fold. | A6.m06 | 1 | 3 | 50.9 s | 29 |
| 56 | B1.11 | Sal | Raise from the new guy! | B1.m04 | 1 | 3 | 74.8 s | 38 |
| 57 | A9.30 | Donnie | Flush! They all match! | A9.m06 | 1 | 2 | 52.2 s | 19 |
| 58 | A2.03 | Sal | Cards coming. | A2.m01 | 1 | 2 | 55.1 s | 63 |
| 59 | A8.01 | Sal | New guy's got nothing. | A8.m01 | 1 | 2 | 74.1 s | 27 |
| 60 | A8.05 | Sal | Two pair over here. | A8.m03 | 1 | 2 | 78.7 s | 17 |
| 61 | A6.73 | Vince | Not this one. | A6.m06 | 1 | 2 | 80.8 s | 46 |
| 62 | A7.19 | Sal | Same hand, high card settles it. | A7.m07 | 1 | 2 | 126.4 s | 24 |
| 63 | A2.01 | Sal | Five-card draw, nothing wild. | A2.m01 | 1 | 1 | 71.2 s | 61 |
| 64 | A9.17 | Donnie | Two pair, baby. | A9.m03 | 1 | 1 | 90.0 s | 15 |
| 65 | A9.29 | Vince | Flush. | A9.m06 | 1 | 1 | 95.5 s | 9 |
| 66 | A6.70 | Vince | Fold. | A6.m06 | 1 | 1 | 105.6 s | 44 |
| 67 | A3.16 | Sal | Forty to you. | A3.m05 | 1 | 1 | 109.4 s | 16 |
| 68 | A9.28 | Sal | Flush — beautiful. | A9.m06 | 1 | 1 | 121.7 s | 14 |
| 69 | A10.01 | Sal | Come to papa. | A10.m01 | 1 | 1 | 148.2 s | 6 |

## How to make this file again

From the repo root:

```
npx tsx src/talk/write-repeats.ts --commit "$(git rev-parse --short HEAD)" --when "$(TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT')"
```

It writes `out/work/talk/VR Poker - Lines Repeated Inside The Lockout.md`; a file name may be given as the last word. The numbers before M8 are kept in `src/talk/repeats-before-m8.json`; that file was made by the same command with `--json` in a copy of the repo at the commit it names.
