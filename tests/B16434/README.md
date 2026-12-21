# B16434 · native seat departure

MEASURED: the candidate cuts old sources on a frozen departure. It does **not**
produce silent output on the next visit. No human listening or hardware claim.

One run (2026-12-21 13:40:43–13:41:03 UTC), Node 20.20.2, Chromium
159.0.8154.6 headless, native 48 kHz, limiter on throughout. No production
edits. Base cece056a0cf90915b5db718778a6035ee3182cf6 and candidate
0cc2ed01558f7e963ec7fcccf10476a45738c761 differ in src/sound/player.ts
and tests/B16432/frozen-seat.test.ts. Player blobs respectively
90ffadf21198b88f8e06266e06bbc655411bc37f and
ff47802aa7af810667b727e26364b764691f2941.

## What crossed the visit boundary

Absolute sample maxima, linear, not true peaks. First 19 render blocks starting
in [0,50) ms of return, no new game events. The last 128-frame block extends
to 50.67 ms. Dry and feed each take the largest of effects, voice and radio.

| Case | Dry base → candidate | Feed base → candidate | Candidate wet return | Candidate master | Guard base → candidate |
| --- | --- | --- | ---: | ---: | --- |
| Watch | .0300 → 0 | .0424 → 0 | .0000260 | .00000102 | .0300 → .0000761 |
| E1.01 during release | .311 → 0 | .311 → 0 | .0241 | .00149 | .320 → .320 |
| Static to scheduled hiss | .0151 → 0 | .0151 → 0 | .00137 | .0000753 | .0158 → .0196 |

- Native stop targets and source disconnects were recorded independently.
  Base left the old watch, line and static connected with final stops at
  +50 ms; the scheduled hiss had stop-now but no source disconnect. Candidate
  had stop-now **and** synchronous disconnect on all four, superseding any
  earlier fade stops. The suspended audio clock did not advance over 90 ms
  of wall waiting in any case.
- Candidate scheduled master zero at departure and opened from zero over
  500 ms. Frozen AudioParam.value still read 1 immediately after the command;
  this is not the scheduled target. In the line release, dry effects and
  their room feed both scheduled unity from .4074; both read 1 on the early
  snapshot versus .658 on base. Radio gains were not part of this reset.
- On E1.01 return the first four post-guard peaks were .294805, .302539,
  .320343, .211692, then .000167. Master never exceeded .000298 over
  those first four blocks. No dry or feed samples above zero there.
  This is consistent with retained downstream signal, distinct from room
  decay. STATED by src/sound/tuning.ts and limiter.ts: limiter delay 240
  frames at 48 kHz. UNKNOWN: exact contribution of each downstream stage;
  four blocks with peaks are not a measurement of the limiter delay.
  The wet return itself was still nonzero at 600–700 ms (line peak .00000955).
- Control on both builds: pause without leaving, resume the same voice
  (dry .531, guarded .544), then leave running. Stop target +50 ms without
  synchronous source disconnect. This control waits another ~150 ms before
  sitting; not directly comparable to immediate frozen returns. On every
  candidate visit the master was back at unity by the recovery snapshot;
  a new watch after at least 720 ms yielded wet peaks .000757–.000849 and
  guard peaks .0164–.0300 on the very same player and context.

## Method and raw records

From candidate with these evidence files, dependencies installed from the
lockfile, separate clean base checkout and a new empty output directory:
`node tests/B16434/native.mjs ../audio16434base <new-output-directory>`.
Setup free bytes 14468722688, run free bytes 14102269952, required floor
5368709120 plus projection 2147483648. External timeout 220 s. No retries.

Vite bundles the actual player, visibility controller, world and watch using
each checkout's source. Loopback only. Six shipped Opus files predecoded
through AudioContext.decodeAudioData; the narrow in-memory loader adapter
avoids network races. Direct calls to the visibility controller, not OS
backgrounding. One context per case, reused across both seats. Native
method wrappers forward calls before logging. A zero-output AudioWorklet
branch measures each tap without writing audio. Browser output muted.
This isolates player behavior, not full-page startup, real device playback,
speech intelligibility, repeatability or subjective audibility.

Each raw/*.json.gz decompresses to one JSON object. blocks rows are
[currentFrame, ...absolute peaks in taps order], maximum across channels.
Windows use block start frames, relative to beforeSit.at for reopen.
Snapshots use seconds of context time. trace rows give call time, node,
method and arguments; sources list successful starts, stops, disconnects
and ended callback times. Only numeric measurements and metadata retained.
No audio exports, uploads, credit use (0/0), page deployment or product changes.
