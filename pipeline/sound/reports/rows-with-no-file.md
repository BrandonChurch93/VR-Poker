# Every row the page can play that has no file

Written Dec 6, 2026, 10:17 PM MT by the sound's ninth owner, on the lead's B2104 (3) and B2110 (4). No call was made; nothing is bought. Nobody in the build can hear: how anything sounds is UNKNOWN.

- MEASURED (script/lines.json against public/audio/manifest.json): 89 rows have no file in the game's list: 59 spoken lines, 29 wordless sounds, 1 cue. A spoken line among them plays with a plate and no sound, for its letters' length (STATED by src/talk/captions.ts; MEASURED for the three rows below that a night plays).
- MEASURED, rows that play with a plate and no sound in a whole night of the page (preset night.first, the made-up player plays on, scratch tree 399243c1, no frame drawn): seed 3: 3 of 543 row plays (E2.05 Sal at tick 14,964, plate 14,965 to 15,201; A6.53 Vince at tick 18,965, plate 18,966 to 19,038; B3.05 Sal at tick 22,840, plate 22,841 to 23,005). seed 2: 2 of 398 row plays (E2.05 Sal at tick 6,750, plate 6,751 to 6,987; B3.05 Sal at tick 22,158, plate 22,159 to 22,323). seed 1987: 3 of 665 row plays (E2.05 Sal at tick 6,592, plate 6,593 to 6,829; B3.05 Sal at tick 51,175, plate 51,176 to 51,340; A6.53 Vince at tick 87,362, plate 87,363 to 87,435). Rows with no sound and no plate: 0, 0, 0.
- MEASURED, the price paid: on 417 of the ledger's 417 voice calls with a charge, the charge is the characters sent (tone tags and all) times 0.44, rounded to the nearest credit, whatever the call's length. By the characters of a call: 1 to 30: 0.4353 a character (83 calls); 31 to 60: 0.4402 a character (173 calls); 61 to 100: 0.44 a character (90 calls); 101 to 200: 0.4398 a character (51 calls); 201 and more: 0.4399 a character (20 calls). The ledger's mean is 0.4397.
- A new take of each of the 59 spoken lines alone: 1875 credits at those prices; of all 89 rows each alone: 2303. By the budget's own plan (`node pipeline/sound/restplan.mjs`, scenes bought as scenes, each call rounded up): 83 calls, 2377 credits. The ledger stands at 22,974 of 25,000: 2,026 are free.
- Row files of the game whose timing says not timed: 4 (B3.05, E2.05, E5.08, G3.12), all four held out of the list (B544 (5)); every one of the list's 568 spoken lines says passed. E2.05 and B3.05 stay HELD on the lead's B2110 (2); their words placed by hand are a record only (reports/placing/by-hand-B2104.json).
- "plays a night" is the unit's, STATED by the joiner's table of plays (400 nights on paper), not measured here.

## The spoken lines: a plate and no sound

| row | speaker | words | letters | tick in night.first seed 3 | seed 2 | seed 1987 | why it has no sound | characters sent alone | credits of a new take alone | bought by the plan as | the plan's credits for that call | plays a night (STATED) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A6.53 | Vince | Raise. Sorry, kid. | 18 | 18,965 | not played | 87,362 | no cut: 2 takes were bought (32 credits, unit A6.53) and not kept; the ledger's miss: the words heard in each cut file are the row's own words (speech-to-text, two hearings) / a line voiced alone is not heard with the same other word by both hearings. The takes bought, as small.en wrote each whole take (STATED by a tool): A6.53.take1: "Race. Sorry. Sorry, kid." (a fault of the take); A6.53.take1.remake (settings {"stability":1}): "Race. Sorry kid." | 36 | 16 | alone | 16 | 0.469 |
| A6.60 | Vince | Again. | 6 | not played | not played | not played | no cut: 2 takes were bought (28 credits, unit A6.60) and not kept; the ledger's miss: the words heard in each cut file are the row's own words (speech-to-text, two hearings) + a one-word line is said once in its take. The takes bought, as small.en wrote each whole take (STATED by a tool): A6.60.take1: "again, again" (a fault of the take); A6.60.take1.remake (settings {"stability":1}): "again again" (a fault of the take) | 31 | 14 | alone | 14 | 0.415 |
| A11.01 | Sal | Want to see? Nothing, I had nothing! | 36 | not played | not played | not played | no cut: no take of it was bought | 65 | 29 | alone | 29 | 0.02 |
| A11.04 | Donnie | I can't believe that worked. | 28 | not played | not played | not played | no cut: no take of it was bought | 54 | 24 | alone | 24 | 0.033 |
| B3.05 | Sal | Ohh, that one stung. I felt it from here. | 41 | 22,840 | 22,158 | 51,175 | a cut stands under audio/voice/cuts and is held out of the list for its words (B544 (5)): the tool's "stung." (2.945 to 3.466 s) holds a measured silence of 0.12 s, longer than the tolerance: one word is not said across a silence. The takes bought, as small.en wrote each whole take (STATED by a tool): rest.B3.m02.take1: "Oh, that one stung. I felt it from here. Should have folded." | 82 | 36 | rest.B3.m02, a scene of 2 rows | 55 | 1 |
| B4.01 | Sal | Five in a row. You come here to play or to watch? | 49 | not played | not played | not played | no cut: no take of it was bought | 66 | 29 | alone | 30 | 0.038 |
| B4.04 | Sal | I got furniture that bets more than you. | 40 | not played | not played | not played | no cut: no take of it was bought | 59 | 26 | alone | 26 | 0.001 |
| B7.02 | Vince | I can see your cards. I wouldn't worry, they're bad. | 52 | not played | not played | not played | no cut: no take of it was bought | 69 | 30 | alone | 31 | 0.074 |
| B9.09 | Sal | You're robbing me? In my bar? While I'm sitting here? | 53 | not played | not played | not played | no cut: no take of it was bought | 84 | 37 | alone | 37 | 0.092 |
| B13.01 | Sal | Nothing?! He had nothing?! | 26 | not played | not played | not played | no cut: no take of it was bought | 53 | 23 | rest.B13.m01, a scene of 2 rows | 50 | 0.043 |
| B13.02 | Donnie | He bluffed you, uncle Sal! | 26 | not played | not played | not played | no cut: no take of it was bought | 60 | 26 | rest.B13.m01, a scene of 2 rows | 50 | 0.043 |
| C1.03 | Vince | Pace yourself. | 14 | not played | not played | not played | no cut: no take of it was bought | 27 | 12 | alone | 12 | 0 |
| C5.06 | Donnie | The jacket! Did it get the jacket? We're good, we're good. | 58 | not played | not played | not played | no cut: no take of it was bought | 94 | 41 | alone | 42 | 0.12 |
| C6.09 | Vince | That's two, I'm counting. | 25 | not played | not played | not played | no cut: no take of it was bought | 40 | 18 | alone | 18 | 0.013 |
| C9.03 | Sal | Now that's respect. Kid, take notes. | 36 | not played | not played | not played | no cut: no take of it was bought | 70 | 31 | alone | 31 | 0.091 |
| C11.13 | Donnie | Okay, okay! I got nothing! Stop looking at me! | 46 | not played | not played | not played | no cut: no take of it was bought | 72 | 32 | alone | 32 | 0.069 |
| D1.164 | Donnie | They're not... are they? | 24 | not played | not played | not played | no cut: no take of it was bought | 41 | 18 | rest.D1.m15, a scene of 3 rows | 53 | 0 |
| D1.165 | Sal | Where were we? | 14 | not played | not played | not played | no cut: no take of it was bought | 40 | 18 | rest.D1.m15, a scene of 3 rows | 53 | 0 |
| D1.166 | Vince | You were losing. | 16 | not played | not played | not played | no cut: no take of it was bought | 39 | 17 | rest.D1.m15, a scene of 3 rows | 53 | 0 |
| D3.23 | Donnie | Pal, you listening? This is the good part. | 42 | not played | not played | not played | no cut: no take of it was bought | 62 | 27 | alone | 28 | 0.02 |
| D3.24 | Sal | New guy, eyes up! I'm talking. | 30 | not played | not played | not played | no cut: no take of it was bought | 56 | 25 | alone | 25 | 0.019 |
| E2.05 | Sal | After the draw it's two stacks a bet. That's when it hurts. | 59 | 14,964 | 6,750 | 6,592 | a cut stands under audio/voice/cuts and is held out of the list for its words (B544 (5)): the tool is not sure of "a" (score 0.099, at 2.385 to 2.405 s): its own score for the word is under 0.1. The takes bought, as small.en wrote each whole take (STATED by a tool): E2.05.take1: "After the draw, it's two stacks of bet. That's when it hurts."; E2.05.take1.remake: "After the draw, it's two stacks of bet. Heh, that's when it hurts." | 97 | 43 | alone | 43 | 0.667 |
| E5.08 | Donnie | Do the peanut thing again. I want to see Vince laugh. | 53 | not played | not played | not played | a cut stands under audio/voice/cuts and is held out of the list for its words (B544 (5)): the tool is not sure of "the" (score 0.065, at 1.423 to 1.524 s): its own score for the word is under 0.1. The takes bought, as small.en wrote each whole take (STATED by a tool): rest.E5.m03.take1: "Do the peanut thing again. I want to see Vince laugh. I didn't laugh." | 86 | 38 | rest.E5.m03, a scene of 2 rows | 53 | 0.273 |
| E8.07 | Sal | Nobody reads Vince. Twenty years I've known him. I don't even know his last name. | 81 | not played | not played | not played | no cut: no take of it was bought | 108 | 47 | rest.E8.m04, a scene of 2 rows | 64 | 0.068 |
| E8.08 | Vince | You never asked. | 16 | not played | not played | not played | no cut: no take of it was bought | 37 | 16 | rest.E8.m04, a scene of 2 rows | 64 | 0.068 |
| G1.01 | Sal | House card. Anything on it, I got it under the table. No refunds, no receipts, no questions. | 92 | not played | not played | not played | no cut: no take of it was bought | 119 | 52 | alone | 53 | 0.097 |
| G1.03 | Sal | Another one? What happened to the... no. Don't tell me. | 55 | not played | not played | not played | no cut: no take of it was bought | 80 | 35 | alone | 36 | 0.096 |
| G2.01 | Sal | Funny thing, I found one just like it on the floor. That's the finder's fee. | 76 | not played | not played | not played | no cut: no take of it was bought | 103 | 45 | alone | 46 | 0.098 |
| G2.02 | Sal | The first bottle was on the house. This one's on you. | 53 | not played | not played | not played | no cut: no take of it was bought | 70 | 31 | alone | 31 | 0.089 |
| G2.03 | Sal | Careful with it, that's crystal... it's glass. It's a glass. | 60 | not played | not played | not played | no cut: no take of it was bought | 81 | 36 | alone | 36 | 0.103 |
| G3.04 | Sal | What did I say? I said I'm not the board! | 41 | not played | not played | not played | no cut: no take of it was bought | 60 | 26 | alone | 27 | 0.016 |
| G3.08 | Donnie | Got it! Go long, pal... go medium. You're in a chair. | 53 | not played | not played | not played | no cut: no take of it was bought | 81 | 36 | alone | 36 | 0.104 |
| G3.12 | Donnie | Keep it coming, pal! That's laundry money! | 42 | not played | not played | not played | a cut stands under audio/voice/cuts and is held out of the list for its words (B544 (5)): the tool is not sure of "pal!" (score 0.069, at 1.047 to 1.309 s): its own score for the word is under 0.1. The takes bought, as small.en wrote each whole take (STATED by a tool): G3.12.take1: "Keep it coming, pal! That's laundry money!" | 62 | 27 | alone | 28 | 0.098 |
| G3.13 | Sal | No pictures of the back room, or of Vince. He's got a thing about it. | 69 | not played | not played | not played | no cut: no take of it was bought | 89 | 39 | alone | 40 | 0.099 |
| G3.14 | Sal | Hold on, I wasn't ready. Get the good side... they're both the good side. | 73 | not played | not played | not played | no cut: no take of it was bought | 95 | 42 | alone | 42 | 0.104 |
| G4.03 | Donnie | Ooh, get the back. A little higher... perfect. | 46 | not played | not played | not played | no cut: no take of it was bought | 75 | 33 | alone | 33 | 0.095 |
| G4.18 | Donnie | It's chasing me! Uncle Sal, it's chasing me! | 44 | not played | not played | not played | no cut: no take of it was bought | 62 | 27 | rest.G4.m11, a scene of 2 rows | 67 | 0.17 |
| G4.19 | Sal | Not the bottles! Not the... it's fine. There's nothing good up there. | 69 | not played | not played | not played | no cut: no take of it was bought | 90 | 40 | rest.G4.m11, a scene of 2 rows | 67 | 0.17 |
| G4.21 | Sal | The extinguisher I sell at cost. I call it insurance. | 53 | not played | not played | not played | no cut: no take of it was bought | 77 | 34 | alone | 34 | 0.093 |
| G4.24 | Donnie | W-w-what did I do? I didn't do anything! | 40 | not played | not played | not played | no cut: 2 takes were bought (58 credits, unit G4.24) and not kept; the ledger's miss: the words heard in each cut file are the row's own words (speech-to-text, two hearings). The takes bought, as small.en wrote each whole take (STATED by a tool): G4.24.take1: "What did I do? I didn't do anything!" (a fault of the take); G4.24.take1.remake: "What did I do? I didn't do anything!" (a fault of the take) | 65 | 29 | alone | 29 | 0.104 |
| G5.01 | Sal | Clippers — don't look at me, I got nothing left to cut. | 55 | not played | not played | not played | no cut: no take of it was bought | 70 | 31 | rest.G5.m01, a scene of 2 rows | 70 | 0.184 |
| G5.02 | Donnie | Then why's he looking at me? Uncle Sal, why is he looking at me? | 64 | not played | not played | not played | no cut: no take of it was bought | 87 | 38 | rest.G5.m01, a scene of 2 rows | 70 | 0.184 |
| G5.09 | Sal | No, no, no! Not the hair! I had plans for that hair! | 52 | not played | not played | not played | no cut: no take of it was bought | 77 | 34 | alone | 34 | 0.09 |
| G5.10 | Sal | Hair tonic, works every time... what? Don't look at me like that. | 65 | not played | not played | not played | no cut: no take of it was bought | 90 | 40 | alone | 40 | 0.093 |
| G5.11 | Donnie | It's back! It's back, and it's better than before! Is it better? It's better. | 77 | not played | not played | not played | no cut: no take of it was bought | 112 | 49 | alone | 50 | 0.094 |
| G5.15 | Sal | Whose deal is it... mine, it's always mine. I just wanted to do that. | 69 | not played | not played | not played | no cut: no take of it was bought | 89 | 39 | alone | 40 | 0 |
| G5.16 | Donnie | What, is it thinning? Is it thinning? Uncle Sal, is it thinning? | 64 | not played | not played | not played | no cut: no take of it was bought | 87 | 38 | alone | 39 | 0.089 |
| H1.04 | Sal | Hey! We settle things with cards in here. That's why there's cards! | 67 | not played | not played | not played | no cut: no take of it was bought | 92 | 40 | alone | 41 | 0.12 |
| H1.06 | Donnie | He swung at me! I ducked! Did everybody see me duck? | 52 | not played | not played | not played | no cut: no take of it was bought | 74 | 33 | alone | 33 | 0.097 |
| H1.10 | Sal | Kid, get me a towel... a clean one... forget it. | 48 | not played | not played | not played | no cut: no take of it was bought | 82 | 36 | alone | 37 | 0.106 |
| H1.17 | Donnie | Easy, easy! That's real gold... it's gold colored. | 50 | not played | not played | not played | no cut: no take of it was bought | 76 | 33 | alone | 34 | 0.092 |
| H2.01 | Sal | New guy, I'm a patient man. Ask anybody... don't ask Vince. | 59 | not played | not played | not played | no cut: no take of it was bought | 82 | 36 | alone | 37 | 0 |
| H2.02 | Sal | That's a fine, it's on the card... it's not on the card. It's still a fine. | 75 | not played | not played | not played | no cut: no take of it was bought | 96 | 42 | alone | 43 | 0 |
| H2.03 | Sal | There's another one. Keep going, new guy, you're my best customer. | 66 | not played | not played | not played | no cut: no take of it was bought | 100 | 44 | alone | 44 | 0 |
| H2.04 | Vince | Last time. | 10 | not played | not played | not played | no cut: no take of it was bought | 24 | 10 | alone | 11 | 0 |
| H2.05 | Vince | You get it back after the hand. | 31 | not played | not played | not played | no cut: no take of it was bought | 45 | 20 | alone | 20 | 0 |
| H2.06 | Donnie | Okay, pal, now I'm getting mad. I'm serious. This is my serious face. | 69 | not played | not played | not played | no cut: no take of it was bought | 87 | 38 | alone | 39 | 0 |
| H2.07 | Donnie | Ha! How do you like it... sorry. You okay? | 42 | not played | not played | not played | no cut: no take of it was bought | 78 | 34 | alone | 35 | 0 |
| H2.08 | Donnie | And I'll do it again... please don't make me do it again. | 57 | not played | not played | not played | no cut: no take of it was bought | 79 | 35 | alone | 35 | 0 |

## The wordless sounds and the cue: no plate, no sound

None of these is called by a kind of sound here (B582). A row with no word has no plate.

| row | speaker | kind | what the script asks | why it has no sound | characters sent alone | credits of a new take alone | bought by the plan as | the plan's credits for that call | plays a night (STATED) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D2.r02 | Sal | cue | a short laugh through the nose | no cut: 2 takes were bought (18 credits, unit D2.r02) and not kept; the ledger's miss: a row with no word is not stop-start, short sounds with long pauses, as Vince's old cut was (B591, B612 (2)) | 20 | 9 | alone | 9 | 0.489 |
| F1.01 | Sal | sound | a short laugh through the nose | no cut: no take of it was bought | 36 | 16 | alone | 16 | 0 |
| F1.02 | Sal | sound | a real laugh, three or four beats | no cut: no take of it was bought | 39 | 17 | alone | 18 | 0 |
| F1.05 | Sal | sound | a low chuckle to himself | no cut: 2 takes were bought (48 credits, unit F1.05) and not kept; the ledger's miss: a row with no word is not separate bursts with pauses between them, as Vince's old cut was (B591) / a row with no word is not stop-start, short sounds with long pauses, as Vince's old cut was (B591, B612 (2)) | 41 | 18 | alone | 19 | 0 |
| F1.06 | Sal | sound | a groan at a bad card | no cut: no take of it was bought | 27 | 12 | alone | 12 | 0 |
| F1.07 | Sal | sound | a loud "bah" | no cut: no take of it was bought | 18 | 8 | alone | 8 | 0 |
| F1.08 | Sal | sound | a long tired sigh | no cut: no take of it was bought | 23 | 10 | alone | 11 | 0 |
| F1.09 | Sal | sound | "ohh", watching someone else lose | no cut: no take of it was bought | 39 | 17 | alone | 18 | 0 |
| F1.10 | Sal | sound | clearing his throat before a big statement | no cut: no take of it was bought | 48 | 21 | alone | 22 | 0 |
| F1.11 | Sal | sound | a short smoker's cough | no cut: no take of it was bought | 28 | 12 | alone | 13 | 0 |
| F1.12 | Sal | sound | one slow puff and a long breath out | no cut: no take of it was bought | 41 | 18 | alone | 19 | 0 |
| F1.13 | Sal | sound | three quick puffs | no cut: no take of it was bought | 23 | 10 | alone | 11 | 0 |
| F1.14 | Sal | sound | a happy "ahh" after a drink | no cut: no take of it was bought | 33 | 15 | alone | 15 | 0 |
| F1.15 | Sal | sound | humming a few notes, badly, while he shuffles | no cut: no take of it was bought | 51 | 22 | alone | 23 | 0 |
| F1.16 | Sal | sound | a grunt as he leans across the table | no cut: no take of it was bought | 42 | 18 | alone | 19 | 0 |
| F1.17 | Vince | sound | one breath out through the nose | no cut: no take of it was bought | 37 | 16 | alone | 17 | 0 |
| F1.21 | Vince | sound | a slow breath in through the teeth | no cut: no take of it was bought | 40 | 18 | alone | 18 | 0 |
| F1.28 | Vince | sound | the toothpick clicking against his teeth | no cut: no take of it was bought | 46 | 20 | alone | 21 | 0 |
| F1.30 | Vince | sound | a sip and a quiet swallow | no cut: no take of it was bought | 31 | 14 | alone | 14 | 0 |
| F1.36 | Donnie | sound | a long "ohhh", watching a big pot go | no cut: no take of it was bought | 42 | 18 | alone | 19 | 0 |
| F1.37 | Donnie | sound | "ooh", wincing | no cut: no take of it was bought | 20 | 9 | alone | 9 | 0 |
| F1.38 | Donnie | sound | a low whistle, impressed | no cut: no take of it was bought | 30 | 13 | alone | 14 | 0 |
| F1.39 | Donnie | sound | whistling a tune, off key | no cut: no take of it was bought | 31 | 14 | alone | 14 | 0 |
| F1.40 | Donnie | sound | humming along with the radio | no cut: no take of it was bought | 34 | 15 | alone | 15 | 0 |
| F1.41 | Donnie | sound | a groan with his head on the table | no cut: no take of it was bought | 40 | 18 | alone | 18 | 0 |
| F1.42 | Donnie | sound | a gasp | no cut: no take of it was bought | 12 | 5 | alone | 6 | 0 |
| F1.43 | Donnie | sound | "pff" | no cut: no take of it was bought | 11 | 5 | alone | 5 | 0 |
| F1.44 | Donnie | sound | drumming on the table with two fingers | no cut: no take of it was bought | 44 | 19 | alone | 20 | 0 |
| F1.45 | Donnie | sound | a happy sigh | no cut: no take of it was bought | 18 | 8 | alone | 8 | 0 |
| F1.46 | Donnie | sound | a yawn he tries to hide | no cut: no take of it was bought | 29 | 13 | alone | 13 | 0 |
