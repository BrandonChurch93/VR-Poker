# B14786 · Vince’s six-stack raise

Opened all three uncropped film PNGs whole on Dec 20, 2026 at 2:31 PM MT. The middle image shows Vince’s open hand to the left of the advancing money, the table and the pot. The close images show two groups of three leaving the hand, then the staggered edges as the packets spread above the felt. Their projections overlap. The stills do not by themselves prove swept clearance or an air gap.

| Night tick / frame | After release | Whole image | Recorded UTC, Dec 20 |
|---|---:|---|---|
| 61082 / 30541 | +2 | [Close, leaving hand](film/payment-61082-near-in.png) | 21:30:12.931 |
| 61084 / 30542 | +4 | [Table and payment](film/payment-61084-whole.png) | 21:30:50.806 |
| 61086 / 30543 | +6 | [Close, spreading](film/payment-61086-near-out.png) | 21:31:27.212 |

Each image has an adjacent `.png.record.json` with the stock record, full commit, UTC, site and image SHA-256, camera, action stamps, poses and draw stats. I recomputed and matched all three PNG hashes. No missing requests, console errors, shader errors or man fallback in this capture. All three men built; the register still lists 23 stand-ins and the world lists moves as a stand-in system. This is payment evidence only, not a look sign-off or a substitute for the lead’s separate room shader test.

## Replay

Clean detached B14780 `e3d4a7570ba19a99133d120d137a8199e99e67ba`, tree `25377e799c875c945910363373b8f444bb4f95b2`, bundle SHA-256 `9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d`. Proof branch starts on public `802f114e207b3ee382032ad9355de4de2dd112cf`. Approved copy under out: verifiedNames 15/15 and config keys 14/14. No game edits; git status empty before and after, all stock records name e3d4a7570 without a dirty suffix.

From the clean game checkout with dependencies installed, the stock browser, public scene assets and voice timing files present, set VRPOKER_REFERENCE_COPY to the verified copy. Run `VRPOKER_AGENT=pot-flight node --import tsx ../look/deliver/looks/B14786/capture.mjs ../look/deliver/looks/B14786/film` with the proof checkout alongside as look. The runner uses stock openPage and film tier, 960×540, 16 samples, capture mode, night.first seed 1987. Autoplay on at tick zero, normal step, no forced cards, poses or moves. It searches by ordered IDs and raise stamp, not a time pin. The page plays the night; Node reads the sound list and uses all three givers to calculate the release and the recorded poses independently from the page’s world snapshots. These poses are not a mesh readback. Still views use setCamera, no crop or retouch. The clock is unchanged at 60 ticks/s, 30 frames/s.

Found at tick 61013: first 61009, since 61012; touches 61028 and 61036, common release 61080. The six centers at each frame are 801, 807, 813, 819, 825 and 831 mm high in ascending order. The box thickness in src/scenes/table/kinds.ts is 6 mm, so those horizontal layers can touch without penetrating. The whole view shows context; the close views are better for distinguishing edges.

The first sparse pass lacked 38 word-time JSONs and was excluded. Expanding public/audio/opus/voice restored the tracked files; the second run finished in 148.9 seconds with identical PNG hashes and clean requests. Only this second set is included.
