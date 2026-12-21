# Sustained spray: direction and centre balance

Baseline only. No product edit. Base 3621e09e0629250c6bf2147fc239e8b9a985725f, measurement code f639b56a943e873443dfb58b02220c1d8665798e, player blob 51f1d18a757075665009ce9c3083be99fb3ff041. The unchanged public/audio tree is 52c2ca7e1468807d1468c8da4fbdc947368fc2a3. File hashes and complete measurements in baseline.log (SHA-256 217a6c67df5769b16c4313a22b7047bf4ed8738967b056d9f1a1c762624a8614).

The **centre guard failed** for both codecs. No left/right inversion observed. These are digital energy measurements, not a listening test, a claim that the recording should be perfectly centred, or headset output.

## Scope

Native Chromium 156, 48 kHz. Automatic Opus; MP3 forced by declining the successful Opus probe in the test loader, not automatic browser failure. Two real shipped files, each 240,000 stereo frames. Real shop and controller-input fixtures as in B16688; step the shop first, replay only its sustained spray rows into the live player at the resulting intervals. No separate burst, other cues, physical device or victim-hit test. Listener [0,1.1,.7] facing forward; cans [±.57,1.1,.45] or [0,1.1,.45]. One trial per position and codec.

First sustained contact tick 1213, stop and opposite can start 1477, release 1537. Two starts at offset .5 s, loop [.5,4.5], second start inside the first fade; frozen tails and zero dry energy after release in all six trials. HRTF input 2/clamped-max/speakers. Four passive energy taps: native source, dry effects, pre-convolution room send (not room return), master before limiter. No audio retained.

Share = (right energy − left energy) / sum. 43 × 200 ms windows per trial: 39 overlapping over the four-second loop, one over wrap, one before switch, two after restart including the last before release. These are not independent trials. Guard fixed before starting: correct sign off-centre, absolute share ≤ .1 at centre; the latter is a diagnostic tolerance, not a product requirement. Real-time start and graph warm-up may vary.

| Codec | X (m) | Full-cycle dry / master share | Wrong sign dry / master | Above centre tolerance dry / master |
|---|---:|---:|---:|---:|
| Opus | +.57 | +.8827 / +.9462 | 0 / 0 | — |
| Opus | −.57 | −.8488 / −.8406 | 0 / 0 | — |
| Opus | 0 | +.0733 / +.0723 | — | 17 / 14 |
| MP3 | +.57 | +.9616 / +.9560 | 0 / 0 | — |
| MP3 | −.57 | −.8559 / −.8486 | 0 / 0 | — |
| MP3 | 0 | +.0774 / +.0768 | — | 17 / 17 |

Worst centre windows by dry share: Opus block 337 source and room send +.2709, dry +.2341, master +.2291; MP3 block 525 +.2518, +.2234, +.2192 respectively. In the first 200 ms of the first right Opus start dry was only +.2235, master +.3147, still correct sign. No causal inference from first-start variation.

## Fold risk and reproduction

FFmpeg decode in memory, arithmetic mean duplicated to two channels, no level adjustment. Whole-file integrated changes −2.993 LU Opus and −3.303 LU MP3; loop −2.989 and −3.310 LU. Full-file L/R correlations .0136 and −.0524. True peaks decreased from −9.33 to −12.34 dBTP and −9.37 to −11.47 dBTP. These raw fold figures are not changes measured after HRTF. They caution against assuming a level-neutral fix.

From the repository root run `node tests/B16750/fold.mjs` then `node tests/B16750/serve.mjs`, open the printed loopback address and press Run spray once. The server exits 1 on guard failure. Baseline exit 1, four centre failures only. Setup 1.317 s (60 s estimate, 120 s hard bound, 128 MiB growth allowance); native + fold 52.106 s (120/240 s, 512 MiB allowance); over 15 GiB free before each.
