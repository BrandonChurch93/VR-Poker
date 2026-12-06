# How often each line is spoken, and how much of a night has a voice today

MADE BY A TOOL: `node kit/notes/voice-plays-by-line.mjs --nights 400 --from 1`, on the tree `147f60d21f14da2d3401f2f51183497407524e48`, Dec 4, 2026, 10:25 PM MT, by whole_game_joiner, in 477.9 s. Every number here is MEASURED by that run (counted, not heard). The whole table, one row for each of the 657 rows of `script/lines.json`, is `kit/notes/voice-plays-by-line.json`.

## The three runs

| run | what plays it | seeds | hands a night | minutes a night | how the nights ended | lines and sounds spoken a night |
|---|---|---|---|---|---|---|
| first | the game's night on paper (`runNight`: real poker, the seeded made-up player) with the talk joined as its hook; a first night | 1 to 400 | 16.0 | 23.9 | left 220, kept_keys 50, lost_keys_hand 130 | 485.6 |
| later | the same, the night after: night number 2, the talk's memory as the first night left it | 10001 to 10400 | 16.4 | 23.5 | left 216, lost_keys_hand 130, kept_keys 54 | 481.2 |
| doing | the talk's own scripted table (`playPaperNight`: no real poker), 20 hands, the player doing things in the room and at the buy menu 4 times a minute, picked by the generator | 1 to 400 | 20.0 | 34.8 | leaves 134, keeps_keys 133, bust 133 | 719.2 |

- A play is a row the talk answered with as a line or as a man's wordless sound. Acts without a word and stops are not counted.
- The 12 cue rows (a wordless sound the script sets after a line; each names the sound row it sounds) are counted on their own rows in the JSON and kept out of every sum here. Cues a night: first 2.4, later 2.7, doing 5.7. Cue rows with their own file today: D1.r01, D1.r03, D2.r01, D2.r04. Of the sound rows the cues name (F1.01, F1.31, F1.26, F1.32, F1.02, F1.27, F1.17, F1.03, F1.24), with a voice today: 0.
- The game's night on paper DOES speak the talk's lines when the talk is joined as its hook (`npm run night -- --hook src/talk/hook.ts` is the same join). What it does not hold: its made-up player only plays his cards. He buys nothing, touches nothing in the room, looks at nobody, and no siren comes (the siren is the room's schedule, in the engine). So in `first` and `later` no line plays that answers such a thing.
- `doing` is the only run here in which those lines play. How often they play there is the generator's choice (4 things a minute, each kind as likely as the next), not what a visitor does: read its numbers as "can play", not as "plays this often". A run that would give a visitor's numbers needs a script of what a visitor does at the table; none exists in the tree (UNKNOWN).
- Lengths: no voice file's length was given to the talk; every line lasts its silent length. Every line counts as loaded.

## Of all the lines spoken in a night, the share that has a voice today

| run | man | rows | rows with a voice today | rows that played at least once in the run | spoken a night | of them with a voice | share with a voice |
|---|---|---|---|---|---|---|---|
| first | Sal | 289 | 30 | 178 | 300.6 | 72.6 | 24.2% |
| first | Vince | 170 | 19 | 104 | 72.0 | 13.2 | 18.3% |
| first | Donnie | 186 | 23 | 105 | 113.0 | 10.8 | 9.6% |
| first | all | 645 | 72 | 387 | 485.6 | 96.6 | 19.9% |
| later | Sal | 289 | 30 | 166 | 299.6 | 77.3 | 25.8% |
| later | Vince | 170 | 19 | 102 | 71.3 | 14.0 | 19.6% |
| later | Donnie | 186 | 23 | 100 | 110.3 | 11.6 | 10.5% |
| later | all | 645 | 72 | 368 | 481.2 | 102.9 | 21.4% |
| doing | Sal | 289 | 30 | 266 | 440.8 | 99.2 | 22.5% |
| doing | Vince | 170 | 19 | 151 | 113.8 | 21.5 | 18.9% |
| doing | Donnie | 186 | 23 | 165 | 164.6 | 15.2 | 9.2% |
| doing | all | 645 | 72 | 582 | 719.2 | 135.9 | 18.9% |

- Rows (not cues) that played in no run: 59 (C1.03, D1.164, D1.165, D1.166, F1.01, F1.02, F1.03, F1.04, F1.05, F1.06, F1.07, F1.08, F1.09, F1.10, F1.11, F1.12, F1.13, F1.14, F1.15, F1.16, F1.17, F1.18, F1.19, F1.20, F1.21, F1.22, F1.23, F1.24, F1.25, F1.26, F1.27, F1.28, F1.29, F1.30, F1.31, F1.32, F1.33, F1.34, F1.35, F1.36, ...).
- Rows that played only in `doing` (they answer something the player does, a buy, or a siren): 194; 10 of them have a voice today.

## The 60 lines without a voice that play most: a first night of cards

Ranked by plays a night in `first` (ties by id). These 60 rows: 964 characters spoken, 2349 with their tone tags. With them voiced, the share of a night's spoken lines with a voice in this run would go from 19.9% to 75.6% (counted, the same plays).

| # | id | man | kind | plays a night: first | later | doing | share of nights with it: first | later | doing | chars spoken | with tags | the words |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | A6.23 | Donnie | line | 19.11 | 19.36 | 15.63 | 100.0% | 100.0% | 100.0% | 4 | 20 | Bet! |
| 2 | A6.29 | Sal | line | 15.04 | 15.38 | 20.30 | 99.8% | 100.0% | 100.0% | 5 | 25 | Call. |
| 3 | A3.10 | Sal | line | 13.52 | 14.03 | 14.64 | 100.0% | 100.0% | 100.0% | 14 | 32 | Twenty to you. |
| 4 | A5.05 | Sal | line | 11.18 | 12.64 | 14.75 | 100.0% | 100.0% | 100.0% | 18 | 43 | New guy, how many? |
| 5 | A6.39 | Donnie | line | 11.14 | 11.71 | 16.28 | 99.0% | 100.0% | 100.0% | 5 | 19 | Call. |
| 6 | A5.28 | Sal | line | 10.80 | 11.02 | 4.00 | 100.0% | 100.0% | 98.8% | 22 | 47 | Three for the new guy. |
| 7 | A5.22 | Sal | line | 10.52 | 10.51 | 3.87 | 99.8% | 100.0% | 98.8% | 19 | 44 | Dealer takes three. |
| 8 | A5.09 | Vince | line | 9.79 | 10.01 | 3.95 | 99.5% | 100.0% | 99.3% | 6 | 23 | Three. |
| 9 | B1.07 | Sal | line | 9.39 | 9.78 | 10.09 | 100.0% | 100.0% | 100.0% | 14 | 39 | New guy calls. |
| 10 | B1.09 | Sal | line | 9.37 | 9.72 | 10.04 | 100.0% | 100.0% | 100.0% | 23 | 46 | New guy pays to see it. |
| 11 | A5.15 | Donnie | line | 9.29 | 9.48 | 3.40 | 99.0% | 99.3% | 97.8% | 6 | 21 | Three. |
| 12 | A6.08 | Donnie | line | 8.91 | 9.32 | 19.56 | 95.8% | 98.5% | 100.0% | 6 | 21 | Check. |
| 13 | A7.05 | Sal | line | 7.33 | 7.58 | 9.17 | 100.0% | 100.0% | 100.0% | 16 | 37 | Moment of truth. |
| 14 | A9.11 | Donnie | line | 7.17 | 7.13 | 3.85 | 98.8% | 99.3% | 98.0% | 5 | 30 | Pair! |
| 15 | A1.01 | Sal | line | 6.74 | 7.46 | 9.11 | 98.8% | 100.0% | 100.0% | 8 | 33 | Ante up. |
| 16 | A8.03 | Sal | line | 6.50 | 6.41 | 3.23 | 99.8% | 99.3% | 96.0% | 21 | 46 | Pair for the new guy. |
| 17 | A9.07 | Sal | line | 6.17 | 6.26 | 3.20 | 98.5% | 99.5% | 97.8% | 5 | 30 | Pair. |
| 18 | A9.09 | Vince | line | 5.14 | 5.45 | 3.41 | 96.3% | 97.0% | 97.3% | 5 | 28 | Pair. |
| 19 | B1.01 | Sal | line | 4.59 | 4.75 | 9.79 | 91.3% | 93.8% | 100.0% | 15 | 40 | New guy checks. |
| 20 | B1.13 | Sal | line | 4.49 | 4.38 | 6.59 | 91.8% | 93.3% | 100.0% | 14 | 39 | New guy's out. |
| 21 | A6.45 | Sal | line | 4.45 | 4.46 | 4.78 | 95.5% | 93.8% | 99.3% | 6 | 26 | Raise. |
| 22 | A3.02 | Sal | line | 4.29 | 4.95 | 10.08 | 89.0% | 98.5% | 100.0% | 19 | 37 | Your move, new guy. |
| 23 | A3.01 | Sal | line | 4.26 | 4.96 | 10.02 | 91.3% | 98.5% | 100.0% | 30 | 48 | On you, new guy. Knock or bet. |
| 24 | A6.64 | Sal | line | 3.92 | 4.21 | 6.28 | 90.0% | 92.0% | 100.0% | 5 | 19 | Fold. |
| 25 | A2.03 | Sal | line | 3.48 | 3.59 | 4.50 | 94.5% | 97.0% | 99.8% | 13 | 42 | Cards coming. |
| 26 | A6.73 | Vince | line | 3.48 | 3.43 | 3.55 | 94.0% | 96.0% | 100.0% | 13 | 31 | Not this one. |
| 27 | A7.06 | Sal | line | 3.45 | 3.59 | 3.65 | 94.0% | 95.3% | 96.5% | 13 | 38 | Kid takes it. |
| 28 | A6.70 | Vince | line | 3.43 | 3.44 | 3.57 | 94.5% | 95.3% | 100.0% | 5 | 23 | Fold. |
| 29 | B1.04 | Sal | line | 3.21 | 3.36 | 8.34 | 82.0% | 86.0% | 100.0% | 13 | 38 | New guy bets. |
| 30 | A13.01 | Sal | line | 3.09 | 3.19 | 3.34 | 99.5% | 99.5% | 100.0% | 15 | 48 | Who dealt this? |
| 31 | A1.10 | Sal | line | 2.81 | 2.52 | 6.61 | 90.3% | 88.5% | 100.0% | 33 | 55 | One stack past the line, new guy. |
| 32 | A5.13 | Donnie | line | 2.62 | 2.75 | 4.12 | 88.3% | 88.5% | 99.3% | 4 | 19 | One. |
| 33 | A6.54 | Donnie | line | 2.36 | 2.57 | 4.09 | 82.5% | 83.5% | 99.0% | 6 | 36 | Raise! |
| 34 | A5.14 | Donnie | line | 2.36 | 2.45 | 4.24 | 85.3% | 88.0% | 99.3% | 4 | 19 | Two. |
| 35 | A7.08 | Sal | line | 2.21 | 2.23 | 2.57 | 96.0% | 97.8% | 99.0% | 15 | 40 | Vince takes it. |
| 36 | A4.03 | Sal | line | 2.04 | 2.14 | 4.78 | 85.3% | 89.3% | 100.0% | 11 | 38 | Kid, today! |
| 37 | A6.12 | Sal | line | 2.01 | 2.10 | 3.04 | 75.5% | 83.0% | 96.3% | 4 | 29 | Bet. |
| 38 | B1.10 | Sal | line | 1.93 | 2.20 | 3.46 | 78.3% | 84.0% | 99.8% | 15 | 51 | New guy raises. |
| 39 | B1.11 | Sal | line | 1.92 | 2.17 | 3.50 | 77.0% | 83.8% | 99.8% | 23 | 43 | Raise from the new guy! |
| 40 | A9.17 | Donnie | line | 1.91 | 1.97 | 1.77 | 83.0% | 83.0% | 85.3% | 15 | 30 | Two pair, baby. |
| 41 | A9.13 | Sal | line | 1.80 | 1.81 | 1.73 | 79.0% | 79.8% | 82.8% | 9 | 31 | Two pair. |
| 42 | A7.11 | Sal | line | 1.78 | 1.89 | 1.92 | 74.3% | 78.3% | 95.5% | 33 | 59 | Pot's yours, new guy. Rake it in. |
| 43 | A8.05 | Sal | line | 1.76 | 2.03 | 1.56 | 75.8% | 81.8% | 79.8% | 19 | 44 | Two pair over here. |
| 44 | A7.10 | Sal | line | 1.74 | 1.85 | 1.87 | 75.5% | 79.5% | 94.3% | 17 | 42 | New guy takes it. |
| 45 | A6.01 | Sal | line | 1.39 | 1.23 | 3.25 | 69.0% | 65.3% | 98.0% | 6 | 31 | Check. |
| 46 | A4.07 | Vince | line | 1.39 | 1.58 | 2.12 | 75.8% | 81.0% | 95.8% | 14 | 38 | Sal, it's you. |
| 47 | A13.04 | Vince | line | 1.25 | 1.31 | 1.34 | 96.8% | 97.3% | 100.0% | 8 | 33 | You did. |
| 48 | A6.58 | Sal | line | 1.25 | 1.28 | 2.28 | 65.5% | 70.3% | 91.5% | 26 | 40 | Again, and that's the cap. |
| 49 | A7.12 | Sal | line | 1.22 | 1.19 | 1.38 | 71.3% | 68.5% | 78.3% | 5 | 19 | Mine. |
| 50 | A6.76 | Donnie | line | 1.17 | 1.25 | 2.56 | 73.3% | 75.3% | 98.0% | 5 | 33 | Fold. |
| 51 | A9.24 | Donnie | line | 1.11 | 1.14 | 0.97 | 67.3% | 66.3% | 63.2% | 32 | 71 | Trips! I got trips, look, trips! |
| 52 | A9.20 | Sal | line | 1.09 | 1.05 | 0.86 | 64.8% | 63.5% | 58.5% | 18 | 35 | Trips — count 'em. |
| 53 | A8.07 | Sal | line | 1.05 | 1.25 | 0.73 | 59.0% | 65.3% | 52.8% | 37 | 64 | Three of a kind. New guy's got trips. |
| 54 | A9.22 | Vince | line | 1.04 | 1.14 | 0.90 | 63.0% | 70.5% | 60.5% | 6 | 29 | Trips. |
| 55 | B3.05 | Sal | line | 1.00 | 1.00 | 1.00 | 100.0% | 100.0% | 100.0% | 41 | 82 | Ohh, that one stung. I felt it from here. |
| 56 | B3.07 | Vince | line | 1.00 | 1.00 | 1.00 | 100.0% | 100.0% | 100.0% | 19 | 41 | Should have folded. |
| 57 | E1.01 | Donnie | line | 1.00 | 0.00 | 1.00 | 100.0% | 0.0% | 100.0% | 60 | 91 | There he is! Guys, this is my buddy I was telling you about. |
| 58 | E1.02 | Sal | line | 1.00 | 0.00 | 1.00 | 100.0% | 0.0% | 100.0% | 23 | 40 | The one with the money? |
| 59 | E1.03 | Donnie | line | 1.00 | 0.00 | 1.00 | 100.0% | 0.0% | 100.0% | 30 | 59 | The one who... yeah, that one. |
| 60 | E1.04 | Sal | line | 1.00 | 0.00 | 1.00 | 100.0% | 0.0% | 100.0% | 63 | 94 | Sit! You're sitting, good. I'm Sal — my bar, my table, my deck. |

## The 60 that play most the night after

Ranked by plays a night in `later`. These 60 rows: 938 characters spoken, 2314 with their tone tags. With them voiced, the share of a night's spoken lines with a voice in this run would go from 21.4% to 79.7% (counted, the same plays).

| # | id | man | kind | plays a night: first | later | doing | share of nights with it: first | later | doing | chars spoken | with tags | the words |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | A6.23 | Donnie | line | 19.11 | 19.36 | 15.63 | 100.0% | 100.0% | 100.0% | 4 | 20 | Bet! |
| 2 | A6.29 | Sal | line | 15.04 | 15.38 | 20.30 | 99.8% | 100.0% | 100.0% | 5 | 25 | Call. |
| 3 | A3.10 | Sal | line | 13.52 | 14.03 | 14.64 | 100.0% | 100.0% | 100.0% | 14 | 32 | Twenty to you. |
| 4 | A5.05 | Sal | line | 11.18 | 12.64 | 14.75 | 100.0% | 100.0% | 100.0% | 18 | 43 | New guy, how many? |
| 5 | A6.39 | Donnie | line | 11.14 | 11.71 | 16.28 | 99.0% | 100.0% | 100.0% | 5 | 19 | Call. |
| 6 | A5.28 | Sal | line | 10.80 | 11.02 | 4.00 | 100.0% | 100.0% | 98.8% | 22 | 47 | Three for the new guy. |
| 7 | A5.22 | Sal | line | 10.52 | 10.51 | 3.87 | 99.8% | 100.0% | 98.8% | 19 | 44 | Dealer takes three. |
| 8 | A5.09 | Vince | line | 9.79 | 10.01 | 3.95 | 99.5% | 100.0% | 99.3% | 6 | 23 | Three. |
| 9 | B1.07 | Sal | line | 9.39 | 9.78 | 10.09 | 100.0% | 100.0% | 100.0% | 14 | 39 | New guy calls. |
| 10 | B1.09 | Sal | line | 9.37 | 9.72 | 10.04 | 100.0% | 100.0% | 100.0% | 23 | 46 | New guy pays to see it. |
| 11 | A5.15 | Donnie | line | 9.29 | 9.48 | 3.40 | 99.0% | 99.3% | 97.8% | 6 | 21 | Three. |
| 12 | A6.08 | Donnie | line | 8.91 | 9.32 | 19.56 | 95.8% | 98.5% | 100.0% | 6 | 21 | Check. |
| 13 | A7.05 | Sal | line | 7.33 | 7.58 | 9.17 | 100.0% | 100.0% | 100.0% | 16 | 37 | Moment of truth. |
| 14 | A1.01 | Sal | line | 6.74 | 7.46 | 9.11 | 98.8% | 100.0% | 100.0% | 8 | 33 | Ante up. |
| 15 | A9.11 | Donnie | line | 7.17 | 7.13 | 3.85 | 98.8% | 99.3% | 98.0% | 5 | 30 | Pair! |
| 16 | A8.03 | Sal | line | 6.50 | 6.41 | 3.23 | 99.8% | 99.3% | 96.0% | 21 | 46 | Pair for the new guy. |
| 17 | A9.07 | Sal | line | 6.17 | 6.26 | 3.20 | 98.5% | 99.5% | 97.8% | 5 | 30 | Pair. |
| 18 | A9.09 | Vince | line | 5.14 | 5.45 | 3.41 | 96.3% | 97.0% | 97.3% | 5 | 28 | Pair. |
| 19 | A3.01 | Sal | line | 4.26 | 4.96 | 10.02 | 91.3% | 98.5% | 100.0% | 30 | 48 | On you, new guy. Knock or bet. |
| 20 | A3.02 | Sal | line | 4.29 | 4.95 | 10.08 | 89.0% | 98.5% | 100.0% | 19 | 37 | Your move, new guy. |
| 21 | B1.01 | Sal | line | 4.59 | 4.75 | 9.79 | 91.3% | 93.8% | 100.0% | 15 | 40 | New guy checks. |
| 22 | A6.45 | Sal | line | 4.45 | 4.46 | 4.78 | 95.5% | 93.8% | 99.3% | 6 | 26 | Raise. |
| 23 | B1.13 | Sal | line | 4.49 | 4.38 | 6.59 | 91.8% | 93.3% | 100.0% | 14 | 39 | New guy's out. |
| 24 | A6.64 | Sal | line | 3.92 | 4.21 | 6.28 | 90.0% | 92.0% | 100.0% | 5 | 19 | Fold. |
| 25 | A7.06 | Sal | line | 3.45 | 3.59 | 3.65 | 94.0% | 95.3% | 96.5% | 13 | 38 | Kid takes it. |
| 26 | A2.03 | Sal | line | 3.48 | 3.59 | 4.50 | 94.5% | 97.0% | 99.8% | 13 | 42 | Cards coming. |
| 27 | A6.70 | Vince | line | 3.43 | 3.44 | 3.57 | 94.5% | 95.3% | 100.0% | 5 | 23 | Fold. |
| 28 | A6.73 | Vince | line | 3.48 | 3.43 | 3.55 | 94.0% | 96.0% | 100.0% | 13 | 31 | Not this one. |
| 29 | B1.04 | Sal | line | 3.21 | 3.36 | 8.34 | 82.0% | 86.0% | 100.0% | 13 | 38 | New guy bets. |
| 30 | A13.01 | Sal | line | 3.09 | 3.19 | 3.34 | 99.5% | 99.5% | 100.0% | 15 | 48 | Who dealt this? |
| 31 | A5.13 | Donnie | line | 2.62 | 2.75 | 4.12 | 88.3% | 88.5% | 99.3% | 4 | 19 | One. |
| 32 | A6.54 | Donnie | line | 2.36 | 2.57 | 4.09 | 82.5% | 83.5% | 99.0% | 6 | 36 | Raise! |
| 33 | A1.10 | Sal | line | 2.81 | 2.52 | 6.61 | 90.3% | 88.5% | 100.0% | 33 | 55 | One stack past the line, new guy. |
| 34 | A5.14 | Donnie | line | 2.36 | 2.45 | 4.24 | 85.3% | 88.0% | 99.3% | 4 | 19 | Two. |
| 35 | A7.08 | Sal | line | 2.21 | 2.23 | 2.57 | 96.0% | 97.8% | 99.0% | 15 | 40 | Vince takes it. |
| 36 | B1.10 | Sal | line | 1.93 | 2.20 | 3.46 | 78.3% | 84.0% | 99.8% | 15 | 51 | New guy raises. |
| 37 | B1.11 | Sal | line | 1.92 | 2.17 | 3.50 | 77.0% | 83.8% | 99.8% | 23 | 43 | Raise from the new guy! |
| 38 | A4.03 | Sal | line | 2.04 | 2.14 | 4.78 | 85.3% | 89.3% | 100.0% | 11 | 38 | Kid, today! |
| 39 | A6.12 | Sal | line | 2.01 | 2.10 | 3.04 | 75.5% | 83.0% | 96.3% | 4 | 29 | Bet. |
| 40 | A8.05 | Sal | line | 1.76 | 2.03 | 1.56 | 75.8% | 81.8% | 79.8% | 19 | 44 | Two pair over here. |
| 41 | A9.17 | Donnie | line | 1.91 | 1.97 | 1.77 | 83.0% | 83.0% | 85.3% | 15 | 30 | Two pair, baby. |
| 42 | A7.11 | Sal | line | 1.78 | 1.89 | 1.92 | 74.3% | 78.3% | 95.5% | 33 | 59 | Pot's yours, new guy. Rake it in. |
| 43 | A7.10 | Sal | line | 1.74 | 1.85 | 1.87 | 75.5% | 79.5% | 94.3% | 17 | 42 | New guy takes it. |
| 44 | A9.13 | Sal | line | 1.80 | 1.81 | 1.73 | 79.0% | 79.8% | 82.8% | 9 | 31 | Two pair. |
| 45 | A4.07 | Vince | line | 1.39 | 1.58 | 2.12 | 75.8% | 81.0% | 95.8% | 14 | 38 | Sal, it's you. |
| 46 | A13.04 | Vince | line | 1.25 | 1.31 | 1.34 | 96.8% | 97.3% | 100.0% | 8 | 33 | You did. |
| 47 | A6.58 | Sal | line | 1.25 | 1.28 | 2.28 | 65.5% | 70.3% | 91.5% | 26 | 40 | Again, and that's the cap. |
| 48 | A6.76 | Donnie | line | 1.17 | 1.25 | 2.56 | 73.3% | 75.3% | 98.0% | 5 | 33 | Fold. |
| 49 | A8.07 | Sal | line | 1.05 | 1.25 | 0.73 | 59.0% | 65.3% | 52.8% | 37 | 64 | Three of a kind. New guy's got trips. |
| 50 | A6.01 | Sal | line | 1.39 | 1.23 | 3.25 | 69.0% | 65.3% | 98.0% | 6 | 31 | Check. |
| 51 | A7.12 | Sal | line | 1.22 | 1.19 | 1.38 | 71.3% | 68.5% | 78.3% | 5 | 19 | Mine. |
| 52 | A9.22 | Vince | line | 1.04 | 1.14 | 0.90 | 63.0% | 70.5% | 60.5% | 6 | 29 | Trips. |
| 53 | A9.24 | Donnie | line | 1.11 | 1.14 | 0.97 | 67.3% | 66.3% | 63.2% | 32 | 71 | Trips! I got trips, look, trips! |
| 54 | A5.26 | Sal | line | 0.98 | 1.12 | 3.96 | 57.8% | 62.7% | 97.8% | 20 | 45 | One for the new guy. |
| 55 | A9.20 | Sal | line | 1.09 | 1.05 | 0.86 | 64.8% | 63.5% | 58.5% | 18 | 35 | Trips — count 'em. |
| 56 | A1.06 | Sal | line | 0.99 | 1.00 | 1.00 | 99.0% | 100.0% | 100.0% | 42 | 74 | Ten bucks buys you five cards and a dream. |
| 57 | B3.05 | Sal | line | 1.00 | 1.00 | 1.00 | 100.0% | 100.0% | 100.0% | 41 | 82 | Ohh, that one stung. I felt it from here. |
| 58 | B3.07 | Vince | line | 1.00 | 1.00 | 1.00 | 100.0% | 100.0% | 100.0% | 19 | 41 | Should have folded. |
| 59 | A6.33 | Sal | line | 0.99 | 1.00 | 1.00 | 99.5% | 99.8% | 100.0% | 57 | 77 | I'm in, it's all my money anyway. You're just holding it. |
| 60 | B3.09 | Donnie | line | 0.99 | 0.99 | 1.00 | 99.3% | 99.5% | 99.8% | 31 | 53 | You're due, pal. You're so due. |

## The 60 that play most when the player does things (the generator's choice of things)

Ranked by plays a night in `doing`; see the warning above on what this run's numbers mean. These 60 rows: 861 characters spoken, 2205 with their tone tags. With them voiced, the share of a night's spoken lines with a voice in this run would go from 18.9% to 66.0% (counted, the same plays).

| # | id | man | kind | plays a night: first | later | doing | share of nights with it: first | later | doing | chars spoken | with tags | the words |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | A6.29 | Sal | line | 15.04 | 15.38 | 20.30 | 99.8% | 100.0% | 100.0% | 5 | 25 | Call. |
| 2 | A6.08 | Donnie | line | 8.91 | 9.32 | 19.56 | 95.8% | 98.5% | 100.0% | 6 | 21 | Check. |
| 3 | A6.39 | Donnie | line | 11.14 | 11.71 | 16.28 | 99.0% | 100.0% | 100.0% | 5 | 19 | Call. |
| 4 | A6.23 | Donnie | line | 19.11 | 19.36 | 15.63 | 100.0% | 100.0% | 100.0% | 4 | 20 | Bet! |
| 5 | A5.05 | Sal | line | 11.18 | 12.64 | 14.75 | 100.0% | 100.0% | 100.0% | 18 | 43 | New guy, how many? |
| 6 | A3.10 | Sal | line | 13.52 | 14.03 | 14.64 | 100.0% | 100.0% | 100.0% | 14 | 32 | Twenty to you. |
| 7 | B1.07 | Sal | line | 9.39 | 9.78 | 10.09 | 100.0% | 100.0% | 100.0% | 14 | 39 | New guy calls. |
| 8 | A3.02 | Sal | line | 4.29 | 4.95 | 10.08 | 89.0% | 98.5% | 100.0% | 19 | 37 | Your move, new guy. |
| 9 | B1.09 | Sal | line | 9.37 | 9.72 | 10.04 | 100.0% | 100.0% | 100.0% | 23 | 46 | New guy pays to see it. |
| 10 | A3.01 | Sal | line | 4.26 | 4.96 | 10.02 | 91.3% | 98.5% | 100.0% | 30 | 48 | On you, new guy. Knock or bet. |
| 11 | B1.01 | Sal | line | 4.59 | 4.75 | 9.79 | 91.3% | 93.8% | 100.0% | 15 | 40 | New guy checks. |
| 12 | A7.05 | Sal | line | 7.33 | 7.58 | 9.17 | 100.0% | 100.0% | 100.0% | 16 | 37 | Moment of truth. |
| 13 | A1.01 | Sal | line | 6.74 | 7.46 | 9.11 | 98.8% | 100.0% | 100.0% | 8 | 33 | Ante up. |
| 14 | B1.04 | Sal | line | 3.21 | 3.36 | 8.34 | 82.0% | 86.0% | 100.0% | 13 | 38 | New guy bets. |
| 15 | A1.10 | Sal | line | 2.81 | 2.52 | 6.61 | 90.3% | 88.5% | 100.0% | 33 | 55 | One stack past the line, new guy. |
| 16 | B1.13 | Sal | line | 4.49 | 4.38 | 6.59 | 91.8% | 93.3% | 100.0% | 14 | 39 | New guy's out. |
| 17 | A6.64 | Sal | line | 3.92 | 4.21 | 6.28 | 90.0% | 92.0% | 100.0% | 5 | 19 | Fold. |
| 18 | A4.03 | Sal | line | 2.04 | 2.14 | 4.78 | 85.3% | 89.3% | 100.0% | 11 | 38 | Kid, today! |
| 19 | A6.45 | Sal | line | 4.45 | 4.46 | 4.78 | 95.5% | 93.8% | 99.3% | 6 | 26 | Raise. |
| 20 | A2.03 | Sal | line | 3.48 | 3.59 | 4.50 | 94.5% | 97.0% | 99.8% | 13 | 42 | Cards coming. |
| 21 | A5.14 | Donnie | line | 2.36 | 2.45 | 4.24 | 85.3% | 88.0% | 99.3% | 4 | 19 | Two. |
| 22 | A5.18 | Donnie | line | 0.10 | 0.10 | 4.17 | 10.3% | 8.8% | 99.5% | 25 | 51 | I'm good. Yeah, I'm good. |
| 23 | A5.13 | Donnie | line | 2.62 | 2.75 | 4.12 | 88.3% | 88.5% | 99.3% | 4 | 19 | One. |
| 24 | A6.54 | Donnie | line | 2.36 | 2.57 | 4.09 | 82.5% | 83.5% | 99.0% | 6 | 36 | Raise! |
| 25 | A5.11 | Vince | line | 0.10 | 0.14 | 4.05 | 9.0% | 13.5% | 98.3% | 9 | 36 | I'm good. |
| 26 | A5.28 | Sal | line | 10.80 | 11.02 | 4.00 | 100.0% | 100.0% | 98.8% | 22 | 47 | Three for the new guy. |
| 27 | A5.24 | Sal | line | 0.11 | 0.11 | 4.00 | 11.0% | 10.5% | 99.8% | 18 | 43 | Dealer stands pat. |
| 28 | A5.26 | Sal | line | 0.98 | 1.12 | 3.96 | 57.8% | 62.7% | 97.8% | 20 | 45 | One for the new guy. |
| 29 | A5.09 | Vince | line | 9.79 | 10.01 | 3.95 | 99.5% | 100.0% | 99.3% | 6 | 23 | Three. |
| 30 | A5.08 | Vince | line | 0.27 | 0.34 | 3.94 | 24.3% | 30.0% | 99.5% | 4 | 21 | Two. |
| 31 | A5.21 | Sal | line | 0.32 | 0.36 | 3.92 | 26.0% | 29.5% | 99.0% | 17 | 42 | Dealer takes two. |
| 32 | A5.31 | Sal | line | 0.08 | 0.10 | 3.92 | 8.3% | 9.3% | 98.8% | 45 | 71 | New guy stands pat. Somebody likes his cards. |
| 33 | A5.22 | Sal | line | 10.52 | 10.51 | 3.87 | 99.8% | 100.0% | 98.8% | 19 | 44 | Dealer takes three. |
| 34 | A9.11 | Donnie | line | 7.17 | 7.13 | 3.85 | 98.8% | 99.3% | 98.0% | 5 | 30 | Pair! |
| 35 | A7.06 | Sal | line | 3.45 | 3.59 | 3.65 | 94.0% | 95.3% | 96.5% | 13 | 38 | Kid takes it. |
| 36 | A6.70 | Vince | line | 3.43 | 3.44 | 3.57 | 94.5% | 95.3% | 100.0% | 5 | 23 | Fold. |
| 37 | A6.73 | Vince | line | 3.48 | 3.43 | 3.55 | 94.0% | 96.0% | 100.0% | 13 | 31 | Not this one. |
| 38 | B1.11 | Sal | line | 1.92 | 2.17 | 3.50 | 77.0% | 83.8% | 99.8% | 23 | 43 | Raise from the new guy! |
| 39 | B1.10 | Sal | line | 1.93 | 2.20 | 3.46 | 78.3% | 84.0% | 99.8% | 15 | 51 | New guy raises. |
| 40 | A9.09 | Vince | line | 5.14 | 5.45 | 3.41 | 96.3% | 97.0% | 97.3% | 5 | 28 | Pair. |
| 41 | A5.15 | Donnie | line | 9.29 | 9.48 | 3.40 | 99.0% | 99.3% | 97.8% | 6 | 21 | Three. |
| 42 | A13.01 | Sal | line | 3.09 | 3.19 | 3.34 | 99.5% | 99.5% | 100.0% | 15 | 48 | Who dealt this? |
| 43 | A6.01 | Sal | line | 1.39 | 1.23 | 3.25 | 69.0% | 65.3% | 98.0% | 6 | 31 | Check. |
| 44 | A8.03 | Sal | line | 6.50 | 6.41 | 3.23 | 99.8% | 99.3% | 96.0% | 21 | 46 | Pair for the new guy. |
| 45 | A9.07 | Sal | line | 6.17 | 6.26 | 3.20 | 98.5% | 99.5% | 97.8% | 5 | 30 | Pair. |
| 46 | A6.12 | Sal | line | 2.01 | 2.10 | 3.04 | 75.5% | 83.0% | 96.3% | 4 | 29 | Bet. |
| 47 | A1.11 | Sal | line | 0.58 | 0.56 | 2.94 | 43.0% | 42.8% | 95.8% | 39 | 62 | We're all waiting on your ten, new guy. |
| 48 | A7.08 | Sal | line | 2.21 | 2.23 | 2.57 | 96.0% | 97.8% | 99.0% | 15 | 40 | Vince takes it. |
| 49 | A6.76 | Donnie | line | 1.17 | 1.25 | 2.56 | 73.3% | 75.3% | 98.0% | 5 | 33 | Fold. |
| 50 | A9.03 | Vince | line | 0.33 | 0.33 | 2.51 | 28.7% | 28.0% | 91.3% | 8 | 26 | Nothing. |
| 51 | A7.19 | Sal | line | 0.23 | 0.26 | 2.50 | 20.5% | 22.5% | 93.0% | 32 | 52 | Same hand, high card settles it. |
| 52 | A8.01 | Sal | line | 0.54 | 0.66 | 2.47 | 45.5% | 48.0% | 93.3% | 22 | 46 | New guy's got nothing. |
| 53 | A6.58 | Sal | line | 1.25 | 1.28 | 2.28 | 65.5% | 70.3% | 91.5% | 26 | 40 | Again, and that's the cap. |
| 54 | A4.07 | Vince | line | 1.39 | 1.58 | 2.12 | 75.8% | 81.0% | 95.8% | 14 | 38 | Sal, it's you. |
| 55 | A7.11 | Sal | line | 1.78 | 1.89 | 1.92 | 74.3% | 78.3% | 95.5% | 33 | 59 | Pot's yours, new guy. Rake it in. |
| 56 | A7.10 | Sal | line | 1.74 | 1.85 | 1.87 | 75.5% | 79.5% | 94.3% | 17 | 42 | New guy takes it. |
| 57 | A9.17 | Donnie | line | 1.91 | 1.97 | 1.77 | 83.0% | 83.0% | 85.3% | 15 | 30 | Two pair, baby. |
| 58 | A9.13 | Sal | line | 1.80 | 1.81 | 1.73 | 79.0% | 79.8% | 82.8% | 9 | 31 | Two pair. |
| 59 | A6.50 | Vince | line | 0.97 | 0.88 | 1.69 | 59.5% | 54.5% | 81.3% | 6 | 20 | Raise. |
| 60 | A3.16 | Sal | line | 0.92 | 0.97 | 1.60 | 57.3% | 59.5% | 81.0% | 13 | 43 | Forty to you. |

## Every row without a voice, summed

573 rows (not cues) have no voice today: 15528 characters spoken, 27986 with their tone tags. By man: Sal 259 rows, 8339 spoken, 14370 with tags; Vince 151 rows, 2087 spoken, 4923 with tags; Donnie 163 rows, 5102 spoken, 8693 with tags. What a character costs is not in the tree's data read by this tool (UNKNOWN here).
