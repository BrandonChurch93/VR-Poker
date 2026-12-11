# hands.resilience and hands.fuzz read to the end. READ BY FILE, 06:50 MT Dec 11
Forecast pushed first (06:50). At ad2d9f1e, by file; no test run. BY FILE is not MEASURED.

## Misses first
- Forecast line 2 FELL as I wrote it: the fuzz file's tracked hand is not shut for several ticks running by
  design. Its pinch is drawn anew each tick (lines 262 to 265: shut on every third tick or by a draw under 0.45,
  then 0.75 to 1.0; else 0 to 0.35) at a place drawn anew each tick. Whether its held ticks (bar: over 0, line
  436 on) are a tracked hand's or another of its four sources': still UNKNOWN by file; a run would say.
- Lines 1 and 3 held.

## What stands
- resilience: 0 bars on a hold taken or let go by a pinch of joints. Its calls: line 300 (good joints under bad
  ticks), 409 to 424 (the reader on lost, short and bad joints), 452 (the inputs after recovery equal the clean
  ones), 501 (jumps and a knock). A hold-over at the let-go does not meet it BY FILE.
- fuzz: line 428, let go on the tick the tracking is lost (kept by every form on the page). The hand jumps to a
  drawn place each tick, so it goes over 0.4 m/s or is read as a jump: under the form now put first it lets go on
  the tick as today BY FILE. Its bar on held ticks is a floor (over 0).
- The table of HOLD_OVER_FILES_READ.md then reads: met by a hold-over at the let-go, 8 files; fuzz by its floor
  and line 428 alone; not met, hold-source, clearance-and-parity, resilience.
