# B14817 — Moving lamp chain, completed held contact

**Held grip passes the unchanged <0.5 mm bound on both sides. The separate six-tick drawn approach still reports intrusion.** This is a narrow hands correction, not a catch-up, mesh, headset or visual sign-off.

Public base 802f114e207b3ee382032ad9355de4de2dd112cf. Branch agent/chain-contact-b14817: failing test a774caa89bd9836f6a97e067648a54f6e0f64c4b first, then product e0ee10882dde713336d3ea4c7b3db38a6c01cc8e. Only tests/chain-contact/regather.test.ts, src/hands/system.ts and one registration plus import in src/core/systems.ts. No source input, clock, existing test, rig, lamp physics or release edits. No private commits, renders or changed assets.

## Evidence

Native live night.later seed 1987, room.v1 16:9, audio manifest read. Each run has two fresh full rooms. Select left or start on right; aim at handle, lean with E, aim again and press. Release E and return to seat before reacquiring the swinging chain. One full outage, relight, then left stack.You.14 across the line. The independent right control changes to left only after the lamp sequence. Full run 1,786 ticks each, through $10 paid at 1521. Every tick checks tracking, pending decision through the chain operation, hands/head/felt and manual control. Every held tick checks the actual completed room wrist against lampPlaces and the stock padded handle; the built wrist is measured separately.

| Second hold | Left | Right |
|---|---:|---:|
| Old maximum grip error, mm | 1.489993 | 1.490019 |
| New maximum grip error, mm | 0.00006156 | 0.00006550 |
| Over-limit ticks per regather | 14 → 0 | 14 → 0 |
| New room skin depth, mm | 0.033992 | 0.033971 |
| Closure tick of hold / blend | 6 / 7 | 6 / 7 |
| Remaining built catch-up peak, mm | 0.604266 at 867 | 8.102790 at 842 |

Each visitor completed two 29-tick holds and two 55 mm pulls. The switch and click events are on engine ticks 414/877 left and 392/855 right. Release swing events are 427/890 and 405/868. Completed world ticks are one later. Full dark level 0 and relit level 1, one click per stroke, two releases, no extra move, shop visit or order. Both wrists stayed within 560 mm, head gap at least 226.56 mm, hand gap at least 55.24 mm, no measured felt entry. Maximum drawn step L 40.71403 → 40.71468 mm, R unchanged 43.99901 mm; both below 50 mm. Not claiming identical clay-wrist coordinates: the held pose now follows the handle and withdrawal starts there.

Run `node compare.mjs` here for a read-only check (saved output compare.log). The same test emits CONTACT and HELD lines. Across red and final it checks all 116 held samples for unchanged handle, raw wrist, stroke and shown flag, plus unchanged built contact metrics during approach. Per-tick SHA-256 streams for engine.lastInputs and each hand's real pose, velocities, chain grip record, curls, pinch, hold and tracking match. The entire room.lamp stream also matches, including swing, pull, arm state, dimming and timestamps. The hashes are of the recorded fields, not the whole game.

## Change and limits

The hands step seats the grip at the pre-room X/Z and subtracts raw travel from the height at take. The room reads that wrist to decide whether to switch and then integrates the pendulum. The former grip therefore missed the just-moved handle, especially vertically after regather. The new hands.chain step uses the port's final held handle minus the rotated grip offset and updates the resulting wrist lag. It requires the same chain id and owner, empty tracked hand, no recovery or open latch. It does not touch the real sample, fingers, shown interpolation, release state or room. The step runs just after room and before shop, first in the next slot: the engine preserves order inside each slot. Existing sound checks instrument every room-slot entry, so room stays a single entry.

The first six shown-wrist samples of each hold retain the original interpolation, including the earlier regather fault. They are not an alternate passing criterion. Any later work on them should protect the switch and release clocks separately. The old B14808 strict diagnostic is untouched.

## Run ledger

- Trial 1: contacttypes1.log and contactred.log. Two failures on grip position only. Test blob 3bb2fa51495f8480204a8742621711fea8fd3dfe unchanged throughout.
- Trial 2: contacttypes2.log, contactgreen.log and contactstock.log. Two regression and 16 stock lamp tests passed. intermediate.diff preserves the initial same-order registration before the single-room instrumentation adjustment; not the product tip.
- Trial 3: contacttypes3.log and contactfinal.log. 18/18 including both new regressions, hands.lamp-chain, hands.lamp-return, hands.mouse-chain and hands.qa5-lamp. contactrecovery.log: 6/6 selected Lamp routes across controller/tracked gaps, session changes and controls. contactslot.log: 1/1 selected sound.shuffle case with room instrumentation. Unselected tests in the filtered suites are not counted. Final total 25 passed. The working-tree logs record the red HEAD plus exact tested source blobs: 566a6facc23ae7f9a9298a705fcfeab817bdcda9 hands, d697b2752a8da8bcfdfc6dbafc401950793f0746 core. Both match the final commit.

Commands are in each test log, with disk checks. Typechecks used npm run typecheck. Verified external reference copies only. No extra trials.
