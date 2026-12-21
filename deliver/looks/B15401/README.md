# B15401 · Existing seated controller lamp evidence, B15391

The third and final seated start passed on [6a957b9440230e8980b6dfba8ef4913e62197300](https://github.com/BrandonChurch93/VR-Poker/commit/6a957b9440230e8980b6dfba8ef4913e62197300). No fourth start. This is a readback of a single live simulation of a synthetic left controller, not a headset capture.

[stdout.jsonl](stdout.jsonl) transcribes the two original stdout lines verbatim from the command 61718 completion stream. The command was not redirected to disk: there is no original on-disk log or capture-time hash. Hashes made at handoff identify this transcription. First line: seat probe. Second line: observer exit handler. The four events (505, 512, 533, 560) are the only retained detailed samples. Their fit fields are world-wrist measurements; shown is the presence of the interpolation record, not shown depth. The observer aggregates over 56 held ticks without emitting all 56 rows. No missing rows reconstructed. Lengths in metres; yaw in degrees.

## Provenance and command

Clean detached sparse checkout at candidate tree 5922e372618f78e31d405f8a0afb89cee92a5fc1 before and after, parent AA 07f220cea07dc2136fb13d8bb90f7c05d52e7718. Only product delta src/hands/system.ts blob 16825696aef7e7d883783f32db51a8818d2ee8df. Package lock blob 311fe9aedbe1735f976057892739a223459a5644, public/audio/manifest.json blob 48219cb8271a9cbd58860769acc8e16d03320886. Dependencies copied from the candidate worktree's npm ci --ignore-scripts --no-fund --no-audit. Whole external reference copy verified 15/15; manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. Disk 8.5 GiB free before focused check and probe, floor 5 GiB.

Unmodified inputs under ignored out/work/ at execution; hashes verified against historical blobs. Only their location changed. The loader routes just the seat probe's bench import to the observer, which calls the original bench and returns its result.

| File at execution under out/work/ | Git blob | SHA-256 |
|---|---|---|
| [seat.probe.ts](https://github.com/BrandonChurch93/VR-Poker/blob/2f8f37ea5e2524091926a50bb869737074bf7e7b/pipeline/b15234/seat.probe.ts) | f089a05ed649814cd4747dbedd8a364ee022f0b9 | 7df6b9443298955da7928955d0b2e79267c79d3cd5d1595cffe93aa3fa2e9750 |
| [observe.ts](https://github.com/BrandonChurch93/VR-Poker/blob/c68b5eed7c3383f358bfa51f0290883146770086/pipeline/b15238/observe.ts) | 491b9d3ef95d068630c2517596da6d4c8c3ab09e | 380cf5e2189b876a47e9d759541f5d9aad71819d907abe82ad889594c071db00 |
| [observe-loader.mjs](https://github.com/BrandonChurch93/VR-Poker/blob/c68b5eed7c3383f358bfa51f0290883146770086/pipeline/b15238/observe-loader.mjs) | 29dcbb6652b53be364dad6ab1c8716f30dc11800 | 89db6cbd497839a016287b9d58defd602ee0cd69cae0fefb9545c897f75db6f3 |

2026-12-21 03:44:23 UTC (Dec 20 20:44:23 MST), timeout 60 seconds. Historical command only, exhausted:

~~~sh
time VRPOKER_REFERENCE_COPY="$PWD/out/work/b15238" timeout 60s node --import tsx --input-type=module -e 'import {register} from "node:module"; register("./out/work/observe-loader.mjs", import.meta.url); await import("./out/work/seat.probe.ts")'
~~~

Exit 0. Shell timing from stderr:

~~~text
real	0m4.107s
user	0m7.161s
sys	0m0.567s
~~~

Initial focused TypeScript CLI preflight stopped with TS5112 before compilation because files were specified alongside tsconfig.json. Corrected with --ignoreConfig; focused strict tsc on system.ts, seat.probe.ts and observe.ts passed. Neither compiler invocation ran the simulation.

## Reading the result

[First start](https://github.com/BrandonChurch93/VR-Poker/blob/2f8f37ea5e2524091926a50bb869737074bf7e7b/pipeline/b15234/receipt.md): 507.543 mm raw, 586.639 mm world and drawn, over the 560 mm arm. [Second start](https://github.com/BrandonChurch93/VR-Poker/blob/c68b5eed7c3383f358bfa51f0290883146770086/pipeline/b15238/receipt.md): yaw alone passed reach but shown skin reached 15.979096 mm inside the padded outline. Third: 507.543 raw, 559.999041 world and drawn. Same grab 505, switch and click 533, release and swing 561, one 60 mm pull, ante unchanged, zero misses, changes or violations. Positive hand/head gaps, no felt penetration, return to rest. See the seat probe's final assertions.

Observer metrics are read separately, not exit-code assertions. World and shown maximum held depths both 0.034007 mm (world <0.5 mm, shown ≤4 mm), world grip offset 0.0000463 mm (<0.5 mm), world pads closed on held sample 6 of 7, subsequent opening 0.145845 mm (<1 mm). Maximum shown step 36.771203 mm (50 mm limit), returned 567. No horizontal grip drift, travel error 0.000053 mm. These are discrete skin samples against the handle and cord profile, not mesh intersections or swept contact. No pre-take or post-release depth, second swinging pull, mouse, right-hand acquisition, other holds, hardware or broad-suite clearance is claimed.
