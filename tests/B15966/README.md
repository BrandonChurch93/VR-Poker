# B15966 · Vince's second dart on J — RED

One stock invocation, exit 1. The two reservation controls passed; the mixed controller case failed two assertions. No retries. This is mixed start 3 (closed) and window start 2. No gameplay, tests or settings changed.

## Identity and timing

- Clean before and after: [J](https://github.com/BrandonChurch93/VR-Poker/commit/0df5bb02224f0ceb82410a564d7eed6f2e5b9648), tree `0b3255a5d5612a365140adafb3733f6224f16dec`. The evidence commit is not the run target. Verified 15/15 manifest entries on an external Git archive copy and all 14 configured names. Free beforehand: 6,623,010,816 bytes.
- [Launch record](launch.log) includes the command, PID and PGID 8571, test blobs, UTC endpoints, exit code and raw digest. Dec 21, 2026, 01:32:08.565–01:32:34.643 MT: **26.078 s** by timestamp subtraction, 23.77 s in Vitest. Estimate 35 s, group hard stop 70 s. The unedited launcher line labelled the integer elapsed count “ms”; this machine emitted nine fractional digits for the requested three. That counter is in nanoseconds (26.071260509 s), not milliseconds.
- Unmodified combined [stdout and stderr](raw.log), SHA-256 `9620f65676bc94313662927f6cfeae8d12de124493660a2842d48279b834ec4c`. This was simulated controller input, not a rendered view, headset or listening check.

## What happened

| Object | Measured in raw.log, lines 11–24 |
| --- | --- |
| Ball bought.2 | Hit 2912. Held 2913–2960, 12 G3.10 right-hand samples, roll 2961, before-physics return 2962. |
| Dart bought.1.3 | Hit 2930 while the ball occupied R. Bounce cue 2931, no hold, no board credit, zero overlapping ticks. |
| Dart bought.1.2 | Launch 3209. Idle at 3212, shooting cuffs at 3216 and impact 3219. Catch cue 3220, held 3220–3243, zero G3.05 positive R samples, board credit 3244, board cue 3256. Cuffs still sampled at 3248; idle at 3252. |

[The earlier run](https://github.com/BrandonChurch93/VR-Poker/blob/6824ebd1cf6b2fd3b4011bea6e38db0e08767784/deliver/looks/B15650/green.md) recorded six G3.05 samples on that last flight with the same hit, hold and throw times. Here [mixed:323,327](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tests/B15650/mixed.test.ts#L319-L329) observed false for firstFree and zero poses. Waiting for idle before throwing does not guarantee idle at impact. Neither failure is evidence that Vince held the ball and dart together.

The two house charges were $20 at 421 and $10 at 1068. The player won $160 at 5869, ended hand one at 6612 with $290, and reached the next turn with five settled cards at 7870. Accounting and continuation do not establish a physical catch.

## Source trace, not a repair

On J, [shop admission](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/shop/system.ts#L415-L416) defers Vince to [reservations](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/shop/system.ts#L518-L521) for held or pending projectiles, pushes and waiting for cards. Cuffs do not reserve the hand there. [Catch request](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/shop/system.ts#L1174-L1177) proceeds, but [gestureFree](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/men/gesture.ts#L44-L52) excludes that action. [linePoseAt](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/men/lineplay.ts#L255-L282) exits before [the dart pose](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/men/lineplay.ts#L119-L136). There is no measurement here of why the idle schedule differed between revisions, nor of what a later follow-through looked like.
