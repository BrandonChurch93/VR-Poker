# B16971 | Private marker arithmetic only

HOLD unchanged. No runtime imports of this helper, registration, player, mixer,
asset or pipeline changes. A 96-frame private marker release is **not** authority
to shorten a stock stop row. No audible quality or device claim.

    node_modules/.bin/tsx --test tests/B16971/windows.test.mjs
    node_modules/.bin/tsc -p tests/B16971
    node_modules/.bin/tsx tests/B16971/compare.mjs out/work/B16959-final

The third command requires B16959's retained technical.json and exact three
hash-checked private files. It only decodes them and evaluates arrays. No new
audio. The MP3 fold spread remains 3.091352 dB, outside the 3 dB limit.

## Decision before measuring

At 48 kHz compare 0, 1, 2, 3, 5, 10, 20, 50 ms linear outgoing release.
Choose the shortest positive tested value whose worst gain-induced step does
not exceed the largest measured isolated region endpoint magnitude, with dry
sum true peak at or below the existing −1 dBTP ceiling and no reading beyond
marker end. This is an engineering comparison, not a perceptual threshold.
Sample difference splits into the signal's own motion plus the envelope
term x[n−1] × (gain[n] − gain[n−1]). Measure the absolute sum of that latter
term over the retiring voices, not the incoming attack or source motion.

98 one-deck schedules per format and ramp: Play +1…25, Stop/Eject +1…35
from reseat, 64 alternating commands, overlapping closures and same-tick
stale retirement. Sum simultaneous voices at unity on L, R and mono. Peak
reads cover only the release windows with 32-frame guards, not a full mix.
The measured natural endpoint reference across formats was 0.004821777 FS.

| ms | Worst envelope step FS | Dry local dBTP | Max concurrent |
|---:|---:|---:|---:|
| 0 | .156799 | −11.570 | 2 |
| 1 | .006873 | −11.570 | 3 |
| 2 | .003572 | −11.570 | 3 |
| 3 | .002808 | −11.448 | 3 |
| 5 | .002958 | −10.641 | 3 |
| 10 | .001479 | −6.083 | 3 |
| 20 | .000740 | −4.290 | 4 |
| 50 | .000296 | −3.368 | 5 |

2 ms is the shortest passing tested value. Actual adjacent-sample change
at arrival, including natural waveform motion, was at most .091519 FS vs
.158203 hard cut. At the end of the 96-frame ramp it was at most .001679.
The existing player (src/sound/player.ts:437,844,1344,1412) holds standing
gain then ramps linearly to zero, at least TUNING.stopFadeSeconds (50 ms)
for ordinary keyed stops. The 50 ms column models that minimum at unity;
not a player run. A future scheduled release must not restart a fading node.
For comparison tools/lib/mixer.mjs:701–706,804 references its fall to the
bounded end; this helper instead truncates the ramp at marker expiry.

## Consumer handoff

Feed complete ordered tick batches through B16926 deckWindows(edges, carry).
Keep its unended tokens separately even when unheard. Pass each resulting
window to tapeWindow(window, regions, decodedFrameCount); discard null.
Regions must be the verified source's T1/T2/T3 offsets and frame counts,
not three recoded assets. Native 48 kHz, 800 frames per 60 Hz tick, no
rate modulation. Frames share one absolute capture origin.

Offline: for start ≤ n < end read offset + n − start, multiplied by
tapeGain(voice,n). Live plan: tapeVoices(previous,batch,nowFrame) once per
complete tick. Only include newly started voices if ready at their event;
never resubmit a missed start. Diff by token, never by part or one shared
gain. Existing tails stay until end. At release use the outgoing node's
standing value only, to zero at release + 96 frames, stopping at end even
if sooner. New onset starts at unity, including when two older parts retire.
Clear all control and voice state on seek, capture replacement or teardown.
No full-master double play. Future integration needs separate authorization
and tests for scheduling latency, playback rates, buses and device output.
