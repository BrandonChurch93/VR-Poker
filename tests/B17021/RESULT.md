# B17021 — combined verification

Tested aefd46ed3b8040cce514e8fa4147f57f7d23a555 (B16987/94 + B17002/08) against fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Only new evidence here. Tests unchanged: B16914/ride.test.ts blob 4386f215d35931137139f0a96e92dd7d42672010; scene.sal.walkhome-cutters.test.ts blob ca93c9fee50482c3f8476ef8cb620d4805b42fd5.

Start 1, 300 s estimate / 600 s cap including setup: combined.log, exit 0, 170.83 s Vitest. All 28 remaining Sal guards (nine cutter conditions times 193 distinct cuts, including the money check) and Vince's protected ride passed. Six previously completed deal tests explicitly excluded, not a new 34-row run.

    NO_COLOR=1 node_modules/.bin/vitest run --reporter=verbose --maxWorkers=1 tests/scene.sal.walkhome-cutters.test.ts tests/B16914/ride.test.ts -t "^(?!.*deal the draw)"

Start 2, 30 s estimate / 60 s cap: trace21.log, scoped TS and independent samples both exit 0. Set SAL_COMPARE_ROOT to a second checkout with source tree e66b90fd7142974b654afbbd64acb76cbe480f78 (fec3d08d:src) and matching pinned dependencies. No images drawn. Each unrendered body-step measurement includes all five clock samples, both endpoints inclusive. All 15 right-hand position differences were zero.

    node_modules/.bin/tsc --noEmit -p tests/B17021/tsconfig.json
    node_modules/.bin/tsx tests/B17021/cross.ts

| Left hand, mm | Original | Combined | Uninterrupted cutter |
| --- | ---: | ---: | ---: |
| Sip 1 cut 8, +5 | 104.388 | 78.450 | 35.443 |
| Same, looking at Vince | 108.656 | 85.853 | 34.249 |
| Sip 3 cut 35, +26 looking at Vince | 89.099 | 42.745 | 43.125 |

The two early points still exceed 60 mm absolute, but neither exceeds its paired cutter by over 60 mm. The later point is below 60 mm and below its paired cutter. No eased limits or new model assets.
