# B15829 · The rake before the review-hand cut

The omitted source tail contains a transient, not just digital silence. This note preserves previously observed B15829 decoder statistics; there is no separate saved decoder transcript. No new measurement, render or listening assessment was made for this note.

The [B15822 receipt](https://github.com/BrandonChurch93/VR-Poker/blob/15368d228b18abdbad1f14dfb79a36efd19bb98d/tests/B15822/README.md) identifies the recording. [B15823 row 235](https://github.com/BrandonChurch93/VR-Poker/blob/15368d228b18abdbad1f14dfb79a36efd19bb98d/tests/B15822/B15823.tsv#L235) gives money.rake at 7668, first visible at 7761. The earlier inspection of the retained take, not the TSV, supplied take index 0, rate 1, offset 0 and gain 0.323573. The [offline selection rule](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/sound/testing/offline.ts#L301-L306) and [manifest](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/public/audio/manifest.json#L615-L638) select money.rake.1. The [player age rule](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/sound/player.ts#L905-L915) rejects it before playback.

Prior FFmpeg observations: decoder-aligned stereo at 48 kHz, first 73,600 frames excluded (92/60 s), 70,400 remaining. The primary Opus blob was 0bb9e87848b7e310a36910f64eb5af42d631122d; fallback MP3 b5c4cf8988f5617d61114aa8882a72f73eacf2a3. Values below are sample levels in dBFS, not true peaks.

| Tail | Left peak | Right peak | Combined RMS |
|---|---:|---:|---:|
| Opus decoded | −10.452 | −11.175 | −41.519 |
| Opus with row gain only | −20.253 | −20.975 | −51.320 |
| MP3 decoded | −10.924 | −11.331 | −40.928 |

Opus peak: source frame 109,563, or 35,963 frames (+0.749229 s) after the cut. The 0.7–0.8 s window had RMS −32.354 raw, −42.155 with [row gain](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/sound/player.ts#L868-L870). These are source estimates before placement, masking, room and mastering, not proof of an audible gap.

The [film input](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/tools/mix.mjs#L318-L324) retains negative ticks and the [mixer](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/tools/lib/mixer.mjs#L657-L670) advances the source accordingly. Do not add a duplicate. If a separate film edit needs continuity and lacks that tail, carry the preceding mix through the cut or use one aligned continuation, not both. Leave the in-window rake at 16920 and live policy untouched.
