# How late the answer to each event of the shop starts

Commit 4e6484648424cb7be5f2d0a1b3c2475b4e566ce8, 0 changed file(s) in the tree. Seed 1987. Made by `pipeline/look/bench/shop_tools/late.ts`.

Every number of seconds is measured from the tick the thing happened (what the player did: the tick the shop took the event up on), not from the tick the game said `thing_done` one tick later.

All the events that have a moment, the six `temper.*` among them:

- eventsWithAMoment: 98
- answered: 98
- medianSeconds: 2
- longestSeconds: 15.2
- within2s: 65
- within5s: 92
- over10s: 2
- answeredWithNothingElseOnTheFloor: 3
- longestWithNothingElseOnTheFloor: 2

The same, with the `temper.*` apart, and by the kind of event:

- first answers (buy, use, hands): 92 of 92 answered; median 2 s, longest 15.2 s; 61 within 2 s, 87 within 5 s, 2 over 10 s
- temper: 6 of 6 answered; median 2 s, longest 7.68 s; 4 within 2 s, 5 within 5 s, 0 over 10 s
- buy: 20 of 20 answered; median 3.52 s, longest 3.75 s; 2 within 2 s, 20 within 5 s, 0 over 10 s
- use: 40 of 40 answered; median 2 s, longest 15.2 s; 31 within 2 s, 35 within 5 s, 2 over 10 s
- hands: 32 of 32 answered; median 0.7 s, longest 3.35 s; 28 within 2 s, 32 within 5 s, 0 over 10 s
- temper: 6 of 6 answered; median 2 s, longest 7.68 s; 4 within 2 s, 5 within 5 s, 0 over 10 s

## The first answers

Longest first. "On the floor": the lines of other moments said between the use and the answer (speaker, line, moment, its level, seconds after the use it started and ended). "Late by the writing": the moment's first line lands "long pause" and it is written as the closer of the exchange on the same use, so it waits for that exchange to end (the lead's ruling B394, point 2 (c)).

| event | moment | level | first line lands | seconds to the answer | on the floor until then | seconds after the floor was free | note |
|---|---|---|---|---|---|---|---|
| use.hairspray.fire.sal | G4.m05 | 2 | long pause | 15.2 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions."; Donnie G4.05 (G4.m04, level 2) 0.98 to 4.98: "Whoa, whoa! That's super dangerous! What are you doing, man?"; Sal A1.01 (A1.m01, level 1) 4.98 to 6.18: "Ante up."; Sal G4.06 (G4.m04, level 2) 6.48 to 10.75: "He made a flamethrower. At my table. Out of the kid's hairspray."; Vince G4.07 (G4.m04, level 2) 11.5 to 12.7: "It's a good one."; Sal A1.10 (A1.m02, level 1) 13 to 15.2: "One stack past the line, new guy." | 0 | late by the writing |
| use.hairspray.fire.vince | G4.m06 | 2 | long pause | 15.2 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions."; Donnie G4.05 (G4.m04, level 2) 0.98 to 4.98: "Whoa, whoa! That's super dangerous! What are you doing, man?"; Sal A1.01 (A1.m01, level 1) 4.98 to 6.18: "Ante up."; Sal G4.06 (G4.m04, level 2) 6.48 to 10.75: "He made a flamethrower. At my table. Out of the kid's hairspray."; Vince G4.07 (G4.m04, level 2) 11.5 to 12.7: "It's a good one."; Sal A1.10 (A1.m02, level 1) 13 to 15.2: "One stack past the line, new guy." | 0 | late by the writing |
| use.bottle_rocket.spent | G4.m12 | 2 | a beat | 8.02 | Donnie G4.18 (G4.m11, level 2) -1.02 to 1.92: "It's chasing me! Uncle Sal, it's chasing me!"; Sal A1.01 (A1.m01, level 1) 1.92 to 3.12: "Ante up."; Sal G4.19 (G4.m11, level 2) 3.42 to 8.02: "Not the bottles! Not the... it's fine. There's nothing good up there." | 0 |  |
| use.hairspray.fire.donnie | G4.m07 | 2 | cuts in | 6.48 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions."; Donnie G4.05 (G4.m04, level 2) 0.98 to 4.98: "Whoa, whoa! That's super dangerous! What are you doing, man?"; Sal A1.01 (A1.m01, level 1) 4.98 to 6.18: "Ante up." | 0.3 |  |
| use.tonic.grow.donnie | G5.m09 | 2 | cuts in | 5.3 | Sal G5.10 (G5.m08, level 2) -1.23 to 3.1: "Hair tonic, works every time... what? Don't look at me like that."; Sal A1.10 (A1.m02, level 1) 3.1 to 5.3: "One stack past the line, new guy." | 0 |  |
| buy.again | G1.m03 | 2 | right away | 3.75 | Sal G2.01 (G2.m01, level 2) -1.32 to 3.75: "Funny thing, I found one just like it on the floor. That's the finder's fee." | 0 |  |
| buy.lighter | G2.m01 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.whiskey_bottle | G2.m02 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.glass | G2.m03 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.beer | G2.m04 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.dice | G2.m05 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.peanuts | G2.m06 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.darts | G3.m01 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.ball | G3.m06 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.quarters | G3.m10 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.camera | G3.m12 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.boombox | G3.m16 | 2 | cuts in | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.hairspray | G4.m01 | 2 | a beat | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.firecrackers | G4.m09 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.bottle_rocket | G4.m09 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.extinguisher | G4.m13 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.clippers | G5.m01 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.tonic | G5.m08 | 2 | right away | 3.52 | Sal G1.01 (G1.m01, level 2) -2.62 to 3.52: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.hair.sal | H1.m15 | 2 | right away | 3.35 | Vince G5.r02 (G5.m11, level 2) -0.2 to 0.6: "a low "huh", surprised"; Donnie G5.14 (G5.m11, level 2) 1.35 to 3.35: "Uncle Sal... you're beautiful." | 0 |  |
| use.quarters.hit.donnie | G3.m11 | 2 | right away | 2.58 | Sal G3.11 (G3.m10, level 2) -0.02 to 2.58: "Quarters, for the jukebox I don't have." | 0 |  |
| hands.slap.sal | H1.m01 | 2 | long pause | 2.5 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat."; Sal A1.01 (A1.m01, level 1) 1 to 2.2: "Ante up." | 0.3 |  |
| hands.slap.vince | H1.m02 | 2 | long pause | 2.5 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat."; Sal A1.01 (A1.m01, level 1) 1 to 2.2: "Ante up." | 0.3 |  |
| hands.head.sal | C14.m01 | 2 | long pause | 2.5 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat."; Sal A1.01 (A1.m01, level 1) 1 to 2.2: "Ante up." | 0.3 |  |
| use.extinguisher.blast.sal | G4.m14 | 2 | long pause | 2.48 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions."; Sal A1.01 (A1.m01, level 1) 0.98 to 2.18: "Ante up." | 0.3 |  |
| use.extinguisher.blast.vince | G4.m15 | 2 | long pause | 2.48 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions."; Sal A1.01 (A1.m01, level 1) 0.98 to 2.18: "Ante up." | 0.3 |  |
| use.clippers.hair.vince | G5.m04 | 2 | long pause | 2.48 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions."; Sal A1.01 (A1.m01, level 1) 0.98 to 2.18: "Ante up." | 0.3 |  |
| use.lighter.flame.sal | C9.m02 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.lighter.flame.vince | C9.m03 | 2 | a beat | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.darts.bull | G3.m02 | 2 | a beat | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.darts.hit.sal | G3.m03 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.darts.hit.vince | G3.m04 | 2 | a beat | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.darts.hit.donnie | G3.m05 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.ball.catch.donnie | G3.m07 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.ball.catch.vince | G3.m09 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.ball.head.sal | G3.m08 | 2 | a beat | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.camera.shot.sal | G3.m13 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.camera.shot.vince | G3.m14 | 2 | a beat | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.camera.shot.donnie | G3.m15 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.boombox.play | G3.m17 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.hairspray.spray.sal | G4.m03 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.hairspray.spray.donnie | G4.m02 | 2 | right away | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.flare.strike | G4.m08 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.firecrackers.string | G4.m10 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.bottle_rocket.launch | G4.m11 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.drink.sal | H1.m10 | 2 | long pause | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.drink.vince | H1.m11 | 2 | long pause | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.drink.donnie | H1.m12 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.peanut.sal | C6.m02 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.peanut.vince | C6.m03 | 2 | long pause | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| hands.peanut.donnie | C6.m04 | 2 | cuts in | 2 | Sal G1.01 (G1.m01, level 2) -4.13 to 2: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.tonic.shuffle | G5.m12 | 2 | starts it | 1.93 | Sal A2.01 (A2.m01, level 1) 0 to 1.93: "Five-card draw, nothing wild." | 0 |  |
| use.tonic.grow.sal | G5.m11 | 2 | right away | 1.48 | Sal G1.01 (G1.m01, level 2) -4.65 to 1.48: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.tonic.nothing.donnie | G5.m13 | 2 | right away | 1.48 | Sal G1.01 (G1.m01, level 2) -4.65 to 1.48: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.tonic.nothing.vince | G5.m14 | 2 | a beat | 1.48 | Sal G1.01 (G1.m01, level 2) -4.65 to 1.48: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| buy.short | G1.m02 | 2 | right away | 1.25 | Sal A1.10 (A1.m02, level 1) -0.95 to 1.25: "One stack past the line, new guy." | 0 |  |
| buy.card | G1.m01 | 2 | right away | 1.2 | Donnie E3.04 (E3.m01, level 2) -0.3 to 1.1: "Pal! Saved your seat." | 0.1 |  |
| use.hairspray.fire | G4.m04 | 2 | cuts in | 0.98 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.extinguisher.blast.donnie | G4.m16 | 2 | cuts in | 0.98 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.clippers.mullet.donnie | G5.m02 | 2 | cuts in | 0.98 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.clippers.mustache.donnie | G5.m03 | 2 | cuts in | 0.98 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.clippers.sides.sal | G5.m05 | 2 | cuts in | 0.98 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.clippers.bald.sal | G5.m06 | 2 | cuts in | 0.98 | Sal G1.01 (G1.m01, level 2) -5.15 to 0.98: "House card. Anything on it, I got it under the table. No refunds, no receipts, no questions." | 0 |  |
| use.tonic.grow.vince | G5.m10 | 2 | a beat | 0.98 | Sal A1.10 (A1.m02, level 1) -1.22 to 0.98: "One stack past the line, new guy." | 0 |  |
| hands.pat.vince | H1.m08 | 2 | a beat | 0.75 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.15 |  |
| hands.hair.vince | H1.m14 | 2 | a beat | 0.75 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.15 |  |
| hands.cards.sal | C10.m03 | 2 | a beat | 0.75 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.15 |  |
| hands.cards.vince | C10.m03 | 2 | a beat | 0.75 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.15 |  |
| hands.cards.donnie | C10.m03 | 2 | a beat | 0.75 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.15 |  |
| hands.slap.donnie | H1.m03 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.fist.sal | H1.m04 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.fist.vince | H1.m05 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.fist.donnie | H1.m06 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.pat.sal | H1.m07 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.pat.donnie | H1.m09 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.hair.donnie | H1.m13 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.jacket.vince | C14.m02 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.cash.sal | C10.m01 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.cash.vince | C10.m02 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.cigar.sal | H1.m16 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.chain.donnie | H1.m17 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.cards.vince | B8.m01 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.cards.donnie | B8.m02 | 2 | right away | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.money.sal | B9.m03 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.money.vince | B9.m02 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| hands.grab.money.donnie | B9.m04 | 2 | cuts in | 0.7 | Donnie E3.04 (E3.m01, level 2) -0.8 to 0.6: "Pal! Saved your seat." | 0.1 |  |
| use.clippers.newhair.sal | G5.m07 | 2 | cuts in | 0.28 | - | - |  |
| use.boombox.stop | G3.m18 | 2 | cuts in | 0.12 | - | - |  |

## `buy.short` where the player is short of the price and not out of money

The night of the preset `shop.lighter`: a lighter and three boomboxes are bought and served; when nothing had been said for 3 s a fourth boombox (50 dollars) is pressed with 40 dollars on the table (the ante is 10).

- seconds to the answer: 0.2 (Sal G1.02, moment G1.m02)
- on the floor until then: -
- B12.m01 (the player cannot pay the ante) said in this night: no
- the steps: the lighter is served (tick 260, 1 bought, 190 dollars); boombox 1 is served (tick 490, 2 bought, 140 dollars); boombox 2 is served (tick 720, 3 bought, 90 dollars); boombox 3 is served (tick 950, 4 bought, 40 dollars); nothing has been said for 3 s (tick 1752, 4 bought, 40 dollars); 40 s after the press (tick 4152, 4 bought, 40 dollars)

## A man who has had enough (`temper.*`)

Two numbers: from the event, and from the end of the answer to the event that raised it (the last event of the shop before it that has a moment). They go ahead, after that answer (the lead's ruling B394, point 2 (2b)).

| event | moment | first line lands | seconds from the event | raised by | that answer's lines | seconds from the end of that answer | on the floor until then |
|---|---|---|---|---|---|---|---|
| temper.vince.3 | H2.m04 | right away | 7.68 | use.camera.shot.vince (G3.m14) | G3.15 6.28 to 7.68 | 0 | Sal G3.13 (G3.m12, level 2) -0.52 to 4.08: "No pictures of the back room, or of Vince. He's got a thing about it."; Sal A1.10 (A1.m02, level 1) 4.08 to 6.28: "One stack past the line, new guy."; Vince G3.15 (G3.m14, level 2) 6.28 to 7.68: "I'll hold on to that." |
| temper.sal.3 | H2.m02 | right away | 2.87 | hands.slap.sal (H1.m01) | no line of it was said before this one | - | Sal H2.01 (H2.m01, level 2) -3.27 to 0.67: "New guy, I'm a patient man. Ask anybody... don't ask Vince."; Sal A1.10 (A1.m02, level 1) 0.67 to 2.87: "One stack past the line, new guy." |
| temper.vince.2 | H2.m03 | long pause | 2 | hands.slap.vince (H1.m02) | no line of it was said before this one | - | - |
| temper.donnie.3 | H2.m06 | right away | 1.77 | hands.slap.donnie (H1.m03) | no line of it was said before this one | - | Donnie H2.06 (H2.m05, level 2) -2.83 to 1.77: "Okay, pal, now I'm getting mad. I'm serious. This is my serious face." |
| temper.donnie.2 | H2.m05 | right away | 1.18 | hands.slap.donnie (H1.m03) | no line of it was said before this one | - | Sal A1.01 (A1.m01, level 1) -0.32 to 0.88: "Ante up." |
| temper.sal.2 | H2.m01 | a beat | 0.75 | hands.slap.sal (H1.m01) | H1.01 -1.52 to 0.48 | 0.27 | Sal H1.01 (H1.m01, level 2) -1.52 to 0.48: "You get one. That was the one." |
