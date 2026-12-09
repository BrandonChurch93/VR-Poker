# B5271 (4) — Row (c) `world.light.flare` share print & bars for ONE trial (words only, before any build)

Base commit: `b8802e5d` (`gag.use.flare.strike`, tick 950 / frame 475, `1360x765`, `film`, view `eyes`, cloth ring 25–55 px about tip `(830, 555)`, `n = 4,696` cloth px from rough no-flare cloth mask).

## MEASURED print: share of ring with `R > 240` (`tests/shop.flareglow.browser.test.ts` row (c), bar `<= 0.35`)

`world.light.flare` ALONE (`shop.flare.glare` + `shop.flare.pieces` OUT via `layers.mask = 0`):

| `world.light.flare` scale | Effective strength (`1.6 * scale`) | Ring share `R > 240` | Far wall `(850,120)-(1050,260)` Lum709 |
| --- | --- | --- | --- |
| `0.00x` | `0.00` | `0.000` | `121.35` |
| `0.25x` | `0.40` | `0.000` | `121.38` |
| `0.50x` | `0.80` | `0.030` | `121.40` |
| `0.75x` | `1.20` | `0.187` | `121.43` |
| `1.00x` (base) | `1.60` | `0.390` | `121.45` |

`world.light.flare` WITH `shop.flare.glare` + `shop.flare.pieces` IN (as drawn):

| `world.light.flare` scale | Effective strength (`1.6 * scale`) | Ring share `R > 240` | Far wall `(850,120)-(1050,260)` Lum709 |
| --- | --- | --- | --- |
| `0.00x` | `0.00` | `0.000` | `152.59` |
| `0.25x` | `0.40` | `0.157` | `152.59` |
| `0.50x` | `0.80` | `0.461` | `152.60` |
| `1.00x` (base) | `1.60` | `0.614` | `152.62` |

Finding (MEASURED): `world.light.flare` alone at base strength (`1.60`) already reaches `0.390` of the ring (above the `0.35` bar even without the shop's shapes). With the shop's shapes in, row (c) crosses `0.35` between `0.25x` (`0.40`, share `0.157`) and `0.50x` (`0.80`, share `0.461`).

## Bars for ONE trial (before any build)

Means (one number only, in `src/world/lights.ts` line 1071): lower `world.light.flare` live strength from `1.6 * now.flare.level` to `0.56 * now.flare.level` (`0.35x`, targeting row (c) ~`0.28–0.32`, comfortably below `0.35` while keeping strong red cloth glow).

1. (a) `tests/shop.flareglow.browser.test.ts` ALL rows green on film (`row (b)` max step `<= 12`, `row (c)` ring `R > 240` share `<= 0.35`, `row (d)` floor near-minus-far `>= 12`).
2. (b) `world.light.flare` still lights the cloth ring (`row (c)` share `>= 0.15`, not zeroed out) and keeps `0` new draws / `0` new shadow passes.
3. (c) `0 px` changed when no flare burns (e.g. `hand.before-draw` tick 0 / `?lamp=0`).
4. (d) `pipeline/look/film-lab-record.json` rebuilt in the same commit, `npx tsc --noEmit` 0, `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts` green, and ONE blind sheet under B5209 before any offer.
