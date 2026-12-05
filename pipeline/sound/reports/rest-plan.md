# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 7:04:27 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 1935a3cb925c1457): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 62937f8bbd2b1c81): 291 voice rows and 5 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is the same file as this tree's (sha256 equal).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 1 of them with a voice already.
- The price: 0.4399 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 215 kept voice calls of the ledger whose take's record holds the texts sent (17724 characters sent, 8432 of them outside square brackets, 7796 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.458 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 82 in 100; the charge over the characters outside the brackets alone runs from 0.535 to 4.286. On 215 of the 215 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

361 rows: 314 lines, 40 wordless sounds and 7 cues. 10763 characters spoken, 19776 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **8699 credits** at the ledger's price. The ledger stands at 16255 of 25000: 8745 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 162 | 144 | 15 | 3 | 5710 | 10051 | 4421 |
| Vince | 95 | 79 | 14 | 2 | 1376 | 3429 | 1509 |
| Donnie | 104 | 91 | 11 | 2 | 3677 | 6296 | 2770 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 35 | 35 | 0 | 0 | 1004 | 1850 | 814 |
| B | 39 | 38 | 0 | 1 | 1450 | 2364 | 1040 |
| C | 57 | 55 | 0 | 2 | 1722 | 3075 | 1353 |
| D | 70 | 67 | 1 | 2 | 1808 | 3696 | 1626 |
| E | 19 | 19 | 0 | 0 | 742 | 1223 | 538 |
| F | 39 | 0 | 39 | 0 | 0 | 1194 | 526 |
| G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2109 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 26 | 26 | 0 | 0 | 778 | 1415 | 623 |
| Sal B | 23 | 22 | 0 | 1 | 915 | 1522 | 670 |
| Sal C | 22 | 22 | 0 | 0 | 829 | 1370 | 603 |
| Sal D | 24 | 22 | 1 | 1 | 630 | 1342 | 591 |
| Sal E | 9 | 9 | 0 | 0 | 458 | 693 | 305 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1108 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 3 | 3 | 0 | 0 | 30 | 96 | 43 |
| Vince B | 10 | 10 | 0 | 0 | 303 | 470 | 207 |
| Vince C | 15 | 14 | 0 | 1 | 260 | 568 | 250 |
| Vince D | 24 | 24 | 0 | 0 | 360 | 949 | 418 |
| Vince E | 5 | 5 | 0 | 0 | 78 | 196 | 87 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 17 | 16 | 0 | 1 | 235 | 537 | 237 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 6 | 6 | 0 | 0 | 196 | 339 | 150 |
| Donnie B | 6 | 6 | 0 | 0 | 232 | 372 | 164 |
| Donnie C | 20 | 19 | 0 | 1 | 633 | 1137 | 501 |
| Donnie D | 22 | 21 | 0 | 1 | 818 | 1405 | 618 |
| Donnie E | 5 | 5 | 0 | 0 | 206 | 334 | 147 |
| Donnie F | 11 | 0 | 11 | 0 | 0 | 311 | 137 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1740 | 766 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 658 | 290 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

121 rows without a voice: 119 lines and 2 cues. The 119 lines: 4548 characters spoken, 7228 with tags, **3180 credits**. With the 2 cues: 7306 characters sent, **3214 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 2 | 2 | 0 | 0 | 77 | 106 | 47 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 5 | 5 | 0 | 0 | 126 | 205 | 91 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 289 | 128 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 110 | 49 |
| part G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2109 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 257 units: 44 scenes and 213 lines alone, **8924 credits** for all of them. 4 rows that have a voice are sent again inside 2 of those scenes (98 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 1 units (rest.B2.m03: its only rows without a voice (B2.r01) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026)).

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 52 of 361, 912 credits counted alone.

## The order, and what the ceiling buys

The order: a unit stands at the place of its most played row without a voice, by that row's plays in a night for each credit of that row alone; the most first. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 296 | | 88.1 in 100 | 87.8 in 100 | 78.7 in 100 |
| after the first 1500 credits | 43 | 66 | 1500 | 96.1 in 100 | 95.3 in 100 | 88.4 in 100 |
| after the ceiling of 7500 | 195 | 295 | 7490 | 100.0 in 100 | 100.0 in 100 | 99.9 in 100 |
| every unit bought | 257 | 361 | 8924 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Inside the ceiling: 40 scenes and 155 lines alone; 84 units hold a row of the lead's shop list (107 of its 121 rows). Already charged to this job: 5086 credits. A unit that no night of the table speaks (49 units, 918 credits) is not bought inside a ceiling.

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
| 14 | A10.34 | line | A10.34 | 24 | 11 | 0.230 | 0.0209 |
| 15 | rest.C10.m04 | scene of 5 | C10.10 C10.11 C10.12 C10.13 C10.r01 | 184 | 81 | 1.404 | 0.0156 |
| 16 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 17 | rest.E9.m02 | scene of 3 | E9.03 E9.04 E9.05 | 215 | 95 | 1.425 | 0.0140 |
| 18 | D5.08a | line | D5.08a | 22 | 10 | 0.139 | 0.0139 |
| 19 | A8.11 | line | A8.11 | 64 | 29 | 0.400 | 0.0138 |
| 20 | E2.03 | line | E2.03 | 110 | 49 | 0.667 | 0.0136 |
| 21 | D4.03 | line | D4.03 | 35 | 16 | 0.216 | 0.0135 |
| 22 | E2.04 | line | E2.04 | 113 | 50 | 0.667 | 0.0133 |
| 23 | D4.02 | line | D4.02 | 65 | 29 | 0.375 | 0.0129 |
| 24 | B8.06 | line | B8.06 | 43 | 19 | 0.243 | 0.0128 |
| 25 | C4.04 | line | C4.04 | 48 | 22 | 0.277 | 0.0126 |
| 26 | A6.15 | line | A6.15 | 44 | 20 | 0.249 | 0.0125 |
| 27 | A8.09 | line | A8.09 | 66 | 30 | 0.361 | 0.0120 |
| 28 | C4.05 | line | C4.05 | 52 | 23 | 0.275 | 0.0120 |
| 29 | B11.05 | line | B11.05 | 54 | 24 | 0.287 | 0.0119 |
| 30 | A12.02 | line | A12.02 | 97 | 43 | 0.513 | 0.0119 |
| 31 | A9.31 | line | A9.31 | 61 | 27 | 0.318 | 0.0118 |
| 32 | C10.07 | line | C10.07 | 42 | 19 | 0.223 | 0.0117 |
| 33 | A8.10 | line | A8.10 | 63 | 28 | 0.327 | 0.0117 |
| 34 | A9.27 | line | A9.27 | 70 | 31 | 0.348 | 0.0112 |
| 35 | A10.01 | line | A10.01 | 37 | 17 | 0.190 | 0.0112 |
| 36 | A7.14 | line | A7.14 | 64 | 29 | 0.323 | 0.0111 |
| 37 | C7.05 | line | C7.05 | 55 | 25 | 0.277 | 0.0111 |
| 38 | rest.C12.m02 | scene of 2 | C12.04 C12.05 | 113 | 50 | 0.552 | 0.0110 |
| 39 | rest.C8.m01 | scene of 3 | C8.01 C8.02 C8.03 | 168 | 74 | 0.849 | 0.0109 |
| 40 | C11.14 | line | C11.14 | 56 | 25 | 0.272 | 0.0109 |

