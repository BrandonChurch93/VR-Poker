# B16984 | Does event timing fix the MP3 fold?

**No. Keep HOLD.** With the exact B16978 controller ticks and unchanged
private B16959 bytes, the strict dry mono peak spread does not move at all.
Opus passes. MP3 fails by 0.091352 dB (reference) and 0.091351 dB (Chrome).
Both individual channels pass. The production load remains empty.

## Measurement boundary

The two-render allowance was exhausted. No startRendering, media output,
encode, recut, gain calibration or app changes. Native Chrome 156
OfflineAudioContext decoded the three hash-locked inputs, 81,600 frames of
48 kHz stereo each. Real source, gain, stereo split/merge and explicit
speaker-mono nodes accepted 15 source schedules per decode and the harness
disconnected all 45 source paths. Context remained suspended at time zero.
The native numbers below use AudioBuffer samples, **not rendered graph
output**. There is no observation of a device, onended, mixed bus, room,
limiter or HRTF. Native scheduling checks are distinct from B16978's actual
stock player tests. The canonical cross-check uses the B16978 FFmpeg reader.

| Decoder | Input | L spread dB | R spread dB | Fold spread dB |
|---|---|---:|---:|---:|
| Reference | PCM | 2.806071 | 0.746036 | 2.897959 |
| Reference | Opus | 2.356780 | 0.736042 | 2.595905 |
| Reference | MP3 | 2.373300 | 1.305382 | **3.091352** |
| Chrome | PCM | 2.805806 | 0.746037 | 2.897959 |
| Chrome | Opus | 2.356781 | 0.736044 | 2.595907 |
| Chrome | MP3 | 2.373310 | 1.305379 | **3.091351** |

## Attribution

Dry fold is float32((L+R)/2). For each view take 20 log10 of the absolute
sample peak of each marker and subtract the quietest from the loudest.
Use the unmodified 3 dB maximum, not an average or tolerance. No source
is shifted relative to its other channel. The same B16978 controller
observations (both hands: 1102 / 1356 / 1371) give relative starts
0 / 203200 / 215200 frames. The T2–T3 overlap is [215200,220480).

Reference fold peaks (dBFS) from the isolated source windows:

| Input | T1 release | T2 reseat | T3 closure |
|---|---:|---:|---:|
| PCM | −7.875504 | −5.381243 | −4.977545 |
| Opus | −7.730898 | −5.274408 | −5.134993 |
| MP3 | −8.567520 | −5.894062 | −5.476168 |

Moving each isolated marker to its event produces zero peak change. Even
with the actual overlapping tails summed sample by sample, neither the
disjoint onset windows nor the inclusive windows change the fold spread.
T2 peaks at timeline frame 206058, T3 at 222552: **both outside overlap**.
This also holds for Chrome. No full recording was materialized.

MP3 relative to PCM loses 0.6920155 dB on T1, 0.5128184 dB on T2 and
0.4986228 dB on T3. Thus T3 minus T1 grows 0.1933927 dB, exhausting the
PCM margin of 0.1020406 dB. T3 does not get louder in absolute terms.
The T1 fold maximum moves from source frame 13254 to 13241. At 13254 the
PCM pair is (−0.371155, −0.436554), MP3 (−0.326592, −0.399376), dropping
to −8.802251 dBFS there. The new MP3 maximum at 13241 is (−0.625658,
−0.120196). T3 retains frame 73112. These samples have like signs; the
evidence does not indicate a polarity reversal or a transport timing bug.

Normalized L/R cross-correlation, no mean subtraction, overlapping samples
only, searching −96…+96 frames (positive lag means R sampled later):

| Input | T1 zero / best (lag) | T2 zero = best | T3 zero = best |
|---|---|---:|---:|
| PCM | .112702 / .339197 (−6) | .932669 | .512941 |
| Opus | .112646 / .342337 (−6) | .940028 | .495567 |
| MP3 | .111118 / .337981 (−6) | .926857 | .496225 |

T2 and T3 peak at zero lag in each file. T1 is much less correlated in
all three; the best lag already exists in PCM. MP3 per-channel correlation
against same-channel PCM is .9889–.9911 across all markers. This identifies
the unequal decoded peak loss, not an internal encoder decision or a
reason to realign channels.

## Stop and teardown arithmetic

Use only B16978 transport cases in addition to the recorded controller run.
The outgoing linear multiplier is 1 at release, 1/96 at the last retained
sample and 0 at the exclusive end. Leave uses the equivalent isolated dry
50 ms master fall (last multiplier 1/2400), not a new 2 ms stock rule.
Stop-before-closure, Stop-both and Leave end at frames 19296, 27296 and
21600 respectively. Reload's last settlement expires at 49440. The largest
individual retiring last-sample magnitude across reference decodes, channels
and folds is 0.0014926 FS in reload. Residual at each exclusive cut is zero
by construction, not measured acoustic silence. A new onset is not residual.

## Repeat privately

From the B16978 branch descendant with the same private inputs under
out/work/B16959-final, run:

    node tests/B16984/check.mjs
    node tests/B16984/serve.mjs

The first checks the recorded B16978 evidence blob IDs, pinned receipt and
input hashes, computes the reference diagnostics and checks native.json
(the original browser scalar readout). The second is optional: open the
printed one-use loopback URL in a dedicated Chrome tab. It serves only
the two modules, test document and three verified in-memory files, never a
directory. It stops accepting connections after consumption or 90 seconds.
Do not share the temporary URL. No private audio is checked in.
