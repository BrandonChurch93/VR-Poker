# B15575 · A purchased dart during Vince’s paid call · start 1 of 3

Passed 1 file, 1 test, exit 0. No retry. The first collision after the tracked release was Vince’s solid below his head. He continued paying, flinched and answered without catching the dart. This is a deterministic engine trace from simulated controllers, not hardware, pixels, a mesh intersection or proof of audible playback.

## Reproduction

- Program: AP B15574 9f45fade62c2da2ef9c662a40734d16479eeed3a, tree 21b4a436f6e282ad3682581527604bac1b2d8661. Source tree 4688018bfe88366ebdd2a4a266ed1b2491ef0910; config tree 610f1c1c50c24ab6bd045a2c91a2388fb961e3d6.
- Clean test-only child 465d2d4c5a5148325549e2635ed3f4ba84668507, tree 18a768bc76396404cbefee72060363790b0564bb. tests/B15575/paid-call.test.ts blob 815824e37af81b5234e37749246da18a20ccccfe. Node v20.20.2; Vitest 4.1.12. External whole reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 15/15 before and after. Free bytes before 11,741,249,536; after 11,741,265,920.
- Shell 27401, Dec 20 2026 MST, 21:58:16.535–21:58:39.292 (Dec 21 UTC 04:58:16.535–04:58:39.292). Estimate 90 s, ceiling 180 s including kill. Wall 22.758 s; Vitest 20.51 s; case 16.084 s. In raw.log the wrapper mislabeled nanoseconds as elapsed_ms: 22,758,322,225 ns, not ms. Use the dated timestamps. No edits to the trace.
- raw.log SHA-256 bbe53451b49f6567349794c579d3baec231d26be0538f12cb608947e6be1b774 includes input hashes, preflight, full stroke and flight, results and clean exit.

```sh
VRPOKER_REFERENCE_COPY=/tmp/b15524/out/refs timeout -k 2s 178s node node_modules/vitest/vitest.mjs run tests/B15575/paid-call.test.ts --reporter=verbose --maxWorkers=1
```

## What happened

Live night.later seed 1060, autoplay off, sound list loaded, rough Vince and Donnie reach registered. Right fingertip bought three darts ($20, two stacks), settled by 1048. Left trigger took bought.1.2 at 1113. Ordinary poker shortcuts: Donnie bet 2237, You called 2238, Vince called 2477. His balance dropped 19 to 18 and pot rose 6 to 7. Stack stack.Vince.12 had action since 2480 and until 2584. At 2481 both clocks said touch 2496 and release 2544.

Four wrist samples began at 2485 from the observed money schedule, not a hard-coded game tick. The left trigger opened on 2488. Peak step 59.18 mm, no head travel during stroke and recovery; maximum active reach 490 mm within 560 mm. No placement, velocity or contact injection. Ten airborne samples preceded the first impact at 2498, exactly as predicted. Impact speed 3.437 m/s at [−0.671068, 1.010121, 0.125529] m; radius 0.226 m; dart top 1.016121 m below the conservative head boundary 1.120892 m.

The uncut stack was visibly riding, not hidden, and the gesture unavailable on all 26 samples from hit through the would-be return, 2498–2523. Maximum displacement from first sample 38.21 mm. Physical money matched the game. No removal request, catch, away state, board placement or sampled return pose. Startle recorded at 2498. The shop’s named and held arguments both identified bought.1.2; the two sibling rows were unchanged. Vince’s darts.bounce, temper +1 and G3.m04 dispatch at 2499; game receipt 2500. G3.05 line start observed at 2544, not required for pass. Dart ended on table.

You won $160 at showdown. Hand ended 5592; new hand playable at 6847 with 52 unique card IDs and matching hands. Physical and logical stacks agreed [You 29, Sal 15, Vince 15, Donnie 14, pot 5]. This is one trajectory, not earlier head-targeted stage or deal flights, the supplied-contact B15541 control, a free-hand test or coverage of other pushes.
