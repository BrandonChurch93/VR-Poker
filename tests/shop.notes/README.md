# The shop's builder's notes and scratch tools (the lead's B3599, Dec 8, 2026)

Kept here because they existed on one machine alone. Nothing in this folder is run by a test, by tsc or by
package.json (the lead's B2896: the tool stays in tests/ and no script goes into package.json). Nothing here is
applied to the tree.

## Trials, as patches, NOT applied and NOT named to the joiner

Made by `git format-patch -1 --stdout <commit>` from local commits that were never pushed.

- `trial.1.a618769cd.patch.txt`, `trial.2.6bff92885.patch.txt`, `trial.3.42cbe932a.patch.txt`: the cigar trial
  (the lead's B3179 (3), B3204 (3), (4): a hand closed at Sal's mouth as drawn takes hold of his cigar; its known
  gap as a row red by name; a fast hand is both a slap and a hold). A trial by B3204: it stays a trial.
- `trial.4.238014060.patch.txt`: the gap mend (the shop reads where Sal's cigar is drawn, headDrawn.cigar). A trial
  by B3301 (5) until Sal's second names the tip that holds 6b8f37b9.

They were cut on a dry lay over Sal's second's a12e5c7c / e91cbc36 and the shop's files of that hour; they are
not expected to apply to this branch's tip without a hand.

## Rows whose bar was moved by the lead's word

The boombox's hiss is stopped its fade before a gag's last tick (the lead's B3774 (4), Dec 8, 2026: "The boombox's
stop row comes 3 ticks sooner"; the commit b331cfb1; on the gag's take the stop row went from tick 1559 to tick
1556 of 1560). Two older rows of tests/shop.loops.test.ts held the stop row on the last tick; their bar went with
it and their names changed (the lead's B3812 (5): the names go into these notes):

- WAS: "the gag use.boombox.play played for its own length: tape.hiss, still running, gets a stop row under its
  key on the night's last tick, and the shop's hook says its cause: night ended (B3553 (1))".
  IS: "the gag use.boombox.play played for its own length: tape.hiss, still running, gets a stop row under its key
  no more than its fade before the night's last tick, and the shop's hook says its cause: night ended (B3553 (1),
  B3774 (4))".
- WAS: "the gag %s in a take named longer than the gag: %s, stopped on the gag's last tick (cause night ended), is
  asked for again on the next tick under the same key, and is not stopped again while its source runs (B3586
  (1))" (two rows: the boombox's hiss and the flare's burn).
  IS: "the gag %s in a take named longer than the gag: %s, stopped at the gag's end (cause night ended; the hiss
  its fade before the last tick, the flare on it), is asked for again on the first tick past the gag under the
  same key, and is not stopped again while its source runs (B3586 (1), B3774 (4))".

The flare's bar stands as it stood. The row that holds the new tick itself is new with b331cfb1: "the gag
use.boombox.play played for its own length: tape.hiss's stop row and its fade end on the gag's last stepped tick,
the stop row its own fadeTicks sooner than that tick (B3774 (4))".

## Scratch tools

- `takes-vs-gags.py` with `gagsec.ts.txt`: for every gag, whether a committed record of a take of its preset says
  a length or a place past the gag's own length (the lead's B3586 (1)). Run from the repo's root:
  `cp tests/shop.notes/gagsec.ts.txt /tmp/ask/gagsec.ts` (set its import to the tree), `npx tsx /tmp/ask/gagsec.ts >
  /tmp/ask/gagsec.json`, `python3 tests/shop.notes/takes-vs-gags.py`.
- `lay2.py`, `lay-trial2.py`: how the dry lays and the trial above them were laid by cherry-pick (the paths and
  hashes in them are of the machine and the hour they were written on).
- `guards.py`: takes one of the shop's night-over guards out at a time, to see which row holds it.
- `margin-tries.sh.txt`: HEAD_MARGIN_M tried at 0, 0.03, 0.14 and 0.2 against the film rows of
  tests/shop.drawnhead.test.ts, and put back.
