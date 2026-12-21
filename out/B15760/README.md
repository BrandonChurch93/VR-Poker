# B15760 | A queued cut preserves expired speech on wake

RED on BF 570624497894a5f88d80ea0c329435096ed11d2f. An already-started Sal voice returned from its frozen sample even when both its natural duration and the full requested fade had elapsed. The fault reached guarded stereo on both codec routes without an extra play. An immediate first draw reduced the interval but did not prevent it.

## Execution

Frozen [protocol](../../tests/B15760/PROTOCOL.md) and harness af4cf90019887b7b75e977caed933be780d09d7c, one worker, 30/60 s. Attempt 1: exit 1, 0.903 s, [stderr transcribed from command output](first.stderr.log), missing sparse dependency, no browser or samples. Added only tracked audio/FORMAT.json to the sparse selection, matching BF blob 32db6a0b515180eb46200ead3eaf40f857f2bd29. Attempt 2: unchanged code, exit 1, 8.010 s, all 20 arms rendered. No timeout or third attempt. [Raw result](second.json), SHA-256 00977dac720b8a2fe1632796728e3fd2cef2abf2a4f0fd6558b6d45454559ee8. The receipt includes per-arm free bytes, donor file hashes, actual draw frames, ownership, keys, starts, peaks, faults and controls.

## Cause and scope

The [production line request](../../src/talk/system.ts#L193) invokes [startAsked](../../src/talk/engine.ts#L864), which immediately cuts the active non-under voice. The [sound writer](../../src/sound/system.ts#L196) emitted A5.31 Sal play tick 47, stop tick 239 with fadeTicks 4 and no atWord, B7.02 Vince play tick 239. No stop was hand-authored. Sal was preloaded and began on time, not held. The original end tick was 257 (168000 decoded frames); retry at world 276 was 36 ticks past the stop by the player's elapsed convention. The current comparator retried at 240.

The production review/request API was driven directly, not via a live page. This establishes a real writer path, not ordinary poker prevalence or a claim that two such requests are exposed by a given UI. [Normal priority interruptions](../../src/talk/engine.ts#L1211) mark atWord; [reactive laughter](../../src/scenes/sal/puppet/system.ts#L1500) checks for busy speech. Neither is equated to this case. The test excludes held-word semantics, live browser policies, headset, audibility and listening. Native offline rendering used an injected owned visibility rejection and acceptance, with a real suspended render clock. No services, media or runtime changes.

## Measurements

All values below are peak dBFS. Direct = pair minus matched Vince. Stereo = (pair minus natural Sal history) minus (matched Vince minus bed) in the first 650 ms after retry. This last comparison measures a change at the guarded output, not an assumption of a linear limiter. Independent zero-lag donor checks identify the signal.

| Route | Condition | Direct Sal | Guarded L / R | Vince during fade |
|---|---|---:|---:|---:|
| Opus | Current, expected fade | −5.01 | −5.84 / −5.82 | −14.64 |
| Opus | Expired, immediate | −5.01 | −5.84 / −5.82 | −7.53 |
| Opus | Expired, delayed | −2.19 | −5.41 / −5.28 | −10.57 |
| MP3 fallback | Current, expected fade | −5.51 | −5.98 / −5.96 | −15.83 |
| MP3 fallback | Expired, immediate | −5.51 | −5.98 / −5.96 | −7.86 |
| MP3 fallback | Expired, delayed | −2.90 | −5.82 / −5.78 | −11.18 |

First return frame 76800 at 48 kHz. Immediate draw: old signal matches the entire current-cut linear fall over [76800,80000). Six-tick draw target 100 ms: actual 4864 frames (101.333 ms) of unchanged donor, then 3200 frames of fade [81664,84864). All ramp and pre-draw donor correlations exceeded 0.99999999999 with gain error below 0.000002 dB. Direct residual after the fall was zero. The stale feed and both early ears failed −75 dBFS for both timings and codecs: 12 failed assertions, no others.

Current fade, natural expiry, matched Vince, route selection including forced first probe rejection, starts, room, siren and project peak guard passed. Bed drift was zero; later paired ear residuals were at most 0.00003852. Maximum arm true peak −1.29 dBTP. This is a temporary return of the old source, not a second start or a persistent duplicate.

## Recommendation, not implemented

[Owned suspended sync](../../src/sound/player.ts#L1194) currently spares a matching unread stop regardless of age. Within that existing natural-expiry gate, retire the original voice while still suspended only for an unambiguous matching unmarked stop on an already-started, non-held ordinary line after its effective full fade (including minimum) has elapsed. Preserve log and cursor, current fades, held or deferred voices, pending falls, marked words and unrelated keys. Do not rely on the next draw: it can arrive after thousands of samples. Require this same paired test and independent held/word and current controls before adopting a runtime change.
