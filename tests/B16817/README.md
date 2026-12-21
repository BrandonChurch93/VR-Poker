# B16817 — native PCM, modeled interruption (red)

On base 27695720ed1224af7b6ae5982d00d511c073b9e4, J2 measured no continued dry speech and no persistent attenuation of the tested button. There was a measurable in-place output residual, absent after a seat change. Neither intelligibility nor audibility follows from this. Both runs exited 1; this is not a green verification.

## Method

From repo root: `node tests/B16817/check.mjs` at the first child of base for J2, second child for J3. One Chromium 159.0.8154.6 real-time 48 kHz context per run, three successive phases. Real game player, room, limiter and guard; manifest-first shipped Opus D2.01 (158400 mono frames) and watch.button (4080 stereo frames) decoded natively into a lookup-only loader. A silent parallel worklet records the node outputs. No hardware capture or real device interruption: Chromium suspends natively about 650 ms into speech; a proxy reports interrupted only to the player while suspended. Game ticks step to just before and at line expiry without advancing audio, or the player stands and reopens immediately. Running control still has speech. No network decode timing or XR headset tested.

## J2 stereo RMS (L / R)

Seconds relative to the comparison point or frozen context time. Button measured on the dry effects bus for 250 ms starting at its trigger, about 750 ms after that point.

| Window | Running | In-place expiry | Reopened seat |
|---|---:|---:|---:|
| Voice before, −450 to 0 ms | .08078 / .12582 | .08051 / .12550 | .08078 / .12582 |
| Voice 0–700 ms | .09527 / .14074 | 0 / 0 | 0 / 0 |
| Room return 0–700 ms | .00890 / .00804 | .001513 / .001195 | 0 / 0 |
| Post-guard 0–20 ms | .06180 / .08845 | .04308 / .05680 | 0 / 0 |
| Post-guard 20–500 ms | .08735 / .13508 | .001711 / .001242 | 0 / 0 |
| Post-guard 550–700 ms | .12848 / .18007 | .00000592 / .00000705 | 0 / 0 |
| Button | .001242 / .001253 | .003926 / .003962 | .003926 / .003962 |

Running/recovered button RMS ≈0.316228 per channel (−10 dB as configured), calculated from the logged PCM because the idle assertion stopped J2 first. Equal recovered RMS does not mean identical time alignment or hashes. In-place idle effects and room-feed AudioParam values still read 0.316228 instead of 1; reopened read 1. The dry signal contradicts persistent ducking at button time. Earlier recovery timing and active room-feed gain remain unverified. Wet return and post-guard history are distinct from continued dry speech; the taps do not isolate each processor's contribution.

## Evidence and limits

- J1 setup, 150 s estimate / 300 s cap: setup817.log. Verified base tree and detached reference 15/14.
- J2, 75 / 150 s, 17:46:12–24 UTC: native817.log, harness tree b901ca1df8ae8fc4d9b40eef92bf5ba6d530253a. Includes input and harness SHA-256, frame indices, peaks, RMS, four-frame L/R extracts and SHA-256 of each contiguous interleaved Float32 window. Full audio not retained.
- J3, 45 / 90 s, 17:46:41–53 UTC: native817b.log, tree ca5f97bbf707aa474dc09263489fa6c5aa9db60f. Added effects feed, 1 ms bins and active checks before the unchanged idle gate. Incomplete PCM at preVoice extraction (bundle line 94092); no valid second dataset. No more starts. Logs normalize local paths and port only.
