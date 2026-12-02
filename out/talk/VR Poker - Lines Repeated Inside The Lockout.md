# VR Poker - Lines Repeated Inside The Lockout

- Made: Dec 2, 2026, 12:29 AM MT
- Commit: 8bbc07b (the talk engine after the manager's calls M8 and M9, kit/addenda/003-nudges-between-the-men.md)
- Nights: the 12 paper nights of the rules test (kit/11-TALK.md, section 9), seeds 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20 hands each, 240 hands in all
- The lockout: talk.lockoutSeconds = 150 s (config/showcase.json)
- Made by: `npx tsx src/talk/write-repeats.ts` (see the end of this file)
- All numbers here are MEASURED by that command on that commit. The nights are played on paper by `src/talk/paper-night.ts`, a made-up table that plays no real poker.

## What is counted

A line counts once each time it starts less than 150 s after it last started in the same night. The gap is from start to start. Only spoken lines are counted, not wordless sounds or cues.

567 different lines were said in the 240 hands. 71 of them came again inside the lockout at least once, 2084 times in all.
Every one of them is a line of level 1.

## The two nudges between the men (M8 and M9)

| Line | Speaker | Words | Moment | Before M8: times inside the lockout | Before M8: shortest gap | Now: times inside the lockout | Now: shortest gap | Said in all, before M8 then now |
|---|---|---|---|---|---|---|---|---|
| A4.03 | Sal | Kid, today! | A4.m01 | 52 | 3.0 s | 0 | 155.4 s | 102 then 50 |
| A4.07 | Vince | Sal, it's you. | A4.m02 | 14 | 6.7 s | 0 | 200.6 s | 38 then 16 |

Before M8 was measured on commit 5139c1b (Dec 1, 2026, 11:54 PM MT), with the same seeds and hands. The two files src/talk/repeats.ts and src/talk/write-repeats.ts were copied, with no other change, into a scratch copy of the repo at that commit and run there with --json, so the count is the same count over that commit's own engine.

## At a left-out nudge (M9)

52 nudges were left out inside the lockout in the 240 hands (41 of A4.m01 to Donnie, 11 of A4.m02 to Sal). At each one nothing is said and nothing is stopped: the man says his entry to its last word and then moves.

- The longest time a man's move waited for the end of his own line: 5.8 s. Seed 3, hand 8, Donnie, line D2.03 of D2.m01 ("True story, six weeks. And when she pointed at the map on TV? That was a signal — for me."). The time is from the tick the game asked him to move to the end of the entry.
- Over all 52: the middle one waited 1.6 s, the shortest 0.2 s.
- Lines stopped or talks dropped for the night by a left-out nudge now: 0. A left-out nudge sets nothing off, so it can stop nothing.
- Of the 52 lines being said, 1 was stopped before the last word by something else: a line of level 1 or 2 that came due for its own cause, which is the rule of Interruption as it always was (seed 4, hand 13, D4.05: stopped at the end of the word for a line of level 1 (A5.m04)).
- Times the man did anything before his entry had ended: 0.
- Under the first reading (commit 1d851c5, measured Dec 2, 2026, about 12:26 AM MT): 61 nudges left out, 11 lines broken off in the middle. 6 of those were the last line of an exchange, so no line after it was lost. 5 were in a talk that was then dropped for the night with lines still unsaid: D3.m06 four times (Donnie turns to you, after one of his stories), D4.m01 once (Lou comes up). 3 stories were paused. The first reading of M8 (the left-out nudge kept its time as an unsaid stretch and broke the man's line off). Measured over the same nights in a scratch copy of the repo at that commit, with two words added to the engine's own notes there so that a line broken off or a talk dropped at a left-out nudge could be told from any other; nothing else was changed.

## Every line said twice inside the lockout, worst first

| # | Line | Speaker | Words | Moment | Level | Times inside the lockout | Shortest gap | Said in all |
|---|---|---|---|---|---|---|---|---|
| 1 | A5.33 | Sal | Bets are twenty now. | A5.m07 | 1 | 198 | 44.5 s | 236 |
| 2 | A5.01 | Sal | Cards, how many? | A5.m01 | 1 | 197 | 43.7 s | 237 |
| 3 | A6.29 | Sal | Call. | A6.m03 | 1 | 184 | 7.2 s | 238 |
| 4 | A3.07 | Sal | Ten to you. | A3.m02 | 1 | 169 | 9.1 s | 223 |
| 5 | A6.08 | Donnie | Check. | A6.m01 | 1 | 166 | 21.5 s | 224 |
| 6 | A6.39 | Donnie | Call. | A6.m03 | 1 | 136 | 6.7 s | 203 |
| 7 | A6.23 | Donnie | Bet! | A6.m02 | 1 | 134 | 18.6 s | 194 |
| 8 | A5.05 | Sal | New guy, how many? | A5.m01 | 1 | 132 | 46.8 s | 188 |
| 9 | A3.10 | Sal | Twenty to you. | A3.m03 | 1 | 116 | 9.0 s | 180 |
| 10 | B1.07 | Sal | New guy calls. | B1.m03 | 1 | 61 | 11.9 s | 135 |
| 11 | B1.09 | Sal | New guy pays to see it. | B1.m03 | 1 | 56 | 10.1 s | 128 |
| 12 | B1.01 | Sal | New guy checks. | B1.m01 | 1 | 50 | 23.2 s | 110 |
| 13 | B1.04 | Sal | New guy bets. | B1.m02 | 1 | 44 | 22.3 s | 104 |
| 14 | A3.02 | Sal | Your move, new guy. | A3.m01 | 1 | 38 | 21.5 s | 123 |
| 15 | A3.01 | Sal | On you, new guy. Knock or bet. | A3.m01 | 1 | 34 | 22.3 s | 121 |
| 16 | A6.64 | Sal | Fold. | A6.m06 | 1 | 32 | 36.7 s | 86 |
| 17 | A1.10 | Sal | One stack past the line, new guy. | A1.m02 | 1 | 29 | 47.5 s | 88 |
| 18 | B1.13 | Sal | New guy's out. | B1.m05 | 1 | 19 | 20.8 s | 65 |
| 19 | A1.01 | Sal | Ante up. | A1.m01 | 1 | 17 | 34.3 s | 119 |
| 20 | A6.45 | Sal | Raise. | A6.m04 | 1 | 12 | 31.8 s | 46 |
| 21 | A1.02 | Sal | Ante up, gentlemen. | A1.m01 | 1 | 11 | 47.5 s | 112 |
| 22 | A5.20 | Sal | Dealer takes one. | A5.m04 | 1 | 11 | 59.8 s | 49 |
| 23 | A7.01 | Sal | Show 'em. | A7.m01 | 1 | 10 | 58.3 s | 111 |
| 24 | A7.05 | Sal | Moment of truth. | A7.m01 | 1 | 10 | 60.8 s | 109 |
| 25 | A5.28 | Sal | Three for the new guy. | A5.m05 | 1 | 10 | 71.3 s | 54 |
| 26 | A5.07 | Vince | One. | A5.m02 | 1 | 10 | 82.5 s | 50 |
| 27 | A5.27 | Sal | Two for the new guy. | A5.m05 | 1 | 9 | 46.8 s | 43 |
| 28 | A8.03 | Sal | Pair for the new guy. | A8.m02 | 1 | 9 | 52.6 s | 46 |
| 29 | A5.08 | Vince | Two. | A5.m02 | 1 | 9 | 52.8 s | 49 |
| 30 | A5.22 | Sal | Dealer takes three. | A5.m04 | 1 | 9 | 62.8 s | 50 |
| 31 | A6.12 | Sal | Bet. | A6.m02 | 1 | 9 | 66.2 s | 36 |
| 32 | A6.54 | Donnie | Raise! | A6.m04, A6.m05 | 1 | 9 | 67.7 s | 43 |
| 33 | A5.18 | Donnie | I'm good. Yeah, I'm good. | A5.m03 | 1 | 8 | 52.0 s | 48 |
| 34 | A5.11 | Vince | I'm good. | A5.m02 | 1 | 8 | 53.7 s | 49 |
| 35 | A6.58 | Sal | Again, and that's the cap. | A6.m05 | 1 | 7 | 35.9 s | 29 |
| 36 | A5.31 | Sal | New guy stands pat. Somebody likes his cards. | A5.m05 | 1 | 7 | 64.8 s | 47 |
| 37 | A9.07 | Sal | Pair. | A9.m02 | 1 | 7 | 68.3 s | 34 |
| 38 | A5.21 | Sal | Dealer takes two. | A5.m04 | 1 | 7 | 71.0 s | 47 |
| 39 | A8.05 | Sal | Two pair over here. | A8.m03 | 1 | 7 | 78.7 s | 20 |
| 40 | A1.11 | Sal | We're all waiting on your ten, new guy. | A1.m03 | 1 | 6 | 47.5 s | 40 |
| 41 | A5.13 | Donnie | One. | A5.m03 | 1 | 6 | 64.8 s | 55 |
| 42 | A9.03 | Vince | Nothing. | A9.m01 | 1 | 6 | 67.3 s | 43 |
| 43 | A5.14 | Donnie | Two. | A5.m03 | 1 | 6 | 77.5 s | 47 |
| 44 | A6.38 | Vince | I'll pay to look. | A6.m03 | 1 | 5 | 27.7 s | 55 |
| 45 | A9.09 | Vince | Pair. | A9.m02 | 1 | 5 | 46.4 s | 45 |
| 46 | A5.26 | Sal | One for the new guy. | A5.m05 | 1 | 5 | 51.2 s | 45 |
| 47 | A5.09 | Vince | Three. | A5.m02 | 1 | 5 | 67.2 s | 40 |
| 48 | A5.24 | Sal | Dealer stands pat. | A5.m04 | 1 | 4 | 55.8 s | 39 |
| 49 | A13.01 | Sal | Who dealt this? | A13.m01 | 1 | 4 | 57.0 s | 39 |
| 50 | A7.06 | Sal | Kid takes it. | A7.m02 | 1 | 3 | 30.6 s | 45 |
| 51 | A6.34 | Vince | Call. | A6.m03 | 1 | 3 | 35.5 s | 45 |
| 52 | A5.15 | Donnie | Three. | A5.m03 | 1 | 3 | 54.4 s | 37 |
| 53 | A8.01 | Sal | New guy's got nothing. | A8.m01 | 1 | 3 | 57.9 s | 33 |
| 54 | A9.17 | Donnie | Two pair, baby. | A9.m03 | 1 | 3 | 95.0 s | 20 |
| 55 | A7.19 | Sal | Same hand, high card settles it. | A7.m07 | 1 | 3 | 95.4 s | 21 |
| 56 | A2.03 | Sal | Cards coming. | A2.m01 | 1 | 3 | 120.7 s | 62 |
| 57 | B1.10 | Sal | New guy raises. | B1.m04 | 1 | 2 | 45.7 s | 42 |
| 58 | A2.01 | Sal | Five-card draw, nothing wild. | A2.m01 | 1 | 2 | 47.5 s | 53 |
| 59 | A6.01 | Sal | Check. | A6.m01 | 1 | 2 | 52.7 s | 28 |
| 60 | A7.12 | Sal | Mine. | A7.m05 | 1 | 2 | 75.0 s | 15 |
| 61 | A9.11 | Donnie | Pair! | A9.m02 | 1 | 2 | 76.2 s | 34 |
| 62 | A6.50 | Vince | Raise. | A6.m04 | 1 | 1 | 33.7 s | 17 |
| 63 | A6.05 | Vince | Check. | A6.m01 | 1 | 1 | 44.4 s | 17 |
| 64 | A7.10 | Sal | New guy takes it. | A7.m04 | 1 | 1 | 58.0 s | 24 |
| 65 | B1.11 | Sal | Raise from the new guy! | B1.m04 | 1 | 1 | 64.1 s | 45 |
| 66 | A7.21 | Sal | Dead even, split it. | A7.m07 | 1 | 1 | 69.5 s | 8 |
| 67 | A6.79 | Donnie | Aw, come on — out. | A6.m06 | 1 | 1 | 71.3 s | 29 |
| 68 | A6.70 | Vince | Fold. | A6.m06 | 1 | 1 | 81.4 s | 39 |
| 69 | A7.08 | Sal | Vince takes it. | A7.m03 | 1 | 1 | 99.9 s | 31 |
| 70 | A8.07 | Sal | Three of a kind. New guy's got trips. | A8.m04 | 1 | 1 | 128.8 s | 15 |
| 71 | A6.76 | Donnie | Fold. | A6.m06 | 1 | 1 | 149.4 s | 36 |

## How to make this file again

From the repo root:

```
npx tsx src/talk/write-repeats.ts --commit "$(git rev-parse --short HEAD)" --when "$(TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT')"
```

It writes `out/work/talk/VR Poker - Lines Repeated Inside The Lockout.md`; a file name may be given as the last word. The numbers before M8 are kept in `src/talk/repeats-before-m8.json`; that file was made by the same command with `--json` in a copy of the repo at the commit it names.
