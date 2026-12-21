# B15986 · First shuffle voice readiness

The [observed hand](https://github.com/BrandonChurch93/VR-Poker/blob/a468be4d1f4e5205a1697a7908aba9e7bd410ef6/tests/B15967/receipt.json) supplies the ID and interval, **not a claim that the observed line was silent**. A2.m01 was set off at 3629 and A2.01 started at 3648. This isolated fixture supplies that ID through the registered talk reader over 19 draws. No game replay, actual browser, playback, listening, wall-clock timing of the voice, or face gate measurement.

The [J](https://github.com/BrandonChurch93/VR-Poker/commit/0df5bb02224f0ceb82410a564d7eed6f2e5b9648) and [K](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539) revisions agree for public/audio, src/sound, src/talk, src/core/packs.ts, script and config. K supplies every file. The test uses a reduced four-pack directory and stub transport, the real pack cache and live sound draw, a device graph stub, and FFmpeg decoding of shipped Opus bytes. No fake files. A2.01 SHA-256: `14066d24fc3da514bf8729a9c35b8e139247f77644a9e482111a230f8a6ff54e`.

## Two starts

Vitest 4.1.12, estimate 15 seconds and kill cap 30 seconds each, verified external reference copy 15/15 via VRPOKER_REFERENCE_COPY at each preflight. Both used [the same test](resident-shuffle.test.ts), blob `5c18d107d7fce87a23201bdf134c23b3b74a76ae`, SHA-256 `d9c3af658c5c55b74a48d0e9c932815fd16cf3ae22c12a9136e181c375cedff5`, present as an untracked file beside each revision. No third start.

```sh
timeout --signal=KILL 30s node_modules/.bin/vitest run --project unit tests/B15986/resident-shuffle.test.ts
```

| Start (UTC Dec 21) | Base and tree | Direct resident control | Live draw before line start | Outcome |
| --- | --- | --- | --- | --- |
| 1 · 08:46:15 | K, tree 3ab7d8f6e4fad7a44c0e6c12a6622334b716ad6f | ready, loaded, [113280] | false, waiting, [] | exit 1, 1/2 passed, assertion line 116, 3.70 s Vitest / 6.012 s wall |
| 2 · 08:46:31 | [product-only change](https://github.com/BrandonChurch93/VR-Poker/commit/60cb986f427b48674f91567354351cae86ae2950), tree 315eaa68e1482f6832e59ee36db013c02e2c4f77 | ready, loaded, [113280] | ready, loaded, [113280] | exit 0, 2/2 passed, 3.44 s Vitest / 5.525 s wall |

Both preflights: 15 GiB free, 7.1 / 7.0 GiB available memory, one-minute load 0.08 / 0.21, no competing node, FFmpeg, Vitest, Chrome or Blender process seen. Each lengths array counts samples per actual A2.01 decode at 48 kHz (113280 = 2.36 seconds). No device sources started. Nonresident, capture-frame, stood-up and unqueued checks left the line waiting. The active positive control uses the existing readFarewell method with this ID, not an exit event.

All four observations logged exactly the same stub requests in order: audio/manifest.json, packs/manifest.json, index, packs/beds.bin, packs/welcome.bin, packs/effects.bin, packs/first-night.bin. No new request during the measured draws. cards.deal still waiting throughout the measurement; gates released in teardown.

## Why the order matters

- [Background and prefetch](https://github.com/BrandonChurch93/VR-Poker/blob/60cb986f427b48674f91567354351cae86ae2950/src/sound/loader.ts#L668-L704): the button and packed opening replies precede played effects, which precede A2. The five cards.deal pieces can occupy all four background slots while the independently warmed first-night pack is already complete. Presence in a pack is not a loaded line.
- [Draw order](https://github.com/BrandonChurch93/VR-Poker/blob/60cb986f427b48674f91567354351cae86ae2950/src/sound/index.ts#L233-L269), by inspection: exit and normal play are mutually exclusive. At nightOver only queued E9 farewells and remaining fixed goodbye lines use this reader. Otherwise seated live play first handles purchase preferences and paid/menu resident replies, then offers only currently queued A2 IDs. No preemption of an occupied slot. The first eligible job uses the [existing one-at-a-time resident reader](https://github.com/BrandonChurch93/VR-Poker/blob/60cb986f427b48674f91567354351cae86ae2950/src/sound/loader.ts#L1204-L1235), not a network demand. Ordinary wants then player sync follow. No concurrent paid/exit case was launched.
- [The talk checks readiness](https://github.com/BrandonChurch93/VR-Poker/blob/60cb986f427b48674f91567354351cae86ae2950/src/talk/engine.ts#L769-L783). A stamped [silent row bypasses demand](https://github.com/BrandonChurch93/VR-Poker/blob/60cb986f427b48674f91567354351cae86ae2950/src/sound/player.ts#L958-L974). Normal playback demand is not a rescue path for it. This change only improves the chance that the file is ready before the stamp.

Code-only limit: other ordinary queued speech can have the same problem while still waiting inside a complete pack. This is not universal. Already fetched or loaded files, missing audio, a separate face gate, immediate starts, already stamped rows and later entries of a started sequence are distinct. A general rule should prioritize actual [unstarted spoken heads](https://github.com/BrandonChurch93/VR-Poker/blob/60cb986f427b48674f91567354351cae86ae2950/src/talk/engine.ts#L1002-L1011) on the same lane without bypassing paid/menu expiry or exit ownership. No such generalization was tested here.
