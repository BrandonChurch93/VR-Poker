# WORDS before one further commit on the second trial's branch (the lead's B6189 (2), (3))

The men's builder, Dec 11, 2026, pushed 5:46 AM MT (holds 0c92ec8f; that push's header said 5:48 AM MT, a time I
wrote and did not take from the clock: my slip, mended in the push of 5:46 AM MT, no other word changed). Paper first: pushed before the commit's code and before any run of it.
Scratch alone. 47016648 stays the named hash; nothing named, offered, laid, moved or sent to the joiner.

## Misses first

- Bar 6 of WORDS.B6170.md is NOT MET by its letter (the red copy was read 31 s after the green row). Recorded by
  the lead (B6189 (1)); nothing is run again for it. In this commit the red is read FIRST.
- The new row's clock of 120 s was decided without the lead (B6189 (2): it stands, for that row alone).
- The bars of WORDS.B6170.md are read on 353e348f. This commit makes a later tip. The ten files are NOT read again
  on it unless the lead says so; what holds the two tips together is bar (b) below and nothing else.

## What the commit is (the lead's words, B6189)

1. "(2) ... Say in its comment that it is a correctness row and that no pace bar leans on it."
   tests/men.walkshare.test.ts: that line in its header and beside the 120 s.
2. "(3) ... the reader may hold memory between calls only if a row proves the same answers with the memory emptied
   before each call over a whole night's askings."
   A NEW FILE tests/men.walkempty.test.ts. One whole night (night.first, seed 2, stepped a tick at a time to the
   game's end; 71,492 ticks on 6604b2ff by the sums' print), nothing reading the heads but the game's own systems.
   The night is run twice in the file: with the reader's memory as it is, and with every store of walks emptied
   before each asking of Vince's and of Donnie's head (`headDrawnAt`, `headDrawnNextAt`). Every answer (p, q, halfM,
   radiusM; each number written exactly, a minus zero by its own mark) of the second night must be the answer of
   the first, asking for asking, and the counts of askings the same. The file also holds that the asking is a real
   one: in the night with memory a kept walk IS taken up (more than 0 times).
   HOW THE MEMORY IS REACHED: the file mocks src/scenes/men/walkkept so that `makeWalkKept` gives the real store and
   notes it; "emptied" is the real store's own `clear()`. No source file gets a door for the test.
   WHAT "MEMORY" IS HERE: the stores of walks (`makeWalkKept`). The two small tables of numbers for keys (`walkIdOf`,
   `walkObjId`) hold no answer and are not emptied; said, so that it is not found later.
   ITS CLOCK: its own, 300 s, said in its comment as a correctness row on which no pace bar leans. Decided without
   the lead, as the 120 s was.
3. "(3) ... The comment is reworded in the same commit to say what is true."
   The comment at `pacedTo` in src/scenes/vince/built/man.ts, src/scenes/donnie/built/man.ts and
   src/scenes/men/headsum.ts ("A drawing keeps no memory ... Nothing is kept when this returns"; in headsum "A face
   keeps no memory") is reworded: the numbers a drawing gives are those of a drawing that keeps nothing; the work is
   kept (the store of walks), and which row holds that for the reader the game calls. The note under it that
   argued with the old line goes into the one comment. The line at the store in headsum.ts names the row.
4. "(3) ... The four fields may stay out of the key on the strength of the new row, which stays in the suite."
   Read by me as the row of 2 above. src/scenes/men/walkkept.ts's header says so in a comment. The key itself is
   NOT changed (B6170 (3)).

## What the commit is not

No line of code in src changes: comments alone in four source files, one test's comments, one new test file.
No pin, mark, tick, seed or clock of a standing row changes; no row is skipped. The drawers' stores (the men's
built/man.ts, which the page draws with) get NO row of their own here: they are held by the scratch sums of the
trial alone (three nights; the five laughs). Named as open, for the lead.

## Bars

(a) tests/men.walkempty: seen RED FIRST on a scratch copy in which the store, in the night with memory, hands back
    a kept walk's turn moved by 1e-9 rad (copy removed after); THEN green in the file as committed.
(b) The JavaScript of the four source files, comments taken off (TypeScript's own `transpileModule`,
    removeComments), is the same byte for byte on 353e348f and on the new tip.
(c) tsc exit 0. tests/men.walkshare still 4 passed.
(d) git diff 353e348f..new names six files and no other: the four source files, tests/men.walkshare.test.ts,
    tests/men.walkempty.test.ts.
A bar NOT MET: said at once, which and by how much; nothing further built.

## Forecast

- The red copy: 40 to 110 s, 1 failed or more. The green file: 40 to 110 s (two whole nights of 71,492 ticks; the
  reader's 40,000 ticks read 21 to 24 s for two nights in men.headcost).
- WHERE IT IS MOST LIKELY WRONG: the night with the memory emptied before each asking may be much slower than the
  night with none at all (I have not measured an emptied store); and the row may read RED IN EARNEST, which is the
  thing it is for. Then I stop and say the first asking that differs.
- Kept walks taken up in the night with memory: more than 1,000 (UNKNOWN; a guess from 13.92 to 4.95 faces a sum).
- Disk: lowest 1,860 MB or over. /dev/shm under 5 MB.
