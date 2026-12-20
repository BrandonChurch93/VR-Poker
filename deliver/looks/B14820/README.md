# B14820 · Interrupting a ranking-card read

**Red: 8 failed, 6 passed** in one 14-case run (49.59 s). The only strict failure was the moving head entering a stationary hand's clearance proxy during a settled, latched F read. It occurs with either hand. No arm overreach, unasked release, shop visit, unintended move or failed subsequent ante. These are bench sphere clearances, not measured mesh depths or visible headset footage.

## Frozen inputs

- Bundle SHA-256 bce202dac76fc8e163c6508960ba0a23cf2512b56889a0e6b84714ef9cad1e44 verified, including Git prerequisites. Detached d5fe7e2f6a21610dec5d3b4ebc1711878df8294f, tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63, mouse.ts 0d5b0f59c2cf29fdbc325e944de9ce106455ad40. No tracked changes; sole addition was tests/rank-interrupt/night.test.ts blob d1a717cfdcb53cc31dd644d4b44a19036a863b9d. This evidence branch starts at public 802f114e207b3ee382032ad9355de4de2dd112cf, not the tested private join.
- VRPOKER_REFERENCE_COPY external approved archive, identical subtree to the base and 15/15 checksums. npm ci, npm run typecheck exit 0, then `./node_modules/.bin/vitest run tests/rank-interrupt --maxWorkers=1 --reporter=verbose`. No ordinary rank test, stock house test, change to product or second attempt.
- Live byHands night.later, seed 1987, voice list loaded, 16:9 room.v1, mouse input only. Tab means change hands, send pointer-up while switched, wait, Tab back. Blur models src/main.ts letGoAll (held key-up before cancel), not an actual browser focus change. F again while latched must not turn or drop the card. Resume with a new down, reverse one Shift-wheel notch, drag +80/+50 mm X/Z, release, wait for HOME. Empty and opening controls interrupt their respective phases instead. End with a new left-hand stack carry over the line and release.

## Failures pinned to the latch

All intervals below are inclusive world ticks, identical for left and right. The interruption is queued at the listed tick. The first effect appears on the following tick. The original wrist stays within 0.001 mm of the pose at interruption for the entire latch.

| Condition | Interrupt | Head gap ≤0 | Bad ticks per hand | Minimum gap | Largest eye displacement from interruption | Resume down |
|---|---:|---|---:|---|---:|---:|
| Tab, seated | 450 | 465–546 | 82 | −13.009 mm at 467 | 187.236 mm | 546 |
| Blur, seated | 450 | 465–542 | 78 | −13.009 mm at 467 | 187.236 mm | 542 |
| Tab, E held | 540 | 555–681 | 127 | −93.636 mm at 605 | 322.120 mm | 681 |
| Blur, E key-up then cancel | 540 | 555–632 | 78 | −22.517 mm at 557 | 187.236 mm | 632 |

At t450 left seated read the eye was [0,1.2,.9]. By t467 Tab and blur put it at [0,1.1011173,.7410045] while the latched wrist stayed [−.0210002,.9769998,.7169998]. With E and Tab the active side changed the direction of lean. At t602 the left reader's eye was [−.0783632,1.0826119,.6104478]; switching back took the eye across the fingers, t605 [−.0433634,1.0826119,.6104478]. The overlap predates the second F. Re-press ends each failing interval on the next step.

The relevant branch is src/hands/sources/mouse.ts:7814–7825. rankReach remains set because the hand still owns the card. Only carry + turn you asks to sit back. The latched hand keeps its stay pose, yet the head resumes the stored support when E is up, or follows the active side with E down. The new press restores carry. This is separate from any house-card pre-grip displacement: these inputs target the ranking card, pre-grip movement is zero, and the failing gap is after pickup, not at approach.

## Recovery and negative controls

| Route (both hands) | Interrupt | Free / HOME | rankReach clears L / R | $10 paid L / R |
|---|---:|---|---|---|
| Tab | 450 | 772 / 782 | 791 / 799 | 1259 / 1269 |
| Blur | 450 | 768 / 778 | 787 / 795 | 1255 / 1265 |
| E-tab | 540 | 907 / 917 | 926 / 934 | 1394 / 1404 |
| E-blur | 540 | 858 / 868 | 877 / 885 | 1345 / 1355 |
| E-blur-rising, before read settles | 457 | 775 / 785 | 794 / 802 | 1262 / 1272 |
| Blur on empty approach | 305 | Never picked up | 306 / 306 | 778 / 788 |
| Blur during committed opening | 575 | 586 / 596 | 605 / 613 | 1078 / 1088 |

The last three rows passed on both sides. During rising blur the eye still moved 97.676 mm relative to interruption, but the hand was not yet in the final pose. Neither empty cancellation acquired the card late; neither opening cancellation stopped the existing put-down. All runs returned to the seat before the next gesture and at end. Across all ticks: maximum wrist reach 559.999 mm using both head-displaced shoulderOf and shoulderFor, maximum wrist speed 2.199991 m/s, eye speed 0.6999991 m/s, minimum interhand gap 37.328 mm. Maximum held-card skin depth 1.743 mm, thumb error 0. No shop touch presses, cardOpen, orders, service or bought item. Exactly one $10 player ante per run, following deliberate release.

## Evidence map

- [Results](results.ndjson): one RESULT object per route with phase bounds, input markers, first failures, exact world positions, game events, moves and payments. [Runner](runner.log) retains case results and failure output. [Typecheck](typecheck.log) records the command.
- ticks/ contains a per-route file named hand-route.ndjson, one JSON array per engine tick. Verified **20,522 contiguous ticks** across the fourteen runs from tick 1 through each stop. In order: tick, phase, active side, button, tested side mode, turn, rankReach present, leanTo present, eye XYZ, eye quaternion, source lean XYZ, left wrist XYZ, right wrist XYZ, left [active reach, drawn reach], right [active reach, drawn reach], hand gap, head gap, left hold, right hold, ranking-card XYZ, cardOpen. Positions are metres; reaches and gaps are mm. A −1 marker in results means the event was not applicable or not seen.
