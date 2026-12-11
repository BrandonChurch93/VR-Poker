# Which lines let go and take on one tick's reading. READ BY FILE, 06:25 MT Dec 11. No run. Nothing mended.

File: src/hands/system.ts and src/hands/sources/tracked.ts at the standing ad2d9f1e. BY FILE is not MEASURED.
Forecast (pushed 06:24, 8621777d): all four lines HELD by file.

1. The source's numbers come in bare. system.ts line 337 `const inPinch = clamp01(input.pinch)` and 338 to 344 the
   five curls the same way: no mean, no count, no last value. sources/tracked.ts: 0 lines that smooth
   (trackedHand keeps `last` only for a tick with no joints).
2. THE LET-GO IS ONE TICK. Line 417: a held thing is let go on the tick
   `input.holds === undefined && isOpen({ pinch: inPinch, curl: inCurl })`; isOpen (line 170) is pinch <= 0.4 AND
   the last three fingers' curl <= 0.45. Line 420 `releaseHold` then clears the hold, the grip and the grip's blend
   (lines 280 to 287) on that tick. This is (TF1) and the drop of (TF3): one tick's reading with both under.
3. THE TAKE IS ONE TICK. Line 401 `closed = isClosed(...)` (pinch >= 0.7 OR curl >= 0.7); line 402 sets closedAt
   on the tick the hand reads closed having not read closed the tick before (656 `m.wasClosed = closed`); line 422
   takes for closeWindowSeconds 0.25 s after it. So an open hand whose pinch reads 0.7 or over on ONE tick has
   closed, by these lines, and takes what lies in reach: this is (TF2). A dropped thing is taken again on the next
   tick that reads closed (a new closing each time), its blend-in (0.12 s) begun again.
4. The only hold-over is in VALUE (take at 0.7, let go at 0.4 and 0.45), none in TIME.

Where a hold-over in time would have to live, were one asked for (named, not built, not offered):
- at line 417, a count of ticks read open before the let-go, for a hand that comes with joints; or
- at lines 337 to 344, the pinch and curls of a hand with joints read over a few ticks; or
- in sources/tracked.ts, in trackedHand, which has the tick before in hand (`last`).
What each would do to the scripted hands, the controllers and the 98 hands test files: not read; a controller and
the scripted source give no joints, so a line bound to `joints !== null` would not touch them BY FILE.
How much of a headset's error is new each tick stays UNKNOWN, and with it whether a player meets (TF1) to (TF3).
