# B14808 — Seated lamp-chain loop through ante

**RED on both hands.** Two 55 mm pulls, two releases, dark then fully relit and a $10 physical ante all worked. Neither regather satisfies the stock grip-position limit. A separate test at the wrist used for drawing also reports transient finger intrusion. No product changes, scripted hand inputs, altered clocks, threshold changes, retries of old rows or image fixes.

## What ran

Clean code at private B14794 94cf328739c0421fe0f631a038c46d816e3c13c6 plus only new tests. Public agent/chain-left-loop-b14808 and agent/chain-left-proof-b14808 both start at 802f114e207b3ee382032ad9355de4de2dd112cf; private history not published. Verified external reference copies only. Space checks in logs.

- Trial 1: a8fe0b8a0a72c8f6a908d3f57a797d37a3d0c142, tests/chain-left-loop/night.test.ts blob 1f92ee99d7e2b31cc83b28092fb75006d65d2cb1. npm run typecheck; npm test -- tests/chain-left-loop/ --reporter=verbose. Both independent nights in chain1.log.gz, original combined stdout/stderr.
- Trial 2: 4167007b220004c0fc3a7c044f0b5f3c30029be9, blob cb911d7308426c23d8ad671c616baa4a1d9ddbec. Same test with optional read-only snapshot writer. Only left, -t 'left lamp' with CHAIN_SNAPSHOTS pointing to an empty directory. chain2.log.gz and chain2.err. Separate tracked asset tree: initial typecheck lacked tools/emulator imports (chaintype2.log), included tracked files and typecheck passed (chaintype2b.log) before play. No third visit.
- Read-only verification from this directory: node verify.mjs. Compares all 1,786 ticks and summaries between left visits, checks control continuity and the original image/world hashes. The first combined log interleaves the runner's failure block within tick 344; verifier joins the pieces at dra|wArm without rewriting that log. Per-tick contact and arm units are metres except mm (chain stroke). CHAIN records extrema and inputs, ROWS records eight JSON lines per batch.

## Physical result

Live night.later, seed 1987, sound list read, mouse at room.v1 and 16:9, byHands, autoplay off. Left uses Tab; independent right starts on right. Aim at the live handle, hold E, re-aim, mouse down for 20 ticks then up. Let the native motion complete, release E, return to seat, reacquire the swinging handle the same way. The room's threshold is 40 mm; the normal mouse stroke adds 15 mm. Both visits use the left hand to pay: switch back for the right control, pick up stack.You.14, drag through X/Z [.115,.19] and [−.04,.09], release. This is not a right-handed ante.

| Visitor | Take, out, release | Regather, on, release | First drawn probe red | Stock position red | $10 paid / stop |
|---|---|---|---|---|---|
| Left | 399, 415, 428 | 862, 878, 891 | 867 | 877–890 | 1521 / 1786 |
| Right | 377, 393, 406 | 840, 856, 869 | 840 | 855–868 | 1521 / 1786 |

These are post-step world ticks. Left lamp level reached 0 at 450 and 1 at 895. The left hand held the actual stack 1266–1441. Both visits emitted lamp.reach, lamp.out, lamp.reach, lamp.on and push_stacks once, with no menu or order. The chain is held by room.lamp.chainHeldBy, not a named held thing. Pending ante survived both pulls.

- Each hold: 29 ticks, both room pads within 1 mm by tick 6 of 7, actual maximum stroke 55 mm. First grip position error below 0.00003 mm. Second hold room probe deepest L/R 0.470 / 0.211 mm and maximum pad gap after closing 0.095 / 0.023 mm. The combined room-pads fault is **position**, not pad penetration: 0.506 mm at first violation, 1.490 mm at the last held tick, against <0.5 mm in tests/hands.lamp-chain.test.ts.
- Additional check: same padded outline at builtHandPose, not a mesh intersection verdict. During second take's shown-wrist interpolation L depth 0.604 mm at 867 (thumb); R 4.776 mm at 840, 5.207 at 841, 8.103 at 842. The stored grip error during interpolation is not graded as immediate closure. The room wrist and built wrist are distinct. Generic skinDepth/thumbnail helpers requiring named holds would miss this chain.
- Both hands monitored every tick. Smallest interhand gap 55.249 mm, minimum head gaps L visit 226.565 mm / R visit 249.011 mm for both row and built ball probes, no measured felt entry. Maximum head travel 384.754 / 440.970 mm. Both shoulder-based arm measures stay below 560 mm, narrowly (max 559.99913 mm); drawn wrist jumps no more than 40.715 / 44.000 mm versus 50 mm/tick catch-up. These are geometric checks, not proof of full skin, table or head mesh clearance.

## Why the second pull differs

src/core/engine.ts:79–85 and src/core/systems.ts:91–114: hands first, then table/moves/activity, game and men, then room and shop. src/hands/table-port.ts:541 supplies the pre-room lampPlaces handle. src/hands/system.ts:1133–1146 saves restY at take, uses the current pre-room X/Z and subtracts the real wrist stroke from that saved Y. src/scenes/room/room.ts:359–378 reads chainGrabY minus wrist Y, then :422–436 advances the pendulum. The previous release gave it a kick (:321–328). src/scenes/room/build.ts:250–260 draws the new handle.

At each held tick compare the handle X/Z change since the preceding tick and the change of unpulled Y (current handle Y plus chainPull, minus the pre-grab handle Y). The vector length predicts the measured second grip error to within 0.000044 mm on both visits. Last held tick: −0.77468 mm X, +1.27279 mm Y, zero Z. This explains the room error, not the earlier built probe intrusion.

Ownership for review only: src/hands/system.ts for the grip and shown approach; a narrow after-room hands integration in src/core/systems.ts would also require the join owner's approval. Preserve the uncompensated stroke input to the room, ownership, switch timing, swing, rearm, activity and release. Align the final held pose to the authoritative handle only after room integration; feeding corrected Y back into the switch measurement could alter pull or relight. Do not reorder the game or freeze the lamp. The shown approach needs a separate collision-aware path: its red precedes the room offset. Second-held max built arm <479 mm and held drawn step <9.333 mm leave local slack, but changing only the held endpoint cannot prove the intervening path clear. Exact offending wrist coordinates and tip distances cannot all be preserved while correcting contact. Recheck boundary steps, tracking loss and all timing if a fix is authorized. No fix or hypothetical pass tested here.

## Unaltered eye frames

The world/ directory contains each live tick with two preceding and one following tick. The additive eyes.mjs reads four-row windows with original start tick, state, mode and clock, then calls the game's loadTake and still("eyes",1). One 60 Hz world, 30 fps frame index 1 selects the recorded tick even for odd ticks. No manual camera, resimulation, forced state, postprocessing or replacement art. Built with tools/lib/frozen.mjs buildSite(publicToo:false), served locally beside tracked public/ assets. Rough 1280×720, single renderer. chainrender.log is a prelaunch shell counting error, not a render. chainrender1.log records actual frame hashes, free space and renderer. All three men built, no fallback; the game's register still lists 23 stand-ins overall, not a visual sign-off.

The public audio manifest was present; the sparse checkout lacked voice timing sidecars (38 requests for /audio/opus/voice/*.json in chainrender1.log). No missing visual assets appear on that list. These are captures of the recorded B14794 sparse visits, not proof of complete word timing or audio parity. verify.log records the offline comparison.

- [Before](eyes/250.png), [first live 55 mm pull](eyes/419.png), [first release](eyes/428.png), [dark](eyes/600.png).
- [Drawn probe](eyes/867.png), [second moving grip](eyes/877.png), [second pull](eyes/885.png), [second release](eyes/891.png), [fully relit](eyes/1100.png).
- [Stack held](eyes/1415.png), [ante paid](eyes/1521.png), [after](eyes/1785.png).
