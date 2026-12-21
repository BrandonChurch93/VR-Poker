# B16313 — Recorded keyed speech

In the [baseline](red.txt) all three speakers stayed at the sound row. In the [verification](check.txt) all 374 forward positions and 374 reverse lookups matched the corresponding built head's mouth exactly. This is a numerical offline result, not a listening or headset test.

| Line | World ticks inclusive | Count | Baseline maximum distance | Corrected maximum vs nine-decimal CSV |
|---|---|---:|---:|---:|
| Vince E1.19 | 2398–2510 | 113 | 154.793 mm | 7.57e-10 m |
| Donnie E1.20 | 2523–2660 | 138 | 140.583 mm | 7.70e-10 m |
| Sal E1.21 | 2673–2795 | 123 | 112.285 mm | 6.66e-10 m |

## Scope and timing

Only tools/mix.mjs changed in the product. The shared helper requires a finite placed, non-silent, non-looping line play with the exact speaker key and mouth source. The original recorded sound increment must contain that placement and play identity; the playback log can omit unrelated rows. The take must be a version 1 capture with valid changed-only indexes. Incomplete history falls back to row placement. An unusable pose falls back at that edge rather than borrowing a later sample.

For local audio tick i the track asks for state i+1, using worldAt with its full sound prefix, the world's absolute tick and the caller's config. A play before the take stays negative. A stop or replacement holds the final pre-cut pose for the fade, or the row if it predates the recording. Explicit position sets take over; gain-only sets leave motion intact. There is no second clock, talk-end gate, new gain, or new playback authority. The mixer still owns file duration, silence, missing files, stops, fades, trim, listener, room and sample interpolation.

The 374 forward lookups, including index validation and binding, took 326.58 ms wall time; process CPU delta 397,251 µs user + 4,876 µs system. This is one worker observation including runtime overhead, not a timing guarantee or a whole mix benchmark. The track caches one pose per play. worldAt copies the visible sound prefix per distinct edge; the face logic can read that prefix. No per-sample head reconstruction.

## Shipped stereo

The always-on test creates hand.deal seed 11 with E2.02 and the shipped list. The engine capture's nine sampled positions had a maximum 109.187 mm baseline error, now zero. The dry stereo test isolates that play in 48 ticks and an overlapping excerpt starting 11 ticks later. It checks listener-oriented endpoint interpolation on 38,008 and 29,454 samples above the threshold, respectively. The maximum normalized ear-direction cross-product dropped from 0.03504 and 0.02836 to 1.005e-7 and 9.106e-8. Played records and file selection matched the controls; row-only and missing-men controls remained identical. The interior of a fromTick cut matched the whole mix. This is not a full-hand PCM comparison or a live loading-delay test. Stop, replacement and set controls use separate log copies; they do not change the engine.

SHA-256 of left then right Float32 bytes:

- Onset fixed: 81e8a7368990d8dd8f6dd8eb072e7fa303772707bd5ab017424e9f0597483eda
- Onset tracked: af1fc9ce9168e98ccb090cfc942bea12ef0f9b8ab1ae87fc549e95abaccf882d
- Pre-roll fixed: 37b921c0ca02a0c3e1bda2905b45840e28c0ae9a5e67fc9a471aef48f723c3e4
- Pre-roll tracked: 3e805219fa840bcc3c1993105c4c584eb7df5336432235acc82d71912738d693

## Reproduction inputs and chain

The archive comparison alone skips if neither file is supplied. Both were present and hash-checked here. Use the [B16025 take](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.take.json.gz) as out/work/B16313.take.gz (blob efd7d68f7c8b8c0f04b1fc685c575e15bdedfacc; uncompressed SHA-256 e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80). Use the [B16310 measurements](https://github.com/BrandonChurch93/VR-Poker/blob/f9dfa6149851dbe02dd7b3d7e315a904aeb05d85/tests/B16310/results/ticks.csv) as out/work/B16313.ticks.csv (SHA-256 3716ee60920bd6243de9ca866b19d73eb814614fdb69de704dce1aba91c16758).

- Parent helper only: 58f2bd8144cbf9614d5bf2d896efc4d16ba685aa on 8d32f390946c8b83c6447d2af9c5935742284c3e. No live branch merge.
- Red tests: af734a0ea471cc85cf4a5bdc7c7c981b45e4eb87. Additive missing-file and old-fade controls plus raw red: 8a658b6c4fb85a6e1de6ff07fecfe58bf04c84d0. Final test blob 25bff31ba9fcda5badfbda40e83c63a22ffd1fdf.
- Product: c4003e60bc52d59dd18038beec04d7aa613e6da5, tree 03d01051bc8fbaf8a62cc4711286847953aa4dd0. tools/mix.mjs blob a1684039d63a51008bb5f1f536f542addc95ef59.
- Raw red SHA-256 61c7e0d03667c37c644175db1550b965b2b7910474653aaa37562a4f5db207e2. Raw check SHA-256 8509d0bde61f05f48f0f7de453bf27a47be0c41a7595d702e27beb2502adc417.

## Starts, December 21, 2026 MST

1. 04:41:30–36 (90/180 s), 17,632,206,848 bytes free. Exact helper and fixture verification. Checked 15 pins via the out/work copy and manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0; repeated before each verification component.
2. 04:42:08–31 (60/120 s), 17,597,759,488 bytes free. Vitest 4.1.12, tests/B16313/mouth.test.ts, verbose, 18.82 s; four failed, one passed, exit 1.
3. 04:43:05–48 (100/200 s), 17,597,571,072 bytes free before Vitest; 17,597,558,784 before typecheck. Vitest run tests/B16313/mouth.test.ts tests/tools.places.test.ts tests/tools.mixsilent.test.ts --reporter=verbose: 25 passed, six new and 19 stock, 23.74 s, exit 0. tsc --noEmit exit 0. No further starts.
