# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 3:47:22 PM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 07351567e181f7ca): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 bbd9c571899fb8b2): 557 voice rows and 11 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is NOT this tree's file (sha256 differs).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 85 of them with a voice already.
- The price: 0.4397 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 417 kept voice calls of the ledger whose take's record holds the texts sent (33010 characters sent, 17099 of them outside square brackets, 14515 credits charged). The charge over the characters sent, tags and all, lies between 0.400 and 0.462 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 82 in 100; the charge over the characters outside the brackets alone runs from 0.529 to 4.286. On 417 of the 417 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

89 rows: 59 lines, 29 wordless sounds and 1 cues. 2827 characters spoken, 5238 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **2304 credits** at the ledger's price. The ledger stands at 22974 of 25000: 2026 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 45 | 30 | 14 | 1 | 1662 | 2931 | 1289 |
| Vince | 13 | 9 | 4 | 0 | 188 | 502 | 221 |
| Donnie | 31 | 20 | 11 | 0 | 977 | 1805 | 794 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 4 | 4 | 0 | 0 | 88 | 186 | 82 |
| B | 7 | 7 | 0 | 0 | 287 | 473 | 208 |
| C | 5 | 5 | 0 | 0 | 179 | 303 | 134 |
| D | 6 | 5 | 0 | 1 | 126 | 258 | 114 |
| E | 4 | 4 | 0 | 0 | 209 | 328 | 145 |
| F | 29 | 0 | 29 | 0 | 0 | 954 | 420 |
| G | 22 | 22 | 0 | 0 | 1312 | 1821 | 801 |
| H | 12 | 12 | 0 | 0 | 626 | 915 | 403 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 1 | 1 | 0 | 0 | 36 | 65 | 29 |
| Sal B | 5 | 5 | 0 | 0 | 209 | 344 | 152 |
| Sal C | 1 | 1 | 0 | 0 | 36 | 70 | 31 |
| Sal D | 3 | 2 | 0 | 1 | 44 | 116 | 52 |
| Sal E | 2 | 2 | 0 | 0 | 140 | 205 | 91 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 14 | 14 | 0 | 0 | 882 | 1190 | 524 |
| Sal H | 5 | 5 | 0 | 0 | 315 | 452 | 199 |
| Vince A | 2 | 2 | 0 | 0 | 24 | 67 | 30 |
| Vince B | 1 | 1 | 0 | 0 | 52 | 69 | 31 |
| Vince C | 2 | 2 | 0 | 0 | 39 | 67 | 30 |
| Vince D | 1 | 1 | 0 | 0 | 16 | 39 | 18 |
| Vince E | 1 | 1 | 0 | 0 | 16 | 37 | 17 |
| Vince F | 4 | 0 | 4 | 0 | 0 | 154 | 68 |
| Vince H | 2 | 2 | 0 | 0 | 41 | 69 | 31 |
| Donnie A | 1 | 1 | 0 | 0 | 28 | 54 | 24 |
| Donnie B | 1 | 1 | 0 | 0 | 26 | 60 | 27 |
| Donnie C | 2 | 2 | 0 | 0 | 104 | 166 | 73 |
| Donnie D | 2 | 2 | 0 | 0 | 66 | 103 | 46 |
| Donnie E | 1 | 1 | 0 | 0 | 53 | 86 | 38 |
| Donnie F | 11 | 0 | 11 | 0 | 0 | 311 | 137 |
| Donnie G | 8 | 8 | 0 | 0 | 430 | 631 | 278 |
| Donnie H | 5 | 5 | 0 | 0 | 270 | 394 | 174 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

37 rows without a voice: 37 lines and 0 cues. The 37 lines: 2052 characters spoken, 2930 with tags, **1289 credits**. With the 0 cues: 2930 characters sent, **1289 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B9 | 1 | 1 | 0 | 0 | 53 | 84 | 37 |
| block C6 | 1 | 1 | 0 | 0 | 25 | 40 | 18 |
| block C9 | 1 | 1 | 0 | 0 | 36 | 70 | 31 |
| part G | 22 | 22 | 0 | 0 | 1312 | 1821 | 801 |
| part H | 12 | 12 | 0 | 0 | 626 | 915 | 403 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 83 units: 7 scenes and 76 lines alone, **2377 credits** for all of them. 2 rows that have a voice are sent again inside 2 of those scenes (34 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 0 units.

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 42 of 89, 784 credits counted alone.

## The order, and what the ceiling buys

The order (the lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT): a unit stands by its own plays in a night for each credit of its whole call, the plays of the rows it gives a voice over the call's credits; the most first. Before that mail a unit stood at the place of its most played row, by that row alone. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 568 | | 99.4 in 100 | 99.6 in 100 | 98.2 in 100 |
| the first takes still to come under the ceiling of 11800 (11794 charged so far) | 0 | 0 | 0, ending at 11794 | 99.4 in 100 | 99.6 in 100 | 98.2 in 100 |
| first takes a night speaks that do not fit under the ceiling | 35 | 39 | 1326 | | | |
| bought once and not kept, its one second take ruled and still to come (inside the ceiling; the lead's mails B766, B777, B778): if every one passed | 0 | 0 | 0 | 99.4 in 100 | 99.6 in 100 | 98.2 in 100 |
| the first takes the ceiling buys once those second takes are bought first, as the buyer buys them (11794 charged + 0): none | 0 | 0 | 0, ending at 11794 | 99.4 in 100 | 99.6 in 100 | 98.2 in 100 |
| bought and not kept, no further take in this pass (both takes taken, or ruled out by the lead, or passed and held for its words, or measured again at no call): F1.05, D2.r02, A6.60, A6.53, rest.B3.m02, E2.05, rest.E5.m03, G4.24, G3.12 | 9 | 9 | 266 if bought again, which nothing here plans | | | |
| every unit bought | 83 | 89 | 2377 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Still to come inside the ceiling: 0 scenes and 0 lines alone; 0 units hold a row of the lead's shop list (0 of its 37 rows). Already charged to this job: 11794 credits. Bought once and not kept: F1.05 19; D2.r02 9; A6.60 14; A6.53 16; rest.B3.m02 55; E2.05 43; rest.E5.m03 53; G4.24 29; G3.12 28. A unit that no night of the table speaks (39 units, 785 credits) is not bought inside a ceiling.

## The rows with no word that go first

The lead's mails B582 (1) and B591 (Dec 5, 2026): the rows with no word that a man's body laughs to are bought first, alone, on `eleven_v4`, Donnie's five, then Sal's five and Vince's one, each named listen-first, none called by a kind of sound in a report until Brandon has heard it. The joiner's table gives every one of them 0 plays (it counts spoken rows), so none of them moves a share below. The words each is sent as stand in `pipeline/sound/rest/first.json`; the script is not touched. A take that reads as separate bursts with pauses (a silence of 0.3 s or more between two bursts, as Vince's old cut has) misses a check and is not kept without its one second take.

| # | row | man | has its file | characters sent | credits planned | sent as |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.31 | Donnie | yes | 19 | 9 | `[giggles] Hehehehe!` |
| 2 | F1.32 | Donnie | yes | 56 | 25 | `[a big open laugh, loud, head thrown back] Hahahahahaha!` |
| 3 | F1.33 | Donnie | yes | 82 | 37 | `[laughing hard, breathless, cannot stop, cannot get a word out] Ahahahahahahahaha!` |
| 4 | F1.34 | Donnie | yes | 48 | 22 | `[a nervous laugh, thin and too quick] Ahehehehe.` |
| 5 | F1.35 | Donnie | yes | 83 | 37 | `[laughing, with a snort through the nose in the middle] Hahahaha [snorts] hahahaha!` |
| 6 | F1.03 | Sal | yes | 90 | 40 | `[a big wheezing laugh, ending in a smoker's cough] Hahahahahaha [wheezing] hahaha [coughs]` |
| 7 | F1.04 | Sal | yes | 63 | 28 | `[laughing while trying to talk, breathless] Hahaha ah hahahaha!` |
| 8 | F1.05 | Sal | no | 41 | 19 | `[chuckles low, in one breath] Hehehehehe.` |
| 9 | F1.18 | Vince | yes | 10 | 5 | `[flat] Hm.` |
| 10 | F1.19 | Vince | yes | 16 | 8 | `[interested] Hm?` |
| 11 | F1.20 | Vince | yes | 14 | 7 | `[agreeing] Mm.` |
| 12 | F1.22 | Vince | yes | 12 | 6 | `[sighs] Hah.` |
| 13 | F1.23 | Vince | yes | 12 | 6 | `[quiet] Tsk.` |
| 14 | F1.24 | Vince | yes | 16 | 8 | `[surprised] Huh.` |
| 15 | F1.25 | Vince | yes | 21 | 10 | `[clears throat] Ahem.` |
| 16 | F1.26 | Vince | yes | 13 | 6 | `[scoffs] Hah!` |
| 17 | F1.27 | Vince | yes | 14 | 7 | `[exhales] Hah.` |
| 18 | F1.29 | Vince | yes | 13 | 6 | `[grunts] Ugh.` |
| 19 | B2.r01 | Sal | yes | 18 | 8 | `[chuckles] Hmhmhm.` |
| 20 | D2.r02 | Sal | no | 20 | 9 | `[snickers] Hmhmhmhm.` |
| 21 | C10.r01 | Donnie | yes | 20 | 9 | `[laughs] Hahahahaha!` |

All 21: 681 characters, **312 credits planned** (each call rounded up alone), inside the job's ceiling of 11800.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit of the unit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.05 | line | F1.05 | 41 | 19 | 0.000 | 0.0000 |
| 2 | D2.r02 | line | D2.r02 | 20 | 9 | 0.489 | 0.0544 |
| 3 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 4 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 5 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0182 |
| 6 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 7 | rest.E5.m03 | scene of 2 | E5.08 | 119 | 53 | 0.273 | 0.0052 |
| 8 | G4.24 | line | G4.24 | 65 | 29 | 0.104 | 0.0036 |
| 9 | G3.12 | line | G3.12 | 62 | 28 | 0.098 | 0.0035 |
| 10 | C9.03 | line | C9.03 | 70 | 31 | 0.091 | 0.0029 |
| 11 | H1.06 | line | H1.06 | 74 | 33 | 0.097 | 0.0029 |
| 12 | H1.04 | line | H1.04 | 92 | 41 | 0.120 | 0.0029 |
| 13 | G3.08 | line | G3.08 | 81 | 36 | 0.104 | 0.0029 |
| 14 | G4.03 | line | G4.03 | 75 | 33 | 0.095 | 0.0029 |
| 15 | G2.02 | line | G2.02 | 70 | 31 | 0.089 | 0.0029 |
| 16 | G2.03 | line | G2.03 | 81 | 36 | 0.103 | 0.0029 |
| 17 | H1.10 | line | H1.10 | 82 | 37 | 0.106 | 0.0029 |
| 18 | C5.06 | line | C5.06 | 94 | 42 | 0.120 | 0.0029 |
| 19 | G4.21 | line | G4.21 | 77 | 34 | 0.093 | 0.0027 |
| 20 | H1.17 | line | H1.17 | 76 | 34 | 0.092 | 0.0027 |
| 21 | G1.03 | line | G1.03 | 80 | 36 | 0.096 | 0.0027 |
| 22 | G5.09 | line | G5.09 | 77 | 34 | 0.090 | 0.0026 |
| 23 | rest.G5.m01 | scene of 2 | G5.01 G5.02 | 157 | 70 | 0.184 | 0.0026 |
| 24 | rest.G4.m11 | scene of 2 | G4.18 G4.19 | 152 | 67 | 0.170 | 0.0025 |
| 25 | G3.14 | line | G3.14 | 95 | 42 | 0.104 | 0.0025 |
| 26 | G3.13 | line | G3.13 | 89 | 40 | 0.099 | 0.0025 |
| 27 | B9.09 | line | B9.09 | 84 | 37 | 0.092 | 0.0025 |
| 28 | B7.02 | line | B7.02 | 69 | 31 | 0.074 | 0.0024 |
| 29 | G5.10 | line | G5.10 | 90 | 40 | 0.093 | 0.0023 |
| 30 | G5.16 | line | G5.16 | 87 | 39 | 0.089 | 0.0023 |
| 31 | C11.13 | line | C11.13 | 72 | 32 | 0.069 | 0.0022 |
| 32 | G2.01 | line | G2.01 | 103 | 46 | 0.098 | 0.0021 |
| 33 | G5.11 | line | G5.11 | 112 | 50 | 0.094 | 0.0019 |
| 34 | G1.01 | line | G1.01 | 119 | 53 | 0.097 | 0.0018 |
| 35 | A11.04 | line | A11.04 | 54 | 24 | 0.033 | 0.0014 |
| 36 | B4.01 | line | B4.01 | 66 | 30 | 0.038 | 0.0013 |
| 37 | rest.E8.m04 | scene of 2 | E8.07 E8.08 | 145 | 64 | 0.068 | 0.0011 |
| 38 | rest.B13.m01 | scene of 2 | B13.01 B13.02 | 113 | 50 | 0.043 | 0.0009 |
| 39 | D3.24 | line | D3.24 | 56 | 25 | 0.019 | 0.0008 |
| 40 | C6.09 | line | C6.09 | 40 | 18 | 0.013 | 0.0007 |

