# Occupied push, Donnie

Base 12ae87145. B15132 ab7487f02 (first pair); B15134 f838edbc2 + 0a324e6c9 (second pair). Both paired logs include their own no-contact control, with terminal colors and trailing whitespace stripped. No repeated cases beyond the two pairs.

- First pair: 1 passed, 1 failed. At +1 the shop event is not yet read by the men. +5 and +9 also lack a flinch.
- Second pair: 1 passed, 1 failed. The +1 sample stays still. The first eligible +5 sample turns 0.104640335 rad, +9 turns 0.145323935, +13 turns 0.079936021, +17 turns 0.026161875. Both tiers are back to within 0.000001 rad at +21, with no second peak. This measures head rotation relative to the matched short stroke. No displaced wrists or altered eye inputs in those poses.
- The second failure compares 92 serialized rows through tick 1276 inclusive. The printed diff is entirely at tick 1276, the first tick after the push. Zero-based fields 9 and 11 differ: idle ending 1292 in the control versus lean back ending 1376 on contact. The token, chip, deck and turn fields in that diff match. The later right wrist comes within 0.19886 m of the head bone, not a skin-distance measurement. One line starts at 1420. Both runs award You 160 dollars and settle at 4624.
- TypeScript noEmit exited 0 (no output). Guard runner summary transcribed from the console, not a new invocation:

~~~text
tests/B15134/window.test.ts > does not anticipate delivery, restart on promotion, or ride out of the window   passed 8ms
tests/B15134/window.test.ts > requires matching unstarted work, not the voice, an old receipt or a different push   passed 1ms
Test Files 1 passed (1)
Tests 2 passed (2)
Start at 01:54:37
Duration 229ms (transform 45ms, setup 0ms, import 56ms, tests 9ms, environment 0ms)
~~~
