# B15012 · First all-in on the last dollar

MEASURED on clean 36a8cdfa09541370a90062a195fdc63eface31ed (only the test over L f61b14f98e931ae7ce7a3dabcb382cad50e67450). The stock live night uses its full wallet, real menu taps and playerHands. No timing, game, voice or routing overrides. The predicate spy calls through. Trigger is the true return of the B5.m03 predicate; selection is the first queued B5.07 visible through linesSetOff; starts are [setOffTick,startTick,endTick]; plays are [tick,boolean silent] on line/play rows, not a microphone or decoder measurement. The negative runs through keys kept and night end; the others through hand end, the test's deadline. Level 2 has a minimum gap and can wait its turn; this is not a new universal maximum. Total checks every tick: seats plus pot plus spent.

STATED kit/02-SUBJECT.md:87,95 and kit/13-SHOP.md:40 count both routes in hand but not a purchase that precludes the ante. script/moments.json B5.m03 is once; kit/11-TALK.md:102,119 makes its narrower starting rule tunable. MEASURED on L: src/talk/adapter.ts translates the move's allIn bit but not player_all_in, and src/talk/triggers.ts:262 only listens for move. No earlier ante/spending B5 fix found in the trigger history (initial cca5de289), PROGRESS or the regular call control (1042e79cc).

Jobs on 2026-12-21 UTC, ID / start / estimate / stop cap / result. Disk 18 GiB at install, 17 GiB at checks. External fresh archive: SHA 15/15, blob 16/16 against 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, config keys 14/14.

- B15012-I 58045 / 00:33:21 / 45s / 90s / npm ci --ignore-scripts passed in 5s.
- B15012-R 45104 / 00:33:59 / 75s / 150s / no tests collected; sparse checkout lacked audio/FORMAT.json. B15012-T 68116 / 00:34:03 / 60s / 120s / missing sparse imports. Included audio/FORMAT.json, parts/PARTS.json and pipeline TypeScript; no source change.
- B15012-T2 35720 / 00:34:19 / 60s / 120s / node_modules/.bin/tsc --noEmit --pretty false exit 0.
- B15012-R2 19406 / 00:34:19 / 75s / 150s / NO_COLOR=1 node_modules/.bin/vitest run tests/B15012 tests/hands.qa5-all-in.test.ts --reporter=verbose --maxWorkers=2 exit 1. Only ante and spending failed, both on last-dollar.test.ts:111. Raw stdout excerpts:

```text
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.
{"route":"ante","seed":6,"spent":190,"total":800,"checked":9761,"ante":[{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":true,"tick":5910,"hand":1}],"lastBuy":4888,"all":[{"kind":"player_all_in","by":"ante","amountStacks":0,"firstTonight":true,"tick":5910,"hand":1}],"fired":[],"queued":[],"starts":[],"plays":[],"end":9760,"dollars":0}
{"route":"spending","seed":6,"spent":190,"total":800,"checked":10141,"ante":[{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":false,"tick":5244,"hand":1}],"lastBuy":6587,"all":[{"kind":"player_all_in","by":"spending","amountStacks":0,"firstTonight":true,"tick":6587,"hand":1}],"fired":[],"queued":[],"starts":[],"plays":[],"end":10140,"dollars":0}
{"route":"call","seed":6,"spent":180,"total":800,"checked":9849,"ante":[{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":false,"tick":5244,"hand":1}],"lastBuy":2796,"all":[{"kind":"player_all_in","by":"call","amountStacks":1,"firstTonight":true,"tick":6614,"hand":1}],"fired":[6614],"queued":[6614],"starts":[[6614,6764,7007]],"plays":[[6764,false]],"end":9848,"dollars":0}
{"route":"before ante","seed":1987,"spent":200,"total":800,"checked":5935,"ante":[],"lastBuy":4428,"all":[],"fired":[],"queued":[],"starts":[],"plays":[],"keysAt":4428,"dollars":0}
{"driver":"scripted","hand":2,"before":[2,31,11,0,36],"short":13203,"call":13395,"after":[0,31,11,0,38],"settled":{"kind":"hand_ended","dollarsAfter":{"Donnie":310,"You":0,"Vince":490,"Sal":0},"tick":14988,"hand":2},"checked":14989,"replies":[["B1.07","Sal",13395,13407,13479],["B5.07","Donnie",13395,13479,13722]]}
{"driver":"mouse","hand":2,"before":[2,31,11,0,36],"short":13216,"call":13409,"after":[0,31,11,0,38],"settled":{"kind":"hand_ended","dollarsAfter":{"Donnie":310,"You":0,"Vince":490,"Sal":0},"tick":15004,"hand":2},"checked":15005,"replies":[["B1.07","Sal",13409,13421,13493],["B5.07","Donnie",13409,13493,13736]]}
 Test Files  1 failed | 1 passed (2)
      Tests  2 failed | 4 passed (6)
   Start at  00:34:22
   Duration  54.27s (transform 9.20s, setup 0ms, import 12.12s, tests 91.80s, environment 0ms)
```
