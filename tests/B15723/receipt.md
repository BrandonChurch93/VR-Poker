# B15723 · BA integrated checks

Both commands exited 0 on detached commit `a3880ec62c79331273e225b5af11fd4f29823a61`, tree `495810f58917a9437f06a871b2cf7f09cf4e5db3`, verified against `lead/join-b15725`. No other tests were selected.

| Check | Start MT, Dec 20 2026 | Finish MT | Elapsed incl. npm and RC capture | Estimate / cap | RC | Result |
|---|---|---|---|---|---|---|
| Stock typecheck, first BA start | 23:07:42.064797148 | 23:07:51.287839167 | 9.223042019 s | 60 / 120 s | 0 | No diagnostics |
| B15716, third and final start | 23:07:53.063336534 | 23:07:55.779019715 | 2.715683181 s | 15 / 30 s | 0 | 9 of 9 passed, Vitest 239 ms |

The [sequential log](BA.log) contains both commands. The timestamp immediately after each start is the deadline. The standalone zero before each finish is the numeric return code, saved separately before reviewing output. Only terminal styling and the checkout path were removed or replaced for sharing.

The checkout was clean before and after both checks. Package manifests and compiler configuration matched AZ. Dependency copies matched and the verified external reference copy passed both preflights with lazy fetching disabled. Free space stayed above 5 GiB. The B15716 fixture matched Git blob `8ef9008066bea3703ac742ca0cffd64308c5dfd5`.

The unit cases use the live watcher binding with modeled events and audio. They do not establish browser permission behavior or physical audibility.
