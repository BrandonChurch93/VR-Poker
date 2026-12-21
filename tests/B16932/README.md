# Packaged grip check — blocked before spawn

No GPU test result. The single detached submission failed before the local entrypoint could spawn a function. No call ID, representative frame, renderer, live tick rate, before/growth/settled/deal stills, audio or mouse evidence. No retry or wait. This is not a game failure or pass.

## Input and preparation

- Stock player from B16911, release commit 36d0cbae36edd8fb28d4f4864fea8d74443884a8. The seed 877 probe derives from B16921 at 92b33a24f8efe33e7f4f73189cdfbafd8c7ea8f0; it uses normal browser input, not engine commands or a changed clock.
- Start 1: local preparation, estimate 300 s / bound 600 s. Three staging snapshots during setup (stage.log, ready.log, final.log); only final was selected. No browser launched in setup. Final command: `node --import tsx tests/B16932/stage.mjs /tmp/B16911/site /tmp/B16932/final`. Driver syntax and recursive site byte comparison passed; 13 GiB free. No repository or reference assets in payload beyond sealed player and standalone driver.
- Read GPU guide “Headless Chrome on Modal”. One page, ANGLE gl-egl, require live NVIDIA WebGL2, nonblank seated readback, then at least 22 ticks/s across 12 real seconds. These are configured checks, not observed outcomes.

## Single submission

December 21, 2026 MST. Start 2: estimate 210 s / bound 420 s. One T4 requested with 4 CPUs, 8192 MiB. Only the launcher in an isolated submission directory and the staged payload selected. Command at 12:13:12: `pplx gpu run -- modal run --detach /tmp/B16932/submit/job.py`. Exit 1 at 12:14:29 (77 s). Image build downloaded Chrome for Testing 159.0.8154.6, v1255. Launcher error:

    Error: The 'check' Function (using `serialized=True`) was defined with Python 3.14, but its Image has 3.11. A serialized Function must be defined using a Python version that is compatible with the one in its remote environment.

At 12:14:34 the single managed stop by app ID returned “Could not stop managed GPU app: credential resolution denied (404)”. At 12:14:36 managed logs showed only build output. Termination not independently verified. No result volume write by the driver. No spending inference.

The launcher is the failed specimen, not a working recipe; private volume name redacted. Any separately authorized future design needs matching Python versions or a source-based function and a verified stop path. Original launcher SHA-256 fded914462b0a84465a91ae36095c9a0d16b306b418aea0733709b1da72af372. Private combined submit output SHA-256 d2f047b27fe1f496667cead95dcfc8fa64a9e9c4048724d03534b9ebd66f98bd. Raw logs and service IDs omitted.
