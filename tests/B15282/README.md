# B15282-A · Viewer loss without an intervening tick

One new Seat-only invocation, Dec 20 2026 19:53:52–19:54:02 MT. Exit 1, one passed and one failed. Not a hardware, browser, renderer or public host run. No Leave test executed.

- Product T 8d86c9561fb9e45b6ba467c42ff5eeff66eced9d, tree d4d7937b9fb736a6b71bd481276985a673ba92fc. Parent 2f7817ecd0b221ba18318c03951e356874f30f36, unchanged B15275 viewer.test.ts SHA256 f3ce67171508c7b4511c318816c92c7faa0d5182fcea5a909b9ae050b93dee74.
- Clean tested commit 7394828f727e00c7c7a42211534e110ad49918e6, only addition seat.test.ts, SHA256 f4e87a516e6b712da88b215b2032a12b467c5428b76b5d8b28d360685f3e5a72. Clean after run. External copies 16 Git hashes, 15 manifest matches, 14 keys, committed tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Free 17453854720 bytes, 5 GiB gate repeated before launch.
- First known matching start: B14950 tests stereo history, B14967 context loss, B15275 Leave with a tick, hands.watch-reconnect hand/session loss. None rerun. Overall estimate/limit 8/16 minutes, command 1/2 minutes.
- `NO_COLOR=1 TZ=America/Boise timeout -k 2s 120s node_modules/.bin/vitest run --project unit tests/B15282/seat.test.ts --reporter=verbose` with verified copy. A.txt combined output, SHA256 e352b3bb83d49a8d7b70a1a1e77f6aaf454f8d752266b053df936ee6fe0721db.

The harness mirrors the live loop's single-tick handoff and uses actual session.frame, headsetSource, sessionInputs and engine.follow with synthetic frame objects. It acknowledges submission without a GPU. No stereo pair, no controller loss, no forced game command. Both rows reach Seat age 59 with 608 reads. Frame 610 is a half-tick callback with no extra read. Only the fault row returns null from getViewerPose. Frame 611 completes one tick with a new valid orientation. Both rows issue watch.seat at world 609. Frame 612 applies it (seated 1 to 2), rather than advancing play. Correct for the control, incorrect after the lost viewer.

The negative assertion fails after observing the actual placement. Restored dwell, withdrawal and deliberate full hold remain downstream assertions, not observed passes on T.
