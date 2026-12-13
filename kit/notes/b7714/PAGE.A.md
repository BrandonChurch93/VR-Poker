B7714 6: (A) A HAND CARRIES A TOP UP'S STACKS. Forecasts by file on 07307998cb2eca1b0b812caa47e09c7a6c1c002a. Nothing typed, nothing run for this page. The men's counts (all made on count 0 at the hold point, 200 mm over the felt; no pose within 148 mm; each begins its way 4 counts after the last; lands 29 counts on) are the men's builder's, carried by the lead, not seen by me.

WHAT STANDS, by file: index.ts l.121 to l.122 (man_tops_up) calls bringStacks (money.ts l.116 to l.130). l.118 asks holdPointOf(from) (cards.ts l.546: 0.36 m from the seat, 0.2 m over the felt, layout.ts l.399 MAN_HOLD). l.119 to l.127 make every stack on the one tick, at that one point, where "man" (l.124). l.125 starts each way with delayTicks 1 + 4 n and waitsWith "man": a waiting stack stays where it was made (cards.ts l.166) until its count comes. Nothing moves a waiting stack with a hand.

(i) THE LINES A WOULD TAKE IN money.ts, FORECAST:
- l.118, the point. Either (a) a point of the top up's own for each man, laid at a pose of his clip: one line here and one constant beside MAN_HOLD (layout.ts l.399); the number is the men's to give, money.ts cannot read it (the table opens no file of the men's). Or (b) the hand's own place: money.ts has no reader of a hand's place; the men's giver answers null for a top_up today (src/scenes/men/reach.ts l.1,054, carried in my 45.168; not opened now).
- l.124: unchanged in form (made at the point l.118 gives).
- l.125, the count each leaves on (1 + 4 n today): for "all in the hand by the touch" the first must not leave before the hand is at the point; the count of the touch is the men's number. One line.
- NOT in money.ts, and needed for stacks to stay IN a hand that moves: a waiting stack's place is not stepped. That is the table's draw (draw.ts l.1,961, way D) or the things step (index.ts l.351, where held stacks are stepped), not money.ts. With (a) and a hand that is still at the pose while they wait, no such line is needed: UNKNOWN whether the clip holds still.
- holdPointOf itself (cards.ts l.546) is NOT a line for A: it is also the fan's hold and a card's way back (queries.ts l.923).

(ii) ROWS OF RECORD RED BY THEIR OWN WORDS, FORECAST, for A as (a) in money.ts l.118 and l.125:
- None found that pins a top up's point or its 1 + 4 n, by one grep (bringStacks, holdPointOf, MAN_HOLD, man_tops_up, top_up, waitsWith, breakRoll) in tests/table.*, tests/men.* and tests/scene.sal.handsteps: 18 lines in 8 files.
- tests/table.cards.test.ts l.446, tests/table.hands.test.ts l.78, l.219, tests/men.test.ts l.247: they read holdPointOf itself; (a) does not change it: not red.
- tests/table.dynamics.test.ts l.469 and tests/table.perf-and-culling.test.ts l.271 send man_tops_up and hold no place or count of it on the lines read.
- tests/scene.sal.handsteps.test.ts l.186 ("Sal's ... top_up have 0 noSteps, 0 leftEarly, 0 over60"): bringStacks is one function for every seat (perf l.271 sends it for Sal). If l.118 or l.125 change for Sal too: UNKNOWN. If for Vince and Donnie alone: not touched by its words.
- tests/scene.sal.money-top-landing.test.ts l.48 to l.50: lays its own numbers (T0 + 4 i, 30 ticks) into a file of Sal's; no line of money.ts is read: not red; its title names seed 1987's top up, whose counts would then differ.
- If (b) is done by the men's giver answering for a top_up (the men's line, not mine): tests/men.reach.test.ts l.218, `toBeNull()` for a top_up: RED by its words.
- Rows that keep a night's own numbers (two nights, fan steps, turn short): not searched for this: UNKNOWN. A changed count at l.125 moves every later tick of a night where a man tops up.
- The 11 test lines in 6 files that read `hidden` (45.168) belong to D and O, not to A.
