# B16645 · Instrumented stereo comparison, one paid quarter

The first visit **failed** the meter's continuity check. A second separately authorized visit passed the same full check. On that visit, both measured channels matched the expected coin template more closely around the glass landing than in the preceding room mix or against an unused coin template. This is a local instrument reading, not stock verification or a listening test.

## What was measured

The [original observer](observe.mjs) and [diagnostic observer](diagnostic.mjs) ran against identical copied B16627 distribution bytes. Each used one fresh local game page, Chromium 159.0.8154.6, a trusted Sit click, normal pointer and key events and the game's existing step interface, seed 1987 in night.later. After Sit and before the first game tick, CDP located the unique WaveShaper. The graph log records master 4 → limiter 19 → gain 5 → WaveShaper 6 and the original edge 6 → 2. The sole added connection was 6 → 20, a [one-input, zero-output meter](meter.js). No disconnection of 6 was recorded. No API replacement, sound injection, game-state writes, or change to the shipping files, gain, output, limiter or clock.

The worklet forwarded numbers to its own page during two windows only. All sample processing stayed in that renderer. No PCM, music, screenshots, desktop capture, mic or device recording was retained. The two local reference files were decoded only after acquisition stopped, never played by the observer. The log contains game events, graph metadata and numerical summaries, not the input arrays. The browser launcher mutes device output.

The first window checked quiet at tick 0. The other began on tick 2035 before mouse-up, after a $10 purchase, rail break and pickup of made.1. The meter received at least 1,600 blocks before release. Normal hand release occurred at tick 2069. The quarter landed on glass.You at tick 2072, speed 0.651552263 m/s. The sole play for that step was coins.single take 1 at the same [0.2251161, 0.825, 0.3249525], gain 0.246102. One quarter in glass; seat identities unchanged, $190 left, pot $30, total $800. The previous play request was fan.tick at 1999. We stopped advancing at completed tick 2073 while the audio context kept running, before a later fan tick. “Bed” means the adjacent running mix without a new coin request, not an isolated stem or guaranteed silence.

## First visit: invalid measurement retained

[Original log](raw.jsonl), lines 46, 309, 312–320 and 363–365; [exit 1](console.log). Both channels were exactly zero for 121 contiguous 128-frame blocks at tick 0. The initial 1,604 blocks of the second interval were contiguous. Over the full 2,991 blocks the observed frame label 2,292,608 occurred four times in succession, then the next label was 2,293,120. The first unexpected label was about 2.73 audio-clock seconds after the start of the contact bracket. Total span equalled total block count × 128, but the labels were not contiguous. The [full check](measure.mjs) withheld both channels from scoring, so the expected two-channel assertion failed. No claim of repeated content, dropped samples or a product defect follows from those labels.

## Diagnostic visit: full measurement and separate partial check

[Diagnostic log](diagnostic.jsonl), lines 44–46, 294–313 and 356; exit 0. The same meter observed 120 contiguous stereo blocks at tick 0, both channels exactly zero. The second acquisition covered frames [1,857,152, 2,238,592): 2,980 contiguous 128-frame stereo blocks at 48 kHz. Neither channel had an all-zero block or a block identical to its immediate predecessor. The [extra checks](diagnostic-install.mjs) retained the full continuity requirement. No frame was repaired, interpolated or discarded to pass it.

The tick-2072 call was bracketed by context frames 2,069,376 and 2,069,760. The full comparison used 144,000 frames immediately before and 144,000 starting at the first boundary. The release phase recorded a single new source, ID 76. Local SHA-256 checks matched both reference fetches (lines 309–313). The expected template is coins.single.2, index 1, 12,480 frames; the unused control is coins.single.1, index 0, 13,920 frames. Both are stereo Opus references decoded at 48 kHz. Reference choice follows the [piece index rule](https://github.com/BrandonChurch93/VR-Poker/blob/b96002ce8a4c68de198988a499ba32a401c0e5ed/src/sound/player.ts#L702-L705); it does not identify the game's codec.

| Window, channel | RMS | Peak | Expected raw | Control raw | Expected first difference | Control first difference |
|---|---:|---:|---:|---:|---:|---:|
| Bed 0 | 0.02688 | 0.09881 | −0.01465 | −0.01947 | +0.01514 | +0.01459 |
| Event 0 | 0.01850 | 0.07752 | +0.04142 | −0.01970 | −0.40995 | +0.09342 |
| Bed 1 | 0.02214 | 0.08218 | −0.01557 | −0.02233 | −0.00984 | −0.00805 |
| Event 1 | 0.01584 | 0.07600 | +0.12689 | −0.02759 | +0.45433 | −0.10404 |

Line 312 reports signed normalized dot products at maximum absolute match over every complete template alignment per window (131,521 target, 130,081 control). Each reference is the average of its channels. The [same scoring function](measure.mjs) compares raw values and adjacent-sample differences separately, checking the FFT winner by direct dot product. These are descriptive maxima, not independent trials, p-values or a loudness test. In fact the event RMS was lower than the preceding mix on both channels.

The strongest difference matches for the expected template were at +14,182 and +14,173 frames relative to the pre-step bracket. The separately labelled partialOnly diagnostic on line 311 used its own continuity check for the nested ±1 second (750 blocks), with the same event maxima. It is not a replication and could not satisfy the full gate. The offset is a template alignment in a sparsely drawn, deliberately parked simulation, not playback or device latency. Neither signs nor offsets diagnose routing, polarity or left/right defects. The observations do not certify timing, lack of dropouts generally, listener experience or audibility.

## Provenance and limits

[Setup log](setup.log) starts at the first timestamp, excluding eight shell startup lines. Fresh sparse branch from [B16627](https://github.com/BrandonChurch93/VR-Poker/commit/9cfe5d1111fed91d0147a57e2ae3263c829ffce8), tree 023e8ed730906df6892def99f77ede9a0d1cb2ff. Detached 16-blob copy from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 plus 15 checked hashes. Copied matching dependencies and existing distribution built at b96002ce8a4c68de198988a499ba32a401c0e5ed. Index stamp dc7adfa60fe92c27fdd7085696d5a2d71bc80652a3ec8066298cc43351ccbd4a. Site SHA-256 529b88f32a64405b9cfa48392e4647dc1d1644ad8277e2de4c920462416d9645 before and after both visits. Zero page errors, external HTTP requests or missing paths on either visit.

| Start, Dec 21 2026 MT | Estimate / cutoff | Free / required bytes incl. 5 GiB reserve | Exit |
|---|---|---|---:|
| Setup 08:41:50–08:41:58 | 2 / 4 min | 12,416,086,016 / 8,589,934,592; 11,878,404,096 before dependency copy | 0 |
| Original 08:42:42–08:43:53 | 4 / 8 min | 11,218,452,480 / 6,442,450,944 | 1 |
| Diagnostic 08:44:24–08:45:36 | 4 / 8 min | 11,218,272,256 / 6,442,450,944 | 0 |

All three starts consumed. Original raw.jsonl SHA-256 aeb360262d873dd53978443a332bdd35f7f6c414adf6fdd298a8f984674592f6. Diagnostic diagnostic.jsonl SHA-256 5404d9905fc179a471e7715a03bea54682d61e319451541954bff99a1dbfe68f.
