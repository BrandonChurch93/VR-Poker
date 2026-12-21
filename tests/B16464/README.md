# B16464: rejected, no gameplay change

Parent: lead/join-b16452 at b05ea3a0a651027557329e3254484068d68bddc0. The rebound-to-contact question closed on its third start, **without a candidate measurement**. No code or active test is offered for integration. The restored cashreach.ts blob is c0791f85ded94df206bd8f83ee9cb802ff1c3540, identical to the parent.

## What is known

The earlier [B16445 flight log](https://github.com/BrandonChurch93/VR-Poker/blob/55583663445434056b3dccc3167655ab778e88e6/tests/B16445/trial.log) (Git blob 844c3b7c2f5a97a7bf693c1f5e5be268146cb488) recorded the mouse throw after the preparatory advance. These are old measurements of the closest deformed right-hand vertex to the visible stack box, not new results or exact surface-to-surface distances:

| World | Rough mm | Film mm |
| --- | ---: | ---: |
| 644 | 44.133 | 43.602 |
| 645 | 47.307 | 47.307 |
| 646 | 68.241 | 65.742 |
| 647 | 85.067 | 85.852 |
| 648 | 48.181 | 48.181 |

The old log records the stack centre changing from (−24.945, 855.715, −599.786) to (0, 940, −499) mm between 647 and 648. That is 133.731 mm in a single tick, over twice the 60 mm hand limit. Following the same point by translating the whole hand in one tick would not work. This does not rule out different contact points on a rotating hand.

## What is unknown

The inactive proposal in unverified.patch (candidate blob 2647541a8030573a6cb050bd2c83843198585b94) uses projected rebound motion, the posed hand surface and a wrist solve. It attempts to taper an interrupted reach from the recorded prior action, not remembered draws. A higher-priority action can bypass this layer entirely. No claim that contact, continuity, timing, prop clearances, unrelated hand poses or type safety hold. Neither correction nor test is validated.

The two .ts.txt files are inert snapshots, not new runnable tests. The design was to put separate joined bodies on independent copies of the mouse history, compare left joint and hold signatures, and test actual deformed hand triangles against the oriented stack box. The intended controls add a mandatory dealer call through the puppet inbox at 640, 644, 648, 652, 656, 660 and 664, covering the tick before each order through eight ticks after. These would be synthetic cut controls, not observed showdowns. All seven comparisons, including every before/after boundary, are unknown. There was no browser, rendering, whole-night, deployment or paid operation.

## Starts on December 21, 2026

1. Setup, approximately 07:26:40–07:27:39 MT. Estimate 480 s, ceiling 960 s, 3 GiB projected above 5 GiB. Free bytes before sparse checkout 18474848256 and install 17857167360. Fresh depth-two blobless clone. Verified the manifest blob and all 15 SHA-256 entries on isolated copies before checkout. Root npm ci installed 123 packages. The sparse selection missed required pipeline and audio imports.
2. [Parent probe](parent.log.gz), 07:28:35–07:28:40 MT. Estimate 150 s, ceiling 300 s, free 17394647040 B for 5+2 GiB. Vitest exited 1 during import of pipeline/blender/sal/sal.json. Zero tests ran. This was before extending the probe with the paired rig and additional checks.
3. [Final bounded command](trial.log.gz), 07:30:50 MT. Estimate 300 s, ceiling 600 s, free 17394593792 B for 5+2 GiB. The first sparse addition exited 129: I passed --no-cone to git sparse-checkout add, which does not accept that option. No typecheck, parent/candidate comparison, B16433, B16442, B16445, men.salcash or scene.sal.sip-glass invocation occurred. No relaunch. No overrun.

Uncompressed SHA-256:

    496484846fdaaf395d8d6266e5ad150d6f18b41ba53467d877985d0f7ba5620c  parent.log
    6ae4860f1c72dac46606834bb15f920389bca625fbf3b24085807fdcdb2a1ec1  trial.log
