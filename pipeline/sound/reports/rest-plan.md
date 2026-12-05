# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 9:35:38 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 0aaf5fd60186fff5): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 7686a3c681616d0f): 383 voice rows and 6 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is NOT this tree's file (sha256 differs).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 5 of them with a voice already.
- The price: 0.4399 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 267 kept voice calls of the ledger whose take's record holds the texts sent (23203 characters sent, 11404 of them outside square brackets, 10206 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.458 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 82 in 100; the charge over the characters outside the brackets alone runs from 0.535 to 4.286. On 267 of the 267 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

268 rows: 223 lines, 39 wordless sounds and 6 cues. 8030 characters spoken, 14400 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **6334 credits** at the ledger's price. The ledger stands at 18665 of 25000: 6335 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 121 | 104 | 14 | 3 | 4321 | 7416 | 3262 |
| Vince | 71 | 56 | 14 | 1 | 1039 | 2487 | 1094 |
| Donnie | 76 | 63 | 11 | 2 | 2670 | 4497 | 1979 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 15 | 15 | 0 | 0 | 434 | 787 | 347 |
| B | 36 | 35 | 0 | 1 | 1377 | 2196 | 966 |
| C | 34 | 33 | 0 | 1 | 1053 | 1826 | 804 |
| D | 30 | 28 | 0 | 2 | 711 | 1412 | 622 |
| E | 14 | 14 | 0 | 0 | 435 | 785 | 346 |
| F | 39 | 0 | 39 | 0 | 0 | 1194 | 526 |
| G | 75 | 73 | 0 | 2 | 3016 | 4647 | 2045 |
| H | 25 | 25 | 0 | 0 | 1004 | 1553 | 684 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 11 | 11 | 0 | 0 | 333 | 599 | 264 |
| Sal B | 21 | 20 | 0 | 1 | 869 | 1397 | 615 |
| Sal C | 13 | 13 | 0 | 0 | 524 | 823 | 363 |
| Sal D | 12 | 11 | 0 | 1 | 265 | 581 | 256 |
| Sal E | 6 | 6 | 0 | 0 | 230 | 393 | 173 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2441 | 1074 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 693 | 305 |
| Vince A | 2 | 2 | 0 | 0 | 24 | 67 | 30 |
| Vince B | 10 | 10 | 0 | 0 | 303 | 470 | 207 |
| Vince C | 10 | 10 | 0 | 0 | 172 | 370 | 163 |
| Vince D | 9 | 9 | 0 | 0 | 149 | 328 | 145 |
| Vince E | 4 | 4 | 0 | 0 | 63 | 150 | 66 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 15 | 14 | 0 | 1 | 218 | 489 | 216 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 2 | 2 | 0 | 0 | 77 | 121 | 54 |
| Donnie B | 5 | 5 | 0 | 0 | 205 | 329 | 145 |
| Donnie C | 11 | 10 | 0 | 1 | 357 | 633 | 279 |
| Donnie D | 9 | 8 | 0 | 1 | 297 | 503 | 222 |
| Donnie E | 4 | 4 | 0 | 0 | 142 | 242 | 107 |
| Donnie F | 11 | 0 | 11 | 0 | 0 | 311 | 137 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1717 | 756 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 641 | 282 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

117 rows without a voice: 115 lines and 2 cues. The 115 lines: 4474 characters spoken, 6939 with tags, **3053 credits**. With the 2 cues: 7017 characters sent, **3087 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 1 | 1 | 0 | 0 | 50 | 63 | 28 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 4 | 4 | 0 | 0 | 96 | 163 | 72 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 267 | 118 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 102 | 45 |
| part G | 75 | 73 | 0 | 2 | 3016 | 4647 | 2045 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1553 | 684 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 213 units: 36 scenes and 177 lines alone, **6967 credits** for all of them. 20 rows that have a voice are sent again inside 4 of those scenes (528 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 31 units (rest.C15.m01: C15.04: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | B9.01: B9.01: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.D1.m14: D1.157: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.D1.m03: D1.08 D1.10: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.D1.m02: D1.05 D1.06: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.D1.m05: D1.15: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | C4.03: C4.03: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | B5.09: B5.09: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.B2.m03: its only rows without a voice (B2.r01) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026) | rest.B12.m04: B12.15: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.G3.m02: G3.02: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | C5.05: C5.05: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.G5.m11: G5.13: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | C5.04: C5.04: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.G4.m04: G4.05 G4.06: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.C6.m02: C6.03 C6.04: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.G3.m16: G3.17: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.C10.m04: its only rows without a voice (C10.r01) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026) | G3.01: G3.01: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.G5.m02: G5.04: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | C9.03: C9.03: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | G3.08: G3.08: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | A3.19: A3.19: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | G1.03: G1.03: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.G5.m01: G5.01: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | D3.23: D3.23: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | A11.01: A11.01: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | H2.06: H2.06: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | G5.15: G5.15: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | H2.02: H2.02: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026) | rest.D1.m15: D1.165: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026)).

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 52 of 268, 887 credits counted alone.

## The order, and what the ceiling buys

The order (the lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT): a unit stands by its own plays in a night for each credit of its whole call, the plays of the rows it gives a voice over the call's credits; the most first. Before that mail a unit stood at the place of its most played row, by that row alone. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 389 | | 97.9 in 100 | 97.5 in 100 | 90.6 in 100 |
| the first takes still to come under the ceiling of 7500 (7496 charged so far) | 0 | 0 | 0, ending at 7496 | 97.9 in 100 | 97.5 in 100 | 90.6 in 100 |
| first takes a night speaks that do not fit under the ceiling | 128 | 153 | 3996 | | | |
| bought once and not kept, its one second take ruled and still to come (inside the ceiling; the lead's mails B766, B777, B778): if every one passed | 0 | 0 | 0 | 97.9 in 100 | 97.5 in 100 | 90.6 in 100 |
| the first takes the ceiling buys once those second takes are bought first, as the buyer buys them (7496 charged + 0): none | 0 | 0 | 0, ending at 7496 | 97.9 in 100 | 97.5 in 100 | 90.6 in 100 |
| bought and not kept, no further take in this pass (both takes taken, or ruled out by the lead, or passed and held for its words, or measured again at no call): F1.05, A6.60, A6.53, rest.B3.m02, E2.05, C4.05, B7.17, C5.02, rest.B2.m03, rest.C10.m04, rest.D2.m02 | 11 | 12 | 775 if bought again, which nothing here plans | | | |
| every unit bought | 213 | 268 | 6967 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Still to come inside the ceiling: 0 scenes and 0 lines alone; 0 units hold a row of the lead's shop list (0 of its 117 rows). Already charged to this job: 7496 credits. Bought once and not kept: F1.05 19; A6.60 14; A6.53 16; rest.B3.m02 55; E2.05 43; C4.05 23; B7.17 15; C5.02 15; rest.B2.m03 95; rest.C10.m04 81; rest.D2.m02 399. A unit that no night of the table speaks (45 units, 721 credits) is not bought inside a ceiling.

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

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit of the unit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.05 | line | F1.05 | 41 | 19 | 0.000 | 0.0000 |
| 2 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 3 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 4 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0182 |
| 5 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 6 | C4.05 | line | C4.05 | 52 | 23 | 0.275 | 0.0120 |
| 7 | B7.17 | line | B7.17 | 34 | 15 | 0.152 | 0.0101 |
| 8 | B8.10 | line | B8.10 | 67 | 30 | 0.302 | 0.0101 |
| 9 | A9.36 | line | A9.36 | 67 | 30 | 0.294 | 0.0098 |
| 10 | C1.01 | line | C1.01 | 67 | 30 | 0.289 | 0.0096 |
| 11 | C11.04 | line | C11.04 | 73 | 33 | 0.313 | 0.0095 |
| 12 | B11.02 | line | B11.02 | 67 | 30 | 0.275 | 0.0092 |
| 13 | C5.02 | line | C5.02 | 32 | 15 | 0.134 | 0.0089 |
| 14 | rest.E5.m03 | scene of 2 | E5.08 E5.09 | 119 | 53 | 0.466 | 0.0088 |
| 15 | A9.25 | line | A9.25 | 63 | 28 | 0.246 | 0.0088 |
| 16 | rest.D1.m06 | scene of 4 | D1.19 D1.20 D1.21 D1.22 | 188 | 83 | 0.724 | 0.0087 |
| 17 | A10.37 | line | A10.37 | 55 | 25 | 0.214 | 0.0086 |
| 18 | C1.07 | line | C1.07 | 72 | 32 | 0.273 | 0.0085 |
| 19 | C8.07 | line | C8.07 | 46 | 21 | 0.177 | 0.0085 |
| 20 | H1.05 | line | H1.05 | 23 | 11 | 0.091 | 0.0083 |
| 21 | C11.10 | line | C11.10 | 89 | 40 | 0.330 | 0.0083 |
| 22 | G3.10 | line | G3.10 | 28 | 13 | 0.106 | 0.0081 |
| 23 | C2.09 | line | C2.09 | 84 | 37 | 0.295 | 0.0080 |
| 24 | C14.07 | line | C14.07 | 29 | 13 | 0.103 | 0.0079 |
| 25 | G5.06 | line | G5.06 | 28 | 13 | 0.102 | 0.0078 |
| 26 | G3.05 | line | G3.05 | 27 | 12 | 0.093 | 0.0078 |
| 27 | A7.21 | line | A7.21 | 42 | 19 | 0.147 | 0.0078 |
| 28 | B7.03 | line | B7.03 | 22 | 10 | 0.076 | 0.0076 |
| 29 | A10.35 | line | A10.35 | 65 | 29 | 0.219 | 0.0076 |
| 30 | C9.04 | line | C9.04 | 32 | 15 | 0.111 | 0.0074 |
| 31 | G4.09 | line | G4.09 | 28 | 13 | 0.096 | 0.0074 |
| 32 | rest.G4.m01 | scene of 2 | G4.01 G4.02 | 68 | 30 | 0.221 | 0.0074 |
| 33 | D5.05 | line | D5.05 | 55 | 25 | 0.182 | 0.0073 |
| 34 | B7.11 | line | B7.11 | 66 | 30 | 0.217 | 0.0073 |
| 35 | H1.02 | line | H1.02 | 31 | 14 | 0.100 | 0.0071 |
| 36 | C2.01 | line | C2.01 | 89 | 40 | 0.283 | 0.0071 |
| 37 | C9.01 | line | C9.01 | 89 | 40 | 0.282 | 0.0070 |
| 38 | G5.17 | line | G5.17 | 28 | 13 | 0.089 | 0.0069 |
| 39 | A10.23 | line | A10.23 | 23 | 11 | 0.075 | 0.0068 |
| 40 | B12.19 | line | B12.19 | 64 | 29 | 0.198 | 0.0068 |

