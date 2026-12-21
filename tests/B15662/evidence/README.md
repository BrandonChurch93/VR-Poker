# AX guest attempt 1 · Incomplete

**Neither hand was verified.** The browser driver exited with code 1 before it produced a usable observation. No first-hand checkpoint, gameplay image or input record was recovered. This result does not show a game failure.

## What was measured

The staged player matched the [AX pin](../build/pin.json). Preflight reached 9.438 seconds on the run clock, and the browser passed its blank-page WebGL2 check on an NVIDIA Tesla T4. That check compares all 16 pixels of a 4 × 4 magenta buffer and checks context loss and GL errors. It is not a frame from the game. The run ended after 15.398 seconds.

## Driver diagnosis

The [original JavaScript driver, line 154](https://github.com/BrandonChurch93/VR-Poker/blob/5aaf9c1b3e0963b530853654a8a2d442a16fcb2d/tests/B15662/build/driver.mjs#L154) called `route.continue_()` for allowed local requests. The installed Playwright Core 1.65.2 JavaScript Route interface defines `continue()`, not `continue_()`. This is a driver error that can interrupt the first request. The browser process’s exact exception was not retained, so the failure point is inferred, not directly observed.

The subsequent missing-file error occurred while collecting results. It does not identify the original exception. Lobby display, seating, playing time and settlements are unknown. There was no retry in this attempt.

[Measurements](measurements.json) record the build and driver digests, timings and outcome. [SHA256SUMS](SHA256SUMS) covers this report and the measurements.
