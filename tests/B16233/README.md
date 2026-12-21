# B16233 · The lighter changes sides

Compare the [fixed-source control](VR-Poker-Flame-fixed.wav) with the [moving lighter](VR-Poker-Flame-moving.wav). Both use the very same recorded head path. In the last half-second before the stop (4.717–5.217 s), the fixed source favors the left channel by 18.88 dB. The carried lighter now favors the right by 6.63 dB, a **25.50 dB change in channel balance**.

Keep the volume moderate: the low-level flame has a brief peak at 3.984 seconds in both files. This is a measurement of isolated offline audio, not a listening verdict, headset recording, old-mixer comparison, or export of the full scene.

## Listening map

Signed right-over-left level, dB. Negative favors the left. The same room return is enabled in both; the fixed source still changes relative to a moving head.

| Excerpt time (s) | What the replay does | Fixed | Moving |
|---|---|---:|---:|
| 0–0.200 | Before the play | silent | silent |
| 0.283–0.583 | Lighter held left | −4.47 | −4.47 |
| 0.917–1.250 | Moves inward | −4.47 | −1.74 |
| 1.583–2.750 | Near center | −4.53 | −0.51 |
| 3.683–3.917 | Returns left | −4.49 | −4.43 |
| 4.083–4.250 | Crosses the listener | −3.82 | −0.09 |
| 4.717–5.217 | Held to the right | −18.88 | +6.63 |
| 5.217–5.267 | Three-tick stop fade | −17.62 | +6.32 |
| 5.267–6.267 | Room decay | see receipt | see receipt |
| 6.267–6.467 | After room | silent | silent |

The [PCM receipt](receipt.json) gives exact half-open tick ranges, channel power ratios and stereo RMS. On the moving sample, RMS goes from −46.36 dBFS before the stop to −51.23 during the fade, −76.83 over the following 200 ms and −101.03 for the remainder of the room window. Silent windows have zero sample energy in both channels. Signed dB is ten times log10 of right energy divided by left energy; a common stereo gain cancels in that ratio.

| Stereo 48 kHz PCM16, 310,400 frames each | Integrated LUFS | True peak dBTP | Sample peaks L / R dBFS | Stock master gain dB |
|---|---:|---:|---:|---:|
| Fixed | −25.29 | −1.01 | −2.30 / −6.60 | +4.37 |
| Moving | −24.56 | −1.01 | −2.30 / −6.03 | +4.53 |

No manual level changes. The game's peak ceiling constrains both isolated programs. Neither gain is the master of the original night. The isolate omits all other rows, including speech, strike, lid, spray, fire and music; no competing voices trigger ducking here.

## From hands to PCM

1. The exact [B14962 input file](https://github.com/BrandonChurch93/VR-Poker/blob/f1de6de758a14c44d11d9d2c6c74c09c8e380a9b/deliver/looks/B14962/B14962.inputs.json.gz) is an earlier scripted finger-pose trace, not hardware tracking. Verified gzip Git blob 168b336594c2e068bd5deb4299d402f4eb086c19 and both SHA-256 values in [capture.json](capture.json). No rerun of the original input planner. The [earlier browser replay](https://github.com/BrandonChurch93/VR-Poker/blob/57de62dd70ab47260d01d2afc0da8f72a3b2f15b/deliver/looks/B14970/README.md) did not record audio.
2. The [capture observer](capture.mjs) loaded local manifest timing and passed all 3,539 unchanged input rows through makeWorldTake, worldTakeText, parseWorldTake and worldAt. Night.later, seed 1987, 60 Hz, byHands, no autoplay, hands reach enabled. Serialized take: 119,638,141 bytes, SHA-256 5bf2bb1fdbc6eb41198ce1489bfded9f74beceae2bc78c832bb505faf689ebac. The raw intermediate stays in ignored work storage. Recovered script digest matched the uncompressed input. Max shoulder-to-wrist distance in the stepped states was 540.001 mm or less on either arm, under 560 mm; peak lean 265.233 mm or less, under 350 mm.
3. Captured play tick 1447, stop 1748, source thing:lighter. An input tick publishes the next world state. Through states 1448–1748 the lit lighter stayed in the left hand with 126 distinct positions, spanning −113.95 to +242.40 mm horizontally relative to the head. The first positive offset is state 1685 (4.167 s in these files). State 1749 shows release and flame off. See [motion by state](motion.jsonl).
4. The [pair observer](pair.mjs) selected only that original play and stop. Its [projection](projection.json) is a compact mixer input, not a standalone world take. It preserves absolute sound ticks and the unrounded captured head and lighter positions over states 1435–1823, with local slice indices. Only the control substitutes the ignition position for subsequent lighter positions. Both run stock mixTake with shipped enabled, normal room, gain, release and fixed −Z orientation. The [source tracker](../../tools/mix.mjs) retains the last active position for the fade. Head path SHA-256 is identical in both records.

## Reproduction and custody

Product 80e827fab2c4a5e5d71fa7c59907467ee7d76c73, tree 0942d302109307624c062ee4135077f997fdbb5b. Clean observer commits 2b0f9050c794584233df87558c1dcb4438aded8c (capture) and 63623801e44d6df2fe1c84e9f338eb26f6e283cd (pair) differ from that product only under tests/B16233. Logs are raw UTC; times below are December 21, 2026 Mountain time.

- [Setup](setup.log), 03:52:02–03:52:12, PGID 4402, estimate 60 s / kill 120 s, exit 0. Sparse tree, hardlinked local pinned dependencies with identical lockfile, separate reference copy outside tracked paths, 15/15 checksums and manifest Git hash 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0.
- [Capture](capture.log), 03:52:38–03:52:57, PGID 4919, estimate 180 s / kill 360 s, 19.243 s, exit 0.
- [Serial pair](pair.log), 03:53:23–03:53:27, PGID 5273, estimate 90 s / kill 180 s, 4.206 s, exit 0. No fourth start. Free space exceeded 5 GiB at all guards.

Recipe with the verified input in out/work/B16233/ and original project pins, from the clean observer root with fresh output names. Parent shells checked disk and the separate reference copy before each launch.

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16233-copy" VRPOKER_HANDS_REACH=1
timeout -s KILL 360s node --max-old-space-size=4096 tests/B16233/capture.mjs
timeout -s KILL 180s node --max-old-space-size=4096 tests/B16233/pair.mjs
```

Audio: [shipped lighter.flame](../../public/audio/opus/sfx/lighter.flame.ogg), piece 1, selected loop 0.5–6.5 s of the seven-second file. [Ledger line 51](../../audio/LEDGER.csv#L51), [retained cut](../../ASSETS.md#L1814), [project terms](../../ASSETS.md#L53). Existing ElevenLabs effect only. Commercial use is conditional on eligibility under [ElevenLabs terms](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform); the ledger alone does not establish plan or beta status. No new calls or credits; historical 25,407/25,000 unchanged.

Each output is 1,241,644 bytes. SHA-256:

- Fixed: 6cfa42e37e9c8f15b6df9c1bbd6a1e6347bd6e58d0752a9b5c40f1d0bcce8c14
- Moving: 87e9f5f5092d3364303b0bb77ade94ec28eb6dc4d1febbbfac0de5e23e8d4437
