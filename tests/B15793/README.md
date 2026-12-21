# B15793 · Uninterrupted hand, payout and audible farewell

Preparation only, zero starts. Independent of B15785 (two pre-navigation stops); no additional tab trial, pointer-bar test, second night, deployment or opener-only test. The question is whether a normal player can complete a deliberate one-card exchange, reach the next unpaid ante after settlement, leave using the wrist controls and receive Sal, Donnie and Vince’s goodbye on isolated digital output, followed by silence back in the lobby.

## Lock

Use only the [sealed BJ production build](https://github.com/BrandonChurch93/VR-Poker/tree/cb421301d794a71b2e59bc953fc0ccbd10a1186e/tests/B15789) 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487, tree c140061cfed4e5c603cd09c24ab50f5b584045e9. Recheck all 128 paths and 143874517 bytes before submission and again on the worker. SHA-256:

- Site bac4d88559ba20a71bce2ddb65476dabb448e196b2d32f7ce765c61b5402142a
- Pin 0e3d78ed0d917323839a64d55d12e96a55fed4f9af9432f710e4641cb2db663e
- Runtime f58fe19af6758d569dad6e2d7ae9c3987653adf7e46f93a0d25a67976211542f
- [Observer](observe.mjs) 7bc0b25e6c7d432fa5dbf79d469a2671a37d539c6b0496035bf1bcc662dfd24a
- [Analyzer](record.py) 539667e51b8aa64d2264b26e069e988cf6e2dd43b5ba493ca30de9518747139a
- Private operator a4324d71a96b21a084baad2c6d5c6422d1954f07771da2c8b09fd313191eb213

Separate GO for one exclusive Tesla T4, one worker, one Chrome 159.0.8154.6, one context, one page. Estimate 300 s, stop at 600 s total including queue, acquisition, retrieval and teardown. Worker timeout 410 s, child bounded by worker elapsed 380 s. Require >5 GiB free before submission, worker preparation, browser, WebGL, visit and image capture. No retries, reloads, fallback, competing jobs or reseat.

## Exact headless command contract

Non-root, stock sandbox. Pinned Playwright defaults suppressed. Require the spawned argument list to match these 14 arguments exactly once each in this order, values included; fresh private path represented by a placeholder:

```
--headless
--noerrdialogs
--ozone-platform=headless
--ozone-override-screen-size=1280,900
--enable-automation
--remote-debugging-pipe
--user-data-dir=<fresh>
--no-first-run
--no-default-browser-check
--no-startup-window
--disable-background-networking
--use-gl=angle
--use-angle=gl-egl
--disable-software-rasterizer
```

Check Chrome’s command report independently after the executable. Same exact values once each, except that exactly one extra identical ozone-platform=headless is permitted because [159.0.8154.6 headless initialization](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.6/chrome/browser/headless/headless_mode_init.cc) unconditionally appends it and [AppendSwitchNative](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.6/base/command_line.cc) inserts into argv. As before, permit zero or one adjacent empty --flag-switches-begin / --flag-switches-end pair only. No other names, values, duplicates or positional arguments. Only short switch names, counts and match booleans retained; no profiles, paths or raw command lines. No sandbox, autoplay, muted-audio, timing, focus, permission, security, XR or background policy changes.

Require physical T4, Chrome ANGLE NVIDIA T4 and WebGL2 T4 with exact magenta readback without error/loss before the visit. Serve sealed bytes on private loopback only, ordinary root without query. Fail on HTTP/transport/page errors, external requests, new pages or inactive play. Visible DOM reads use userGesture false. No application API, audio hooks, injected listeners, simulated state, seed, clock manipulation or time shifting.

## Hand and departure

1. At the visible enabled Sit down, require one exclusive E1.01 codec pack and start the dedicated monitor. Click once and use Backquote to see the [table line](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/capture/pagewords.ts#L36-L45). Press A only on You: ante, hand 1, $30/$200; require Sal shuffle $40/$190.
2. Observe each betting turn in [seat order](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/config/showcase.json#L542-L560). Track seat contributions from pot differences, resetting each round. Donnie first if still in, then You, Vince, Sal. No charge: Space; positive due: A. Check resulting player and pot changes. Permit opponents to check/call or raise one $10/$20 unit within cap; zero when facing a bet marks a fold. Stop on inconsistent or ambiguous turns. No speculative fallback.
3. Five distinct cards; at You: draw press 1 once, require the first card alone bracketed, save marked.jpg, then D. Require four original cards and one new, marked card absent; save replacement.jpg. [Show with S](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/hands/shortcuts.ts#L33-L49) only if asked. Require positive Sal push, zero end hand, then hand 2 You: ante $30 with no cards; never pay it.
4. [W, H, hold L](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/hands/mouse-keys.json#L32-L35) on stable prompt; release at first farewell cue or 22 s safety bound. No pointer alternative. Allow earlier unrelated speech. [When ahead](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/talk/triggers.ts#L352-L353) require E9.01 Sal before [E9.m02](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/script/moments.json#L10612-L10670). Require E9.03 Sal “Tell nobody”, E9.04 Donnie “Later, pal”, E9.05 Vince “Next week” in that order. Save each immediately and check the caption still visible afterward. Require enabled lobby Sit down and five further seconds without input.

## Audio and handoff

- Only one private 48 kHz stereo 16-bit null sink and its monitor, unmuted, no physical device. Verify monitor reader and exclusive Chrome sink clients, ≥3 active checks in first six seconds. Audio is confined to process memory and pipes. Click marker delay <150 ms. Signed frame-to-monotonic error within ±150 ms on every check and strictly inside ±150 ms overall. Reject clock drift in either direction.
- Require peak below 0.0001 in both channels for pre-click −1 to −0.1 s and enabled lobby +1 to +4 s. Both channels RMS above 0.0001 in three two-second intervals around draw, replacement and immediately before settlement. No claim of physical speaker output.
- Verify encoded digests, decode matching codec only. Search full E1.01 from click −0.2 to +8 s, each farewell within ±1 s of its own caption. Select 100 ms highest-energy reference windows in each of the three fixed bands per line in record.py, 50 ms grid, reference RMS >0.001. Each must reach absolute normalized correlation ≥0.45 with ≥0.20 margin above wrong speaker and −400/+400/+800 ms controls, within ±144 samples of that line’s lag. Wrong speakers: E1.03 against E1.01, Donnie E9.04 against Sal and Vince, Sal E9.03 against Donnie. Require opening match and all farewell lines in sequence on one channel; allow ≤150 ms adjacent overlap and timing tolerance at Leave and lobby boundaries. Captions alone are insufficient.
- Require the original five unscaled 1280 × 900, DPR 1, browser JPEGs (quality 77) with hashes for a full pass. Return every captured original even on partial, never a replacement or recompression. Preserve receipt, transition times, controls, correlation metrics and failure status with the same-call retrieval; no PCM, private launch files or site. Bound package below 1,970,000 bytes. Explicitly stop, report and preserve partial evidence before any further work.
