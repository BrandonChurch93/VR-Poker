# The rows the sound still holds for mending: a costed list (the lead's B4781, last paragraph)

Written Dec 9, 2026, 1:54 AM MT by the sound's ninth owner, on `agent/pipeline-sound` above `f258867e`. NO CALL WAS MADE AND NO CREDIT SPENT for this list. Nobody in the build can hear: nothing here says how a row sounds; that is UNKNOWN for every row below. Rows are called by their ids (B582).

Credits, MEASURED (`node pipeline/sound/sound.mjs ledger`, `check`: "The ledger adds up", 842 rows): 25,407 of 26,400. The stop stands at 25,412 (B4672, B4781): 5 credits. By the tool's plan NO call of any row below fits under it: the cheapest plans 6. The cap on the 29 rows is 25,999, the hard stop 26,400.

Prices, MEASURED on the ledger: a voice call plans round-up(0.4397 x characters sent), and each of the 17 voice calls of Dec 8 was charged its plan or 1 under it (5 to 9 credits each); a thing's sound of 3 s was charged 33 on each of the ledger's 30 calls of that length (planned 34 on 24 of them, 33 on 6).

## A. Four rows with a fault of their own

| row | fault, by name | bought so far | cheapest mend from takes already bought | a call, if none serves |
| --- | --- | --- | --- | --- |
| F1.17 (Vince; script: "one breath out through the nose") | NOT MET by name: pitched. Out of the list on the lead's word (B4697 (3)); D2.r04 stands in; stays so until Brandon's word (B4711) | 4 takes, 42 credits (16, 16, 5, 5) | 0 credits, and NOT inside a rule as written: see A1 | 6 planned (charged 5 twice) for a string by the alone rule; 17 planned (charged 16 twice) for the bracket and the filler. Neither is asked for: see A1 |
| F1.15 (Sal; script: "humming a few notes, badly, while he shuffles") | NOT MET by name: 2 notes and 0 notes where the hum's rule asks 3 (B4285) | 2 takes, 16 credits (9, 7) | none by the rule. 0 credits only on Brandon's word on the wav he has: see A2 | 8 to 10 planned for one new string of 17 to 21 characters; a third call only on the lead's word (B4173 (4)) |
| F1.40 (Donnie; script: "humming along with the radio") | NOT MET by name: not bought; the guard refuses it until F1.15 has a take that passed (B4285) | 0 | none: no take exists | 11 planned (`[cheerful] Hmmhmmhmmhmm.`, 24 characters); its take again 9 (`[easy] Hmmhmmhmmhmm.`, 20); 20 at the most |
| tape.load (a thing's sound, 3 s) | HELD: "one sound, no hole" fails on the take and on its one remake; no file ships; the game treats the row as a stand-in | 2 takes, 66 credits (33, 33) | 0 credits, NOT MADE and NOT MEASURED: a cut as `rocket.launch`'s: see A3 | 34 planned (33 charged on each of the ledger's 30 calls of 3 s); "`tape.load`'s third take is not opened" (B4155) |

All four mended by calls at the most: F1.17 6, F1.15 10, F1.40 20, tape.load 34 = 70 planned, to 25,477 at the most; each call is one line to the lead first (B4672) and each needs a word of his that is not given.

### A1. F1.17, MEASURED on the four takes (`takes.out`, `bursts.out`, `second.out`, `where.out`; the scripts beside them)

The bar: of the frames that sound, at most 5 in 100 with a pitch found (`BREATH9`, `pitchedShare` of `pipeline/sound/lib/noword.mjs`). The stand-in D2.r04 reads 1 of 141 (0.7).

| take | sent as | whole take | first burst alone | second burst alone |
| --- | --- | --- | --- | --- |
| `F1.17.take1` | `[one breath out through the nose] ...` | 72 of 335 = 21.5 | 0.72 s, 20.4 | 0.48 s, 1 of 109 = 0.9 |
| `F1.17.take1.remake` | the same | 43 of 323 = 13.3 | 0.75 s, 12.3 | 0.48 s, 0 of 109 = 0.0 |
| `F1.17.take1.third` | `[amused] Hm.` | 45 of 150 = 30.0 | 0.15 s, 62.8 | 0.21 s, 38.8 |
| `F1.17.take1.fourth` (the cut that shipped and came out) | `[faint] Hmm.` | 54 of 149 = 36.2 | 0.27 s, 80.6 | none |

("alone" = the burst the stop-start check counts, with 0.05 s kept each side.) No whole take is under the bar. The SECOND burst of each of the first two takes is. This owner finds no reading of it in HANDOVER.md: the cuts of B2795 (2), for measure only, were of the first burst.

The second stretch cut by the tool's own rule (`twoHalves` of `pipeline/sound/halves.mjs`: 0.15 s of the silence kept each side, 5 ms fades) is OVER the bar:

| piece | length | bursts | stop-start check | peak | last 50 ms | pitched, as the tool cuts it (0.15 s kept) | 0.10 s kept | 0.05 s kept | written by small.en (STATED by a tool) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| take 1, second stretch (1.230 to 2.220 s of the take) | 0.990 s | 1 of 0.59 s | not named | -22.9 dBFS | -86.2 dB | 13 of 162 = 8.0 | 5.3 | 1 of 131 = 0.8 | "Whew." |
| the remake, second stretch (1.320 to 2.240 s) | 0.920 s | 1 of 0.53 s | not named | -22.1 dBFS | -87.8 dB | 10 of 148 = 6.8 | 4.4 | 1 of 119 = 0.8 | "Whew." |
| D2.r04, the cut that stands in | 0.740 s | 1 of 0.57 s | not named | -11.8 dB (HANDOVER) | -55.6 dB (HANDOVER) | 1 of 141 = 0.7 | 0.8 | 0.8 | "Whew." |

Where the pitch lies (`where.out`): in the kept silence, not in the burst. Take 1: one frame 0.02 s before the burst (366 Hz) and twelve from 0.05 to 0.115 s after its end (308 to 311 Hz). The remake: six frames 0.03 to 0.055 s before the burst (254 to 397 Hz) and four 0.125 to 0.14 s after its end (364 to 374 Hz). What those frames are: UNKNOWN.

The two reads of the tool's cut differ by a few frames (`second.out`: 13 of 162 and 10 of 148, the stretch as cut with its fades; `where.out`: 13 of 160 and 8 of 146, the same file cut again 0.15 s either side of its burst); both are over the bar for both takes.

So the mend from takes already bought costs 0 credits and needs TWO words that are not this owner's: (1) the ends of the cut, 0.05 s of silence kept each side instead of the tool's 0.15 s (a cut rule; B2991 moves no setting without a word), and (2) the row itself, which stays out until Brandon's word (B4711). Nothing was cut into the tree: the stretches lie outside the repo (`/tmp/look/mend/b4781/list/cuts/`; sha256 begins `d4cff523c115820f` for take 1's, `e601b568824ead91` for the remake's; `node second.mjs <folder>` makes them again at no call). Both are 11 dB under D2.r04's peak; what level the ship would give either is NOT MEASURED.

A call instead: the alone rule (i) forbids the filler, and both strings sent by that rule gave a pitched take (30 and 36 in 100); the only form that gave a burst with no pitch is the filler form the rule forbids. Whether any string of the rule gives a take under the bar: UNKNOWN. This owner asks for no call of F1.17.

### A2. F1.15 and F1.40

MEASURED (`pipeline/sound/scratch/look/mend/b4243/F1.15.counts.txt`, read again today in `takes.out`): take 1 (`[tuneless] Hmmhmmhmm.`, 1.760 s, 1 burst of 1.41 s) 2 notes; the take again (`[idle] Hmmhmmhmm.`, 1.600 s, 1 burst of 0.82 s) 0 notes. No burst of either holds 3. STATED by the lead (B4285): "The hum counter stands as written; no number of it moves after the prints"; "neither take ships unless he says so" (Brandon; the wav `audio/trials/b4285/F1.15.first-then-second.wav`). So no mend from the bought takes exists by the rule; the one free road is Brandon's word on that wav. F1.40 follows F1.15 by the guard (`fbf99894`).

### A3. tape.load, MEASURED today (`tape.out`; `countingParts` of `tools/lib/audiochecks.mjs`)

- `tape.load.take1.wav`, 3.000 s: length, clipping and "not silent" PASS (peak -3.2 dB); 2 parts count, 0.03 to 0.40 s and 1.73 to 2.18 s, and 2 slivers do not; the silence between is 1.330 s, 0.75 s allowed.
- `tape.load.take1.remake.wav`, 3.000 s: the same three PASS (peak -7.3 dB); 5 parts count (0.04 to 0.45 s, then 2.20 to 2.65 s), 1 sliver; the silence between is 1.750 s.

`rocket.launch` ships as a cut of that kind on the lead's B3654 B, B3683, B3702: 0.580 s taken out inside the take's own silence, 0.05 s fades at the join, digital silence at the end back to 3.000 s. The like for tape.load take 1 would take out 0.580 s or more of its 1.330 s. NOT MADE, NOT MEASURED: whether the two slivers lie in the stretch taken out, whether the cut passes the four checks and the blind description, and that it shortens the time between two things the row's words name apart ("opened, a cassette dropped in, and the door pressed shut"). STATED in the gate's record: the row is "held and waiting for the manager's word". This owner makes no such cut without the lead's word.

## B. Rows with no voice that hold no fault of a take: never bought, bought by no command

MEASURED (`restplan.print.md`, `node pipeline/sound/restplan.mjs` with no `--write`): 22 rows of the script have no voice in the list, all of block F1, all with 0 plays in the joiner's table: F1.17, F1.15, F1.40 above and these 19. No list, no moment and no `sound_id` names any of the 19 (B3895: "None of the 29 rows is bought."; B4117: "no row is bought that no code can say").

| row | man | planned by the tool | note |
| --- | --- | --- | --- |
| F1.43 | Donnie | 5 | |
| F1.42 | Donnie | 6 | |
| F1.07 | Sal | 8 | |
| F1.37 | Donnie | 9 | |
| F1.13 | Sal | 11 | taken as a breath (B4243) |
| F1.11 | Sal | 13 | |
| F1.46 | Donnie | 13 | |
| F1.30 | Vince | 14 | held by the lead: a thing's sound, not a voice; no mark to hang on |
| F1.38 | Donnie | 14 | |
| F1.39 | Donnie | 14 | held with F1.21 and F1.30 (B4243) |
| F1.14 | Sal | 15 | |
| F1.09 | Sal | 18 | |
| F1.21 | Vince | 18 | held by the lead: no syllable for a breath in |
| F1.41 | Donnie | 18 | |
| F1.12 | Sal | 19 | taken as a breath (B4243) |
| F1.36 | Donnie | 19 | |
| F1.44 | Donnie | 20 | a thing's sound; the tap `table.fingertap` ships for the drumming |
| F1.28 | Vince | 21 | held by the lead: a thing's sound, not a voice; a pose with no mark |
| F1.10 | Sal | 22 | |

277 planned for the 19 as the tool plans them (each row's text in brackets and the filler, which the alone rule (i) has since forbidden: a string by that rule is shorter, and the 16 calls of Dec 8 by it were charged 5 to 9 each). 304 with the three of A. None is a mend: none is asked for.

## C. Rows that ship, for which no mend is held

- `rocket.launch`: ships as the cut of its third take; Brandon's yes or no to the cut is open (B3702 (3): on a no the cut is taken back, and the row is then as tape.load: 34 planned a call).
- D2.r02: ships from its fifth take (1.740 s); the two red rows of `tests/men.laughsaid` under it are the men's builder's.
- D2.r01, D2.r02, D2.r04 begun 10 and 11 ticks earlier by `8f01a5b0`: how they sound so: UNKNOWN (B4781 (5)).
- The 424 entries of the list's `listenFirst` (by the reasons written in them: 57 held by peak, 41 heard with another word, 31 placed by the second way, and the rest): flagged for Brandon's ear, "not failed, not made again" (Decision B50; B2143: "No third take of any row"). Not mends.
- The manifest's `notShipped` names five: the scene `hand` take 1 (its 23 rows all ship from other takes), `beer.cap` take 2 (the row `beer.cap` has its item in the list), `rocket.launch` take 2 (ships from its third), `tape.load` and F1.17 (both in A).
