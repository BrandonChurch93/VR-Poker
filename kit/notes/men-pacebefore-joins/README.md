# paceBeforeOf's value, Donnie joined stepped and joined smooth (the lead's B4486 (2), a print, no change)

Written Tue Dec  8 22:25:27 MST 2026. No file of the game or of a test is changed. The probe (probe.test.ts.txt) and its scratch-only
hook (hook.diff.txt, two lines that only push what the code already holds) are not committed as code.

The lead's B4486 (2): "paceBeforeOf (src/scenes/donnie/built/man.ts line 390) ... One print: that value on the step
before, joined stepped and joined smooth, at seed 3 tick 61708 and two other ticks of your choosing."

HOW READ (MEASURED 10:23:14-10:23:44 PM MT Dec 8, 1 passed, 25.73 s): Node, rough, the night night.first at seed 3
as it plays (capture, autoplay), ticks 60,000 to 64,000, every tick drawn by two joins of Donnie on the same world:
joinDonnie with stepped true and with stepped false, his rough body and rough head from disk. The tree is a local
merge of cf314303 with agent/whole-game-upper as fetched 9:11 PM (cacd6ae6), never pushed; on it paceBeforeOf is
the closure at line 392 of src/scenes/donnie/built/man.ts (blob b4dc1951). Read: what paceBeforeOf answers
(before_rad), the tick it reads the look on (look_tick), the pose it reads it on (from), the pace the drawing
then has, and the look's turn of his shoulders as drawn (yaw_drawn_rad). All rows: joins.seed3.60000-64000.tsv;
the three ticks with their neighbours: three.tsv.

MEASURED:
- Tick 61,708 (his action "drum the rail" since 61,688, drawn on idle-at-the-table.1 step 5): paceBeforeOf answers 0.000000 rad joined
  stepped and 0.000000 joined smooth (read on tick 61,687, on idle-at-the-table.1 step 0); the pace's band
  0.026180 in both; the turn drawn 0.000000 in both. The two joins do not differ on this tick in this harness.
- Tick 60,560 (my choosing: the first tick where the two differ; he begins to drum the rail on it): 0.000000
  joined stepped, 0.021697 joined smooth (both read on tick 60,559). On tick 60,559 itself the two joins DREW his
  shoulders' turn at 0.000000 (stepped) and 0.021697 (smooth). So in each join paceBeforeOf answers what that join
  drew on the step before; the difference is already in what was drawn there, not made by paceBeforeOf. The turn
  drawn on 60,560: 0.004363 (stepped) and 0.026060 (smooth), each its own "before" plus the band's 0.004363.
- Tick 60,628 (my choosing: the first tick of the next action): 0.098398 in both joins; the turn drawn on the
  tick before, 60,627, is 0.098398 in both. The two joins have met again by then.
- Over the 4,001 ticks: paceBeforeOf's outer call ran on 2,577 ticks in both joins; its value differs between the
  joins on 68 of them, ticks 60,560 to 60,627 (one run of "drum the rail"), always 0.000000 against 0.021697.

NOT FOUND HERE: the holds' builder's 0.045881 against 0.025648 at seed 3 tick 61,708. UNKNOWN: his tree, tier and
harness (the page or Node; the night at seed 3 differs between trees, the sound's D2.r02 moves it). UNKNOWN also,
not isolated: which line makes the smooth join draw 0.021697 on tick 60,559 where the stepped join draws 0.

## CORRECTION, written Tue Dec  8 22:54:16 MST 2026

One sentence above is WRONG and is taken back: "On tick 60,559 itself the two joins DREW his shoulders' turn at
0.000000 (stepped) and 0.021697 (smooth). So in each join paceBeforeOf answers what that join drew on the step
before". The probe's hook reads face.shoulders.yaw right after `let face = o.face ?? faceOf(tick, offs, pace)`,
BEFORE the body's whole-step hold a few lines below it (src/scenes/donnie/built/man.ts, the block under
"the body's reads of the face ... are taken at the body's whole step whether the face is stepped or smooth").
The column yaw_drawn_rad of the tables is therefore the face's turn BEFORE that hold; on a tick between two body
steps it is not what the smooth join drew. Found by the holds' builder (his mail of 10:51 PM MT Dec 8), who reads
both sides of the hold: tick 60,559 smooth, before the hold 0.021697, drawn 0.000000.

WHAT STANDS, MEASURED:
- The values paceBeforeOf answers (before_rad), on every tick of the tables: unchanged.
- What the holds' builder's two numbers were, found 10:46:34-10:48:53 PM MT Dec 8 on his tree 93d17924 alone
  (Node, rough, seed 3, every tick drawn; also every 4th tick): THE LIST READ parts the two nights. With
  readTheList() tick 61,708 is "drum the rail" since 61,688 (0.000000 in both joins); without it, it is his
  night (sip since 61,704, lookSince 61,672) and the face drawAt returns reads shoulders 0.045888 (in steps) and
  0.025648 (smooth), head -0.105232 and -0.087397: his numbers. paceBeforeOf's outer call there, ticks 61,704 to
  61,715: 0.059713 in steps, 0.037225 smooth.
- On tick 61,703 the face drawAt RETURNS reads shoulders 0.059713 in BOTH joins (my own print line, read again
  after his mail). So joined smooth, paceBeforeOf (the read `faceOf(lookTickBefore(st), ...)`, line 422 at
  93d17924) answers the eased turn of a tick between two body steps, 0.037225, which was NOT drawn; joined in
  steps it answers what was drawn. The same on the list-read night: 60,559 smooth, read 0.021697, drawn 0.000000.
STATED by the holds' builder, not run by me: with that one read taken at the body's last whole step when the
join is smooth, the two joins differ on 0 of 4,001 ticks on both nights. No change is made; the ruling is the
lead's. Files of the second read: second/ (probe, hook, the table of the night without the list read).
