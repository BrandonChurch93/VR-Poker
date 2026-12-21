# B16486 — native string expiry after refused wake

Pin 32315bf594baa9c9da9b420fc1a029d107890483 (lead/join-b16492), player ac1acaa4ade2e11ff64571710d1a78aa02dd9c5f. Compared to 7a4f499c92d0dd1c91d3ddad36de025b2ab63ce5, visibility unchanged; player differs only in clip.cut panning. Read ff61ce527c04431b71ad4eb72ed1dfad8e6235a6 B16480, including its red and expanded-suite failure; neither repeated nor treated as a green suite. [Native group output](observations.md).

The refused late retry produced no stale string. The same paid row resumed with signal under each positive control. Absolute peaks across complete 128-frame quanta in the first 4.1 audio seconds after thaw, 196,736 contiguous frames at 48 kHz per observation. Recovery is a separate 57,472-frame post-guard window 0.1–1.3 s from the next request.

| Condition | Wake tick | Original source | Direct | Guard | Recovery |
| --- | ---: | --- | ---: | ---: | ---: |
| Refusal, early trusted press | 1001 | intact | .806890 | .563560 | .245553 |
| Refusal, late trusted press | 1211 | stopped and disconnected at 1181 | absent | 0 | .245553 |
| Wake still pending, then completed | 1211 | intact | .806890 | .563560 | .245553 |
| Owned pause, then ordinary return | 1211 | intact | .806890 | .563560 | .245553 |

## What ran

Local Chromium 159.0.8154.6, no GPU, no device mock. Browser list and caption timing, real night.later by-hands gag, seed 1987, autoplay off, shop purchase and dispatch checked. One step per tick paced against wall time, even while the audio clock stood still. Only the original crackers.string event is fed to the player on a stable array (not the simultaneous fuse or other sounds). Row 940, first completed view 941, take 0, offset zero, natural duration four seconds. Native Opus decode, input SHA-256, exact loader buffer and stock limiter checked. Recovery uses an explicitly appended take 1, not a second purchase.

Stock createPlayer, soundVisibility and watchSeatVisibility wired directly. Visibility input driven at the owner API, not an actual tab switch. Native suspend at 944. In refusal cases only the first wake rejects by construction; Playwright's trusted pointer then uses the stock watcher and real resume. Pending case defers the native resume call until release. Owned case has no injected failure. This probes behavior after refusal, not browser policy or whether a device would deny wake.

No stop through 1180 in the late case. At 1181, exactly 240 game ticks from first view, stop at frozen 16.234666666666666 s and disconnect with no arguments, unchanged through 1211. Native source start, stop and disconnect forwarded. Two terminating worklets: direct source with guard on separate heartbeat input, and final guard. Direct absent means disconnected input, NOT a connected source measured at zero. Guard stereo peak and RMS both exactly zero from the first observed resumed block, independently of direct input absence. The direct pre-freeze 40 ms in this case was near silent (peak 2.03e−34); not a test for buffered echoes when suspended mid-burst. Peak and RMS summarize real samples, not retained audio files. No claim about physical output, XR, human perception, other codecs, full-mix behavior or all suspension points.

## Reproduction and bounds

1. Setup/history and checkout, Dec 21 2026 07:47:03–07:48:09 MT, estimate 300 s / limit 600 s. Free 16,367,091,712 bytes initially, 16,366,915,584 before checkout. Existing sparse worktree and dependencies, package 841b22884a039c2b6c726156057367c02434f6a5 and lock 311fe9aedbe1735f976057892739a223459a5644 unchanged. Verified reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, detached copy manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 SHA checks; prepareReferences returned the absolute copy below.
2. Native group 07:48:16–07:50:11 MT, estimate 240 s / kill 480 s, exit 0. Reserve 5 GiB plus 2 GiB projection before typecheck, bundle and native tests. No installs, screen renders, third start or overrun.

~~~sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
timeout -s KILL 480 bash -ec '
test $(df -B1 --output=avail . | tail -1) -ge 7516192768
npm run typecheck
test $(df -B1 --output=avail . | tail -1) -ge 7516192768
node tests/B16486/run.mjs'
~~~
