# B16878 — Can a world take reproduce the private gesture stop?

No. On 473893fe4b135312199607a4e2fc46455b20120f the stock offline mixer never receives a private F1.43 source to release. This is an absent playback path, not a measured zero-length fade. The real register is empty. The experiment selects a verified, unapproved cut for a test reader only and makes its bytes available to a separate stock mixer. No proposed content is shipped or approved.

## Gameplay evidence

[check.mjs](check.mjs) used the first-hand free fold from B16840 (58f9ed786422ce49cb1455f7cd327815e30e27ca). It ran the normal list-read night.later, seed 268, autoplay off, 60 Hz. Capture used makeWorldTake with the named one-stack ante at 355 and five-card fold at 1409. Live used the corresponding pokerKeys A and X at those ticks; desktop shortcuts are live-only. No injected witness, card, head pose, speech, deck, play or stop in either run.

- Both produced the public free fold at 1409 and Donnie's F1.43 witness in state 1410. The capture cue was still eligible at 1421, not 1422. Sal's B1.13 starts at 1421, published at 1422.
- The separate live reader offered a positional line at 1409 under gesture:Donnie (Donnie.mouth), then requested a fading cancellation at 1422, 12 ticks or 9,600 samples after onset. This observes the reader, not a rerun of Web Audio. The 5 ms/240-frame deadline comes from the existing [player](../../src/sound/player.ts) and [prior B16860 measurement](../B16860/README.md).
- A wrong-owner proposal and the unmodified register gave no reader. Cold at onset then warm, and a fresh reader first seeing onset, gave no offer. Moving a separate active attachment to a new seed-3 seat requested hard cancellation. A separate 30-tick seed-3 capture gave zero isolated output with and without room.
- All 63 game sound events went through the real mixer log adapter. None named F1.43 or a private key. On the unchanged take the isolated mixer loaded Sal only; it never even reported a missing F1.43 when the file was withheld.

The stock test passes the complete 1,484-tick world take to mixTake. The scratch roots contain the same staged manifest, sound list and real Sal B1.13 recording. Only one root has the candidate WAV and Opus. Other recordings are deliberately absent to isolate the two voices, not a full soundtrack measurement. Both stereo channel byte hashes match exactly between roots in every row of [final-run.txt](final-run.txt). Peaks are absolute full-scale sample amplitudes, before encoding, measured separately on each normalized program. Room on means dry plus room, not the return alone.

| Input | Room | Peak from 1409 up to 1421 | Peak from 1421 to end |
|---|---|---:|---:|
| Shipped Opus | Off | 0 | 0.583521 |
| Shipped Opus | On | 4.02105344e-15 | 0.587148 |
| Cut WAV | Off | 0 | 0.593188 |
| Cut WAV | On | 3.86812927e-15 | 0.597419 |

[First run](first-run.txt) failed my new absolute-zero room assertion after both shipped stereo comparisons had already matched. The final run retains exact dry zero and exact full-length stereo hash equality, with a separate room-only numerical ceiling of 1e-10. Both pre-utterance maxima occur at right frame 1,129,017 (23.5211875 s), −287.9132 dBFS Opus and −288.2500 dBFS WAV. This is consistent with floating-point block convolution residue in [roomFold](../../src/sound/room.ts), identical even without the gesture. It is not evidence of audible content or a private source. No production signal, normalizer or pre-existing assertion changed.

## Why a copied event is not a fix

[WorldTake](../../src/capture/worldtake.ts) stores the public sound array and soundCount prefixes, not live grants, decoder history or release handles. [clip](../../tools/clip.mjs) calls [mixTake](../../tools/mix.mjs) before peak holding and muxing. soundLogOf rebases the result of [reachSound](../../src/capture/reachsound.ts), which adapts shop delivery, not gestures. Ordinary line tracking uses speakerOfLine, not ownerOfGesture. [voicesOf](../../tools/lib/mixer.mjs) joins plain play, set and stop by key, without live authorization.

Separate counterfactual diagnostic only: the legacy flat-log adapter received a copy of the real reader offer, never inserted into the game or the stock world take. It decoded the pinned private Opus. A different key and source naming Sal instead of Donnie produced identical stereo output to the copy, no private tracking. Missing bytes produced zero. Adding the actual Sal row did not end the copied voice. An explicit zero-tick stop on the gesture key exercised the generic 50 ms least fade (TUNING.stopFadeSeconds), not B16860's 5 ms. At 48 kHz dry output ended 2,400 frames after stop; between frames 240 and 2,399 its peak was 0.298619. The room-enabled program had a peak of 0.016266 after frame 2,400. That residual is not a continued dry source. These diagnostic rows expose plain mixer semantics only, not gameplay support or authority to ship anything.

## Minimal implementation path, not implemented

1. Build a private mixer-only plan from verified accepted assets and successive worldAt states. Reconstruct the built mouth as lineTrack does. Bind each onset to its seat, owner, act, digest and original tick, reject competing speech, stale seats, invalid history and missing files. Never infer permission from a logged key or modify take.sound. For exact replay of live cold/focus/draw outcomes, a separate trusted session record would be required: those outcomes cannot be recovered from the current take.
2. Share the interruption decision with the live reader and retire the private key on that draw. Apply a private-only linear ramp to its pre-room feed for min(240 samples, remaining file) at 48 kHz, hard-stop on seat loss, and leave the room history, ordinary stop rule and new speech alone. Preserve normal tracking until release and freeze the last position through it.
3. Test stock source and shipped paths against the same actual cue and the recorded negative controls, including clips starting mid-act. Require unchanged ordinary output with the register empty. Do not use these flat-log diagnostics as a shipping route.

## Repeat privately

Use the pinned B16837 candidate archive from a75965be0bdac2010a1c2194817b9430bbaf3ed5 (SHA-256 70247f9fea5a3a9c44cd3e6bac63b51cce2fc661ca61d2b2414863a23e141eaa) extracted in an isolated out/work directory with receipt.json directly inside. The test pins the receipt, every listed output, base manifest and both Sal recordings. From a clean base with dependencies, FFmpeg and tsx:

```sh
mkdir -p out/work/B16878/ready
git checkout-index --ignore-skip-worktree-bits --prefix=out/work/B16878/ready/ public/audio/opus/voice/B1.13.ogg audio/voice/cuts/B1.13.wav
node --import tsx tests/B16878/check.mjs out/work/B16843/short out/work/B16878/ready
```

Replace the first argument with the isolated extraction directory. Only a uniquely named temporary directory inside out/work is cleaned up. No listening, native rerun, visual render, complete night, AAC mux, deployment or approval claim.
