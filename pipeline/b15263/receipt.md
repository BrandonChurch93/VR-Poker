# B15263 — one controller loss while returning to the raised watch

PASS on S `cafd8d753e328774c7248561b41ca190ad0448f4` (tree `2a9a55e85f0ffab0139606f55df522224c00d74b`), isolated probe `88e37decdb2592e47325bc456a9ef65dbfe91356`. One start, exit 0, no replay or alternate seed. Treat the related loss/watch checks as spent. Nothing under src, normal tests, configuration or assets changed.

## What happened

- Production makeSystems with playerByHands, live mode, stock seed 1987, 450 ticks at 60 Hz. One loose owned quarter placed at [0.143, 0.740875, 0.428] before tick 0. No further world edits. No named holds or command presses. The observer forwards the original shop call once per tick and copies its claim and ask IDs and free flag.
- Starting at seatEyes, headsetSource through sessionInputs took an open controller to the coin, then a trigger close acquired it on tick 64. Held for all 92 lift/carry ticks. The left wrist stayed raised while the head moved 203 mm right and 427 mm forward. Maximum tracked wrist distances from the translated shoulders: L 329.451, R 508.730 mm (arm 560 mm).
- Last carried center [0.642, 1.301875, 0.029]. Right tracking alone absent ticks 174–183. First free sample: gravity downward, zero horizontal velocity and spin. Actual table hit on Donnie at 186, speed 2.102 m/s, non-flight stamp −1. Landings on felt at 202 and 211; asleep tick 232 at [0.087371, 0.740875, 0.103810], inside both table and gathering range. The shop saw 218 consecutive settled, hand-free ticks through 449, beyond 96 for gathering plus receipt. No throw stamp, claim, reach, ask, use-up, receipt, regrab or retirement. Exactly one owned quarter, gathered 0, in glass 0.
- Closed right return from 384.848 mm away with its source index about 8 mm from the dial as the head came back. The displayed wrist took 11 recovery steps (maximum 35.933 mm vs 2.2 m/s at 60 Hz). Closed latch all 72 return ticks, 62 displayed contacts with waitForClear. Withdrawn to 74 mm before opening; 18 clear open ticks. Only watch press: fresh Help at tick 295, displayed tip 24.260 → 17.550 mm crossing the 22 mm gate. Help opened and stayed open. No Seat, Leave or poker decision. The move list included the non-decision type `thing`; not a claim that the game emitted no events.
- One shared stream, not separate tier runs. Every tick, production loadBuiltHands.draw placed the shipped film and rough hand GLBs. Compared all 185 film and 105 rough strap vertices after skinning with their bind positions transformed through the UI case frame. Worst discrepancy under 0.000005 mm. Compared the actual film watch bezel geometry's top center with the watchButton target, worst under 0.000001 mm. This measures placement, not clearances, texture appearance or GPU output. The rough comparison is to the same physical case frame, not a render of its UI batch.

## Scope and record

Synthetic calibrated room-space controller samples, not a Quest, browser session, tracked-joints run or test of seated comfort. No evaluation of how a roll is purchased or opened. Texture loads were replaced by empty textures only for the in-memory geometry read. No renderer, previous diagnostic or normal suite invoked. A focused no-emit TypeScript check passed before the final instrumentation additions; the recorded run used the committed diagnostic.

Whole reference copy: manifest SHA-256 `862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83`, 15 verified. At least 14 GiB free at each install/check/run. Node 20.20.2. Historical command only, not a request to repeat:

~~~sh
VRPOKER_REFERENCE_COPY="$PWD/out/work/b15263" timeout 150s node --import tsx --input-type=module -e 'import {register} from "node:module";register("./pipeline/b15263/observe.mjs",import.meta.url);await import("./pipeline/b15263/session.ts")' 2>&1 | tee pipeline/b15263/run.log
~~~

Raw [run.log](run.log), SHA-256 `0706ca533c0784cc601ffc85534f9dba3887ffb26f9b9ca749578f92b72d8389`. No missing coverage or failed checks in this route.
