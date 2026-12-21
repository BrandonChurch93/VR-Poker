# VR Poker · B15505 AJ visit, first attempt

**Stopped before first seated frame confirmation.** This is a failed check, not proof of a played hand, departure, second night or game defect. No JPEG was confirmed. No replay occurred under this job ID.

The [B15502 build](https://github.com/BrandonChurch93/VR-Poker/tree/370a35f153bb2b9c1a9441a56c741c2e24061f64/tests/B15502) was pinned at the original AJ commit and clean checkout. The local preflight confirmed the 15 external reference hashes, the site hash, the index and inventory identity, and more than 5 GiB available. Only the private built directory and pin accompanied the harness. No deployment occurred.

## First and final state

One detached submission started December 20, 2026, 21:34:51 MT. Configuration: one T4, 2 CPU, 8,192 MiB, maximum one container, no retries, 190-second estimate, 205-second inner watchdog, 225-second function timeout. The launcher exited 0 after spawning the function and warned that final logs had timed out; this was not the visitor result.

- 0.072 seconds: one Tesla T4 reported, driver 620.70.10.
- 0.951 seconds: AJ site hash matched, including file count, bytes and inventory verification.
- 5.068 seconds: ANGLE reported NVIDIA Tesla T4, OpenGL ES 3.2.
- 15.841 seconds: AssertionError, no more specific message. The subsequent blocked-interface warning and HTTP server broken pipe followed this error.
- 17.329 and 19.080 seconds: error checkpoints committed. The terminal line and same-call timeout-zero result both report error.

The first managed log read returned 503. The same app's later logs succeeded and are preserved in `terminal.log`. The managed file read of `vr-poker-b15505:/B15505/error.json` returned a 404 access failure. Thus the exact failed assertion, detailed remote report and first-frame pixels were not recovered. The same-ID result was `{'status': 'error', 'path': '/B15505/error.json', 'seconds': 19.08}`.

## Interpretation

The harness waits for a visible Sit button and immediately asserts that it is enabled. [AJ's page](https://github.com/BrandonChurch93/VR-Poker/blob/a0e05049d3875d7ef76815bf2a9776dc3b6946d4/src/ui/page/page.ts#L423-L490) can keep the visible button disabled until a separate readiness signal and loading-label timer finish. That makes an early assertion plausible, but the terminal log does not identify its source line. No conclusion about the user's ability to sit or play follows from this attempt.
