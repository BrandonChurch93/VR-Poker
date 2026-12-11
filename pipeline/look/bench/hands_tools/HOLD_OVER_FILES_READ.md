# Which of the 12 files a hold-over would meet. READ BY FILE, 06:49 MT Dec 11

Forecast pushed first (06:46). Read at the standing commit ad2d9f1e, by file alone: no test run, no line changed.
BY FILE is not MEASURED. Not read to the end: hands.resilience (its 7 calls; the lines that name a hold give
joints: null with the hold named), hands.fuzz (whether its held ticks are a tracked hand's).

## Misses first
1. A line of HOLD_OVER_PAGE.md is WRONG: "No row reads a tracked toss today". One does. tests/hands.gestures.test.ts
   lines 225 to 303: a tracked hand holds the fan, swings it 0.18 m in 10 ticks (ticks 170 to 180, 1.08 m/s by the
   test's own words), opens in ONE tick at tick 180 and follows through 0.036 m in the next 10 ticks (0.22 m/s BY
   SUM). Its bar: the move read is cards_past_line with all five cards, once.
   Under the page's plain form (3 ticks open before a let-go) the fan would leave the hand at tick 182, in the
   follow-through, at about a fifth of the swing's speed BY SUM. FORECAST, not run: that bar goes RED. So the
   page's first form is NOT one I would build as written.
2. The page's line of files by name FELL in six of twelve. hold-source does not move (it makes inputs from joints
   and reads their fields; no hold by them is read). moves, gestures, xr-switch, audio-and-haptics and fuzz are
   met, and I had them among "seven hold".
3. Forecast line 3 FELL: I wrote 2 to 5 files shut the hand in one tick and read the hold on that tick or the
   next. I found 0. xr-switch shuts in one tick and reads the hold after 6 ticks (line 135) and after 5 (line 210).
4. Forecast line 4 FELL: xr-switch does read a take and a let-go by pinch in its bars (lines 129 to 210).
5. Forecast lines 1 and 2 held: 8 files (9 if fuzz's held ticks are a tracked hand's) against 5 to 8; 3 files
   with a count of ticks about a take or let-go against 1 to 3.

## File by file
| file | a hand with joints takes or lets go by its own pinch | bars that would feel 1 and 2 ticks |
|---|---|---|
| player | yes: a whole hand of the game through joints (line 105) | none by tick: ends the same way, same kinds of events |
| table | yes: the same (line 183) | none by tick: same kinds of events |
| moves | yes: every move, "emulated tracked" (line 76) | lines 82, 83, 98, 129, 169: the move comes commitTicks to commitTicks + 3 after the let-go the WORLD shows; both move together |
| playthrough | yes: two hands of a night through joints (line 619) | none by tick: retries no more than 6, no stuck hold |
| fan-pinch | yes | tookAt over 0 in 66 ticks; no tick named |
| gestures | yes: the fan held, peeked and TOSSED (lines 241 to 303) | the toss: FORECAST RED (miss 1); line 293 held from tick 50 to 140 after a shut at tick 10 |
| xr-switch | yes: three things taken, lifted, lost, taken again | held 6 ticks after a one-tick shut (135) and 5 after (210): hold with a take 1 tick later; line 165: let go ON THE TICK the tracking is lost |
| audio-and-haptics | yes: 1,000 ticks shut and open by turns, one tick each (line 323) | no knock, no hold after 10 open ticks: both hold. But with 2 ticks shut before a closing counts the hand would take NOTHING in the 1,000 ticks: the test would pass without the thing it names |
| fuzz | not settled (held ticks over 0; line 428, let go on tracking loss) | line 428 as xr-switch 165 |
| hold-source | no | none |
| clearance-and-parity | no (bad joints alone, line 389) | none |
| resilience | not read to the end | not read |

## What this changes on the page (on paper; nothing built)
- A bar added, whatever the form: tracking lost lets go ON THAT TICK as today (xr-switch 165, fuzz 428).
- The form I would now put first: the 3 ticks are waited only while the palm goes UNDER carryMetresPerSecond (0.4
  m/s, the hands' own number, system.ts line 412, no new number); a faster hand lets go on the tick as today. The
  toss of gestures opens at 1.08 m/s: on the tick, as today, BY SUM. Its cost, BY SUM: in my carried cells the palm
  goes over 0.4 m/s on 34 of the 240 shut ticks; drops there stay. So (HO1) would be asked of the still cells and
  of the carried cells' slow ticks, and the carried cells' fast ticks named apart, not called met.
- What a player would feel is then: a thing set down leaves the fingers 33 ms late; a thing tossed leaves as today.
  A slow toss (under 0.4 m/s) leaves 33 ms late: UNKNOWN what the table makes of it.
- The 2 ticks shut before a closing counts: the audio-and-haptics churn would take nothing. Either that test's
  hand is named as no longer churning (a standing test's meaning changed: the lead's word), or the take keeps its
  one tick and (TF2), the open small hand's one-tick take, stays red by name. I would keep the take at one tick.
- Still not answered by any of it: (TF4), (TF5).
