# B15234 — seated lamp chain: pickup works, held wrist beyond reach

RED on the sole attempt, exit 1 at seat.probe.ts:110 (arm limit). On P 552e08463ec93f41eaee5fa28526944e5fdf09c2, probe 8c3b6b1ca2a2f7157dacd7d47dc210d3f1f8496a. Isolated diagnostic outside normal suites; no product edits or rerun. Synthetic viewer and two controller samples through readHeadsetFrame, sessionInputs and live night.later seed 2, not hardware or browser evidence. No world writes, named grip or second gather.

At You ante tick 385, calibrated eyes (0,1200,900) mm, lean 300 mm forward, left open wrist to (-160,1200,120) mm near handle (-140,1230,30) mm. Close trigger in place, pull 60 mm down, open and return. Input wrist to handle at acquisition 96.953597 mm. Grab 505, switch and click 533, release and swing 561. Held 56 ticks; peak pull 60 mm. One switch to off, level 0, holder null. Tick 731 eyes back at seat, left wrist (-250,1000,550) mm; ante unchanged, step 5. No full-trigger misses, tracking/hold violations, autoplay, named presses or decision changes. Minimum clay hand gap 378.087643 mm, head gap 186.726203 mm, no measured felt penetration.

Peak shoulder-to-wrist distances in mm, shoulderOf plus measured head displacement, no added reach:

| Side / interval | Controller input | World | Built pose |
| --- | ---: | ---: | ---: |
| Left, all and held peaks identical | 507.543102 | 586.638718 | 586.638718 |
| Right, all (never held) | 355.808937 | 355.808937 | 355.808937 |

The held left wrist exceeded the 300 + 260 mm sleeve length by 26.638718 mm even though the controller stayed inside. src/hands/system.ts:1199–1219 sets the wrist from handle minus rotated grip offset and blends the shown wrist toward it. Smoothing does not bound the settled target. This is not evidence of failure to acquire, nor a claim about other approaches or real seated comfort.

Complete reference copy verified (15/15; manifest SHA256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83). Free space 17 GiB before npm ci, 16 GiB before focused strict tsc (passed) and before the one tsx execution of pipeline/b15234/seat.probe.ts. Measurements printed before assertions; lines 111–115 did not execute.
