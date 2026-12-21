# B15776 · BI voice and same-night return regressions

Both complete fixtures passed on [BI](https://github.com/BrandonChurch93/VR-Poker/commit/09a7d21af6803e885878c3ddf790945e28658a61), 9/9 cases, in a single invocation. This consumed the third and final start for each. No other check ran in this job.

| Fixture | First | Second | Final |
|---|---|---|---|
| [B15750](https://github.com/BrandonChurch93/VR-Poker/tree/054e403a5cd27f343f993be67db27603625cf4ca/tests/B15750) | 1 failed, 3 passed | 4 passed | 4 passed |
| [B15762](https://github.com/BrandonChurch93/VR-Poker/tree/df76cd8a4b029a1bcece4e567ac585c0b7d2b33f/tests/B15762) | 1 failed, 4 passed | 5 passed | 5 passed |

Command: `npm test -- --project unit tests/B15750/live-before.test.ts tests/B15762/return.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose`. Estimate 12 s, hard limit 24 s. From 23:36:25.086341898 to 23:36:31.221038825 MT on December 20, 2026: 6.134696927 s including npm. Vitest reported 3.77 s.

The [recorded test status](pair.rc) was 0 and the [terminal output](pair.log) reports both files passed. The enclosing command reported 1 after printing the results and checksum. Its discrepancy is unexplained; this is not a claim that the enclosing command exited cleanly. No retry was made. The original output SHA-256 was `0b3f5a8dbb91ae4aabc899cdf441de600b8ca7f3de2073193a5b832ae19f7c32`. Only the checkout path is replaced in the public log. Reversing that substitution reproduced the original bytes.

## Inputs and limits

The [gate](pair.gate) records commit, tree, source tree and times. Free bytes were 5,649,678,336 before and 5,649,686,528 after, above the 5 GiB floor. The detached sparse checkout stayed clean. The independent dependency copy matched, the external reference copy verified, and static import inspection plus manifest-selected inputs matched 367 Git objects. The [input pins](inputs.sha256) include the unchanged fixtures, player and visibility code, format, manifest, probe and four Opus containers.

B15750 covers natural expiry before wake, normal and external suspension and an unexpired written cut's fade. B15762 covers loose tap identity, separate same-tick rows, queued and unstarted taps and loop and speech restoration. These are modeled clocks and playback, not a browser, listening, live headset result or direct test of the expired word-marker fix.
