# B7781 (4): the rough reload row: what it measures, its bar, its name against the reader's reds, and what stays true

Clock read 9:35:21 AM MT, Dec 14. Root free 1,701 MB. By the joiner. On paper only: nothing started; no line
typed under src, tests, tools or config; no bar moved; no row renamed; no row or mark added.

Tree read: `/home/user/workspace/VR-Poker` at 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0 lines.
File: tests/page.b3635-reload.test.ts, 629 lines (`wc -l`, 1 file). Line numbers MEASURED by me. The reader's
prints are STATED by him and stand in my notes as STATED.

Guard, one difference: B7781 (4) names seven reds (turns 56, 63, 64, 90, 154, 156, 161). The reader's mail of
9:31 AM, after B7781 was written, adds an eighth: turn 166, print 5.116. My paper holds eight.

## The row

l.620, its whole name:

> rough: the reload of a seated page is committed within 5 s (at the bar on the builder's machine under software
> drawing, reads on both sides of 5 s; passes on a Tesla T4 card in every read drawn by the card; other cards
> UNKNOWN; the reads are in the head)

l.621-627: `try { expect(await read("rough")).toBeLessThanOrEqual(BAR_S); } finally { await closeAll(); }`.
Its own limit 600_000 (l.628). It is the file's last row: after the stamp row (l.372), film (l.378),
B4478 (2) (l.467) and B4561 (2) (l.613), in the one browser the file launched in its beforeAll.

## What it measures (MEASURED, `read`, l.340-368; the same function as the film row, with tier rough)

1. A new context, 1280x720; `page.goto(/?tier=rough&seed=7&sw=0, waitUntil "commit")`, limit 120 s.
2. Waits until `#sit` is offered (limit 180 s, asked every 100 ms).
3. Clicks `#sit` from inside the page; waits for `vrPoker.seated()` (limit 60 s).
4. Waits 2,000 ms (`SEATED_FOR_MS`, l.281).
5. One ask of the page for its drawer's name, no limit of its own, before the clock starts.
6. `t1`; `page.reload({ waitUntil: "commit", timeout: 300_000 })`; `commit = (Date.now() - t1) / 1000`.
7. Prints the row's line with two decimals; returns `commit` unrounded.
8. In the row's `finally`: the browser and the server are closed inside the row (B4241 (1), l.323-328). The
   number is taken before that; the row's own length holds the close.

So the row's number is: the seconds on the test's own clock from the reload being asked to the navigation's
commit, on a rough page seated 2 s and then asked once for its drawer's name. It is one reading a turn.

A thing of the print, MEASURED by file: the row's line shows two decimals and the expect judges the unrounded
number. Turn 56's line reads "committed after 5.00 s (bar 5 s)" and the row is red at 5.004 (STATED by the
reader). The line and the verdict can so read apart by under 0.005 s. No bar is moved for it (B4783 (8)).

## Its bar

`BAR_S = 5` (l.280), `toBeLessThanOrEqual` (l.622): the number must be 5 s or less. The head's bar of Dec 8,
6:37 AM MT, "it does not move afterwards" (l.4-6). The same bar as the film row's.

## Its name against the reader's reds

STATED by the third reader, on 07307998, each read alone in its turn:

| turn | print | over the bar by | his line's clock |
| --- | --- | --- | --- |
| 56 | 5.004 | 0.004 | 6:10 AM Dec 13 |
| 63 | 5.041 | 0.041 | 7:57 AM Dec 13 |
| 64 | 5.215 | 0.215 | 8:13 AM Dec 13 |
| 90 | 5.188 | 0.188 | 2:44 PM Dec 13 |
| 154 | 5.2 | 0.2 | 6:23 AM Dec 14 |
| 156 | 5.298 | 0.298 | 6:54 AM Dec 14 |
| 161 | 5.011 | 0.011 | 8:12 AM Dec 14 |
| 166 | 5.116 | 0.116 | 9:31 AM Dec 14 |

STATED by him at 9:31 AM: rough 167 readings on this hash (the whole's reading counted in) = 159 green, 8 red.
In my notes (`rg -o 'rough green [0-9]+\.[0-9]+( and [0-9]+\.[0-9]+)?'` over kit/notes/whole_game_join.dec13.md
and .dec14.md, 2 files: 101 matches, 125 numbers): green prints 4.11 to 4.99, the middle one 4.66; 7 of the
125 at 4.90 or over; none under 4.00. Not every green print of his is in my notes (125 of 159).
MEASURED by me on this hash, Dec 12: 4.79, green (one read).

The name's two clauses, each against these:

- "reads on both sides of 5 s": TRUE. 159 under, 8 over (STATED).
- "at the bar": TRUE of every print I hold: 4.11 to 5.298, the reds over by 0.004 to 0.298.
- The name carries no number of a read; the only number in it is the bar's 5 s. The head's rule for titles
  (l.80-84, B4014 (1)) is kept by it.

So, unlike the film row's, this name is not made untrue by any reading held. I write no name NOT TYPED for
it: none is needed by these readings.

Where the head's own words on rough are and are not still true (the head is the row file's owner's, not mine):

- l.116: "rough reads 3.57 to 5.95 s in seventeen, on both sides of 5 s": true of the seventeen it lists
  (l.86-115). By my count of those seventeen prints, 6 are over 5 s (5.17, 5.05, 5.14, 5.95, 5.17, 5.03). On
  this hash it is 8 of 167. Why the share differs: UNKNOWN (another tree, another day; not read by me).
- l.36-38: "ROUGH ON THIS MACHINE SITS AT THE BAR … why the two reads differ is UNKNOWN": stands.
- l.258-259: "the rough row one rough frame (about 3.5 s) and what the page's thread is standing in when it is
  asked: 4.42, 4.90, 4.51 and 5.56 s that night, on both sides of the bar": STATED by the head, not read by me;
  nothing held speaks against it.

## What stays true in every reading

- The number sits within about a third of a second over the bar or under a second beneath it: every print held
  on this hash is between 4.11 and 5.298 (STATED), mine 4.79 (MEASURED).
- It is red by turns: on both sides of 5 s, by one machine, one tree, one built folder, nothing beside
  (STATED). It is a class of its own (B5973 (2)); it is never called MET, and one green read does not make it so.
- It is on my list by name, not inside the 33 by value: kit/notes/whole_game_join_tools/red_rows.0743e0b4.print.txt,
  line 104. The count stays 33 against 36.
- B6322 stands: the reload rows stay red by name; no bar moves; no mend of the page is opened on them.

## What is not shown

- Why a turn is over and the next under: UNKNOWN.
- STATED by the reader: 7 of the 8 reds stand between about 6:00 and 10:00 AM (Dec 13: turns 56, 63, 64;
  Dec 14: turns 154, 156, 161, 166), hours in which his reload file as a whole also reads slow (about 500 to
  519 s against 476 to 489 in the night), nothing of his beside. The eighth, turn 90, stands at 2:44 PM. What
  slows those hours: UNKNOWN. Whether the hour is the cause: not shown; a count, not a cause.
- Whether the row would read the same alone, without the film row before it in the same browser: the head
  lists three reads "rough alone" on Dec 8 (4.60, 5.05, 5.14; l.93-94), on both sides too. On this hash: NOT READ.
