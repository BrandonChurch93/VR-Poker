# B16380 — Sal moves into a stationary tool, not into the grey

The two recorded early-trigger paths touch skin and never reach Sal's painted grey. The metal reaches the bare head ellipsoid on both paths, but location, not timing, rules out a sides event. The [unchanged stock failure](https://github.com/BrandonChurch93/VR-Poker/blob/cf3f9df4855f0e4a25426914fc91b5c36d85de8c/tests/B16374/README.md#L9-L26) remains red. No change to production, historical tests, thresholds, inputs or assets.

## Scope

Exact base f1c67732fb11fdfa2ee29704d46b81dcb44f01f8, tree b16dbbaa2dc3030bdd9675aa606cdf11ed0ee675. [pass.test.ts](pass.test.ts) uses the controller input builder from stock blob 7a40285300a542cc736413e418e393ee7b5f77c3 lines 20–91, fixing only the mode to early. Both sides, night.later seed 1987, live byHands, no autoplay. Purchases 129 and 1542, clip.on 1371. No search, late/off/short variants, hardware, rendering or stock test invocation.

[watch.ts](watch.ts) forwards the original arguments once to worksHeard and copies values before the shop processes its result. Tick numbers are those of the reader, not the incremented next tick. The shop's actual cut zone, remembered pass and event are observed; the tooth admission reason is independently reconstructed, not an internal branch flag. The two diagnostic cases verify identity of the failure, not a replacement acceptance criterion.

## Synchronized measurements

[Raw log](logs/audit.log): right lines 32–79, left 82–129. The aggregate covers each powered interval (1371–2355 inclusive, 985 readings per hand). Detailed samples include one tick before and after the union of the gate and metal overlap: right 1710–1755 and left 1690–1735.

| Observation | Right | Left |
|---|---:|---:|
| First–last metal and cutting face on bare ellipsoid | 1711–1754 | 1691–1734 |
| First–last centre gate and tooth midpoint inside | 1711–1750 | 1695–1730 |
| Work accepted / skin dispatched / given | 1711 / 1711 / 1712 | 1695 / 1695 / 1696 |
| First accepted centre cell → tooth midpoint cell | 5:12 → 6:13 | 5:10 → 6:10 |
| Minimum padded centre ratio (tick) | 0.857260 (1731) | 0.860036 (1711) |
| Minimum bare metal ratio (tick) | 0.804667 (1728) | 0.763163 (1715) |
| Minimum bare midpoint ratio (tick) | 0.839623 (1728) | 0.852854 (1714) |
| Gate samples grey / total | 0 / 1560 | 0 / 1404 |
| Tooth Z range in gate, mm | +128.08 to +178.70 | +125.53 to +162.61 |
| Minimum centre Z / metal Z over powered ticks, mm | +199.46 / +128.08 | +199.24 / +119.36 |
| Maximum real wrist displacement / speed over detailed window | 0 / 0 | 0 / 0 |
| Maximum head / held centre displacement from window start, mm | 64.09 / 0 | 75.84 / 14.16 |

The left face arrived four ticks before midpoint and gate. Both faces stayed four ticks beyond gate exit. These extra ticks were also skin. All 76 gated ticks read as unambiguous teeth-skin, with actual memory zone skin and pass Sal.skin. The sole accepted work on each side was a skin contact at entry; there was no later grey zone for the slow-stroke filter to suppress. Real wrist quaternion dot with the initial orientation stayed 1. The left tool moved in room coordinates despite a stationary real wrist, not a second player-led stroke.

Gate cell frequencies (band:column=count; all marked dot in the shipped map):

- Right: 6:12=92, 6:13=287, 6:14=19, 7:12=384, 7:13=639, 7:14=139.
- Left: 6:9=256, 6:10=176, 7:9=340, 7:10=617, 8:10=15.

## Geometric exclusion and limits

[clipzone.ts:35–44](../../src/shop/clipzone.ts#L35-L44) maps strictly positive head-local Z into columns 6–17. [Sal's grey mask](../../src/shop/hairmap.json#L8-L21) has no grey cell in those columns at any height. From [the scaled face bounds](../../src/shop/hears.ts#L1737-L1747), every point of the metal box is less than 92 mm from its centre. Even a different orientation at these measured centres (Z over 199 mm) cannot put any metal into the grey hemisphere. Sampling earlier, using the deepest pose or accepting a corner instead of the midpoint cannot produce a legitimate sides cut here. This does not preclude another path.

Each bare metal ratio is the minimum over all twelve triangles of the transformed metal box in unit-ellipsoid coordinates; face uses its front two triangles. A ratio ≤1 means intersection, not a distance in metres. The 39-point grid follows the product's face rule. The test uses the shipped film-derived directional map, not direct triangles of Sal's head, and makes no claim about between-tick crossings, visual styling or physical headset reach.

Raw aggregate key arrays: tick, padded centre ratio, bare centre ratio, metal ratio, face ratio, midpoint ratio, min/max face Z in metres, centre cell, midpoint cell, reconstructed reason. Span arrays are first tick, last tick, count. The raw sample rows preserve the poses, grid counts, actual memory and works.

## Starts

1. [Setup](logs/setup.log), 0.404 s (90/180 estimate/cap), 17,583,403,008 bytes available.
2. [Audit](logs/audit.log), 29.886 s (120/240), 17,583,452,160 bytes before Vitest and 17,583,353,856 before TypeScript. Two diagnostics passed; TypeScript exit 0. No third start.

Both checked 15/15 copied images against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Logs normalize workspace path and trailing whitespace.

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/b16281"
NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B16380 --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --noEmit
```
