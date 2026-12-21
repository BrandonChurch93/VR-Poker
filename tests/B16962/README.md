# B16962 — cue-relative probes, not replacements for the rotating runs

Base B16887. Setup, then two starts. Typecheck exited 0 alongside each start. No production changes. tests/shop.nomoney-nights.ts keeps the original input generation when no cue is supplied. The added callbacks can issue Buy or observe; the fixtures change no game objects. Values in taps: input tick, item, previous-step cash, standing, free. Slides: step, item, UID, paid, matching serve hand. Clock 60 Hz, $10 per stack, slide 79 ticks, lockout 9000, guard 1800, plate 180.

## Start 2

12:28:20–12:29:39 MT, 79s against 180/360. probe.mjs, probe2.log, type2.log. Each row used night.later with the same seed, gaze and autoplay as the case under examination.

- 166: strike darts on extinguisher slide +70 = 22126. Two standing and $0 free from $20, same as before. Sole line from the tap begins 22150, read when clippers leave 22151, after 59 prior refusals. Three uncut farewells, 17 deliveries and $390, end 30952.
- 18: lighter input at the $20 call +1 = 5560. Hairspray 8731 leaves 13760 $0/$20 after G1.02 12364, 14 deliveries $270.
- 51: tonic 30 ticks after clippers rather than 300, before pot 5995. Darts 8131 and ball 8431 depart together 18303, one guard and one short, 16 deliveries $250.
- 30: after glass debit 9553, input darts +47 and quarters +257. Five standing, $50 cash, $10 free, one refusal 9600. Lighter and glass depart together 5592; no guard, 13 deliveries $250, end 20297.
- 22: first pot at 7691, second pot 17893 instead of after 18930. Boombox 23431 short 26677 only. Not the three orders.

## Start 3

12:31:13–12:33:27 MT, 134s against 240/480. Six real input paths in one predeclared run (cbc7902835cca29f5470b8c9c450fa467da87a45, triple.ts, probe3.mjs); see probe3.log and type3.log. All use 22 with the unmodified sweeping head, real poker, and the first 26 rotating presses. First five menu choices from 7830 to 9030, sixth after second pot. Then the first extinguisher, ball and quarters after a first extinguisher refusal, and a reservation before the repeat. None meets all three required dropped orders.

| Path | Result through 32000 |
|---|---|
| 0 | Boombox 8731 guarded 22523 $150; no short |
| 1 | Extinguisher 18861 short 23176 $20/$40 after G1.02 21342. Ball 23178 charged 23179. $10 call 23305 leaves $0 before quarters input 23477. The third pot at 24329 gives $90, then rocket, peanuts and dice. The next pot 29256 precedes the repeat's debit 29505. |
| 2 | Extinguisher 18861 short 23836 with $0 not $20 |
| 3 | Boombox 8731 guarded 22523 $150; no short |
| 4 | No departure without service |
| 5 | No departure without service |

No adaptive rerun under this question. The real cases recovered here are additional to the original player, never a waiver for lost coverage.
