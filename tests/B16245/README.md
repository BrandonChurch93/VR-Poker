# B16245 · Donnie, E1.20 · Same seat, turning head

The original listener turns during one uncut sentence. In the [previous mixer](VR-Poker-E1.20-before.wav), “the last guy” favors the right channel by 9.33 dB. In the [updated mixer](VR-Poker-E1.20-after.wav) it favors the left by 1.20 dB. That is a **10.53 dB shift in channel balance**, with identical recorded inputs and −18.0 LUFS in both files.

Donnie, 0.000–2.300 s: **“Yeah, the last guy touched the pot.”** The turn is already underway on “Yeah,” and settles by the next word. Listen at moderate volume. Each file lasts 3.800 s including room decay and padding. The rest of the table is intentionally absent.

## Word measurements

Positive values favor the right. Values are ten times the base-10 logarithm of right energy divided by left energy, computed from the saved PCM over each shipped word interval, including the stereo room. A common stereo master gain cancels in this ratio.

| Word | Excerpt seconds | Before, dB | After, dB |
|---|---:|---:|---:|
| Yeah, | 0.101–0.343 | +9.31 | +6.19 |
| the | 0.706–0.787 | +9.20 | −1.57 |
| last | 0.868–1.089 | +9.36 | −1.18 |
| guy | 1.170–1.271 | +9.21 | −1.16 |
| touched | 1.392–1.614 | +9.32 | −1.17 |
| the | 1.675–1.735 | +8.90 | −1.47 |
| pot. | 1.796–2.078 | +9.26 | −1.63 |

During the first and last 100 ms of “Yeah,” the previous mix goes from +9.18 to +9.22 dB; the updated mix goes from +7.63 to +4.28 dB. The combined “the last guy” comparison uses 0.706–1.271 s. See the [independent PCM measurements](pcm.json) for exact sample indices and orientations.

| 48 kHz stereo PCM16 · 182,400 frames | FFmpeg R128 LUFS | FFmpeg true peak dBTP | Sample peaks L / R dBFS | Stock master gain dB |
|---|---:|---:|---:|---:|
| Before | −18.0 | −1.0 | −10.80 / −1.40 | −0.18 |
| After | −18.0 | −3.0 | −3.43 / −3.63 | −0.19 |

The stock meters report −1.01 and −3.02 dBTP. The isolate uses production room and level settings, not manual gain or the original hand’s full-program master. The comparison is offline and numerical. These are not browser recordings, a new capture, hardware tracking, a listening verdict or a whole-hand export.

## What was held constant

- The [B16025 R recording](https://github.com/BrandonChurch93/VR-Poker/tree/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025) is a scripted world take. Its uncompressed SHA-256 is e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80. Original start tick 2078; [2522,2660) in the night is [444,582) in R, 7.400–9.700 s. No stop, cut or replacement.
- [Identical mixer input](projection.json) in both runs, SHA-256 912451a65f195138d83ac661c52b1871587bf0af12cdb2eedcc053051db552ca. One unchanged event from Donnie.mouth [0.6654,1.2062,−0.0014] m with gain and rate 1. Original absolute play tick and exact held head poses sampled at local ticks, no inserted transition. This minimal projection is not a standalone gameplay take. Across the active 138 ticks: **one head position** [0,1.2,0.9] m and 86 distinct recorded orientations. No moving prop, substitute path or position-only track.
- Same [shipped Opus](../../public/audio/opus/voice/E1.20.ogg), Git blob f711871b4e92bcb3d22a8e5823ace27c31d309e6, SHA-256 7836d0429ccff0e06a237d2916a6075d66bc6e96e41058b000cc7a7250f521e0. [Donnie cut](../../ASSETS.md#L1453) from rest.E1.m02.take1, [ledger row 556](../../audio/LEDGER.csv#L556), ElevenLabs eleven_v4. Existing project recording, no generation, no new credit use, historical 25,407/25,000. The [asset terms](../../ASSETS.md#L53) note that commercial use depends on [ElevenLabs eligibility](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform); ledger alone does not verify plan or beta status.

## Execution and audit

The [before record](before.json) uses 911f0c7021b8b5ec18be237d6a26a807bfb97c06, fixed facing −Z. The [after record](after.json) uses e8e20de5c9cd705988f09dbd0a09dbe757ca532b, projecting onto the recorded head axes. The [product change](https://github.com/BrandonChurch93/VR-Poker/commit/e8e20de5c9cd705988f09dbd0a09dbe757ca532b) touches only tools/mix.mjs and tools/lib/mixer.mjs. Observer d1f79a50ec7c27e1773a0d57834fb09e197e3743 adds only the two proof scripts to the after tree. Both checkouts were clean.

All three starts on December 21, 2026, Mountain time; logs use UTC. Each guarded stage had over 16 GB free and a separate 15/15 verified reference copy with manifest Git hash 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0.

1. [Setup](setup.log), 03:58:01–03:58:14, PGID 6431, 65 s estimate / 130 s hard. Separate sparse roots with the same lockfile and local pinned dependencies. Original R.json hardlinked read-only by usage, not altered.
2. [Serial mixes](mix.log), 03:58:42–03:58:52, PGID 6973, 75/150 s, 9.944 s. [Observer](observe.mjs) executed once per checkout, shipped mixTake and stock wavBytes. No whole hand mixed.
3. [Independent audit](audit.log), 03:58:56, PGID 7276, 45/90 s, 0.604 s. [PCM reader](pcm.mjs) imports no product code, checks identical event, timing, source, gain and projection, and reads existing WAVs only. FFmpeg ebur128=peak=true with null sink; unmodified logs compressed as [before](before-r128.log.gz) and [after](after-r128.log.gz).

Recipe: in sibling clean checkouts B16245-before and B16245-after at the exact commits above (after includes the observer), place the uncompressed R take in B16245-after/out/work/B16245/R.json. From their parent, with the same disk and reference gates and deadlines as logged:

```sh
observer="$PWD/B16245-after/tests/B16245/observe.mjs"
for side in before after; do
  (cd "B16245-$side" && VRPOKER_REFERENCE_COPY="$PWD/out/work/B16245-copy" node "$observer" "$side") || exit 1
done
(cd B16245-after && VRPOKER_REFERENCE_COPY="$PWD/out/work/B16245-copy" node tests/B16245/pcm.mjs)
```

Output SHA-256, 729,644 bytes each:

- Before: 3e7f51034cf0e8edae5b3558ad51efa027262687ee0c5b86cf6c8cbe48ceb33b
- After: 018995e297c201e145007f6b50905fdbc87889225b27e25218e93be9cd2a67d5
