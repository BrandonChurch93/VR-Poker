# B15973 / 2 of 3 · fixture timing failure, not proof of the proposed fix

MEASURED on unchanged [fixture 256ee68](https://github.com/BrandonChurch93/VR-Poker/commit/256ee688bb155f6a19868c0ba0579e2e002a0d13), J plus the new test only. Tree 6db236d3b45240b3d3d03121acc3c798666bcb79; test blob 78d70cd4145e95ba4c712d8cffadb0bc52b9a1fd. Clean before and after.

- Dec 21 2026 UTC 08:38:28.332331978–08:38:29.744296325. Node reported 1220.268 ms, exit 1. Disk 17,695,232 KiB free. Estimate 55 s, group timeout -s KILL 110, PID 4135 / PGID 4132.
- Node 20.20.2, `node --import tsx --test tests/B15973/incoming.node.ts`. [Raw merged output](launch2.log), SHA-256 9504478de0d487d2155f8a37b04be436a47d81cfa64e115f5e48fb865315ae7f.
- The synthetic order, loose dart, hand samples, business clock and initial stream words drive the production grip, release, table, Vince and shop. No ball, poker, checkout UI, headset, audio listening or rendering.

3/13 passed: receding, offset miss, dropped then knocked. Those miss controls fell to the felt before their intended traverse. The other ten failed on the contact tick, before checking the proposed start decision. The release used one 6 m/s sample. [throwOf](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/scenes/table/queries.ts#L1156-L1171) divides by the full hand window (four), counting missing samples as zero. The shot therefore began at 1.5 m/s. The first case hit at 15 instead of 7 and spent only 16 held ticks inside the measurement window. The second hit rail first at 14 and Vince at 21 with no shop use. No measured incoming case established the intended timing.

The logs show two business draws and the original variant words, not a comparison with a candidate. Do not integrate this fixture as a passing test. No product change, no mixed-case rerun.
