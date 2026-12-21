# Held clippers and Sal's raised head

The pointer fix recovers real skin contact, not grey hair. Both nights use the desktop engine input source on night.first seed 877 at 16:9, with physical card fingertip presses. Buy clippers for 30, pick them up, put the pointer aside, switch hands and buy tonic for 30. Switch back, lean with E, point at the projected temple each tick and switch on with T after eight ticks. Target in head half-sizes: (±0.95, 0.30, −0.02). No pose injection, shop calls, renderer, XR run or audio playback. These are game events, not visual evidence.

Baseline f2b91d8 on 955273a9: [before.log](before.log). Final [after.log](after.log) adds running minima and checks, not new controls. Each had a strict focused TS exit 0 and two passing Vitest tests with B16842_RECORD=1. The only product change is in the mouse carried-tool target. When the usual look-up finds nobody, an active held clipper can follow a ray intersecting Sal's unexpanded posed ellipsoid. No edit to the ordinary aim cache, button handlers, reach, head clearance, cut zones, shop or XR.

| Payment, 291 ticks per hand | Right | Left |
|---|---:|---:|
| On-screen rays outside seated-eye gate, before and after | 148 | 148 |
| Of these, tool above 1.10 m after | 148 | 148 |
| Closest center separation before → after (mm) | 442.91 → 207.88 | 429.38 → 206.48 |
| Nearest observed after, tick | 6012 | 6014 |
| Wrist reach / lean there (mm) | 550.60 / 436.46 | 544.49 / 436.76 |
| Head-local tool center there (mm) | 136.54, 42.64, 150.84 | −163.08, 53.90, 114.60 |
| use.clippers.skin.sal tick after | 5979 | 5983 |
| Later serve minimum normalized blade distance after (≤1 required) | 1.219 | 1.283 |

Not a global search over all possible gestures. At those nearest recorded poses the center remains in front of the grey half-space (local z ≤ 0), even subtracting the full 85.05 mm center-to-tooth length. The logged minGap grants a free 450 mm lean, 560 mm arm, measured grip offset and full tooth length toward that plane. Negative minGap during payment does not prove a possible cut. During serve even this generous bound remains positive (+113 / +70 mm). The inside counter instead uses the tonic distance; 75 / 73 serve ticks meet it. The skin counter just counts blade-envelope samples not classified as Sal grey; use the events and hair fields for actual contact.

Sal's skin reaction introduced an answer and shifted tonic delivery from 6408/6412 to 6515/6519. Neither side cut. Zero lost grip ticks. On the right route, turn off, drag to look up, re-engage, lean at Donnie's crown and press T: both logs show G5.m02 and a mullet cut at 6938. The cut mask changed from 4 to 1; this is not identical downstream animation. Only Donnie produced clip.cut. No regrowth claim: [B16834](https://github.com/BrandonChurch93/VR-Poker/tree/c663e4206dd8fc6d1a93f3a6929a2b423fe5e09b/tests/B16834) shows initial tonic growth, not restoration of a cut.
