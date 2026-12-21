# B15475 · First raised wall contact, static only

**Passed this necessary screen, not a gameplay repair.** Holding the stock curls and wrist-space thumb seat at +70 mm makes contact on the broad straight wall with no measured home-envelope intrusion at any registered face on either hand or tier. Only face 0 passes the separate distance screen on both hands. No alternative heights, poses, paths or reruns.

## Record

- Base AG b76266d0e0f7c9e1aca1bae0874e3f1ea79e6ae9. Frozen and pushed before start: 51e1ea9423ba3ef9a4d07f1590c61e9c84eaf6e7 tree e45a045cee8dcd8c019efdc0a2e7072b5f9ccc09 on agent/upper-b15475. Clean before and after. External full-copy check 15/15 against manifest (approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798); 14,600,298,496 bytes free.
- Single authorized start, job 16019, 2026-12-21 04:20:45–04:20:51 UTC, command in protocol.md, wall time 6.107 s, exit 0. No remaining authorized starts. No product changes, prior tests, typecheck, builds or renders. Authoring and launch within respective 5/10 min and 90/180 s budgets.
- raw.log (46,287 bytes), SHA-256 54d4f4ca658bb3a3d953d2c948d5e6265663213b6b7fe63d484f33ed4b1b2a75. Includes frozen input hashes, all 16 cell records with witness vertices, triangles, transforms, checks and unrounded distances. Results below in mm, depths positive into the wall; clearance positive outside.

## What cleared

| Hand and tier | Clay vertices | Wall triangles | Worst clay depth | Round clay depth | Pad to seat | Nearest environment |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Left rough | 6,649 | 768 | 2.635194 | 1.893226 | 3.083357 | glass 11.116792 |
| Right rough | 6,723 | 768 | 2.666307 | 2.075951 | 2.802162 | lighter 21.901950 |
| Left film | 70,694 | 1,152 | 3.169979 | 2.116407 | 2.624704 | glass 11.116792 |
| Right film | 70,858 | 1,152 | 3.173088 | 2.110295 | 2.683555 | lighter 21.856778 |

At face 0 the controlling right film middle vertex 26054 is at [36.911848,6.966058,−30.831075] in bottle space; nearest point [39.807897,6.966058,−32.127758] on triangle 136. Thumb pad, index, middle and ring make contact in each cell. The little finger is outside; no four-opponent claim. Tip gap 2.477679. Rig joint mismatch below 0.000020 mm, composition error below 0.000000000001 mm. Winding and exhaustive triangle cross-checks agreed at all required witnesses.

The skeletal proxy has little margin: least sphere clearance against round +0.036162; largest actual wall sphere penetration 3.924588 (film index sample 1:12), leaving only 0.075412 under 4. This is not evidence of tolerance to tracking error or off-face rotation.

## Reach and boundaries

- Face 0 wrist world positions: left [281.227148,877,291.910174], right [374.772852,877,291.910174]. Straight distance after up to 350 horizontal lean, faces 0–3: left 455.624 / 540.313 / 650.872 / 575.531; right 326.332 / 459.597 / 476.783 / 345.971. Left 1 misses even though close. Face 0 unleaned shoulder-line deviations 50.642° left and 15.202° right. Right 2 is 167.268° despite the distance pass. Each hand measured separately.
- These are endpoints of a hypothetical grip, not AG's current tracked path. AG src/hands/system.ts:913–921 still prepares from the original low grip; :952–956 and :1044–1057 retain a special position for the roll, not this bottle. The ordinary held target would move the centre 70 mm from this contact with wrist fixed. A seated reach, real pre-close thumb transit, 0.12 s blend without object drift, return, and dynamic interactions remain unproved. Neither previous red evidence nor existing launch limits are superseded.
