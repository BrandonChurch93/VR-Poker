# B15015 · Donnie answers the first all-in

MEASURED on clean ec86f8200e7401aa45f291f9c2ef923ce6e76bd8, the only change after red evidence 6badffa6c22dab708a8ccff0034e2e2e5c8ba150. The regression is unchanged from 36a8cdfa09541370a90062a195fdc63eface31ed (test blob 37868ff374ac376c889797ab9c42ab19d1e36477). Before: deliver/looks/B15012/red.md. Same checkout, approval verification and list-read setup.

STATED tuning of B5.m03 under kit/11-TALK.md:102,119 to match kit/02-SUBJECT.md:87 and kit/13-SHOP.md:40. The adapter forwards only player_all_in with firstTonight and by ante or spending. B5.m03 accepts that happening as well as its unchanged wager predicate. The original starting-rule text remains the original; the generated trigger list reports the actual broader test separately. No synthetic move, changed script, game, stake, timing pin, repeat or priority rule.

MEASURED one non-silent sound play event per line at the start tick; UNKNOWN actual speaker output. Trigger and queue are separate observations. The first two starts are 12 ticks after their events. The ante hand ended 160 ticks later than before (9920 vs 9760); spending, call and the pre-ante keys control kept their times. Each route conserved $800 through every checked tick including the pot and purchases. The two QA5 second-hand calls retained Sal then Donnie exactly. The bench also rejects all later non-move events, avoids extra events on wagers, and observes only one B5.07 after a subsequent all-in call beyond lockout.

Jobs started 2026-12-21 00:36:31 UTC with 17 GiB free apiece. All exited 0 without retry. Commands below use node_modules/.bin and NO_COLOR=1.

- B15015-T 46822 estimate 60s cap 120s: tsc --noEmit --pretty false.
- B15015-S 72197 estimate 65s cap 130s: vitest run tests/B15015 tests/talk-table.test.ts tests/talk-rules.test.ts tests/talk-moments.test.ts tests/talk-parts.test.ts tests/talk.setoff-lines.test.ts tests/talk.exposure-moves.test.ts --maxWorkers=1. 7 files, 90/90 passed, 33.83s.
- B15015-G 78592 estimate 130s cap 260s: vitest run tests/B15012 tests/hands.qa5-all-in.test.ts tests/engine.last-stack.test.ts tests/talk.kept-keys.test.ts --reporter=verbose --maxWorkers=3. Raw stdout excerpts (starts = [setOffTick,startTick,endTick], plays = [tick,boolean silent]):

```text
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
{"route":"ante","seed":6,"spent":190,"total":800,"checked":9921,"ante":[{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":true,"tick":5910,"hand":1}],"lastBuy":4888,"all":[{"kind":"player_all_in","by":"ante","amountStacks":0,"firstTonight":true,"tick":5910,"hand":1}],"fired":[5910],"queued":[5910],"starts":[[5910,5922,6165]],"plays":[[5922,false]],"end":9920,"dollars":0}
{"route":"spending","seed":6,"spent":190,"total":800,"checked":10141,"ante":[{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":false,"tick":5244,"hand":1}],"lastBuy":6587,"all":[{"kind":"player_all_in","by":"spending","amountStacks":0,"firstTonight":true,"tick":6587,"hand":1}],"fired":[6587],"queued":[6587],"starts":[[6587,6599,6842]],"plays":[[6599,false]],"end":10140,"dollars":0}
{"route":"call","seed":6,"spent":180,"total":800,"checked":9849,"ante":[{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":false,"tick":5244,"hand":1}],"lastBuy":2796,"all":[{"kind":"player_all_in","by":"call","amountStacks":1,"firstTonight":true,"tick":6614,"hand":1}],"fired":[6614],"queued":[6614],"starts":[[6614,6764,7007]],"plays":[[6764,false]],"end":9848,"dollars":0}
{"route":"before ante","seed":1987,"spent":200,"total":800,"checked":5935,"ante":[],"lastBuy":4428,"all":[],"fired":[],"queued":[],"starts":[],"plays":[],"keysAt":4428,"dollars":0}
{"driver":"scripted","hand":2,"before":[2,31,11,0,36],"short":13203,"call":13395,"after":[0,31,11,0,38],"settled":{"kind":"hand_ended","dollarsAfter":{"Donnie":310,"You":0,"Vince":490,"Sal":0},"tick":14988,"hand":2},"checked":14989,"replies":[["B1.07","Sal",13395,13407,13479],["B5.07","Donnie",13395,13479,13722]]}
{"driver":"mouse","hand":2,"before":[2,31,11,0,36],"short":13216,"call":13409,"after":[0,31,11,0,38],"settled":{"kind":"hand_ended","dollarsAfter":{"Donnie":310,"You":0,"Vince":490,"Sal":0},"tick":15004,"hand":2},"checked":15005,"replies":[["B1.07","Sal",13409,13421,13493],["B5.07","Donnie",13409,13493,13736]]}
 Test Files  4 passed (4)
      Tests  11 passed (11)
   Start at  00:36:34
   Duration  69.74s (transform 14.11s, setup 0ms, import 22.28s, tests 180.28s, environment 0ms)
```
