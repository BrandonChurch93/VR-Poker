# B15785 · Does Sal’s voice continue across a real desktop tab switch?

Preparation only. Zero B15785 submissions at lock; no measured result for this configuration. The question is whether stock BI emits both sides of the same E1.04 line on a dedicated digital output, separated by the native hidden pause, and accepts the ordinary ante and first decision afterward. This cannot count starts/ends, prove internal source identity, distinguish perfectly aligned replacements, measure speakers, guarantee gesture recovery on a browser that resumes automatically, or qualify visual quality.

## Scope and prior starts

Use the [BI production build dossier](https://github.com/BrandonChurch93/VR-Poker/tree/60a54adb41d60e9413b7088a12a99f54b57e4e80/tests/B15784), commit 09a7d21af6803e885878c3ddf790945e28658a61 tree b7f45c372656c50019e0141c78ced824302fbf5d. One verified --play site, 128 regular files, 143874448 bytes, 97 identical BH and 31 BI. Verify every path, size and digest again on the worker. Serve unchanged via private loopback only, ordinary root, no query, deployment, other sites or real profile.

- [B15720](https://github.com/BrandonChurch93/VR-Poker/tree/dc3dc6c93121868e266ce35fdbbff733bba6a631/tests/B15720/partial3) closed after three BA attempts; no continuation. [B15741](https://github.com/BrandonChurch93/VR-Poker/tree/d11b061853f81b5d03e960b2ddbb163e365d4dc2/tests/B15741/second) used two BD submissions including a startup failure; uninterrupted opening output. [B15746](https://github.com/BrandonChurch93/VR-Poker/tree/78b0b4289d2e8f8dd3fecb3880c16d76e8e9a23f/tests/B15746) model evidence is not a live output observation.
- Separate work: B15695 two AZ visits, B15755 two smoke comparisons, [B15766](https://github.com/BrandonChurch93/VR-Poker/tree/623d97f4c1c3327fa8d79a3d487df0cb163b75ff/tests/B15766/first) one BH first decision. No reuse as BI evidence.
- Separate GO required for one submission only. Estimate 275 s; stop by 550 s from submission including image preparation, queue, acquisition, analysis, retrieval and shutdown. Worker timeout 310 s, child bounded by worker elapsed 265 s. No retries, restarts, reloads or fallback. More than 5 GiB free before build, installation, worker runtime, visit and draw boundaries. One T4, one Chrome, one context, two tabs. Explicit stop even on failure.

## Locked bytes (SHA-256)

- Joined site (sorted relative name, newline, raw bytes): 4cf67c9d4c1e342d3be418e5a30d4dbeb1b4408c0ca0b0945c765ccd4e034cbf
- Site pin: b145dea78e696678b1746016096308ef5f51ed444e8ba16336e45fb9b999e47f
- Pinned private runtime: f58fe19af6758d569dad6e2d7ae9c3987653adf7e46f93a0d25a67976211542f
- [Browser observer](observe.mjs): a04f50d5ab267833458d64b627fa539cf690f8fcd0bfb95e41c3a8dcb67d786a
- [Dedicated monitor analyzer](record.py): ccb5931a5480d1ec2adcfa240892303506a9c14b9fc9e4d90c0860f9d24fa211
- Private operator inventory (runtime, worker, observer, analyzer, pin, verifier): 5ee95d91bce393f39ab1128bb292db870c14a7752539172d56b2ec2a2eac7419

## Browser and visibility gates

Use the previously tested Chrome 159.0.8154.6 binary with Node 20.20.2 and Playwright 1.65.2, headed on Xvfb with xauth, desktop viewport 1280 × 900. No managed security changes. Use a non-root account and stock sandbox. Add only Xvfb and xauth to the prior image and check required dependencies. Chrome switches (fresh profile path redacted): `--enable-automation --remote-debugging-pipe --user-data-dir=<fresh> --no-first-run --no-default-browser-check --no-startup-window --disable-background-networking --use-gl=angle --use-angle=gl-egl --disable-software-rasterizer`. Audit actual flags; allow only these and empty Chrome flag delimiters. No autoplay, audio, XR, origin, site permission, sandbox, renderer scheduling, virtual time or visibility overrides. Fail closed on Xvfb, sandbox, T4 or readback failure. Require T4 from system inventory, ANGLE NVIDIA T4 in Chrome and blank WebGL2, exact magenta pixel readback without loss.

1. Restore native focus by turning off Playwright’s forced focus on both blank tabs before calibration only. Require active → hidden → active using bringToFront, trusted visibility events and focused return, each switch under 1200 ms. No emulation changes after calibration.
2. Use passive visibility, click and keydown audit only. DOM reads use CDP with userGesture false. Read WebAudio realtime context states and currentTime only, no source observation, hooks, playback controls, artificial refusals or gameplay API. Require exclusive E1.04 codec pack before the trusted Sit down click and throughout.
3. Trigger from normal hidden-note console text “Sal: Sit! You…”. Sample before hiding; select the blank tab at +2640 ms (sealed “Sal” 2.464–2.785 s), before +2850 ms. Hold about 2.4 s, return, sample after 240 ms before trusted Backquote opens the visible note. Report whether already running or still suspended. Require trusted hidden/visible events within 250 ms of each request, only this pair. Samples must take ≤150 ms. Require two equal suspended readings ≥1 s apart, advancing running readings before and after, and a post-input advance >650 ms then >2.4 s.
4. Estimated pause = wall time from before hide to first post-key sample minus corresponding audio clock advance. Require 2–3.4 s and within −250/+650 ms of tab absence. This measures output consistency, not causality of the key.

## OS output acceptance

Require exactly one isolated 48 kHz stereo null sink and monitor, no physical sound device, only verified Chrome output clients, dedicated monitor reader, unmuted, with ≥3 active checks in first 6 s. Capture 30 s after click in process memory only; do not save or return PCM. Require click marker delay <150 ms, sample and monotonic alignment ≤150 ms at each input check and <150 ms overall. Both channels must have peak <0.0001 during pre-click baseline (−1 to −0.1 s) and central 500 ms of hidden interval.

- Decode only the exclusively requested codec from sealed bytes, checking E1.04 and wrong-line E1.03 digests in the analyzer. Preselect maximum energy 100 ms reference windows on 50 ms grid in 0.10–0.40, 0.75–1.65, 3.25–3.80, 4.10–4.75 and 5.08–5.60 s. Reference RMS >0.001. Search first and third anchors within ±500 ms of caption and first lag plus estimated pause respectively.
- Require all five on one channel. Within each half allow ±144 samples (3 ms) per window. Require absolute normalized mean-subtracted correlation ≥0.45 and ≥0.20 above strongest absolute control: wrong line, −400/+400/+800 ms offsets and alternative timeline. Reject early-window recurrence ≥0.45 from return −100 ms to +6 s and late-window match ≥0.45 on uninterrupted timeline ±150 ms.
- First lag within 400 ms of caption. Inferred cut 2.22–2.90 s into reference, ±100 ms reference RMS >0.001 and preceding 350 ms output RMS >0.0001. Second window ends before hide, third starts after return. Lag difference matches measured pause within 250 ms; decoded endpoint within 500 ms of caption + pause + 5.83 s. No claims about unobserved samples.

## Gameplay and receipts

Follow the [prior betting protocol](../B15766/README.md) on BI. Ante A only at Hand 1, $30, $200, You: ante; require Sal shuffle $40/$190. At You: turn with five distinct cards before draw, Space only at $40, A only at $50 after witnessed Donnie $40 with same cards. Require Vince within 20 s with identical cards and $40/$190 or $60/$180 respectively. Confirm each saved state around the original game-only JPEG. Follow without additional input up to nine seconds.

Require no external requests, page, transport or HTTP errors. Missing gates mean partial, including failed control matches. Preserve sanitized receipt, hashes and up to three original game-only JPEGs; no private launch material, account identifiers, raw audio or site files.
