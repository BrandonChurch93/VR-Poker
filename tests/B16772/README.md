# B16772 — when Sal's answer runs into Vince's

Both voices survive in the guarded samples. Their separation does not. Listen to [immediate](immediate.wav) and [delayed](late.wav), especially around 7.04–7.13 seconds in the second clip. Vince's “You” is about 8.5 dB stronger than Sal's “we?” in the intersection. **Human intelligibility: UNKNOWN.** This is evidence against a dropped head or clipped tail, not proof that either word is easy to make out.

## What changed

On the same D1.m15 bench, Donnie says “They're not... are they?”, Sal “Where were we?”, Vince “You were losing.” Both runs used actual page wants. Only Sal's native decode submission was held in the second run. It was requested at +432 but admitted at +736, 48 ticks (800 ms) after due. This is a deliberate stress case, not an observed device delay. B16763's 16-tick delay would overlap file spans but not these marked words.

| Shipped line | Script tick from siren | Immediate start | Late start | Native mono frames | First…last over −45 dBFS |
|---|---:|---:|---:|---:|---:|
| Donnie D1.164 | 432 | 432 | 432 | 108960 | 1660…103311 |
| Sal D1.165 | 688 | 688 | 736 | 88800 | 1339…83315 |
| Vince D1.166 | 811 | 811 | 811 | 69120 | 1764…63776 |

All three started once, from zero at rate 1, with no stop call, drop, skip, residual wait or limiter hold. The limiter was on. The script, line keys, mouth positions, event rows and decoder PCM hashes match across runs. The late arm waited on +688 through +735 inclusive. Vince's native start rounded 32 samples past the nominal tick at the audio block boundary in both arms.

## Evidence in the signal

The shipped manifest timing.words marks are used, not uncorrected service letters. For each line and ear the analysis matches native Opus PCM against the actual guarded channel within 0–2048 frames from the source start. This estimates the combined graph and placement lag (728–755 frames), not device latency or a perceptual onset. [Raw measures](measure.log) list half-open frame intervals, energy and source correlations for all ten marked words and the first and last 80 ms within each active span. These marks are estimates, not phoneme labels.

- Donnie → Sal: end of last marked word to next first word increases from 3.142 to 3.942 s. Donnie's head, four words and tail match across arms at r = 1.000000 rounded.
- Sal → Vince: file spacing changes from +9632 to −28768 samples. The aligned −45 dBFS active spans change from about 351 ms apart to about 449 ms overlapping. The last-to-first marked boundary changes from +563…564 ms to −237…−236 ms. That negative boundary is **not** the word intersection: Vince starts “You” before Sal reaches “we?”.
- Actual intersection of those two mapped word windows: 4147 frames (86.396 ms) left, 4172 frames (86.917 ms) right. For the left-derived interval [338086,342233) in the stereo WAV, the stereo RMS estimates are −29.11 dBFS Sal versus −20.58 Vince. The aligned Sal head and “Where” agree at r = 1.000000 and “were” at 0.999223. The mixed final “we?” by itself correlates only 0.256315 against its earlier counterpart; it is not isolated.

To check for masking versus loss, compare late(t) to immediate(t) + immediate(t−38400) **only in the four reported windows**. There, immediate(t) already contains Vince and immediate(t−38400) contains Sal before Vince. The references include room tails, not ideal dry stems. The stereo residual over the word intersection is below −123 dBFS RMS. Removing either reference numerically leaves the other correlated at 1.000000 rounded, also in Sal's last active 80 ms and Vince's first active 80 ms (residuals −138.64 and −109.87 dBFS). Vince's final “losing.” and tail match directly at 1.000000. No subtraction, level change or other processing was applied to the listening files.

## Scope and receipt

Base 0af3f6419aff512098280419ce3f97e7a6f5c64b, tree 2777f921b242bfb9a8565c1b3566824dddb2e587. Clean diagnostic commit 7c70e7816d12671365ae6770f0141afe9fd93c21 adds only page.mjs and run.mjs. Reference 50a3e785d4711d354eb2d2b90fa954d0f5cf576a B16763 held-witness.test.ts blob 7f1c278a25c32a13558b245849e0d2d5d5a725e1. No old test rerun. Detached approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798: 14 config keys, manifest and 15/15 detached assets verified. Public tree 36126f62b77ddde4c0d78d257e7be4cc1716c721.

Chromium 159.0.8154.6, seed 16763, hand 5 before shuffle, actual siren trigger tick 271. As in the reference, the bench bridges only the three spoken rows, now at pinned production mouth places. No street SFX, other table sounds, moving heads, captions, full hand, device output, or visible mouth test. Real createLoader on the three shipped items, zero preload budget, actual native decodeAudioData, createPlayer, HRTF, shared room and limiter. Offline time is suspended for each bench update and admitted decoder work. The decoder hold is controlled, not a measured wall-time stall. Two 18 s offline renders in one browser; the WAVs are the same contiguous [400,1000) relative-tick window of each stereo destination, 480000 frames each at 48 kHz float32. Channel hashes after deinterleaving match [browser.log](browser.log). Not a loudness-normalized finished program. No new recording, service calls or spend.

- immediate.wav SHA-256 a71448b9b987f8535e2ba5b1106524836ab7964d704b4a4281e7434cdd744006
- late.wav SHA-256 7a596f591be3bafc980af7f127c0526ce00fbfb0b4516eeefc5dff3704d66960

Starts, Dec 21 2026 MST, external output directory ../out/B16772:

1. 10:06:36–39 pin and setup, 120/240 s estimate/timeout, 17146605568 bytes free, +1 GiB.
2. 10:07:23–31 node tests/B16772/run.mjs ../out/B16772, 180/360 s, 17069240320 bytes free, +1 GiB.
3. 10:07:48–49 python tests/B16772/measure.py ../out/B16772, 90/180 s, 17054257152 bytes free, +0.25 GiB. Native intermediate PCM remained outside the repository.
