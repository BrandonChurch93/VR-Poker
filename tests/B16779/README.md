# B16779 — Sal's last marked word clears Vince's first

The 800 ms Sal hold no longer produces a marked-word intersection. On both shipped sets the end of “we?” precedes “You” by **643 frames left / 669 right**. This is not silence: the files still overlap by 16,768 frames and the −45 dBFS active spans by about 197–199 ms. The measurements do not establish intelligibility or lip sync.

Compare [Opus immediate](opus-immediate.wav) with [Opus held](opus-late.wav), or [fallback immediate](mp3-immediate.wav) with [fallback held](mp3-late.wav). The held boundary is near 7.25 seconds: Sal's mark ends at frame 347734 and Vince's starts at 348377 / 348403. Each file is the same contiguous ten seconds of the guarded destination (relative ticks 400–1000), stereo 48 kHz PCM16, rounded from float without clipping, gain changes or edits. The extension names the playback container; the prefixes identify the original decoder.

| Sal → Vince | Left mark gap | Right mark gap | Actual word intersection L / R |
|---|---:|---:|---:|
| Historic B16772 held Opus, original output remeasured | −236.604 ms | −236.083 ms | 86.396 / 86.917 ms |
| Candidate immediate, both codecs | 563.396 ms | 563.938 ms | 0 / 0 |
| Candidate held, both codecs | 13.396 ms | 13.938 ms | 0 / 0 |

The signed boundary and the intersection are different: historically Vince's mark began even before Sal's final mark started. The candidate schedules Vince 15 ticks (12,000 frames) later in the held arm. Its call still happens at 648832, but the requested start is 660832. Source origin uses the later of call time and scheduled time. Immediate starts are 345600 / 550400 / 648832 and held starts are 345600 / 588800 / 660832. All four arms started each line once from zero at rate one with no stop, skip, unrecovered wait, unseen guard time or guard hold. The Opus immediate float WAV is byte-identical to B16772, SHA-256 a71448b9b987f8535e2ba5b1106524836ab7964d704b4a4281e7434cdd744006. There is no historical MP3 baseline.

## Signal and limits

The [browser receipts](browser.log) record unmodified script rows, mouths, loader decisions, native starts and buffer hashes. The [measurements](measure.log) list per-ear native-to-output correlation, energies, every marked word, and the first and last active 80 ms of all three lines. For each ear the best absolute cross-correlation of each decoded mono file against its guarded channel within 0–2048 frames gives the placement lag (728–755 frames). Manifest timing marks are estimates, not phoneme boundaries. No headset or human listening test.

In the held arm, Donnie's entire set of measured windows, Sal's head and first two words, and Vince's final two words and tail agree with their shifted immediate counterparts at r = 1 rounded. Sal's last active 80 ms remains mixed with Vince (direct r = 0.116–0.127). In the contact region, compare against the immediate Sal reference shifted 38,400 frames and the immediate Vince reference shifted 12,000 frames, omitting Vince before his source begins. These include room tails, not isolated studio stems. In Sal's “we?” and tail, and Vince's head and “You”, removing the other contribution numerically recovers the target at r = 1 rounded, residual RMS at or below −107.04 dBFS across both ears and formats. No subtraction is present in the WAVs.

## Reproduction and scope

Candidate 5f5420cd2bde2373cac739e8b54aeb3c66157b86, tree dc0b164f6e47911fbb9ddfa2f89e689418f80174; player blob 4b6a7c314f1d0d11c0a73087ac3c1e4dc73fc045. Only difference from ccdc19f54e587b7a2fb6023abdfdbe73ba156cdf is the single test atWord true-or-undefined line (test blob 5c3f46e406d8717154faa5e947d510316555fbfb). Detached copy manifest, 15 hashes and 14 config keys plus contact verified.

Adapted from B16772 at 807e480245b297b6401e4606effb569a06d92e16, page blob 5397c3b541a7a3fb4b5aa98329605bb4feb2d6b1. Same seed 16763, hand 5, siren tick 271, three D1.m15 line rows alone, fixed production mouths, actual page wants and zero line preload budget. Sal requested at +432, held submission until +736, waits +688…735. Only the first set's probe is withheld in the fallback arms; the real loader selects and decodes MP3. This is a controlled decode gate, not measured network delay. No old tests executed.

Stage the candidate's public/audio manifest, probes and D1.164–166 shipped files in out/B16779/public/audio with their original subpaths. Stage the historic browser.log, immediate.wav and late.wav under out/B16779 with old- prefixed to each filename. From the repository root, three starts on Dec 21, 2026 MT:

1. 10:14:32–38 setup and sparse tsc --noEmit including the materialized corrected test, exit 0. Estimate 60 s / kill 120 s.
2. 10:14:55–10:15:05 `node tests/B16779/run.mjs out/B16779/native`, exit 0. Estimate 70 s / kill 140 s. One Chromium 159.0.8154.6, four serial native renders with HRTF, room, limiter worklet and guard.
3. 10:15:32–34 `OPENBLAS_NUM_THREADS=1 python -u tests/B16779/measure.py out/B16779`, exit 0. Estimate 30 s / kill 60 s. PCM16 hashes and quantization errors in measure.log; original channel and float WAV hashes in browser.log.
