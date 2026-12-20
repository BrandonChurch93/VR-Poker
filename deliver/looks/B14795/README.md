# B14795 · Independent check of the combined gameplay join

**Typecheck passed. All 65 targeted tests in ten files passed** (6 approach/contact, 53 ordinary, 2 shader and 4 flight). This is not a full suite or a visual-quality sign-off. The private checkout remained clean after testing and photography.

The tested checkout was detached at B14794 `94cf328739c0421fe0f631a038c46d816e3c13c6`, tree `40497a46f51cad9e91f3017bcf20cf0af6dc8ccd`. The proof branch starts on public `802f114e207b3ee382032ad9355de4de2dd112cf`. No product or test files changed for this check.

Verified bundle SHA-256 `06909440661a92df164cb32d6537b78257d6fa5c643fa20002c10971ee11cdce` and Git prerequisites. The approved subtree hash matched the public base; an external archive copy passed all 15 manifest rows and all 14 configured names. VRPOKER_REFERENCE_COPY points to that copy. The only production changes relative to the public base were src/hands/sources/mouse.ts and src/scenes/table/onmove.ts.

## Input checks

TypeScript passed with npm run typecheck (exit 0). An initial sparse checkout omitted parts/PARTS.json, pipeline/faces/lips_gap.ts and hands_tools/{card_fit,hold_fit}.ts. Including those tracked paths resolved the missing-module errors and their secondary implicit-any errors without source changes.

Vitest 4.1.12, one worker per process, no custom assertion timeouts. The approach and contact files passed 6/6 in 37.17 s. The four stock contact cases covered both hands on rough and film geometry, pin, squeeze and release. The two empty approaches measured from a leaned shoulder through pickup and verified the seated return. Both recorded zero item drift, no ticks beyond 562 mm, and positive clearances. These are simulated mouse hands, not a headset.

| Hand | Press → hold | Empty steps | Peak reach | Peak tick | Largest wrist step |
|---|---|---:|---:|---:|---:|
| Right | 967 → 1027 | 60 | 559.999 mm | 1008 | 35.031 mm |
| Left | 979 → 1029 | 50 | 559.999 mm | 1010 | 35.464 mm |

Run with `./node_modules/.bin/vitest run tests/empty-approach tests/hands.extinguisher-contact.test.ts --maxWorkers=1 --reporter=verbose`. The logs omit checkout paths and wall-clock starts.

## Room and ordinary controls

- Mandatory `tests/room.shaders.test.ts`: 2/2 (403.50 s). Rough compiled 142 / linked 71, wall RGB 117/84/60. Film compiled 216 / linked 108, wall RGB 116/83/59. Both drew the developed photograph and reported six print slots, zero shader, console shader and GL errors. The stock film case ran **359,752 ms against 360,000 ms** with other work running. This is a pass, not a comfortable timing margin. No timeout changes.
- Ordinary group: 53/53 (339.27 s). Shop buying 6, seated delivery 1, touch controls 8, mouse free return 11, card on top 25, bet 2. This includes both hands, exposed strips, trades and missed discards. It does not test every shop item through a physical purchase.

Same Vitest flags as above. Ordinary files: `tests/{shop.buying,shop.seated-delivery,shop.touch-controls,hands.mouse-free-return,hands.mouse-cardontop,hands.bet}.test.ts`. See logs/shaders.txt and logs/ordinary.txt.

## Cash flight

`tests/pot-flight`, same Vitest flags, 4/4 in 182.58 s. See logs/flight.txt. Matched the stamped actions on rough and film rather than jumping to an old tick.

| Action | Touch | Release | Land | Longest step, rough / film |
|---|---|---:|---|---|
| Vince raise, seed 1987, six stacks | 61028 and 61036 | 61080 | 61093–61100 | 59.228 / 59.228 mm |
| Donnie ante, seed 3, one stack | 81664 | 81692 | 81711 | 58.263 / 58.255 mm |

All four kept the measured step within 60 mm, reached their targets, preserved the ledger during pose queries and produced no held, prop, overlap, outside or swept-interval failures. This tests these payments with the test geometry, not every transaction or all possible mesh contacts. Donnie's ante has numeric coverage only.

## Whole-frame observations

These are unedited film stills, not a video or live user input. Original PNGs and adjacent records are under film/. The capture page used seed 1987, 960×540, 16 samples, SwiftShader, all three built film men. The register still lists 23 sound stand-ins and autoplay uses the moves stand-in. No visual character fallback. The records include config, look, site, world and image hashes.

For the two payment views I used the B14786 external capture approach: openPage at night.first, enable autoplay at tick zero and step the actual page until all six stack IDs in the record share Vince's raise stamp. Register the built givers for the independent pose read. The match appeared at 61013, stamped 61012, with release 61080. All six read as visible and in the goes phase at both captures. No edited world or replay take.

- [Seat, release +4](film/payment-61084-seat.png): room.v1, looking over both player hands. A compact group of banknotes projects beyond Vince's extended hand on the left, with a shadow below. All three faces and the central pot are in frame. The six outlines overlap; the image alone cannot count the stacks.
- [Low angle, release +6](film/payment-61086-near-out.png): setCamera([.024,.861,.405],[-.193,.816,.011],18) then still(eyes). Edges and staggered heights are visible against the kegs. The lower left notes overlap the roll in projection. This is a close look at the spacing, not proof of no collision or smooth motion.
- [Right approach, press +42](film/approach-1031-right.png): the upright sleeve ends in a sharply bent empty wrist, well above the table. Most of the red cylinder and handle are occluded by the sleeve; the caption covers the bottom. This angle shows the high pose, not the grip. Reach compliance does not by itself establish a natural-looking pose.

For that last view, used night.later with readTheList, scripted shop.buy:extinguisher at tick 30 and the right mouse guide from empty-approach after bought.1 slept. Generated head, hands and presses in Node, replayed through page hands() with autoplay off, then stepped to the same tick. Press was 989 and view 1031, **not** the unit case's 967 and 1009. The page-timed run includes the voice list; neither run was retimed. The wrist [0.1904152,1.3834449,0.2163807] and stationary extinguisher [0.22,0.93,0.13] matched between Node and Chrome within 1 mm; wrist reach was 0.5599989586 m and neither was holding or held. The free camera looked at their midpoint with offset [-.68,.24,.65], FOV 41. This is a second scenario, not simultaneous with the raise.

Opened all three whole images. Verified each PNG SHA-256 against its record; all have clean commit 94cf32873, matching full commit and tree, the same frozen site hash, and empty missing and errors lists. The site reports moves under standInSystems even with autoplay off.
