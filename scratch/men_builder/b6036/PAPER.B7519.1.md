# PAPER.B7519.1 — the men's builder, Dec 13, 2026, 12:10:17 AM MT (clock read as this is written), on the lead's B7519 (6)

Scratch paper, by file and by my own prints alone. Zero starts, zero fetches, nothing typed in any words file or under
src. Nothing named, offered, laid or joined; nothing called MET. MEASURED = read by me by file or from my own prints;
STATED = someone says so; UNKNOWN and NOT READ are said by name. Headset: UNKNOWN by name; the emulator is not a headset.

## Misses first

- C46 (B7519 (6)(c)): RUN.B7512.2's table says Donnie's lines are 491 on each tree. They are 624 (133 by count, lines
  G 5, H 1, L 9, P 4, made clips 252, GH 3, GS 84, TP 133); I left the 133 table's-point lines out of the sum. The 0
  that differ and the totals 1,424 and 1,430 stand. The next correction is C47.
- Guard: B7519 calls my last mail "of 12:03 AM"; its head says 12:04 AM (the push before it read 12:03:24 AM). No hash,
  count or name else differs from my paper.
- One file was written outside the tree for the read of (b): a copy of 186b70d5's reach.ts by git show, under
  /dev/shm/men_builder-b6106/b7272/ (reach.186b.ts.txt). It is in no tree and is not pushed.

## (6)(a) The added lines: what would be typed in my words file, by name (NOT TYPED)

The words file is zz_men.b7473.test.ts.txt, blob eba1652b, 364 lines. A new blob would come of it; no line of what it
prints today would change.

1. The helper nearTo (words l.326 to l.333, after the night) moved up beside gap and flat (l.160, l.161), so the
   night's own loop can use it. The same lines, another place.
2. Vince: in the loop over his stacks (`mine`, l.241; the VS print at l.266 to l.272), one new line on EVERY count
   from 68,312 for each of his stacks that is not lying on a pile, not only where it changes: the stack's name, place,
   spot, whether it is on its way, its distance from the nearest pad point (whole and flat) and from the pads' middle.
   The read of that tick already holds the pad points (`r.pts`). About 4 lines typed.
3. Donnie: the same in his branch of the loop (l.213 to l.222), where today only a count of his stacks is printed
   (`his`, l.221: stacks, waiting, on the way). Needs a list of his own stacks as Vince's `mine` is made (owner Donnie
   or the name stack.Donnie.), a map of what each was on the tick before (as `was`, l.165), a line like VS for each
   change of spot or place from 38,868, and the by-count line of 2. About 12 lines typed.
4. For both men, on the counts where the touch step is drawn (Vince 40 to 43 and 84 to 87; Donnie 60 to 63): one line
   that says where each stack of the payment is then (spot, place, nearest pad point). About 4 lines typed.
5. The file's head comment, two lines. The title of the row stays.

In all about 25 lines typed and 8 moved; one new blob; pushed with its forecast before any check.

What ONE start would cost (named, not started):

- Before it: the check of the words alone, bound 5 s (MEASURED for the last blob: 1.0217 s). Not counted as the start.
- The start: run.sh 83.75 <print> npx vitest run tests/zz_men.<name>.test.ts, one process tree, the throwaway copy
  removed at once. Low 42 s, high 67 s, bound 83.75 s. MEASURED on the same walk: 48.72, 51.69, 50.699 s on de06a74e,
  51.734 s on c1b279ea. The new lines read what the loop already holds; I forecast under 1 s of them.
- MB: root lowest 1,700 MB or more (now 1,723); memory lowest 6,200 MB or more; the print about 0.7 MB in /dev/shm
  (the last, holdstep.b7503.txt, is 613,469 bytes by stat).
- Reds: none forecast.
- One start reads ONE tree. On de06a74e it reads today's way (the stacks from the table's point). On c1b279ea it reads
  the first table's trial, and needs the detached checkout and the checkout back again, with the lead's word. Both
  trees are two starts.
- What it would then read that no print of mine reads now: Donnie's own stacks (where they lie and leave from, by my
  print and not only STATED); the night's own stack of each man against the nearest pad point on every count; where
  the stacks are when the touch step is drawn.
- What it would still not read: the nearest pad point at the giver's touch by tick for a stack made by hand; a payment
  that is not out when the touch step is drawn (on this night both men's stacks leave in the top up); seeds 2 and 3;
  film; a headset.

## (6)(b) Would the rise (186b70d5) and his 10 lines (c1b279ea) touch one another on one tree?

By file and line (MEASURED by git, both over 0743e0b4):

- The rise is src/scenes/men/reach.ts alone, 29 lines in and 1 out: l.788 to l.789 (the push that comes in from a
  step of the top up begins from the risen wrist), l.949 to l.974 (RISES, risenInTopUp, risenAsPosed), l.1008 (a clip
  with no track answers risenInTopUp).
- His trial is src/scenes/table/money.ts alone, 10 lines in, in pushToPot (l.155 to l.164 of his file).
- No file and no line is shared. Laid on one tree neither diff meets the other's lines. No join was made or tried.

By what each reads and writes (MEASURED by file):

- The rise reads the pad points of the right hand as posed and the table's top under each (`padsShort`, l.934 to
  l.948; `topUnder`: the felt's height inside the felt's ring, the rail's top over the rail, nothing beyond the
  edge). It reads no thing of the table's list and no stamp. In the top up it runs at l.1008, before the reach looks
  at any stack (the top up's clip has no track).
- His 10 lines move a stack: laid on pile 0, then its way and its stamp begin there. In my print the stack's data
  read pathFly 0 and pathSlide 37 with fromY 0.743 on his tree, against pathFly 14, pathSlide 17 and fromY 0.940.
- The men's lines that read a stack's stamp are `onMove` in reach.ts (l.708 to l.734: the seat, the kind, the
  action's tick, the stack's top and where it is from) and `onMove` in latestep.ts (l.117 to l.129). The rise changes
  neither and calls neither.
- So the two meet in no line. They can meet in one place by behaviour: the push's first tick, where `onMove` takes a
  stamp that has no action's tick yet (reach.ts l.724, the first tick's clause) and so reads where the stack is from,
  and where the rise adds `padsShort()` to the wrist the push comes in from (l.789).

What my two prints say of that place (MEASURED):

- Vince's push, counts 24 to 108, is the same 85 lines byte for byte on de06a74e (rise, not his lines) and on
  c1b279ea (his lines, no rise), count 24 with them.
- His top up on counts 16 to 23 (steps 4 and 5) is the same on both: pads' low over the felt 6.7 mm and 22.1 mm. So
  on this night nothing is risen on the step the push comes in from, and the rise adds nothing at l.789.
- By that, on this night his 10 lines alone move no line of Vince's hand in the push, and the rise alone moves
  counts 0 to 15 of the top up. That is a reading of two prints, not a start with both on one tree.

Forecast for the pads' low over the felt with both on one tree (paper only; no start named by it):

| Step | Counts | de06a74e (rise) | c1b279ea (no rise) | Forecast, both |
|---|---|---|---|---|
| 0 | 0 to 3 | 8.1 mm | 8.1 mm | 8.1 mm |
| 1 | 4 to 7 | 7.3 mm | −2.9 mm | 7.3 mm |
| 2 | 8 to 11 | 13.0 mm | −8.0 mm | 13.0 mm |
| 3 | 12 to 15 | 13.0 mm | −4.8 mm | 13.0 mm |

- Ground: the rise reads no stack, so it rises by the same amount wherever the stack lies. A miss if any of the four
  reads otherwise by 0.1 mm or more.
- With both, I forecast the stack as on c1b279ea (from 3.5 mm flat of pile 0 on count 0, at the felt's height, still
  at the pot on count 38) and Vince's push lines as they are.
- NOT READ, and the weak place of this forecast: the nearest pad point to the stack on counts 0 to 3 on his tree. The
  stack lies 124.2 mm from the pads' middle on count 0 and goes away from the hand; whether a pad point passes within
  30 mm of it is not in any print. The added lines of (a) would read it.
- A push that comes in over a risen step (1, 2 or 3) with a stack laid on the pile is on no night I hold; NOT READ.

## NOT DONE by name

Any start; any fetch; any line typed in a words file or under src; a join of the two brothers; a test of record; a word
to another builder; which rows of record would move by his 10 lines; the lines of 796aa9b7.

STANDING: de06a74e closed and scratch; c1b279ea is the first table's scratch and is called nothing by me; 47016648
stays the named hash; T5, T7 and the rail on the held payments stay NOT MET by name; the words of
tests/men.test.ts 418 stay; nothing MET.
