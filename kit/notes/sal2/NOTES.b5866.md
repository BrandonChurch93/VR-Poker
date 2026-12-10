# B5866: the counts at the table's own answers; the scratch lay on the joined tip; a form in words (Dec 10, 2026; sal2; written 7:11 AM MT)

No build. Words pushed before each read: 516b7855 (2), 4f70d353 (4; written after (2)'s read and says so).
Counts are (f) bone-ticks under his money / (g) point-ticks inside it, ages 29 to 84 of "take the keys", rough (film), preset night.first.

## RED first: the lay (3), tests run once on 8c675a58 (the keys' eight files on bfa3d3fa)

Command: npx tsc --noEmit; npx vitest run tests/scene.sal.keys-part.test.ts tests/table.keysend.test.ts --project unit (FACES_* set); 7:01:56 to 7:05:56 AM.
- tsc: exit 0.
- tests/scene.sal.keys-part.test.ts: 16 rows, 16 RED, 0 green.
  - (c) "no tick shows the keys moving with no hand at them", 4 rows (nights 3, 7; rough, film): his hold over 30 mm from the drawn keys on 10 of 29 ticks,
    the furthest 41.8 mm (night 3), 38.3 mm (night 7); at the touch 42.7 / 38.6 mm, at the let go 37.8 / 37.4 mm.
    NEW on the lay: on bb5e3602 these rows are not on my list of reds (STATED, my record), and the hold's miss there is 25.2 / 0.2 mm (MEASURED today).
  - (f), (g), 4 rows: night 3: 34 bone-ticks, 770 (2,011) point-ticks; night 7: 30, 665 (1,730). [bb5e3602: 35, 622 (1,827); 31, 576 (1,687)]
  - (h), 4 rows: the elbow's largest step 98.1 mm (night 3), 106.4 mm (night 7), at age 2. [bb5e3602: 186.9, 210.0 at age 3]
  - (i), 4 rows: under the felt on 2 ticks (night 3), 4 ticks (night 7). [bb5e3602, by my probe: 2, 4]
- tests/table.keysend.test.ts: 3 rows, 1 RED, 2 green: (K2) at rest 53,613 against 53,609 (46 ticks against 42; the same 46 against 42 as on bb5e3602).
Cause of the new (c) on the lay: UNKNOWN, not read. What differs under the keys' files there: serve.ts (+147 -20), wrist.ts, man.ts (+312 -59) of the joined line.
On the lay night 3's keys_lost is at tick 101,161 (bb5e3602: 101,517); nights 7, 11, 13 at the same ticks as on bb5e3602.

### What was laid (branch agent/sal2-keys-on-joined-lay, one commit 8c675a5888c601e8617d6b9acb5fde34d10e7dfa on bfa3d3fa; the tip unmoved; named to no one; no offer)

- Whole files as on bb5e3602: src/scenes/sal/built/keys.ts, src/scenes/table/keysend.ts, tests/scene.sal.keys-part.test.ts, tests/table.keysend.test.ts.
- The lines, as on bb5e3602 (the joined line has not changed these files since b9900872): src/scenes/sal/built/handsteps.ts (+8), src/scenes/table/handsteps.ts (+3 -1), src/scenes/table/index.ts (+14 -1).
- src/scenes/sal/built/man.ts, 5 hunks (+44 -1): two laid themselves (the keys' bones and vectors, lines 460-466 of the laid file; the arm's call, lines 2357-2378, where the joined
  line's "serveRig.applyArm(servePlan, () => wristGuard.apply())" stands inside the keys' if/else as on bb5e3602); three by hand:
  1. the imports (line 27 of the laid file): the keys' one import line set above the joined line's four import lines (serve, takeoff, sip, moneyway), which stand as on the joined tip;
  2. the lets before the plan (line 1951): the joined line's "let takeYaw = 0" with its comment kept, then the keys' "let isKeysPlan = false" with its comment;
  3. after the lean is read (line 1987): the joined line's take-off turn (takeYaw) kept first, then the keys' block "if (!servePlan) { keysMoveOf ... }".
- git diff --stat bfa3d3fa 8c675a58: 8 files, +1,101 -3. Nothing else of the table's is changed.

### The four nights as they stand on the lay, rough (KM_MODE=abs KABSN=0 bash away.sh lay; 7:05:57 to 7:07:02 AM)

| night | (f)/(g) on the lay | on bb5e3602 | hold's miss | hold's step | elbow's step | elbow under felt | forearm |
|---|---|---|---|---|---|---|---|
| 7 | 30/664 | 31/575 | 30.9 at age 29 | 19.9 | 106.4 at 2 | 4 | 0 |
| 3 | 34/770 | 35/622 | 35.9 at 29 | 31.2 | 98.1 at 2 | 2 | 0 |
| 11 | 109/3,148 | 97/3,024 | 40.4 at 29 | 56.3 | 413.9 at 12 | 7 | 1 |
| 13 | 0/4 | 0/8 | 32.2 at 58 | 27.1 | 175.5 at 15 | 9 | 0 |
Wrist over its limits: 0 ticks on all four. The landings are the same four places as on bb5e3602.

## (2) The counts at the table's own search's answers (on bb5e3602; KM_MODE=abs ... bash away.sh ab1, 6:57:52 to 6:59:52 AM; KM_MODE=cards ... bash more2.sh c2, 7:00:04 to 7:01:10 AM)

| night | the search's answer | (f)/(g) rough (film) | as it stands | least gap to a card with no owner | hold's miss | elbow under felt | forearm |
|---|---|---|---|---|---|---|---|
| 7 | (-112.8, -361.1) | 0/13 (0/29), ages 62-66 | 31/575 (31/1,686) | 8.2 (card.2) | 0.2 | 4 | 0 |
| 3 | (-112.8, -373.1) | 0/8 (0/26), ages 64-66 | 35/622 (35/1,827) | 8.2 (card.1) | 25.2 | 2 | 0 |
| 13 | (-195.3, -424.3) | 0/9 (0/27), ages 55-59 | 0/8 (0/21) | 91.6 (card.0) | 0.1 | 5 | 0 |
| 11 | (-83.0, -459.1) | 0/14 (0/43), ages 47-52, 62-65 | 97/3,024 (97/7,676) | 8.1 (card.2) | 0.3 | 2 | 0 |
| 11 | (-35.9, -465.7) | 0/0 (0/0) | the same | 8.3 (card.2) | 0.3 | 0 | 0 |
At every answer: 0 ticks nearer than 3 mm to anything from the landing on; hold's step and elbow's step as they stand (no landing changes them); wrist over 0.
Night 13's other ask answered today's place, which is "as it stands". Whether card.0/1/2 is a board card, the deck or a burn: UNKNOWN, not read (a card with no owner).
So at the search's own answers no bone goes under his money on any night, and points are left on four of five (8 to 14 rough, 26 to 43 film); one reads 0 and 0.

## (4) A form in words, proposed, NOT built (the table's to build, on a ruling)

THE FORM: on keys_lost the table lays the keys at its own search's answer for a named place of the keys' own, one for each dealer's seat, in place of
his money's place. Today: freePlaceNear(things, keys, placeOf("money." + dealer), 3 mm). The form: the same call with the keys' own named place;
if the search has no answer for it, today's call. For Sal's seat the place is (-36, -466): 467 mm from the middle (the ring of today's landings on nights
11 and 13), 267 mm from his money's place, on his +x side, where the search today sets the keys 8.3 mm from the card with no owner.
One line in the table's keysend.ts and one named place in the table's layout; nothing in ./keys or man.ts (the hand is told the place the table gives).

THE BARS: the rows as they stand, none moved, none new: (f) 0 and (g) 0 on each night of the test, both tiers; (c) the hold within 30 mm; the steps 60 mm;
the wrist; the elbow over the felt; and the table's own rows of tests/table.keysend.test.ts.

THE FORECAST, MEASURED by sums on the lay 8c675a58 (KM_MODE=cards KM_ABS=P bash more2.sh c3, 7:07:14 to 7:08:22 AM; KM_MODE=abs KABS=P bash away.sh layP, 7:08:32 to 7:10:38 AM):
| night | the search asked for (-35.9, -465.7) | (f)/(g) rough (film) at it | as it stands on the lay | gap to the card with no owner | ticks nearer than 3 mm | hold's miss | hold's step | elbow's step | elbow under felt | forearm |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | answers it, 0.0 off | 0/0 (0/0) | 30/664 (30/1,729) | 8.3 | 0 | 33.5 at 58 | 21.6 | 106.4 | 1 | 0 |
| 3 | answers it, 0.0 off | 0/0 (0/0) | 34/770 (34/2,011) | 8.3 | 0 | 35.9 at 29 | 31.2 | 98.1 | 0 | 0 |
| 11 | answers it, 0.0 off | 0/0 (0/0) | 109/3,148 (109/7,766) | 8.3 | 0 | 40.4 at 29 | 56.3 | 413.9 | 0 | 0 |
| 13 | answers it, 0.0 off | 0/0 (0/0) | 0/4 (0/9) | 8.3 | 0 | 33.5 at 58 | 27.1 | 175.5 | 2 | 0 |
So the forecast for rows (f) and (g): 0 and 0 on four nights of four, both tiers. Night 7's one point-tick at age 5 (the coming in) stays in every set.
WHAT THE FORM DOES NOT MEND, by the same sums: (h) the elbow's step (98.1 to 413.9 mm, ages 2 to 15, before the carry); (i) the elbow under the felt on
nights 7 and 13 (1 and 2 ticks; today 4 and 9); and on the lay (c): the hold's miss is 30.9 to 40.4 mm as it stands there and 33.5 to 40.4 with the form.
Those three rows stay NOT MET with the form.

## What weakens these numbers

- The place was chosen after reads: it is the one of five answers that read 0 and 0 on night 11. It is a read on four nights, not a blind bar; nights not read may differ.
- Four nights, one preset, one dealer (Sal). Other dealers' seats: not read; the place for them is not named.
- By sums: the hand's plan was moved, the table's keys were not; what the table does after the landing (the player's taking them back, the cards dealt past them) is not read.
- The lay's hand-laid man.ts is my lay of three places; the new red (c) on the lay may come of the joined line's files or of my lay: UNKNOWN.
- The lay's tests ran once. (2) stands on bb5e3602 and (4) on the lay: two trees.
- Disk free read 1,765 to 1,929 MB across runs with nothing of mine written between; cause UNKNOWN.

## Disk, MB free before -> after each run

ab1 1,766 -> 1,929; c2 1,929 -> 1,929; the lay (checkout, tsc, tests, nights) 1,929 -> 1,765; c3 1,765 -> 1,765; layP 1,765 -> 1,765.

## Lists by name

- NOT MET by name, unchanged: keys-part rows (f), (g), (h), (i); K2 46 against 42. Found on the lay and named here: (c) red on the lay.
- No bar moved. Nothing built but the scratch lay. Nothing named. Nights 11 and 13 found faults as they stand.
- OWED STILL by me: the row shown twice on my next sheet.
