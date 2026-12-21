# B16480 — Vitest output

Terminal styling and trailing spaces removed, checkout root replaced. Both Vitest invocations exited 1. Both TypeScript checks exited 0 with no output.

## Red

~~~text
RUN  v4.1.12 <checkout>

stdout | tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

stdout | tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
SHOT80 {"tick":940,"take":0,"live":{"tick":944,"audio":16.733333333333665,"state":"suspended","stopped":null,"connected":true,"starts":1},"justBefore":{"tick":1180,"audio":16.733333333333665,"state":"suspended","stopped":null,"connected":true,"starts":1},"atEnd":{"tick":1181,"audio":16.733333333333665,"state":"suspended","stopped":null,"connected":true,"starts":1},"beforeRetry":{"tick":1211,"audio":16.733333333333665,"state":"suspended","stopped":null,"connected":true,"starts":1},"beforeDraw":{"tick":1211,"audio":16.733333333333665,"state":"running","stopped":null,"connected":true,"starts":1}}

 ×  unit  tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table 2895ms
   → expected { tick: 1181, …(5) } to match object { audio: 16.733333333333665, …(3) }
(2 matching properties omitted from actual)
   → expected { tick: 1211, …(5) } to match object { audio: 16.733333333333665, …(3) }
(2 matching properties omitted from actual)
   → expected { tick: 1211, …(5) } to match object { audio: 16.733333333333665, …(3) }
(2 matching properties omitted from actual)
 ×  unit  tests/B16480/stale-shot.test.ts > expires at rate 2 / offset 30, no earlier, next shot still plays 83ms
   → expected null to be 1.05 // Object.is equality
   → expected true to be false // Object.is equality
 ×  unit  tests/B16480/stale-shot.test.ts > expires at rate 0.5 / offset 60, no earlier, next shot still plays 103ms
   → expected null to be 1.05 // Object.is equality
   → expected true to be false // Object.is equality
 ×  unit  tests/B16480/stale-shot.test.ts > handles a failed wake between the last suspended draw and the trusted press 71ms
   → expected null to be 1.05 // Object.is equality
 ✓  unit  tests/B16480/stale-shot.test.ts > exclusion: no progress 86ms
 ✓  unit  tests/B16480/stale-shot.test.ts > exclusion: current 55ms
 ✓  unit  tests/B16480/stale-shot.test.ts > exclusion: external 68ms
 ✓  unit  tests/B16480/stale-shot.test.ts > exclusion: different log 60ms
 ✓  unit  tests/B16480/stale-shot.test.ts > exclusion: normal 65ms
 ✓  unit  tests/B16480/stale-shot.test.ts > exclusion: stand 74ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL   unit  tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
AssertionError: expected { tick: 1181, …(5) } to match object { audio: 16.733333333333665, …(3) }
(2 matching properties omitted from actual)

- Expected
+ Received

  {
    "audio": 16.733333333333665,
-   "connected": false,
+   "connected": true,
    "starts": 1,
-   "stopped": 16.733333333333665,
+   "stopped": null,
  }

 ❯ tests/B16480/stale-shot.test.ts:117:24
    115|   leave();
    116|   for (const state of [atEnd, beforeRetry, beforeDraw])
    117|     expect.soft(state).toMatchObject({ audio: frozen, stopped: frozen,…
       |                        ^
    118| }, 45000);
    119|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/8]⎯

 FAIL   unit  tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
 FAIL   unit  tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
AssertionError: expected { tick: 1211, …(5) } to match object { audio: 16.733333333333665, …(3) }
(2 matching properties omitted from actual)

- Expected
+ Received

  {
    "audio": 16.733333333333665,
-   "connected": false,
+   "connected": true,
    "starts": 1,
-   "stopped": 16.733333333333665,
+   "stopped": null,
  }

 ❯ tests/B16480/stale-shot.test.ts:117:24
    115|   leave();
    116|   for (const state of [atEnd, beforeRetry, beforeDraw])
    117|     expect.soft(state).toMatchObject({ audio: frozen, stopped: frozen,…
       |                        ^
    118| }, 45000);
    119|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/8]⎯

 FAIL   unit  tests/B16480/stale-shot.test.ts > expires at rate 2 / offset 30, no earlier, next shot still plays
 FAIL   unit  tests/B16480/stale-shot.test.ts > expires at rate 0.5 / offset 60, no earlier, next shot still plays
AssertionError: expected null to be 1.05 // Object.is equality

- Expected:
1.05

+ Received:
null

 ❯ tests/B16480/stale-shot.test.ts:152:31
    150|   s.draw(end);
    151|   s.intact();
    152|   expect.soft(s.shot.stopped).toBe(s.audio.currentTime);
       |                               ^
    153|   expect.soft(s.shot.reaches(s.audio.destination)).toBe(false);
    154|   // Unread work still belongs to the next draw. No second start for t…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/8]⎯

 FAIL   unit  tests/B16480/stale-shot.test.ts > expires at rate 2 / offset 30, no earlier, next shot still plays
 FAIL   unit  tests/B16480/stale-shot.test.ts > expires at rate 0.5 / offset 60, no earlier, next shot still plays
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/B16480/stale-shot.test.ts:153:52
    151|   s.intact();
    152|   expect.soft(s.shot.stopped).toBe(s.audio.currentTime);
    153|   expect.soft(s.shot.reaches(s.audio.destination)).toBe(false);
       |                                                    ^
    154|   // Unread work still belongs to the next draw. No second start for t…
    155|   addSound(s.w, { id });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/8]⎯

 FAIL   unit  tests/B16480/stale-shot.test.ts > handles a failed wake between the last suspended draw and the trusted press
AssertionError: expected null to be 1.05 // Object.is equality

- Expected:
1.05

+ Received:
null

 ❯ tests/B16480/stale-shot.test.ts:179:26
    177|   await s.retry();
    178|   expect(s.audio.state).toBe("running");
    179|   expect(s.shot.stopped).toBe(s.audio.currentTime);
       |                          ^
    180|   expect(s.shot.reaches(s.audio.destination)).toBe(false);
    181|   s.leave();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/8]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 6 passed (10)
   Start at  14:43:02
   Duration  7.69s (transform 3.16s, setup 0ms, import 3.97s, tests 3.56s, environment 0ms)
~~~

## Candidate

~~~text
RUN  v4.1.12 <checkout>

 ✓  unit  tests/livesound.player.test.ts (44 tests) 1677ms
     ✓ plays the static of the radio's gap through the same small speaker, at the beds' level less its trim (M57)  415ms
stdout | tests/livesound.demand.test.ts > a line called while its decode has not landed (the lead's B3654 A) > is held by the player's rule, not skipped and not counted, and starts when the decode lands, at its own first sample: held 30 ticks here, it starts 0 ms into its file, 500 ms behind the night
E1.01, said on tick 1 while its decode had not landed, was held 30 ticks and started 0 ms into its file, 500 ms behind the night (made-up clock; how that is heard: UNKNOWN)

 ✓  unit  tests/livesound.demand.test.ts (10 tests) 179ms
stdout | tests/talk.heldword-suspend.test.ts > THE CLOCK COMES BACK, the same man's next line on the stop row: the held voice says its word out, the next line starts as its level begins to fall, once, from its first sample
RECEIPT suspended, the clock comes back, the same man's next line: runs 597; wrong 0

stdout | tests/livesound.return.test.ts > the player leaves a night and comes back to it (B9252) > left in the radio's gap and back in the next piece: every bed and the piece start at the night's own place, the stopped static stays stopped, and the piece that had ended is not asked of the site
MEASURED left at tick 17000, back at 17400: 7 sources started in the frame of the return (bed.room_tone, bed.fan_motor, bed.neon, bed.street, bed.radio_static, radio.in_your_arms, D2.01); asked of the site since: 0; counted late 5 (was 0)

stdout | tests/livesound.return.test.ts > the player leaves a night and comes back to it (B9252) > the lines said before the return are not decoded again; the line under way, its file not decoded, is decoded and is heard
MEASURED 12 lines said, the player away 600 ticks: decodes since the return 1; files fetched fetched fetched fetched fetched fetched fetched fetched fetched fetched fetched fetched loaded

 ✓  unit  tests/livesound.return.test.ts (4 tests) 832ms
     ✓ left in the radio's gap and back in the next piece: every bed and the piece start at the night's own place, the stopped static stays stopped, and the piece that had ended is not asked of the site  586ms
stdout | tests/talk.heldword-suspend.test.ts > THE CLOCK NEVER COMES BACK, the same man's next line: nothing of the held word is cut and nothing new has sounded; the night goes on and nothing waits for a tick
RECEIPT suspended, the clock never comes back, the same man's next line: runs 597; wrong 0

stdout | tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

stdout | tests/B16480/stale-shot.test.ts > does not thaw an expired paid string under the later live table
SHOT80 {"tick":940,"take":0,"live":{"tick":944,"audio":16.733333333333665,"state":"suspended","stopped":null,"connected":true,"starts":1},"justBefore":{"tick":1180,"audio":16.733333333333665,"state":"suspended","stopped":null,"connected":true,"starts":1},"atEnd":{"tick":1181,"audio":16.733333333333665,"state":"suspended","stopped":16.733333333333665,"connected":false,"starts":1},"beforeRetry":{"tick":1211,"audio":16.733333333333665,"state":"suspended","stopped":16.733333333333665,"connected":false,"starts":1},"beforeDraw":{"tick":1211,"audio":16.733333333333665,"state":"running","stopped":16.733333333333665,"connected":false,"starts":1}}

 ✓  unit  tests/B16480/stale-shot.test.ts (13 tests) 3972ms
   ✓ does not thaw an expired paid string under the later live table  3074ms
stdout | tests/B16463/delayed.test.ts > a new squeeze after release plays normally from the new row, not the failed one
{"kind":"extinguisher","path":"fresh","tick":843,"asks":4,"failedAt":10,"deadline":14,"now":14.050000000000201,"rows":[[603,"play"],[841,"stop"],[842,"play"]],"starts":[{"when":4.049999999999991,"offset":1}]}

stdout | tests/B16463/delayed.test.ts > lighter continuously active at completion: one phase-correct start
{"kind":"lighter","path":"continuous","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[{"when":4.033333333333324,"offset":5}]}

stdout | tests/B16463/delayed.test.ts > lighter released while waiting: honor the writer, including a dropped burning flare
{"kind":"lighter","path":"release","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"],[841,"stop"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > lighter retry observed waiting: refused hide cannot spend the first start
{"kind":"lighter","path":"hidden","tick":841,"asks":4,"failedAt":10,"deadline":14,"now":14.016666666666866,"rows":[[601,"play"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > lighter retry observed waiting: refused hide cannot spend the first start
{"kind":"lighter","path":"visible","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[{"when":4.033333333333324,"offset":5}]}

stdout | tests/B16463/delayed.test.ts > hairspray continuously active at completion: one phase-correct start
{"kind":"hairspray","path":"continuous","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[613,"play"]],"starts":[{"when":4.033333333333324,"offset":4.8}]}

stdout | tests/B16463/delayed.test.ts > hairspray released while waiting: honor the writer, including a dropped burning flare
{"kind":"hairspray","path":"release","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[613,"play"],[841,"stop"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > hairspray retry observed waiting: refused hide cannot spend the first start
{"kind":"hairspray","path":"hidden","tick":841,"asks":4,"failedAt":10,"deadline":14,"now":14.016666666666866,"rows":[[613,"play"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > hairspray retry observed waiting: refused hide cannot spend the first start
{"kind":"hairspray","path":"visible","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[613,"play"]],"starts":[{"when":4.033333333333324,"offset":4.8}]}

stdout | tests/B16463/delayed.test.ts > extinguisher continuously active at completion: one phase-correct start
{"kind":"extinguisher","path":"continuous","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[603,"play"]],"starts":[{"when":4.033333333333324,"offset":4.966666666666667}]}

stdout | tests/B16463/delayed.test.ts > extinguisher released while waiting: honor the writer, including a dropped burning flare
{"kind":"extinguisher","path":"release","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[603,"play"],[841,"stop"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > extinguisher retry observed waiting: refused hide cannot spend the first start
{"kind":"extinguisher","path":"hidden","tick":841,"asks":4,"failedAt":10,"deadline":14,"now":14.016666666666866,"rows":[[603,"play"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > extinguisher retry observed waiting: refused hide cannot spend the first start
{"kind":"extinguisher","path":"visible","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[603,"play"]],"starts":[{"when":4.033333333333324,"offset":4.966666666666667}]}

stdout | tests/B16463/delayed.test.ts > flare continuously active at completion: one phase-correct start
{"kind":"flare","path":"continuous","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[{"when":4.033333333333324,"offset":5}]}

stdout | tests/B16463/delayed.test.ts > flare released while waiting: honor the writer, including a dropped burning flare
{"kind":"flare","path":"release","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[{"when":4.033333333333324,"offset":5}]}

stdout | tests/B16463/delayed.test.ts > flare retry observed waiting: refused hide cannot spend the first start
{"kind":"flare","path":"hidden","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > flare retry observed waiting: refused hide cannot spend the first start
{"kind":"flare","path":"visible","tick":843,"asks":4,"failedAt":10,"deadline":14,"now":14.050000000000201,"rows":[[601,"play"]],"starts":[{"when":4.049999999999991,"offset":5.016666666666667}]}

stdout | tests/B16463/delayed.test.ts > clippers continuously active at completion: one phase-correct start
{"kind":"clippers","path":"continuous","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[{"when":4.033333333333324,"offset":5}]}

stdout | tests/B16463/delayed.test.ts > clippers released while waiting: honor the writer, including a dropped burning flare
{"kind":"clippers","path":"release","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"],[841,"stop"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > clippers retry observed waiting: refused hide cannot spend the first start
{"kind":"clippers","path":"hidden","tick":841,"asks":4,"failedAt":10,"deadline":14,"now":14.016666666666866,"rows":[[601,"play"]],"starts":[]}

stdout | tests/B16463/delayed.test.ts > clippers retry observed waiting: refused hide cannot spend the first start
{"kind":"clippers","path":"visible","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[{"when":4.033333333333324,"offset":5}]}

stdout | tests/B16463/delayed.test.ts > lighter: losing the original grip while waiting cannot authorize a new hand
{"kind":"lighter","path":"caught in other hand","tick":842,"asks":4,"failedAt":10,"deadline":14,"now":14.033333333333534,"rows":[[601,"play"]],"starts":[]}

 ✓  unit  tests/B16463/delayed.test.ts (17 tests) 703ms
 ✓  unit  tests/B15750/live-before.test.ts (4 tests) 363ms
 ✓  unit  tests/B15726/pending.test.ts (6 tests) 185ms
 ✓  unit  tests/livesound.visibility.test.ts (7 tests) 191ms
stdout | tests/B16432/frozen-seat.test.ts > no old watch path at the next press, even before drawing a fresh log
previous watch { at: 1.01, stopped: 1.01, routed: false }

stdout | tests/B16432/frozen-seat.test.ts > no pending duck release from the last seat, dry and wet; radio untouched
fading voice {
  at: 1.21,
  stopped: 1.21,
  routed: false,
  dryWet: [
    { kind: 'set', value: 1, time: 1.21 },
    { kind: 'set', value: 1, time: 1.21 }
  ]
}

stdout | tests/B16432/frozen-seat.test.ts > disconnects a falling radio gap and the scheduled cassette hiss before it can begin
handoff { when: 1, offset: 1 } 1.2 false
handoff { when: 1.25, offset: 1 } 1.2 false

 ✓  unit  tests/B16432/frozen-seat.test.ts (4 tests) 181ms
 ✓  unit  tests/B15746/restore.test.ts (4 tests) 267ms
 ❯  unit  tests/B15716/visible-loss.test.ts (9 tests | 1 failed) 25ms
   ✓ visible loss without any frame: suspend the running clock once, then resume once 5ms
   ✓ neither pause clears the other, tab hidden first = true 2ms
   ✓ neither pause clears the other, tab hidden first = false 3ms
   ✓ a seat taken during loss is paused; after timeout restoration cannot wake it 1ms
   ✓ a restore racing a pending native pause resumes only after that pause 1ms
   ✓ refused restore cannot retry while lost or on an untrusted press 3ms
   × no control of headset 8ms
   ✓ no control of externalPause 1ms
   ✓ no control of stand 1ms
stdout | tests/talk.heldword-suspend.test.ts > ANOTHER MAN SPEAKS while the clock stands (in the wait, and once the next line is put off; the clock comes back, and never): his line is started in the frame its row is read and is never stopped
RECEIPT suspended, another man speaks meanwhile: runs 2388; wrong 0

stdout | tests/B15762/return.test.ts > does not start the same loose tap twice on a frozen return
same row table.fingertap 100 return 107 starts [ [ 1, 0, true ] ]

 ✓  unit  tests/B15762/return.test.ts (5 tests) 162ms
stdout | tests/B16341/thaw.test.ts > one watch start after thaw: no intervening draw
{"delayed":false,"short":false,"tick":104,"when":1,"stop":1.11,"now":1.06,"connected":true,"starts":[{"when":1,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > one watch start after thaw: delayed decode
{"delayed":true,"short":false,"tick":104,"when":1,"stop":1.11,"now":1.06,"connected":true,"starts":[{"when":1,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > one watch start after thaw: suspended again
{"delayed":false,"short":false,"tick":104,"when":1,"stop":1.06,"now":1.06,"connected":false,"starts":[{"when":1,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > one watch start after thaw: short clip dropped
{"delayed":false,"short":true,"tick":104,"when":1,"stop":null,"now":1.06,"connected":false,"starts":[{"when":1,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > exit before any clock advance disconnects now and leaves exactly one eligible return
{"delayed":false,"short":false,"tick":101,"when":1,"stop":1,"now":1,"connected":false,"starts":[{"when":1,"offset":0},{"when":1,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > exit before any clock advance disconnects now and leaves exactly one eligible return
{"delayed":false,"short":false,"tick":101,"when":1,"stop":1,"now":1,"connected":false,"starts":[{"when":1,"offset":0},{"when":1,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > only the exact thawed object is consumed, not a second watch row
{"delayed":false,"short":false,"tick":102,"when":1,"stop":1.11,"now":1.06,"connected":true,"starts":[{"when":1,"offset":0},{"when":1.06,"offset":0}]}

stdout | tests/B16341/thaw.test.ts > only the exact thawed object is consumed, not a second watch row
{"delayed":false,"short":false,"tick":102,"when":1,"stop":1.11,"now":1.06,"connected":true,"starts":[{"when":1,"offset":0},{"when":1.06,"offset":0}]}

 ✓  unit  tests/B16341/thaw.test.ts (6 tests) 164ms
 ✓  unit  tests/B15724/late-voice.test.ts (5 tests) 1662ms
   ✓ denied then retried: exclude expired Donnie and apply Sal's normal late rule at 15 ticks  480ms
   ✓ naturally resolved: exclude expired Donnie and apply Sal's normal late rule at 15 ticks  311ms
 ✓  unit  tests/B15714/seat-retry.test.ts (5 tests) 258ms
 ✓  unit  tests/page.seat-visibility.test.ts (4 tests) 8ms
stdout | tests/talk.heldword-suspend.test.ts > A STOP ROW FOR THE NEXT LINE while the clock stands (in the wait, and once it is put off): the next line never sounds, and the held voice still says its word out when the clock comes back
RECEIPT suspended, the next line stopped meanwhile: runs 1194; wrong 0; runs in which a source set for a later time was taken back before it sounded: 597

stdout | tests/talk.heldword-suspend.test.ts > THE LOG REPLACED, AND STAND UP THEN A NEW NIGHT, while the next line is put off: the key is free (the same man's new line starts in the frame its row is read), the line put off never sounds, the held voice is ended there
RECEIPT suspended, the log replaced / stand up and a new night, the next line put off: runs 1194; wrong 0; runs in which a source set for a later time was taken back before it sounded: 1194

stdout | tests/talk.heldword-suspend.test.ts > OUT OF STEP BY A PART OF A TICK (the audio clock a part of a tick ahead of the night, and behind it): the held voice's fall begins at its word's end in the file to the part of a tick, and the same man's next line never starts before it
RECEIPT out of step by a part of a tick: runs 4776; wrong 0; in step, the same man's next line starts at the most 0.37000000000000455 ticks after the fall begins

stdout | tests/talk.heldword-suspend.test.ts > THE CLOCK STOOD BEFORE THE STOP ROW WAS READ (the voice short of where the night takes it to be), another man's line on the stop row: the held voice goes on no further than the end of the word it is really saying
RECEIPT the clock stood before the read, another man beside: lines 596, runs 1154; wrong 0; the longest a held voice went on after its stop row was read: 26 ticks [D1.157, the clock stood 45 ticks]

stdout | tests/talk.heldword-suspend.test.ts > A SECOND STOP ROW FOR THE HELD LINE while the clock stands (marked and with no mark; in the wait, and once the next line is put off): the held voice goes on no further than its word's end, nothing of it comes back, and the next line, where it sounds, starts once, from its first sample, no sooner than the fall begins
RECEIPT suspended, a second stop row for the held line: runs 2388; wrong 0; [the held line is stopped again, marked, in the wait: held voice ended at once 0, at its word's end 597; the next line sounded 0, never sounded 597] [the held line is stopped again, marked, put off: held voice ended at once 0, at its word's end 597; the next line sounded 597, never sounded 0] [the held line is stopped again, no mark, in the wait: held voice ended at once 597, at its word's end 0; the next line sounded 0, never sounded 597] [the held line is stopped again, no mark, put off: held voice ended at once 0, at its word's end 597; the next line sounded 597, never sounded 0]

stdout | tests/talk.heldword-suspend.test.ts > THE CLOCK STOOD BEFORE THE READ, the same man's next line; and THE CLOCK STANDS ON BOTH SIDES OF THE READ (same man, other man): the held voice ends at the end of the word it is really saying, the same man's next line starts once, from its first sample, no sooner than the fall begins, another man's line in the frame its row is read
RECEIPT the clock stood before the read (same man), and on both sides (same man, other man): lines 596, runs 6519; wrong 0; runs in which the voice stands inside a word when the row is read (it goes on to that word's end; in the others it ends at once): 1410, of them inside an earlier word than the night's: 1410; runs in which the same man's next line starts after the read, as the fall begins: 940

stdout | tests/talk.heldword-suspend.test.ts > A FORCED INTERRUPTION (the one stop row, no mark) with the clocks in step, the clock standing after the read, and standing on both sides: the held voice is ended where it stands when the row is read; the same man's next line sounds once, from its first sample, no sooner; another man's line in the frame its row is read
RECEIPT a forced interruption (one stop row, no mark), in step, the clock standing after the read, and on both sides: runs 3580; wrong 0

 ✓  unit  tests/talk.heldword-suspend.test.ts (10 tests) 114232ms
   ✓ THE CLOCK COMES BACK, the same man's next line on the stop row: the held voice says its word out, the next line starts as its level begins to fall, once, from its first sample  3435ms
   ✓ THE CLOCK NEVER COMES BACK, the same man's next line: nothing of the held word is cut and nothing new has sounded; the night goes on and nothing waits for a tick  2824ms
   ✓ ANOTHER MAN SPEAKS while the clock stands (in the wait, and once the next line is put off; the clock comes back, and never): his line is started in the frame its row is read and is never stopped  11982ms
   ✓ A STOP ROW FOR THE NEXT LINE while the clock stands (in the wait, and once it is put off): the next line never sounds, and the held voice still says its word out when the clock comes back  5844ms
   ✓ THE LOG REPLACED, AND STAND UP THEN A NEW NIGHT, while the next line is put off: the key is free (the same man's new line starts in the frame its row is read), the line put off never sounds, the held voice is ended there  5636ms
   ✓ OUT OF STEP BY A PART OF A TICK (the audio clock a part of a tick ahead of the night, and behind it): the held voice's fall begins at its word's end in the file to the part of a tick, and the same man's next line never starts before it  19236ms
   ✓ THE CLOCK STOOD BEFORE THE STOP ROW WAS READ (the voice short of where the night takes it to be), another man's line on the stop row: the held voice goes on no further than the end of the word it is really saying  5166ms
   ✓ A SECOND STOP ROW FOR THE HELD LINE while the clock stands (marked and with no mark; in the wait, and once the next line is put off): the held voice goes on no further than its word's end, nothing of it comes back, and the next line, where it sounds, starts once, from its first sample, no sooner than the fall begins  11476ms
   ✓ THE CLOCK STOOD BEFORE THE READ, the same man's next line; and THE CLOCK STANDS ON BOTH SIDES OF THE READ (same man, other man): the held voice ends at the end of the word it is really saying, the same man's next line starts once, from its first sample, no sooner than the fall begins, another man's line in the frame its row is read  32399ms
   ✓ A FORCED INTERRUPTION (the one stop row, no mark) with the clocks in step, the clock standing after the read, and standing on both sides: the held voice is ended where it stands when the row is read; the same man's next line sounds once, from its first sample, no sooner; another man's line in the frame its row is read  16169ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL   unit  tests/B15716/visible-loss.test.ts > no control of headset
AssertionError: expected [ false, false, 'running', 1, 2 ] to deeply equal [ false, false, 'running', +0, 1 ]

- Expected
+ Received

  [
    false,
    false,
    "running",
-   0,
    1,
+   2,
  ]

 ❯ tests/B15716/visible-loss.test.ts:115:24
    113|   if (kind === "stand") v.leave();
    114|   v.loss(); await settle(); v.restore(); await settle();
    115|   expect(v.snapshot()).toEqual(before);
       |                        ^
    116|   v.leave();
    117| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 16 passed (17)
      Tests  1 failed | 156 passed (157)
   Start at  14:43:51
   Duration  117.27s (transform 6.10s, setup 0ms, import 15.31s, tests 125.06s, environment 2ms)
~~~
