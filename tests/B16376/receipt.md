# B16376 — native desktop audio, sealed local stage

Measured Dec 21 2026 MT. Two starts; no game changes, forced world, steps, synthetic visibility, test globals, paid calls or deployment. [B16364](https://github.com/BrandonChurch93/VR-Poker/blob/6eb5eca466f6de57657cbae87349d13fdfa94166/tests/B16364/receipt.md) local stage only. Pin eceb7df972c9a4cd24ce2df2eaf4ec9d8dd18f08, tree 07aba5fbd2abd60ad7f968896f7072b4e811f6b8. External reference manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 hashes matched. The stamp SHA-256 is d5e3f6c7ddf9f206adf5600f8088e5bd7c9bfd61156078440647ac73c3a8f854, site b9f397b6ae9d9eb24db90013e88132900295db1a051e1ebc2dad1238577a28b8.

Stock local serve, pinned headed Chrome for Testing 159.0.8154.6 on Xvfb, SwiftShader, Playwright, normal frame limit, new 1120×630 desktop contexts. Browser muted by stock flags. Instrumentation forwarded native Web Audio calls unchanged, matched SHA-256 of bytes entering decode to B16364 pack slices via decoded buffer identity, recorded actual source starts and ended events, and sampled the two existing master guard analysers, not physical output or isolated voice stems. No listener, headset, performance or synchronization claim. Simulation ran very slowly relative to wall time, so a speaking line on screen does not prove simultaneous speech. All logs in UTC; use start.when for the native call and instant for browser observations. Screenshot JSON brackets the grab, not an exact frame tick.

## Second visit — genuine desktop hide

[Trace](tab/flow.jsonl), [starts](tab/audio.json), [requests](tab/result.json). 05:45:38–05:48:44 MT including setup, estimate 5 min, cutoff 10 min. Stock Playwright connectOverCDP with noDefaults on fresh isolated browser profile to omit the driver's forced focus. Seed 1474683926. Sit clicked. Five bed starts and E1.01.ogg, then a fan tick after return. Greeting SHA-256 3556fd8cf1d18d651090641211583fbf4c4a4c3c5c7c4d73977559ba3df73d9c at 05:46:29.832, clock 0.472 s; ended clock 4.469333 s. At 05:46:30.281 mixed stereo RMS 0.07835 / 0.14166.

Switch to blank tab: hidden 05:46:55.933, suspended at 55.938. Audio clock 26.485333 s frozen for four readings through 05:46:57.281; held nonzero analyser history is not output while suspended. No hidden starts. Game tab foreground 05:46:57.296, running at 57.329, clock 26.517333 s. By 05:47:06.281 clock 35.464 s, same five bed IDs, RMS 0.01985 / 0.01698. Greeting had finished before hide, so this checks ongoing ambience, not mid-word recovery. [Return](05-return.png) at ticks 128–149. Closed seated, not a second Leave test.

## First visit — opening and Leave

[Trace](seat/flow.jsonl), [starts](seat/audio.json), [requests](seat/result.json). Estimate 12 min, cutoff 24 min. Seed 4205437847. E1.01.ogg started 05:44:11.194 at audio clock 0.202667 s. [Greeting](01-greeting.png) ticks 12–25 and [welcome](02-welcome.png) 55–68. Original inconclusive hide preserved: Playwright default focus emulation, blank tab brought forward, document stayed visible, no suspension observed during 45 s wait. Do not count this as a real hide.

W at tick 922, watch up 923. H at 980, helpAt 1030. [Help](03-help.png) at 1092–1108. Held L 05:48:28.088–05:49:36.245, reason left at tick 1220. Chair scrape at audio clock 324.936 s. Farewell E9.03 and E9.04 began 05:50:08.961 and 05:52:43.081 at 357.674667 and 511.725333 s.

E9.05 at 05:55:52.869. Last four bed ended events 05:57:10.312–313, audio clock 778.789333 s. [Lobby](04-lobby.png) at 05:57:10.317, tick 1902, unseated, Sit enabled. No active sources, no new starts, both channels zero peak and RMS on all 25 readings through 05:57:21.498, context still running at 789.973333 s. 05:43:33–05:57:22 including setup, one estimate overrun, within cutoff.

Across both visits: stamp and site matched before and after each, 54 and 7 starts respectively all matched by decoded input digest (fan.tick.1 has a decode-test alias). 104 host responses each, all current and byte-matched, no retained file requested, missing file, observed outside request, browser error or failed request. These are separate visits, not a single continuous hide-to-leave sequence.
