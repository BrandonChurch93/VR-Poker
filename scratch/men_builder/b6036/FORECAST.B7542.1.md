# FORECAST.B7542.1 — the men's builder, Dec 13, 2026, 12:48:19 AM MT (clock read as this is written), on the lead's B7542 (5)

Scratch paper, pushed before the check of the words and before the ONE start granted by B7542 (5), on de06a74e alone.
Nothing named, offered, laid or joined; nothing called MET; a read on scratch calls nothing MET. Headset: UNKNOWN by
name; the emulator is not a headset. No correction is owed in this paper; the next correction is C48.

GUARD: nothing in B7542 differs from my paper.

## Said first: the count of lines typed

My paper said "about 30 lines typed and one import more". Typed: 34 lines, the import among them (MEASURED by diff
against blob f99c8ba0: 34 in, 0 out). The content is as the paper words it; nothing more is printed than it names
but one small line a count (DH: how many of his stacks are hidden, drawn on a move, drawn at rest). I hold that this
is the paper's start and go on; if the lead reads 34 as not "about 30", that is mine to hear.

## The words (MEASURED by diff)

- zz_men.b7542.test.ts.txt, blob 17df7a3f220e16bd5e32344798cb60125ce36516, 423 lines, pushed beside this paper.
- The 34: 1 of head comment; 1 import (drawnOnMove from src/scenes/table/onmove: the table's file, read by the
  throwaway copy, not touched); 28 for one helper, drawnOf, with its comment and its maps; 1 call for Donnie and 1
  for Vince, each after the call of B7527's helper; 2 for the closing lines. No line under src. No old line changed.
- What the new lines do on every count, for each stack of his (the same lists as B7527): ask drawnOnMove(world,
  stack, tick), as src/scenes/table/draw.ts l.1960 asks it. Hidden: counted, no more. Else the drawn place and turn
  are drawnOnMove's, or the world's where it answers null (draw.ts l.1964, l.1965). Every pad point is set in the
  drawn stack's own frame (by the turn's reverse) against the rough mesh's own min and max, typed from
  PAPER.B7537.1 (i): x −67.5 to +67.1, y −3.0 to +3.35, z −31.75 to +31.75 mm.
- Lines of the print:
  - B7542 DR, for a stack on a move (drawnOnMove answers, or the world has it waiting or on a path) or with skin
    inside: its kind (a payment's; a top up's on its way; one at rest on a pile), drawn part and place or "drawn as the
    world has it", its turn, the world's place, the distance between the two, how many pad points are inside, the
    deepest and its bone's name, and the least distance of a pad point outside to the stack's face.
  - B7542 DH, one a count: hidden, drawn on a move, drawn at rest.
  - B7542 DC, two for each man after the night: the counts with skin inside a DRAWN stack by kind of stack; the counts
    on which a stack is hidden by kind.
- A limit said before the start: the table is not drawn in this test, so until now nothing asked the table's
  drawnOnMove on this walk; the game asks it on every frame. It asks the men's giver and namer (reach.ts l.1128 to
  l.1148, which keeps a small map of its own). I forecast that the men's own lines do not move by it.

## The start, as B7542 (5) grants it

1. Root and memory said (1,700 MB and 6,200 MB or more before it; stop under 1,600 MB). Now: root 1722 MB, memory
   6943 MB. git status 0 lines; checkout de06a74e. pgrep read first: nothing else of mine running.
2. The check of the words alone, bound 5 s: esbuild's parse of the blob from stdin as ts, nothing written. If it is
   not exit 0, I stop and mail; no start.
3. The words copied to tests/zz_men.b7542.test.ts; ONE start: run.sh 83.75 holdstep.b7542.txt npx vitest run
   tests/zz_men.b7542.test.ts (runner blob bdd6acac); the copy removed at once; git status 0 lines after. No retry.

## Forecast

- Time: low 42 s, high 67 s, bound 83.75 s. MB: root lowest 1,700 MB or more; memory lowest 6,200 MB or more; the
  print 2.0 to 3.0 MB in /dev/shm (my own sum: 2.6 to 2.9).
- Reds: none; 1 of 1 green; exit 0; the night's ticks stand. No new line prints NOT READ.
- The old lines: the 1,424 lines of B7409 to B7473 and the 3,054 lines of B7527 are the same text in the same order
  as in holdstep.b7527.txt.
- Line counts: DH 149 and 133; DC 4; DR Vince 1,250 to 1,450 and Donnie 1,350 to 1,550 (sums from my print: stacks
  waiting 656 and 784 by count, on a path 551 and 464, the payments on their way about 32 and 147, and those with skin
  inside).
- How the stacks are drawn (by file, never read by a start; the weak part of this forecast):
  - A top up's stack: the giver answers null for it (my print), the namer answers null for a kind that is no push,
    and its stamp is written on the tick it is made, so it is not late and does not go alone: drawnOnMove answers
    null and it is DRAWN AS THE WORLD HAS IT on every count but those where its stamp still waits for his action.
    So: waiting at the table's point, then on the world's path to its pile; drawn from the world's place 0.0 mm.
  - A payment's stack: the same road (the giver answers null for a push kind with the top up as its action): drawn
    as the world has it from its first count, or hidden for a count or two first.
- Hidden: a top up's stack, and a payment's, on counts 0 to 3 at most, or on no count. Both men.
- Skin inside a DRAWN stack, Vince (counts from 68,312):
  - a payment's: on no count;
  - a top up's on its way: on counts 44, 49, 50 and 51 and perhaps more, all inside 36 to 55 and 78 to 99;
  - one at rest on a pile: on counts 84 to 91 and 128 to 131 and perhaps more, all inside 40 to 55, 76 to 99 and
    124 to 131.
- Skin inside a DRAWN stack, Donnie (counts from 38,868):
  - a payment's: on no count;
  - a top up's on its way: on counts 56 to 63 and perhaps more, all inside 52 to 91;
  - one at rest on a pile: on counts 64 to 67 and 80 to 87 and perhaps more, all inside 56 to 91.
- The deepest a pad point lies inside a drawn stack: 3.0 mm or less (it cannot be deeper than half the stack's
  height by more than the band).

## Which print makes this forecast fall

1. A DR line of a top up's stack that says "drawn stands", "rides", "goes" or "landed" on a count after 3, or a
   "drawn from the world's place" over 0.0 mm: then the top up's stacks are drawn by another road than I read, and
   my counts above are not a forecast of the draw. Said first, with the print's own counts.
2. A stack hidden on a count after 3.
3. Skin inside a drawn payment's stack on any count.
4. A sure count of the world's place (Vince 44, 49; Donnie 63) missing from the closing line, or a count outside the
   ranges above in it.
5. The worse side, where I stop and mail first: exit other than 0; a red; the bound; root or memory under its
   floor; an old line changed (then the asking itself moved the men, and nothing of the print is taken); the night's
   ticks moved; a NOT READ line.

## What this print still does NOT read

Film; a headset; seeds 2 and 3; the first table's tree. And: the table's own draw in a browser (this asks the same
drawnOnMove with the same giver and namer, but draws no table); the stack's mesh beyond its own min and max.
