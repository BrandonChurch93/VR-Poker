# B15126 · K scripted night and repeatability

20 Dec 2026 MT. Clean 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf. Both original line readers pass. K119 logs carry commands and UTC dates; J baseline is B15084 74425c2. No test, code, script or threshold changes.

| Check | Job · estimate / cap seconds | Measured |
|---|---|---|
| gate-night capture 1987 | 47698 · 130 / 260 | 23 hands, left with $840 at 121132 ticks; 1729 happenings, longest quiet 779, 645 lines without prohibited repetition. K119-line.log: original gate3.nightLine pass; stock JSON byte-identical to J. |
| Independent step reader | 21845 · 145 / 290 | K119-balance.log, zero faults. Each tick: exactly 52 ID/index/rank/suit matches, nonnegative seats and pot, sum plus spend equals opening plus top-ups. |
| npm run -s determinism -- --preset hand.whole | 27963 · 240 / 480 | K119-detline.log: original gate2.determinismLine 6/6, 97 single vs grouped ticks, identical 6840-tick takes on fresh loads, 640×360 rough frame 33 invariant and distinct from 20. |

The separate observer verified 23 hand starts, 23 deals with five distinct cards per dealt seat and no cross-seat duplication, 23 pots and 23 pushes. Gross pot value and paid shares both $3880; peak pot $360. Every hand-end balance reconciled individually with contributions, awards and top-ups. $800 opening + $1000 added = $1800 closing: Donnie $590, You $840, Vince $80, Sal $290, pot and spend zero. All 23 hand-close rows plus final row match J, including ticks. The stock player uses the moves stand-in, no hands source. No claim about physical purchases or arbitrary inputs. J did not record full deal order, so equality of individual dealt cards against J is unknown.

## Carry and Phase 7 scope

K119-inventory.log verifies the B15075 receipt branches: 18 source trees equal F and B15110 equals J, all config/public trees unchanged. Not K tests. Relative to J, K changes desktop key handling and paid-flight hearing, not the game reducer, capture night driver, deck or gate tools. B15117 c09e0b5 17 grip checks measured d2728a3, not K: K carries its shop code, adds desktop input changes. No substantive change to the measured scripted outcomes. No extrapolation to moved hands, whole purchases or browser play.

The tree has 1879 tests/**/*.test.ts and two pipeline test candidates. Vite separately lists 33 night and 93 browser entries. A full pass is not established. Keep historical failures closed: 123ca2b B14871 records broken-cap, no-money and early XR payment assertions; 70ccfbb B15047 retained the broken-cap red. Existing funded alternatives do not turn them green. B15084's men group hit the external wall cap, not an observed new assertion failure. No repeat of these, earlier exhausted routes or the global run.

For an eligible future build: check missing original coverage by exact build and input, deduplicate ownership before running, keep unit, serial nights and serial browser results separate. Record blocked rows rather than dropping them. Require full unmodified test verdict, all core grip checks, strict host, parts and seated stand-ins, freeze record, signed-out opening and visitor checks before any global approval. These two passing gate lines alone cannot clear Phase 7.
