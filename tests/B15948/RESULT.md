# B15948 · Why four lines remain excluded

Documentary review only, 21 December 2026. No new run, test, decode, render, listening claim, product edit or threshold change. The two schedules intersect at file boundaries; the checked sound spans do not. No playback correction is justified by this evidence.

## Preserve the original result

[B15937 #1 receipt](https://github.com/BrandonChurch93/VR-Poker/blob/0c78f5a727bcdf43d1ebef2d291211c884d1015c/tests/B15937/receipt.json) on X b95e17eb6c27c5aad5ef266e36aea3328a3a64bd and [#2 receipt](https://github.com/BrandonChurch93/VR-Poker/blob/491b00923038b70bf43c70e309c1fae1631f2b89/tests/B15937/receipt.json) on 6dac2d125d31a215f4a4eb8b8c71c683f4d5cc31 both exited **1**. Both have integrity true and primary null. A1.10, G3.20 (primary), A1.11 and G3.21 remain excluded for another voice; none gets a margin or verdict. G3.17 began before Play. Only G3.19 qualified, [978432, 1139952), 8.616204 → 13.403597 dB against 10 dB. Thus allMeasuredPass changed false → true, not the overall exit. See [B15942 comparison](https://github.com/BrandonChurch93/VR-Poker/blob/491b00923038b70bf43c70e309c1fae1631f2b89/tests/B15942/RESULT.md).

Both receipts record identical lines, events, source schedules, sync frames, exclusions, file hashes and player statistics. Warm first-set Opus, live mode seed 1987, one hand at ante, paid deck, Play tick 973. These are offline Web Audio observations of the player, not real hardware timing or a second capture-mixer run. The [frozen observer](https://github.com/BrandonChurch93/VR-Poker/blob/136f151c817d45bedad1bae3ec99e764c14c0ace/tests/B15937/ear.mjs#L170-L173) rejects any other scheduled line entering the candidate's decoded interval, even if both edges lie outside measured sound. That rule is unchanged.

## Schedule arithmetic

Receipt fields lines, events, starts and suspends. Times are frames at 48 kHz, end exclusive. All six start at offset zero, rate 1, cutTick null. Each decoded length equals the nearest frame to [listed seconds](../../public/audio/manifest.json) × 48000 (manifest SHA-256 60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a). No extra codec duration is needed to explain any intersection.

|Line|Game ticks|Seconds|Source start|Frames|Natural end|Sync phase|
|---|---|---:|---:|---:|---:|---:|
|G3.17 Donnie|880–1082|3.370|704896|161760|866656|96|
|A1.10 Sal|1082–1222|2.330|866432|111840|978272|32|
|G3.19 Donnie|1222–1424|3.365|978432|161520|1139952|32|
|G3.20 Sal|1436–1560|2.070|1149696|99360|1249056|96|
|A1.11 Sal|1560–1698|2.300|1248896|110400|1359296|96|
|G3.21 Vince|1698–1769|1.180|1359232|56640|1415872|32|

The [talk engine](../../src/talk/engine.ts#L283) [rounds each listed duration](../../src/talk/engine.ts#L447) to the nearest game tick at 60 Hz, or 800 frames per tick. The [observer sync](https://github.com/BrandonChurch93/VR-Poker/blob/136f151c817d45bedad1bae3ec99e764c14c0ace/tests/B15937/ear.mjs#L130-L143) is post-step, using OfflineAudioContext suspend boundaries. Phase = observed start minus (event tick + 1) × 800. For adjacent game lines, intersection = previous frames minus game duration × 800 plus previous phase minus next phase. Equivalently subtract next start from previous natural end. These three are positive:

|Join|File residual + phase difference|Intersection|Checked sound gap|Checked word gap|
|---|---|---:|---:|---:|
|G3.17 → A1.10|161760 − 202×800 + 96 − 32|224 (4.67 ms)|6976|13744|
|G3.20 → A1.11|99360 − 124×800 + 96 − 96|160 (3.33 ms)|7040|9488|
|A1.11 → G3.21|110400 − 138×800 + 96 − 32|64 (1.33 ms)|7136|10592|

Gaps use manifest timing.passed, not a new signal measurement: next start + next sound.from × 48000 minus previous start and previous sound.to × 48000. For words use the next first word start and previous last word end. The corresponding sound boundaries in file seconds are 3.250 → .030, 1.950 → .030, 2.180 → .030; word boundaries 3.109 → .030, 1.909 → .040, 2.139 → .061. The gaps concern the source, not reverberation, output silence or audibility. [Section 6](../../kit/12-SOUND.md#L72) and [config](../../config/showcase.json) use 10 ms slices and a 40 dB relative silence criterion, not digital zero.

For Sal specifically, 2.07 × 60 = 124.2 ticks. Rounding to 124 accounts for the entire intersection. His prior sound ends at 1243296; the next starts at 1250336. The 146.67 ms sound gap includes the preceding line's actual measured extent, not just words: G3.20 starts sounding at .030, long before “Turn” at .824. Do not trim its scripted groan. The 160-frame meeting lies in the last 120 ms of trailing and first 30 ms of leading measured quiet. Neither room return nor limiter lookahead enters this calculation.

## Rules, playback and capture

- [Scripted deck exchange](../../script/VR%20Poker%20-%20Buy%20Menu%20Lines.md#L103-L107), [ante reminders](../../script/VR%20Poker%20-%20Script.md#L349-L350), [moment levels](../../script/moments.json#L11506). Both level 1 reminders were set off before admission (956 → 1082 and 1496 → 1560). The level 2 Play sequence was set off at 973. The game intervals meet, never overlap at these joins. [Talk rules](../../kit/11-TALK.md#L213) and [checker](../../src/talk/check.ts#L84-L85) compare end strictly greater than next start, with special cases unnecessary here. [Sound timing](../../kit/12-SOUND.md#L97) must not drive the game from the audio clock. [Addendum 009](../../kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md#L30-L35) protects wordless leads and cut boundaries in measured silence.
- [Sound writer](../../src/sound/system.ts#L205) emits no stop row on ordinary completion. [Live player](../../src/sound/player.ts#L933-L942) replaces the same line:Sal key at 1248896; [50 ms fall](../../src/sound/tuning.ts#L51) schedules stop at 1251296. This cannot extend the nonlooping file past 1249056. No held-decode delay or authored interruption here. Other two joins use distinct speakers.
- [Capture mix](../../tools/mix.mjs#L513) and [offline renderer](../../tools/lib/mixer.mjs#L625-L715) place rows on integer ticks rather than these suspend boundaries. With the same input lengths this implies raw file intersections of 160 / 160 / 0 frames before fades. Same-key replacement sets [endTick](../../tools/lib/mixer.mjs#L475); [duck span](../../tools/lib/mixer.mjs#L506-L510) ends at earlier of replacement or natural end. A fall can continue, but sample reading breaks at file end. This is code-derived, not a measured capture result.

## History and bounds

[B14699](../boombox-replies/playback.test.ts) covers deck replies and invalidation, [B8919/B8932](../talk.antenudge.test.ts) reminder eligibility, [B11262](../talk.stoprows-live.test.ts) stop ownership, [B3745](../livesound.heldlines.test.ts) and [held cuts](../talk.heldcut.test.ts) delayed decoding. These are distinct questions, not evidence of a warm-file speech collision. No historical suite counts inferred from source files.

The [Dec 15 gag record](../../pipeline/sound/scratch/look/finish/gag-voices.txt#L12) documents one exit 1, G3.20 ticks 950–1074 then A1.11 at 1089, a different schedule. [B15915](https://github.com/BrandonChurch93/VR-Poker/blob/356110b7e1ef7dad5ae1235fd7f42770ed33a3c3/tests/B15915/RESULT.md) one synthetic start exit 1. [B15919](https://github.com/BrandonChurch93/VR-Poker/blob/39a4529663a9d37e0d907d2e9f369511f23e6bdd/tests/B15919/RESULT.md) one partial start exit 1; its 13 worklet block timestamp mismatches are not these source intersections. B15937 two starts exit 1 each. B15942 one focused routing start exit 0. B15948 zero starts. No retries or new authorization implied.
