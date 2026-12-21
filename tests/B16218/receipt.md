# B16218 — interrupted knocks

On AI 04558ed03a54a82bb3687d14c869b74be0e0c641 (tree 102dab14859aff35d4e47778cfc1f4b4ae4134a2), a continuously tracked fist could check or keep five across an XR visibility interruption. Direct child 0fc1bbd1fb94ad2a80bbf2d18aa6879eab4ae57d (tree 6cc05a7009b93cfa5b58e823b5145c7ce99193cf) ends just the pending tap, before lift dispatch. No change to raw contact, the sound path, cooldown, empty-palm push, game rules or reader.

## Three starts, Dec 21 2026 UTC

Each preflight validated 15 external reference copies and at least 5 GiB free. Times include group overhead; logs are unchanged. No retry.

| Log | Start | Free bytes | Estimate / cap (s) | Actual (s) | Outcome |
| --- | --- | ---: | ---: | ---: | --- |
| b16218-setup.log | 10:39:48 | 17313406976 | 20 / 40 | 1.406 | AI checkout |
| b16218-red.log | 10:40:29 | 17313435648 | 150 / 300 | 98.657 | 8 failed at knock.test.ts:149, 4 controls passed |
| b16218-green.log | 10:42:14 | 17313423360 before each command | 210 / 420 | 197.551 | npm run typecheck passed; 73/73 (12 new, 10 gestures, 51 knock-or-take) |

## Observations

Live hand.before-draw seed 2, autoplay off from tick 4810. Simulated WebXR devices and callbacks through the session reader, not physical headset testing. Same controller or tracked left hand throughout. The same test bytes ran before and after. Both logs print the base HEAD because the change was committed after the green run; the green log identifies the tested source bytes.

- Obscured strike plus first visible tick, first-visible strike alone, blocked dwell, and blocked lift: both readers incorrectly checked at 5058 and kept all five at 5845 before the fix. Afterward, strikes still sounded at 5055 and 5842 but neither lift decided. A bounce seven ticks after contact produced no extra strike or move. Fresh strikes at 5099 and 5886 sounded and decided once each at 5102 and 5889.
- Visibility change one tick after completion, or missing viewer pose only at lift: decisions remained at 5058 and 5845, with one sound per original contact. No rollback.

## SHA-256

    3981012fcfaa91ed0f30df78cdbb684273eaff6d44e16aef2a0af1680ee7576d  b16218-setup.log
    85f0c8df95599f666f0ecbf021c46be1c1a118132fb57bca910b220ca12fb729  b16218-red.log
    6eac4d4f6fe2aeb9b5a69ffa19ec2b47d01f6960c9b73ea15cb9d5e120c50ba7  b16218-green.log
    9a39343b12515505fcd8cb11b4c45b3a9e29d3ca9b45815f2f29ce1fba76563b  knock.test.ts
