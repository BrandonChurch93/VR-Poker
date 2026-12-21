# B15901 — XR session visibility and physical watch holds

The single-worker observer failed 10 interrupted cases on J and passed the three controls. With the four product changes the identical observer passed all 13 cases. This is a Node simulation of browser callbacks into the real session listener, source, watch and night engine, not a device, audio or display test.

## What changed

- [J](https://github.com/BrandonChurch93/VR-Poker/commit/a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed) is the parent of both the [red evidence](https://github.com/BrandonChurch93/VR-Poker/commit/5649ced2c2c79944bf9595222cd9092678757a11) and the [clean product commit](https://github.com/BrandonChurch93/VR-Poker/commit/bd10b9628d68428a82520fde3181a84e2839d7e2). The present evidence change follows the red evidence, not the product.
- Local first run on J plus only the new observer, preserved with the raw log in local commit `ed1ede0d9acb5e2d06e62fb3db7e7d87b2c835d4`. Second run on local product commit `7d64af2e7208de10e197640a47de519447973210` directly on that local evidence parent. No raw parent was published. No retest after separating the product.
- Git compared the entire src tree of the measured and clean product commits: identical. The only four changed blobs versus J are below.

| File | Git blob |
| --- | --- |
| src/capture/headset.ts | 10bca8e3ba089ff741f165e06415e079a3a6ba34 |
| src/core/CONTRACT.md | 3a054105b215ac9414a8ef38e7e879a140df214d |
| src/core/world.ts | 50f6707181b90f567f4d2fa4eb8bf69f6e69ed4d |
| src/hands/system.ts | 880cf0ee702ab3b64f12aed9187e04e583695f4a |

## Readback

Both starts used `vitest run tests/B15901/session.test.ts --maxWorkers=1 --reporter=verbose`, estimate 25 s and outer stop 50 s. Red: 8,553,738,240 bytes free, exit 1, wall 15.464 s. Green: 8,470,331,392 bytes free, exit 0, wall 17.429 s.

The original deadline triggered Leave at 735 and applied Seat at 609 in every interrupted case. On green those presses were suppressed through continued contact. The [observer](https://github.com/BrandonChurch93/VR-Poker/blob/5649ced2c2c79944bf9595222cd9092678757a11/tests/B15901/session.test.ts#L165-L216) moves away to 0.068 m over 16 ticks, checks cancellation, returns to 0.018 m over 16 ticks, waits to hold age 59 and then takes the final step. It checks one exit or one additional seat placement, not just an emitted command.

| Interruption | Deliberate Leave tick | Deliberate Seat tick |
| --- | ---: | ---: |
| Visible throughout, no stereo | 735 | 609 |
| Hidden and back, blurred and back, or zero-tick callbacks | 914 | 788 |
| Reused last sample | 915 | 789 |
| Contact while obscured | 1011 | 885 |

Seat traces also include five steps after the placement. A controller-held lighter stayed held without opening through the visibility changes, then opened once on deliberate input. This observer does not certify betting, purchases, other suites or real hardware.

## Log provenance

The two published copies remove only ANSI sequences matching `\x1b\[[0-9;]*m` and replace the absolute sandbox worktree root with `<isolated-worktree>`. Original logs remain unmodified locally. Digests below are SHA-256.

| File | Original | Published |
| --- | --- | --- |
| session.test.ts | 037c76310a25ffdef7e378ac1d7da741ddb8c62541eae44c9a27451dbb1f24bc | unchanged |
| red.log | 8b403ad17aaffbc780cc048fea2fdb65a29ebf1ea856103dca3670f74118d36f | 531fc3fbca802f79fae0b1d37bab6a772af647f4fd3bb59fe8cdcb297a230ed1 |
| second.log | a701c8f64813ede1925c8bdb14f8497438b2da93fd3851ed5b07c03aab6d90a7 | 4637da3a417d100c438c5b9c5e0c02c4bd3b314a1b8446ce0cfc2e2dbf8ada45 |
