# B6628 Forecast (verbatim from `/tmp/b6628_forecast.txt`, written before any run, Fri Dec 11 2026 ~5:32 PM MST)

Headset: UNKNOWN

(3)(a) Full unit suite on e705dfa18 and failing-file re-run on 0743e0b4:
- Forecast: All engine, capture, UI, and shop unit tests pass on e705dfa18. Any failing test files on e705dfa18 will fail with the exact same file names and per-file failure counts when re-run on 0743e0b4 (0 regressions from e705dfa18).

(3)(b) Three more start reads on each commit (e705dfa18 and 0743e0b4) with the same counting wrap:
- Forecast on 0743e0b4 (3 starts): every start shows turns 1-6 firstLinks = 2 (Turn 1), firstTexStorage = 1 (Turn 2 texStorage2D = 1), firstBuffersMade = 4 (Turn 2 createBuffer = 4), fence.signalledBeforeOffer = false.
- Forecast on e705dfa18 (3 starts): every start shows turns 1-6 firstLinks = 0, firstTexStorage = 0, firstBuffersMade = 0, fence.signalledBeforeOffer = true (reason = "signalled").

(3)(c) What lies between Turn 3 and Turn 4 on e705dfa18 (+3,701.2 to +10,832.4 ms):
- Forecast: Between Turn 3 and Turn 4 (and all other inter-turn gaps), firstLinks = 0, firstTexStorage = 0, firstBuffersMade = 0. Recording non-draw rAFs and inter-turn GL calls in the wrap will determine whether a non-draw rAF / GL call occurred in that gap or whether it is a pure compositor/SwiftShader redraw-callback gap (or single-run vs repeating across the 3 new starts).
