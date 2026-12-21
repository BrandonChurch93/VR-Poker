# B15640 · Live time to first ante

The first pending player ante met the observer’s draw condition **62.901 seconds after Sit** on a Tesla T4. The player had not paid the ante. The [software run](https://github.com/BrandonChurch93/VR-Poker/blob/8932980e38b178d809d5c0e93b0a127e09240a57/tests/B15626/observation/trace.json) did not reach the same condition within 150 seconds. That cutoff is not a measured time to ante or evidence of a permanent lock.

| Observation | T4 | Software GL |
|---|---:|---:|
| Navigation through observer setup, before Sit | 12.534 s | 8.817 s |
| Sit to observation end | 62.901 s | 150.001 s |
| Last observed game tick | 3,768 | 248 |
| Animation callback rows | 3,727 | 124 |
| Recorded draw callbacks | 3,710 | 44 |
| Fence polls held / ready | 17 / 13 | 80 / 42 |
| First ante row | 3,727 | Not observed |

## What the trace records

The [original observation](trace.json.gz) is gzip-compressed JSON. Times are browser-relative milliseconds. Subtract trace.clicked from each row’s at value to measure from Sit. The first seated row appeared at +182.6 ms. The last row recorded one draw at +62,900.6 ms, no held fence and a pending ante at +62,900.8 ms. The observer stopped at +62,900.9 ms. No page errors, visibility changes or context losses were recorded. Draw callbacks do not measure presentation to a display.

Both runs used the [AS player](../../B15620/build/pin.json), Chrome 159.0.8154.6, the same 1280 × 720 viewport at scale 1, frame limiting on, and the same [observer](https://github.com/BrandonChurch93/VR-Poker/blob/b29f38c91f97b4f2896430e2d0557c2df997ea22/tests/B15626/observe.mjs). The observer function and timed sequence from navigation through trace return matched byte for byte. The hardware launcher substituted ANGLE EGL for SwiftShader and enabled hardware rendering without software fallback. Browser GPU information was checked before navigation. No extra GL calls or screenshots were made during observation.

One fresh, unparameterized live visit used the normal lobby and a single Sit click. No keys, autoplay, debug view, capture stepping or skip were used. The hardware visit drew seed 3413565803 naturally; the software trace did not record its seed. This is not a same-seed replay or a controlled estimate of the GPU’s effect alone. Hosts, scheduling and game sequence may differ.

## Separate after-frame

The [seat image](after.jpg) is a 1280 × 720 browser screenshot taken only after the observer stopped. The existing WebGL context reported ANGLE on Tesla T4. Checks before and after the screenshot returned ticks 3,805 and 3,809, at 862.4 and 927.8 ms after observation ended. This image shows the later view, not the pixels at tick 3,768.

[Measurements](measurements.json) include the player and observer pins, timing, browser and renderer checks, and hashes for the original trace and image. [SHA256SUMS](SHA256SUMS) covers the four evidence files.
