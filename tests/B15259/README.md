# B15259 — first house-card press, paired input trace

At the first natural ante the ten-tick press failed; the eight-tick press opened the card by a single physical contact. The ten-tick release was accepted by the mouse. It was not late.

Both are live-mode Node simulations, seed 1987, first night, page sound timings and desktop eyes projection. No actual frames submitted, hardware, browser or injected shop commands. The 1280×720 client coordinates, down/up ticks and same-tick move before each button follow B15248 and B15229. Intermediate move times were not observed. Both use ten steps starting at projection tick 3692 from the prior Sit coordinates. This reproduces the contrast, not the entire browser stream.

- 3721 down. At 3730 the flat card is asleep. On 3731 the line redirects into 18/8/15 phases, but the advancing empty palm wakes the card. Its position is unchanged and velocity zero at the end of that tick. The face is unavailable and 3732 drops the tap. At 3736 it is available again. No pick. Closest right fingertip over print: 23.94 mm.
- 3723 down. On 3731 the redirected reach leaves the card asleep. The right index reaches 1.787 mm gap with a physical pick at step 3755, visible in world 3756. Neither case grips or spends; both keep step 5, You/ante, $200 and pot $30.
- Causal interpretation from observed face and palm data and code, not instrumentation inside the solver: src/hands/sources/mouse.ts:3712–3747,6641–6645,6692–6709; src/scenes/table/index.ts:912–918; src/scenes/table/queries.ts:1306–1365; src/hands/table-port.ts:785–792.

## Invocation

Base 42f5bfba2c1fc21cbee7dceb62001478afda92e2, test only 4f254bb96ab599241c0c413da89059b920f6311f, tree 272ca6f10bbf53bcae13e3ab93231757f4b06b65. Clean before and after, 17,456,513,024 bytes free. Job 83523 Dec 20 2026 19:46:55–19:47:14 MST, estimate 90s cap 180s. Exit 1, 16.52s Vitest. One invocation, both cases counted, no retries. Count the prior corresponding GPU visit as one earlier start per interval.

```sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/verified)" VRPOKER_AGENT=house-tap-b15259 TZ=America/Boise
timeout -s KILL 180 node_modules/.bin/vitest run --project unit tests/B15259/ante.test.ts --maxWorkers=1 --reporter=verbose --no-color
```

A.jsonl holds combined output encoded one string per line, replacing only the checkout root with <checkout>. Decode each string then join with newline. The 320 trace lines are JSON objects after decoding, t = step input, world = published clock. Raw log before normalization: 405094 bytes, SHA256 8cbfcd35b0aa83012d16480e6dc70d984e32e560b05ac2e6a4abebdd9c3b8ba7.
