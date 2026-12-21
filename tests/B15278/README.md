# B15278-B · Viewer regressions on bd773dd9

Five passed in two files. One combined invocation on clean bd773dd9765a8de05230586a9145f3121480c344, tree c335348455201e5d846b63b70e2193b46a76d5c3. This is the second start of each unchanged file after the respective B15275-A and B15282-A reds. No controller-gap file, other tests, browser or hardware.

- Dec 20 2026, 19:57:16–19:57:31 MT. Budget 2/4 min, exit 0. Clean before and after. 17445728256 bytes free with 5 GiB rechecked at launch. External picture copies: 16 Git hashes, 15 checksums, 14 keys, committed tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798.
- B15275/viewer.test.ts blob c1a543e9fb41e2cf6122280c193cd0d82db55495, SHA256 f3ce67171508c7b4511c318816c92c7faa0d5182fcea5a909b9ae050b93dee74.
- B15282/seat.test.ts blob 292448868f1cb26206d3821e0579c3350586cd47, SHA256 f4e87a516e6b712da88b215b2032a12b467c5428b76b5d8b28d360685f3e5a72.
- `NO_COLOR=1 TZ=America/Boise timeout -k 2s 240s node_modules/.bin/vitest run --project unit tests/B15275/viewer.test.ts tests/B15282/seat.test.ts --maxWorkers=1 --reporter=verbose` with verified reference copy. B.txt combined output SHA256 73d6fc011d1c7dca41edaa66f8b875d162680649db99c5ca1301cc92175ca9ea.

World ticks are post-step. A null viewer on Leave commitment at 735 retained the prior head and both controllers but cleared contact, with no exit during 85 further ticks of sustained contact. Withdrawal and a full new hold produced one leave move and player_left at 911. The no-stereo control exited at 735; early withdrawal and new full hold exited at 807.

The zero-tick viewer gap had 608 reads before and after the missing viewer frame. The first valid tick 609 cleared Seat, placement remained at one through 695, and a fresh intentional hold triggered watch.seat at 786. The next callback placed the seat exactly once without advancing the tick. Valid-viewer control fired and placed at 609.
