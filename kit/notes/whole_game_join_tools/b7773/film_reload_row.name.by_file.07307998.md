# B7773 (7): the film reload row: what it measures, against what bar, and a name NOT TYPED that stays true

Clock read 9:25:37 AM MT, Dec 14. Root free 1,701 MB. By the joiner. On paper only: nothing started; no line
typed under src, tests, tools or config; no bar moved; no row or mark added.

Tree read: `/home/user/workspace/VR-Poker` at 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0 lines.
File: tests/page.b3635-reload.test.ts, 629 lines (`wc -l`, 1 file). Line numbers MEASURED by me. The reader's
prints are STATED by him and stand in my notes as STATED.

## The row

l.378, its whole name:

> film: the reload of a seated page is committed within 5 s (red by name on the builder's machine under software
> drawing, over 60 s in every read; passes on a Tesla T4 card in every read drawn by the card; other cards
> UNKNOWN; the reads are in the head)

l.379: `expect(await read("film")).toBeLessThanOrEqual(BAR_S);` Its own limit 600_000 (l.380).

## What it measures (MEASURED, `read`, l.340-368)

1. A new context, 1280x720; `t0`; `page.goto(/?tier=film&seed=7&sw=0, waitUntil "commit")`, limit 120 s.
2. Waits until `#sit` is there, not disabled and not aria-busy (limit 180 s, asked every 100 ms): "Sit offered".
3. Clicks `#sit` from inside the page; waits for `vrPoker.seated()` (limit 60 s).
4. Waits 2,000 ms (`SEATED_FOR_MS`, l.281).
5. One ask of the page for the drawer's name (`vrPoker.info().renderer`). No limit of its own. The head says
   of this ask (l.254-256): on film it "waited 64.97 s", made before the row's clock starts.
6. `t1 = Date.now()`; `page.reload({ waitUntil: "commit", timeout: 300_000 })`; `commit = (Date.now() - t1) / 1000`.
7. Prints "Sit offered … s after the address; reload of the seated page committed after … s (bar 5 s); drawn by: …"
   with two decimals, and returns `commit` unrounded (so the error prints three decimals, e.g. 65.136).

So the row's number is: the seconds on the test's own clock from the reload being asked to playwright's word
that the navigation was committed (the browser took the new document), on a film page seated 2 s and then asked
once for its drawer's name. It is not a frame time, not the time to Sit, and not the new page's load.

## Against what bar

`BAR_S = 5` (l.280): the number must be 5 s or less. The bar is the head's, written Dec 8, 6:37 AM MT, "it does
not move afterwards" (l.4-6). The same bar and the same `read` serve the rough row (l.620-622).

## Why the name is no longer true

The clause "over 60 s in every read" is a number of reads in a name.

- STATED by the third reader, on 07307998, in my notes: film red print 59.82 (turn 47), 59.37 (turn 122),
  58.31 (turn 123). `rg -o 'film red (print )?[0-9]+\.[0-9]+'` over kit/notes/whole_game_join.dec13.md and
  .dec14.md (2 files): 100 distinct values, least 58.31, most 68.07, 3 under 60. B7773 (7) names two of the
  three (59.37 and 58.31); my paper holds the third, 59.82 (dec13 notes, l.37).
- MEASURED by me on this hash, Dec 12: 61.177 (one read).
- The head itself: l.116 "film reads 60.94 to 68.92 s in thirteen reads, over 60 s in every one" is true of
  the thirteen reads it lists (l.86-115) and of no read after them. l.247: "by the row's steps the commit came
  after 59.84 s" (a script outside the file). l.27 and l.32: "film 58.56 to 63.03 s". l.257: "about one film
  frame (over 60 s)".
- The head's own rule, l.80-84 (B4014 (1)): "THE TITLES CARRY NO READ'S NUMBER FROM HERE … a number in a title
  is out of date with the next read." "over 60 s" is such a number.

What stays true in every reading I hold or that is STATED to me: the row is red on software drawing in every
read (the reader's 166 of 166 on this hash at 9:13 AM, STATED; my one read; the head's thirteen).

## A name NOT TYPED that stays true

> film: the reload of a seated page is committed within 5 s (red by name on the builder's machine under software
> drawing, in every read, by about one film frame's drawing; passes on a Tesla T4 card in every read drawn by
> the card; other cards UNKNOWN; the reads are in the head)

- It carries no number of a read; the only number left is the bar's 5 s.
- "in every read": true so far. One green read on software would make it false; it then goes to "red by turns".
- "by about one film frame's drawing" is the head's own finding (l.34-35, l.168-170 "the wait is the frame in
  work at the time of the ask, seated or not", l.257), STATED by the head's writer, not read by me. If that is
  not wanted in a name, the clause can end at "in every read".
- I choose no value and move no bar: none is in it.

## What a new name would touch (not done, said so that it is not a surprise)

- The row is matched BY NAME in my list papers (kit/notes/whole_game_join_tools/red_rows.07307998.print.txt and
  red_rows.0743e0b4.print.txt) and in the reader's. A new name is a new string: the count 33 against 36 would be
  read against it again, by its owner's word and the lead's.
- The head's l.116 and l.257 say "over 60 s" too. l.116 is true of its thirteen reads; l.257 is not true of
  58.31. Both are the row file's owner's lines, not mine.
- The name is a line under tests: not mine to type (B7773, not granted).

## Beside, MEASURED, not asked

- This file's afterAll (l.336-338) closes by `browser?.close()` (l.333), not by `closeBrowser`; no bound of its
  own. The last case closes inside its own body (B4241 (1), l.323-328). No fall of this hook is STATED on this hash.
