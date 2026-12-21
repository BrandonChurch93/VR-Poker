# Vince's dart return

Base b96002ce8a4c68de198988a499ba32a401c0e5ed. The regression buys darts in night.later, seed 1987, using the disk sound list. The scripted left hand takes one and tosses it at Vince. No test writes to the dart or shop state. The table retires the dart; Vince returns it to the board.

At tick 1163 the only darts.board play used the retired catch point in red.log. In final.log it uses the landed pose instead. Both plays retain source dart, gain 1, rate 1 and take 1. This checks simulation events, not an audible mix or headset.

| Start | Estimate / hard limit (s) | Growth | Free before (bytes) | Elapsed (s) | Exit |
| --- | --- | --- | ---: | ---: | ---: |
| Fetch and branch | 180 / 360 | 1 GiB | 17925373952 | 1.305 | 0 |
| Regression before fix | 90 / 180 | 256 MiB | 17917403136 | 7.924 | 1 |
| Strict scoped tsc and six test files | 240 / 480 | 1 GiB | 17917304832 | 133.039 | 0 |

The final run used 85658fa25194c42d091736c035587dc20d5594aa with only the two production files changed. TypeScript checked those files, this regression and their imports, not the entire sparse repository. The log omits shell startup environment lines only. All 60 tests passed, including the unchanged catch, stuck, bounces, live gap and mouse board suites. No further starts.
