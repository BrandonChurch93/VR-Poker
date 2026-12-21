# B16444 · Joined Sal motion and suspended sound history

MEASURED: **27/27 tests passed in five files, with no skips, on one clean joined pin.** Stock TypeScript also passed. These are separate regression scenarios run together against the same code; they do not demonstrate a single live event that combines a sip, a toss and an audio suspension.

Input: lead/join-b16443 at e1bb61812b80ca2fcd3459ef91639d00ddec0ac3, tree dba29fed2f67721bf45fc77340b68ea4b0f9d0fc. Existing packages, unchanged lock blob 311fe9aedbe1735f976057892739a223459a5644. The sparse checkout included the seven changed production files and the four requested new test files; unrelated B16432 and B16435 test files were not hydrated. TypeScript covered the files present in this checkout. No application, dependency, pin, stock test or script change.

## Results

| File | Passed | Evidence |
| --- | ---: | --- |
| tests/B16440/cut.test.ts | 2 | Left hold on step 2 of the interrupted sip: 25.4534 mm rough, 26.2069 mm film. Fresh seek and reverse agreed. Deepest glass penetration 0 on 595 rough and 1,060 film skin vertices. |
| tests/scene.sal.idle-sipcut.test.ts | 6 | 0 of 4,620 constructed cuts had a step above 60 mm and more than 60 mm above the corresponding plain movement. |
| tests/B16433/guard.test.ts | 6 | Catch guards passed for mouse, alone and running on both tiers. |
| tests/B16442/exit.test.ts | 6 | On both tiers maximum adjacent right-pad displacement after release through answer end: mouse 36.949 mm, alone 36.954 mm, running 37.035 mm, limit 60 mm. Seek error 0. The bound is on the pad, not every finger over the entire catch. |
| tests/B16436/frozen-graph.test.ts | 7 | Four guard configurations, late join and stale error, replacement failure and processor retirement with 240-frame delay. Uses the stock FakeAudio harness and processor logic, not native hearing. |

Both model directories pointed to public/assets/men. Model, audio manifest, source and test hashes are in setup2.log and results.log. The bounded internal stock scenarios in B16433 and B16442 were authorized as-is, including their beforeAll calls. No full night, additional fixture, forward idle-start, takeoff-onehold, install, build or image render ran. The original 4,620-case file was identified from B16440 at aa6fde295b9a683b7eed10f4861300c3e91846a0, tests/B16440/README.md lines 9 and 31.

## Starts and raw evidence

December 21, 2026, America/Boise. Nine-minute estimate and 18-minute ceiling per start, with the final 07:13 cutoff. Minimum 5 GiB plus 2 GiB projection before each test or check. B16329_COMPARE unset throughout. External reference copy confirmed with the stock helper, external manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0.

1. Pin and setup, 06:55:07–06:55:29. Pin fetch and tree check exited 0. Sparse add failed before checkout or tests, exit 129: ``error: unknown option `no-cone'``. Complete usage output is preserved in setup.log.gz.
2. Authorized correction, 06:55:39–06:57:48. Existing non-cone checkout accepted the add without that option. Setup and history exited 0. At 06:55:53, 15,805,440,000 bytes available; Vitest 4.1.12 exited 0 at 06:57:39 (103.74 s reported). At 06:57:39, 15,808,917,504 bytes available; npm run typecheck (tsc --noEmit) exited 0 at 06:57:48. No third start.

Exact focused command (no test-name filters):

    timeout 540 node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose tests/B16440/cut.test.ts tests/B16442/exit.test.ts tests/B16433/guard.test.ts tests/B16436/frozen-graph.test.ts tests/scene.sal.idle-sipcut.test.ts
    timeout 350 npm run typecheck

SHA-256 after decompression (the results log includes all 1,442 EXIT rows):

    392789278506986b7d15194072c1af9a3805ea80638d6398c35aa75062bfe69a  pin.log
    8149f03a2674591d90c6dd3afc47cd7d2389eaa60a24def13d66d444024a9992  setup.log
    f8b9cfc2505f7f0ca3317a2d7041c6ad8efe72e06347af705976e3fed1419f36  setup2.log
    9cad2692edbd4da3370ecda7e50bbca06f4f7b6cfefbe9d1ccf7671dc7e93073  history.log
    20aae01ac82cc93c5d47efa24b5eda04b0d67277cb033085d51015b17d1f305a  results.log
