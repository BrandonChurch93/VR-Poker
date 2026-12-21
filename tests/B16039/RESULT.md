# S first visit: the tab reported sound during the greeting

The browser showed a speaker beside VR Poker, absent at the lobby and through sample 7, present in sample 8 and four later observations. This is evidence of browser-reported tab audio, not which source played, an onset measurement, audible output, intelligibility, rejection or recovery.

## What the visitor saw

21 December 2026 UTC (subtract seven hours for MST). [All 14 original window capture intervals](frames.csv) record request and return times, not instantaneous pixel timestamps. The isolated Incognito window alone measured 1704 × 863. No images from the rest of the desktop.

| UTC | Window or input | Evidence |
|---|---|---|
| 09:14:51.145 | One GET / | [Server log](host.jsonl) |
| 09:15:09.787–09.852 | Enabled Sit down, no speaker | [Lobby](lobby.jpg) |
| 09:15:09.852–13.751 | One browser pointer click on “Sit down at the table and start the night” | Request through return, not exact event time |
| 09:15:13.751–13.812 | Seated, no speaker | [First view](sample0.jpg) |
| 09:15:17.044–17.108 | Last observed without speaker | [Sample 7](sample7.jpg) |
| 09:15:17.971–18.034 | First observed with speaker and “There he is!” | [Sample 8](sample8.jpg) |
| 09:15:24.732–26.683 | Two further positives | [Confirm](confirm.jpg), [later](later.jpg) |
| 09:15:34.778–45.522 | Two further positives, pose changes, same caption | [Clock](clock.jpg), [end](end.jpg) |
| 09:15:45.543 | Isolated tab close acknowledged, window subsequently verified absent | 54.398 s after the server logged / |

The two sample requests straddle a 927 ms interval. The conservative outer bounds from request 7 through return 8 span 990 ms. These observations do not exclude earlier unobserved activity. The first and final positive images, requested 27.465 seconds apart, still show the same caption. No direct game clock, latency, performance, audio waveform, continuous playback or hand completion measured.

## Scope and identity

Start 2 counting [guest X](https://github.com/BrandonChurch93/VR-Poker/blob/e062bbda674d17d1aa32dcb95cf20ead992c7ffa/tests/B15930/guest.md), first on [private S](../B16034/PACKAGE.md). New Incognito window in the sandbox’s supplied software Chrome, not a new OS profile or a stock game test runner. No added flags, forced activation, changed permissions, mute or autoplay overrides. One navigation to [the temporary loopback address](http://127.0.0.1:46405/) (now closed), no query, seed, stepping, interception, injected script, application hooks, capture API, extra inputs, retry, publication or deployment. Only browser accessibility for the Sit control and external window pixels for the observations.

[Host](host.mjs) served the sealed site unchanged with the repository's serveDirs. From s34: timeout --signal=KILL 300s node ../proof34/tests/B16039/host.mjs. Host PGID 14901, PID 14902, 150 s estimate, 300 s hard stop. The external managed Chrome was not a child of that process; only the test tab was closed. Host exit 0 in 67.990 s wall including seals. Free bytes 6350090240 → 6344978432. 102 requests logged, all status 200, no missing paths. Both seal outputs identical: 128 files, 143894553 bytes, entry assets/index-wDpYTPPQ.js, site cd7183fc1b94c94bfe72e5e0b11c29e0ec08321eb8a6ccf30f7e06bed385cdab. [Inventory](../B16034/S.tsv) and [receipt hashes](SHA256SUMS).
