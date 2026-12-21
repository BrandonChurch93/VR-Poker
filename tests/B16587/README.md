# B16587 — Leave at first ante, then immediate Sit

One controller visit on the retained [aa9f200 standalone build](https://github.com/BrandonChurch93/VR-Poker/commit/aa9f20014f2d2a0b3a55342026e4b7c5f229ff35) reused one 48 kHz AudioContext and one output chain. Before drawing the fresh night, all 34 prior buffer-source node IDs had destruction notifications. The next draw group created four bed routes and a separate radio route, with no second voice source from the previous night. **Silence across the boundary is unknown.** Neither node lifetime nor source enumeration measures output samples, especially a shared convolver's tail.

## Timing

See [raw observations](raw.jsonl), lines 356–401 and 423–485. Times are page performance milliseconds or AudioContext seconds as labelled; they are not interchangeable. Event rows use the simulation input tick, one less than the completed tick.

| Observation | Completed tick | XR frame | Page ms | Context seconds |
|---|---:|---:|---:|---:|
| First ante prompt | 3569 | 3 | 23402.5 | — |
| Wrist Help | 3578 | 6 | 33021.5 | — |
| Wrist Leave press accepted | 3684 | 10 | 46234.8 | — |
| After Leave draw | 3684 | 11 | 46261.2 | 35.696 |
| Before session-ending pump | 4349 | 14 | 57373.0 | 46.808 |
| First observed lobby, XR off | 4349 | 0 | 59315.0 | 48.752 |
| Second real button click completed, XR on | 0 | 0 | 59361.5 | 48.802667 |
| New seat placed, before drawing | 0 | 1 | 59379.3 | 48.813333 |
| First fresh observation after drawing | 4 | 3 | 61620.6 | 51.048 |

The second Sit was requested as soon as the observer read the lobby, with no screenshot, sleep or source enumeration in between. The lobby observation to click completion took 46.5 ms of page time and 50.667 ms of audio clock progress. This brackets the click, **not** the standUp-to-resume interval: the preceding session-ending pump covered 1942 ms of page time. Leave acceptance preceded click completion by 13126.7 ms, including the farewell and observer overhead. No claimed minimum delay. The game used individual steps and sparse draws, not real-time playback. In particular, readyForLobby permits a stepped game to end without waiting for the lamp fade. After the second click, fresh state had one night remembered, $200 player, empty pot, Help closed.

## Native evidence

- Lines 4–42: CDP reports one realtime context (1); the output settles at master 4 → worklet 19 → gain 5 → WaveShaper 6 → destination 2. No second context or second destination route at reseat. The same convolver 15 → return 14 → master 4 remains. Node IDs are compacted in observation order. In graph records, node = context, ID, type; + and − = source, destination, output, input; gone = node destruction notification. Phase names mark receipt of events, not audio-thread timestamps.
- Lines 423–480: three real farewell play rows were drawn individually. Sal E9.03 at 3746, Donnie E9.04 at 3987 and Vince E9.05 at 4269 correspond to new sources 114, 117 and 120 in order. Each has a gain, a panner into voice bus 10, and a room send via 16. Newly observed mono buffers match shipped durations 3.81, 3.95 and 1.32 s. These are graph and duration matches, not evidence of hearing full lines.
- Lines 480–503: the last six first-visit source IDs were 20, 22, 25, 28, 117, 120. All were reported gone before the pre-draw snapshot returned one context and zero sources. Runtime.queryObjects can prompt garbage collection. This is not an exact stop time or proof of no overlap in the unobserved interval.
- Lines 504–543: new IDs 123, 125, 128 and 131 feed the original bed bus 12, one unplaced and three panned. The two fresh snapshots agree: room tone (31 s stereo), fan (21 s mono), neon (16 s mono), street (31 s mono); loop windows 0.5–30.5, 0.5–20.5, 0.5–15.5 and 0.5–30.5 s respectively. Both fan and neon enabled; HRTF positions match the three placed rows. ID 134 is a separate filtered radio path into bus 13 and feed 18. The snapshots and graph are correlated by row order and signatures; no source name was injected or playback API intercepted.

This is a completed running visit, not a hidden/frozen exit. [B16434](https://github.com/BrandonChurch93/VR-Poker/blob/864b4aa170b38770cb3c6e5eca1b9997101a0c3a/tests/B16434/README.md) measured residual output on a different running-exit control. This observation neither reproduces nor refutes that signal.

## Unaltered stereo captures

| Capture | Tick | SHA256 | Git blob |
|---|---:|---|---|
| [First ante](ante.png) | 3569 | 9e00585551a4856c5dc545595232b4bb2f857d77f54e8fd86a5a00081b20ae72 | 232394eee9d3fe9de4833c57749d44a3b879874f |
| [Leave hold](hold.png) | 3668 | 6c976c4faca9104ad84e28d90af50927a080ea1b6f007978f0de13561288b059 | 6224b6a4685eb86f0f27eb7f441ccd34ae4856fa |
| [Fresh seat](fresh.png) | 4 | 6fc42b48fd374b9c601236d451aa0f38f78798f161c00c5479a1a934b0547c4f | ee2e7053d1afaad188eb4fa1bc5b4c5bf7aab2e6 |

Dec 21 2026, 08:21:11–08:22:23 MST. One start, no rerun. [Driver](observe.mjs) and [pose closure](pose.js) only; no build of the app, no restaging, no dependencies added, no meter or wrappers. Localhost, muted stock Chromium 159.0.8154.6, shipped Quest 3 emulator, seed 1987. Not a headset or listening claim. No page errors, missing assets or external requests. Site SHA256 unchanged 6be5e591dc18d65ba26fe26abb139413ea5da8867b95fc2ab9beeb4ea7f3d760. Reserve 6442450944 bytes and detached manifest plus 15 hashes checked before launch, pose bundle and each still. Raw JSONL SHA256 4260f1fc241ecf0d8155368628606e6fef74c15d885b0b757cdf73f1acbe1e9b, blob c0703798671d93976d82fe078c46d52af49a8ba4.
