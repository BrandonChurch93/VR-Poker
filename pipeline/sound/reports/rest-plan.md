# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 5:33:52 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 1935a3cb925c1457): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 797032482a8e5532): 226 voice rows and 4 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is the same file as this tree's (sha256 equal).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 0 of them with a voice already.
- The price: 0.4398 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 179 kept voice calls of the ledger whose take's record holds the texts sent (13896 characters sent, 6357 of them outside square brackets, 6111 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.455 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 74 in 100; the charge over the characters outside the brackets alone runs from 0.596 to 4.286. On 179 of the 179 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

427 rows: 379 lines, 40 wordless sounds and 8 cues. 12690 characters spoken, 23299 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **10247 credits** at the ledger's price. The ledger stands at 14570 of 25000: 10430 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 191 | 173 | 15 | 3 | 6688 | 11738 | 5162 |
| Vince | 111 | 95 | 14 | 2 | 1635 | 4024 | 1770 |
| Donnie | 125 | 111 | 11 | 3 | 4367 | 7537 | 3315 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 43 | 43 | 0 | 0 | 1222 | 2249 | 990 |
| B | 48 | 46 | 0 | 2 | 1644 | 2775 | 1221 |
| C | 64 | 62 | 0 | 2 | 1816 | 3313 | 1457 |
| D | 87 | 84 | 1 | 2 | 2293 | 4635 | 2039 |
| E | 44 | 44 | 0 | 0 | 1678 | 2759 | 1214 |
| F | 39 | 0 | 39 | 0 | 0 | 1194 | 526 |
| G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2109 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 27 | 27 | 0 | 0 | 796 | 1461 | 643 |
| Sal B | 26 | 25 | 0 | 1 | 1003 | 1690 | 744 |
| Sal C | 27 | 27 | 0 | 0 | 902 | 1547 | 681 |
| Sal D | 30 | 28 | 1 | 1 | 834 | 1715 | 755 |
| Sal E | 23 | 23 | 0 | 0 | 1053 | 1616 | 711 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1107 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 8 | 8 | 0 | 0 | 126 | 284 | 125 |
| Vince B | 12 | 12 | 0 | 0 | 336 | 543 | 239 |
| Vince C | 16 | 15 | 0 | 1 | 269 | 593 | 261 |
| Vince D | 29 | 29 | 0 | 0 | 442 | 1158 | 510 |
| Vince E | 8 | 8 | 0 | 0 | 117 | 296 | 131 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 17 | 16 | 0 | 1 | 235 | 537 | 237 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 8 | 8 | 0 | 0 | 300 | 504 | 222 |
| Donnie B | 10 | 9 | 0 | 1 | 305 | 542 | 239 |
| Donnie C | 21 | 20 | 0 | 1 | 645 | 1173 | 516 |
| Donnie D | 28 | 27 | 0 | 1 | 1017 | 1762 | 775 |
| Donnie E | 13 | 13 | 0 | 0 | 508 | 847 | 373 |
| Donnie F | 11 | 0 | 11 | 0 | 0 | 311 | 137 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1740 | 766 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 658 | 290 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

122 rows without a voice: 120 lines and 2 cues. The 120 lines: 4556 characters spoken, 7252 with tags, **3190 credits**. With the 2 cues: 7330 characters sent, **3224 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 3 | 3 | 0 | 0 | 85 | 130 | 58 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 5 | 5 | 0 | 0 | 126 | 205 | 91 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 289 | 128 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 110 | 49 |
| part G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2109 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 290 units: 54 scenes and 236 lines alone, **10492 credits** for all of them. 4 rows that have a voice are sent again inside 2 of those scenes (98 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 1 units (rest.B2.m03: its only rows without a voice (B2.r01) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026)).

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 52 of 427, 912 credits counted alone.

## The order, and what the ceiling buys

The order: a unit stands at the place of its most played row without a voice, by that row's plays in a night for each credit of that row alone; the most first. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 230 | | 81.1 in 100 | 85.2 in 100 | 72.0 in 100 |
| after the first 1500 credits | 36 | 71 | 1500 | 92.6 in 100 | 93.8 in 100 | 82.9 in 100 |
| after the ceiling of 7500 | 192 | 313 | 7491 | 99.9 in 100 | 99.9 in 100 | 98.1 in 100 |
| every unit bought | 290 | 427 | 10492 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Inside the ceiling: 42 scenes and 150 lines alone; 56 units hold a row of the lead's shop list (67 of its 122 rows). Already charged to this job: 3401 credits. A unit that no night of the table speaks (49 units, 918 credits) is not bought inside a ceiling.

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

All 8: 482 characters, **217 credits planned** (each call rounded up alone), inside the job's ceiling of 7500.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit at its place |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.05 | line | F1.05 | 41 | 19 | 0.000 | 0.0000 |
| 2 | A9.07 | line | A9.07 | 30 | 14 | 5.211 | 0.3722 |
| 3 | B1.04 | line | B1.04 | 38 | 17 | 4.967 | 0.2922 |
| 4 | A3.01 | line | A3.01 | 48 | 22 | 6.412 | 0.2914 |
| 5 | A8.03 | line | A8.03 | 46 | 21 | 5.381 | 0.2562 |
| 6 | A2.03 | line | A2.03 | 42 | 19 | 3.856 | 0.2029 |
| 7 | A5.24 | line | A5.24 | 43 | 19 | 1.409 | 0.0742 |
| 8 | A10.30 | line | A10.30 | 25 | 11 | 0.371 | 0.0337 |
| 9 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 10 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 11 | rest.D2.m05 | scene of 12 | D2.97 D2.98 D2.99 D2.100 D2.101 D2.102 D2.103 D2.104 D2.105 D2.106 D2.107 D2.108 | 489 | 216 | 5.803 | 0.0271 |
| 12 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0270 |
| 13 | A9.29 | line | A9.29 | 29 | 13 | 0.337 | 0.0260 |
| 14 | D3.10 | line | D3.10 | 55 | 25 | 0.532 | 0.0213 |
| 15 | rest.D1.m08 | scene of 5 | D1.56 D1.57 D1.58 D1.59 D1.60 | 280 | 124 | 2.221 | 0.0211 |
| 16 | E4.07 | line | E4.07 | 77 | 34 | 0.715 | 0.0210 |
| 17 | B5.07 | line | B5.07 | 72 | 32 | 0.671 | 0.0210 |
| 18 | A10.34 | line | A10.34 | 24 | 11 | 0.230 | 0.0209 |
| 19 | A9.26 | line | A9.26 | 32 | 15 | 0.309 | 0.0206 |
| 20 | A6.63 | line | A6.63 | 80 | 36 | 0.716 | 0.0199 |
| 21 | E9.01 | line | E9.01 | 38 | 17 | 0.318 | 0.0187 |
| 22 | rest.D2.m06 | scene of 6 | D2.109 D2.110 D2.111 D2.112 D2.113 D2.114 | 330 | 146 | 2.906 | 0.0187 |
| 23 | A10.06 | line | A10.06 | 33 | 15 | 0.275 | 0.0183 |
| 24 | C7.02 | line | C7.02 | 34 | 15 | 0.268 | 0.0179 |
| 25 | B2.04 | line | B2.04 | 31 | 14 | 0.248 | 0.0177 |
| 26 | C12.01 | line | C12.01 | 32 | 15 | 0.265 | 0.0177 |
| 27 | E2.01 | line | E2.01 | 88 | 39 | 0.667 | 0.0171 |
| 28 | D5.01 | line | D5.01 | 55 | 25 | 0.425 | 0.0170 |
| 29 | C11.15 | line | C11.15 | 37 | 17 | 0.288 | 0.0170 |
| 30 | rest.B12.m02 | scene of 2 | B12.09 B12.10 | 98 | 44 | 0.745 | 0.0169 |
| 31 | D5.08 | line | D5.08 | 59 | 26 | 0.439 | 0.0169 |
| 32 | E2.02 | line | E2.02 | 87 | 39 | 0.656 | 0.0168 |
| 33 | rest.C3.m02 | scene of 3 | C3.07 C3.08 C3.09 | 88 | 39 | 0.595 | 0.0165 |
| 34 | rest.E1.m01 | scene of 13 | E1.01 E1.02 E1.03 E1.04 E1.05 E1.06 E1.07 E1.08 E1.09 E1.10 E1.11 E1.12 E1.13 | 659 | 290 | 8.667 | 0.0163 |
| 35 | B8.01 | line | B8.01 | 24 | 11 | 0.178 | 0.0162 |
| 36 | E4.09 | line | E4.09 | 99 | 44 | 0.711 | 0.0162 |
| 37 | rest.C10.m04 | scene of 5 | C10.10 C10.11 C10.12 C10.13 C10.r01 | 184 | 81 | 1.404 | 0.0156 |
| 38 | rest.D3.m04 | scene of 2 | D3.14 D3.14a | 103 | 46 | 0.785 | 0.0156 |
| 39 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 40 | E8.02 | line | E8.02 | 76 | 34 | 0.521 | 0.0153 |

