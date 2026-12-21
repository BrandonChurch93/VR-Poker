# B16840 · Donnie reacts to two player decisions, then Sal interrupts

MEASURED: both ordinary first-hand decisions fired Donnie's F1.43. In the separate staged voice reader, Sal's **different-speaker** response disconnected the proposed voice after 200 ms on both paths. No approval or product change. This is an engine, face and audio-scheduling record, not a listening test or an image.

## Normal player inputs

Use night.later with autoplay off. Times below are 60 Hz ticks. A key is stamped by pokerKeys at the input tick; the next published world contains the event. No forced deck, cards, seat, holds, gesture, line pick, head position, action, witness or sound event. Silent face file loaded from the base. The 635 timed lines and the preset memory are unmodified.

| Seed | Input sequence | Engine result | Published witness | Interruption in [third.log](third.log) |
|---|---|---|---|---|
| 268 | A 355, X 1409 | Donnie checks 1221, You fold with check free 1409 | 1410 | Sal B1.m05 / B1.13, setOffTick 1409, startTick 1421, published 1422, lines 29–39 |
| 3 | A 290, B 1312 | Donnie bets one stack 1074, You raise two over Donnie 1312 | 1313 | Sal B1.m04 / B1.11, setOffTick 1312, startTick 1324, published 1325, lines 49–57 |
| 268 control | A 355, X 1225 | Free fold accepted while Donnie is still knocking | None | No F1.43. Donnie's own A6.08 follows, lines 60–66 |

On both positive paths, talk.coming, started and speaking were empty at ages 0, 1 and 11. There was **no line or start frame in talk.coming at onset**. At age 12 the normal Sal row was in started and speaking. These are samples of published state, not an inspection of the dialogue engine's private queue. Donnie's witness was still active at disconnect. The [global speech veto](https://github.com/BrandonChurch93/VR-Poker/blob/a02177fb9794dc73be0d29957ffd238e23211dbf/src/sound/wordless.ts#L62-L68) cancels the private source and the [player](https://github.com/BrandonChurch93/VR-Poker/blob/a02177fb9794dc73be0d29957ffd238e23211dbf/src/sound/player.ts#L1828-L1840) ends it with zero fade and drops its nodes.

## Measured separately

- [Observer](observe.test.ts.txt), [trace](second.log), lines 40–49: the two responses were discovered using ordinary keys after waiting for idle. Clock named F1.43 at age 0 with a neutral initial face; left squint rose by 77/255 against a read-only witness-free comparison. Canonical jaw delta zero. With only the staged visual alias supplied through a test-local Vitest override, the baked candidate jaw delta peaked at 38/255 on both smooth and stepped reads. Smooth jaw positive at ages 5–13, stepped at 4–11. Neither changes the squint. A separate audio probe and a candidate-only loader measured one offer and one start each at the built head's mouth. This pass starts its audio clock only near the decision; use the next pass for source times.
- [Competition](competition.test.ts.txt), [trace](third.log): independent fixed keys from tick zero, no visual alias override. Default private reader absent; explicit staged proposal only. Each line requested on the voice bus is decoded from actual local Opus into mono 48 kHz PCM via FFmpeg. The stock player runs against FakeAudio and the real world at one sync per published tick; no non-voice effects, device, simulated network delays or wall-clock judgement. Both candidate starts had offset zero and a panner equal to the head's mouth. Source start → stop: 23.483333 → 23.683333 s (fold), 21.866667 → 22.066667 s (raise). Sal's decoded row started on that same stop sync. Neither path logged a public F1.43 event.
- The proposed cut has 30,240 decoded samples. Stop at sample 9,600 leaves 0.17 s of the measured 0.03–0.43 s burst scheduled, 0.23 s unscheduled. The omitted tail contains 18.963145% of the full mono sum of squares. Last preceding raw sample +0.068668, next +0.067555, omitted peak absolute 0.197911. These are source measurements, not listener volume, proof of a click, or a verdict on intelligibility.

## Reproduction and starts

Base [e40ebd1a9ffbebf9a6ccb2cc55e7d8915880a6a5](https://github.com/BrandonChurch93/VR-Poker/tree/e40ebd1a9ffbebf9a6ccb2cc55e7d8915880a6a5), tree d85e940a67f73d370e777b93ba7628597076d55e. In an ignored out/work/study copy, overlay the 11 named source/tool blobs in [second.log](second.log) from [a02177fb9794dc73be0d29957ffd238e23211dbf](https://github.com/BrandonChurch93/VR-Poker/tree/a02177fb9794dc73be0d29957ffd238e23211dbf) by blob ID. The preceding SHA-256 line in the log corresponds to each listed blob. This is B16830, not B16825. No product paths in this evidence commit.

Extract [B16837 candidate.tar.gz](https://github.com/BrandonChurch93/VR-Poker/blob/a75965be0bdac2010a1c2194817b9430bbaf3ed5/tests/B16837/candidate.tar.gz) into sibling out/work/candidate, receipt.json directly inside. Archive SHA-256 70247f9fea5a3a9c44cd3e6bac63b51cce2fc661ca61d2b2414863a23e141eaa. Both passes check receipt output hashes. The proposal names cut a1a72476aacf0821550421b02c8e50790b9b0011847bf09961dbb5f39513cf74. This is the private candidate as recorded, not a later metadata revision. No paid call, generation, approval, publish or live-site change.

Copy each .test.ts.txt file into the study's tests/B16840 without the final .txt. Use the verified separate copy via VRPOKER_REFERENCE_COPY, working dependencies available to the study and parent Vitest config, and the commands recorded in the logs from inside study. Files are text here so the normal product suite does not depend on a private scratch stage.

21 Dec 2026, America/Boise; all three starts consumed. 5 GiB reserve plus 1 GiB projected growth checked before each start. The first setup's unexpected temporary transfer was interrupted; subsequent starts each had over 10.4 GB free. No renders or TypeScript gate claimed.

1. 11:05:19–11:06:05, estimate 90 s / cap 180 s, interrupted exit 130. Sparse base, 15 detached digests and archive digest verified. Path-filtered git archive began an excessive temporary pack transfer; stopped it before completion. No trial ran.
2. 11:06:56–11:07:15, 130/260 s. Selected git cat-file blobs verified; [observer log](second.log), Vitest 1/1, exit 0.
3. 11:08:00–11:08:16, 150/300 s. [Competition log](third.log), Vitest 1/1, exit 0. No further starts.

The logs retain the original command outputs. [SHA-256 checks](SHA256SUMS) cover this note, both observers and both run logs.
