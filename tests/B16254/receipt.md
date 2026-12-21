# Paid delivery in a recorded night — B16254

The shipped slide stayed at Sal even as the purchased flare moved. The offline mix now uses the recorded purchase's position. This does not move the log entry, extend the file or change the live player.

## Scope and ancestry

- B16253 base 1eb2bbbbfd56c0e1ed6163d5758264541586bc2b, tree 2d96556b4517ab020303642988e4dc016f914600.
- Regression ce59316541e9fa0942febbcc80615e9ec28db3ed; type annotation only 19b82184f539829c1687e3b59c53908bf08add60 adds tick to the row parameter at slide.test.ts:30. No runtime or assertion change.
- Product 7277055fd0daadca3338b1c7d66e66cf7031cd8d, tree 02a90402eb9093a92f15a7c0b3488acb44e26dee. Only tools/mix.mjs changed in this commit. SHA256 73d6614f942fc435d085c1997625a1f5001a388c6bc101795c71b71df12b54f6; final test 5b51d1706ae08a6bacdbe21ddf55fb3c459b3cee97841708b0f9f0cd4ca26bbc.

## Recorded route

The test serializes and parses a 900-tick shop.flare world take, then isolates the unmodified single slide event in a private 100-tick view starting at absolute tick 739. The row is at 747, the sliding serve begins at 748, and bought.1 first appears at 749. The table reads the serve one tick behind. Receipt 827, terminal pose 828. At 749, 788 and 828 the model centres match the independent live trace in B16247 proof ab61ca378d9092f1499741cb526938fab6918680, tests/B16247/b16247-verify.log:67.

Each of 80 tick states was drawn with the CPU shop scene. One visible mounted holder with the right purchase and thing IDs had its rotated model middle on the recorded thing each time. The mixer callback missed 91 positions including the post-arrival tail on the static fallback before the fix, zero after. This checks transforms at 60 Hz, not pixels, occlusion or headset playback.

The dry mix uses public/audio/opus/sfx/shop.slide.2.ogg, index 1, SHA256 aae18fc12a34d03a270d77c29db76800fc13949129c311c0a6b7c47a9ab4f4ba. Source and kept duration both measured 1.18 seconds, rate 1, zero offset: 56,640 samples at 48 kHz, ending at absolute tick 817.8. No landing sound was added. The 69 nonzero moving windows from local ticks 10 through 78 were checked at 800 samples each against the two endpoint placements for the recorded head. Before: 69 outside bounds. After: none. Right-minus-left share of energy at local 12, 49, 73 changed from 0, 0, 0 to 0.213019, 0.327544, 0.444050. Cut interiors matched the full mix; the lead-in and post-file samples remained silent.

## Stereo SHA256, left then right Float32 bytes

- Moving after: 18f8e89345e555d8f2bcbfb9e7a7949eb890d5b5c743b3998fa62d0ecc84ee25
- Moving before, identical to the no-track control before and after: e4aa536c56fbdef9e5a872088d91d2f9fcb30a93847a356718ebb82190351319
- Stationary Sal, unchanged: f5b8d5589a3307bfb5704b364fd2a4cd066486ed43ecb0740acb79786ca24975
- Vince's E4.08 bowl down event with competing purchase slices, unchanged: 6e40b15759e0b2b484b69c9c93b1ea20dd25cdacbb29a119b52c14f1b1960efa

## Three starts on 2026-12-21 UTC

Each group had a process watchdog. The 15 external reference copies were checked before setup and each command, followed by available bytes. No retry, GPU, asset change or audio output file.

1. 11:06:03 setup: 1.607 s (70/140 s), 17,311,473,664 bytes. Verified exact base, reference and package trees; reused dependencies.
2. 11:06:37 regression: 11.343 s (90/180 s), 17,311,223,808 bytes. Two expected failures, one pass. The paid stereo and interruption tests failed, the static controls passed.
3. 11:07:14 verification: 52.188 s combined (200/400 s), 17,311,076,352 bytes before Vitest and 17,311,059,968 before npm run typecheck. All 47 tests passed in nine serial files; typecheck passed. Files: tools.places 15, tools.mixsilent 4, tools.mix 3, B16217 listener 5, B16231 flame 4, B16235 ears 4, B16246 flare 3, B16253 tape 6, B16254 slide 3.

Commands after guards:

    node_modules/.bin/vitest run --no-file-parallelism tests/B16254/slide.test.ts
    node_modules/.bin/vitest run --no-file-parallelism tests/{tools.places,tools.mix,tools.mixsilent,B16217/listener,B16231/flame,B16235/ears,B16246/flare,B16253/tape,B16254/slide}.test.ts
    npm run typecheck

Raw log SHA256:

    371f4b1afe39e8737b96a34d50133ac41f30f77f46051018c91caed95ab10687  b16254-setup.log
    ea210b9c2757d4f8c66c4bb62d846eacb52f2f6fad7ba82eb49ead687f2ffbd5  b16254-red.log
    7001e3bae317cbd7dbcc21cc13eed425317b350a37737c344c9bf405375d528b  b16254-verify.log
