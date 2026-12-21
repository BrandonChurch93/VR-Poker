# B15293 — uncover the physical watch for a leaning viewer

The watch hit target and both representations of the watch already followed the leaned forearm. The cuff used that forearm but measured the watch from the unshifted seat. Reuse the same sanitized arm pose for cuff and forearm; add its finite, marked head displacement to the seated eye origin for the cuff calculation only. No rotations, dial placement, controls, thresholds, assets or cameras changed.

## Reproduction and controls

The [left](https://github.com/BrandonChurch93/VR-Poker/blob/029b547c1dc2dbd6824e615db311f5e9e2bec620/deliver/looks/B15273/dial-left.jpg) and [right](https://github.com/BrandonChurch93/VR-Poker/blob/029b547c1dc2dbd6824e615db311f5e9e2bec620/deliver/looks/B15273/dial-right.jpg) views show the cuff button but little watch. The [record](https://github.com/BrandonChurch93/VR-Poker/blob/029b547c1dc2dbd6824e615db311f5e9e2bec620/deliver/looks/B15273/result.json) dial milestone 3677 preceded stereo readback; the timestamps are not simultaneous. All three hashes matched the operator's. The installed IWER build matches the probe digest 954dbf377dd0dd192392cc891e6431b481c637c00cc0f12b7620ad07bfb6e844. Default eye offsets are ±31.5 mm on the viewer's local x axis.

The regression poses actual left GLBs with the recorded wrist, pinch and curls. It tests finite, two-sided segments from 336 samples per eye (six rings including the repeated center plus a 2 mm outer ring, each 48 angles) against main-pass cloth/button and skin/nail triangles separately. Counts are blocked samples, not area percentages.

| Pose and tier | Before cloth L/R | After cloth L/R | Skin L/R both runs |
| --- | ---: | ---: | ---: |
| Lean, rough | 329 / 320 | 0 / 0 | 0 / 0 |
| Lean, film | 328 / 318 | 0 / 0 | 0 / 0 |
| Seated reading, rough | 0 / 0 | 0 / 0 | 0 / 0 |
| Seated reading, film | 0 / 0 | 0 / 0 | 0 / 0 |

Lean cuff-bone translation went from 1.45779 mm to 36.0 mm. The leaned touch point stayed at [0.13443115, 1.02466503, 0.46685659] m within the test precision. Tested return to rest, outgoing and returning wrist motion, lean away, invalid displacement and unmarked pose. This does not assert all distant or oblique watch poses are clear, legibility after shading, fresh live gameplay, or physical headset behavior.

## Starts

Base 4c5c05c8b1826f096d7e87c891a751f6b481bfe8. Same test blob 70b5562477396f49c8e55520dde633b3efd1b859 on both starts of `node_modules/.bin/vitest run --project unit tests/B15293/leaned-dial.test.ts --reporter=verbose`. About 13 GiB free before each start, verified local reference copy out/work/b15278. No renderer or old suite started.

- RED b4cc6c4d80801445b4cf049327de2079080d53b0: two failed, one passed, exit 1, 1.58 s.
- GREEN 250b147f4a7a751e165fd33dd8f5fb3a5cd8a229, tree a187609cf3ebf24e8a3adc513d797971d8e4f129: three passed, exit 0, 2.46 s. One `npm run typecheck` on this tree exited 0 without diagnostics.
