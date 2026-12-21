# Donnie’s six rail strikes: dry position only

Base 0cec9b999f0f0692eb5121ed3f165f98d9c6786a (tree 14739680f99715ab2bf9042df8fdcc2ef16fee39). Red b78e5173dd5c9a0d03d1781d4b702109afdc133f. Product and final test 6d051c725005bdef0597b82134eb5b3c567fb926 (tree f86a6eebc0e3bc21fd7c49f3783f64fb7fd3010a).

In voiced night.first autoplay seed 3 the original table.fingertap always came from the felt at [0.4,0.74,0]. Both built tiers put the index and middle pads over leather at y=0.752 m. Distances below compare emitted positions with the drawn underside marker projected onto that leather, in mm.

Tick | Finger | Original, both | Final rough | Final film
---|---|---:|---:|---:
4100 | index | 149.046 | 0.00248 | 0.00248
4109 | middle | 128.601 | 0.00075 | 0.00075
4118 | index | 150.304 | 0.00241 | 0.00241
4127 | middle | 129.810 | 0.00062 | 0.00062
4136 | index | 151.907 | 0.00264 | 0.00264
4144 | middle | 131.040 | 0.00063 | 0.00063

The projection is a geometric target, not a claim of micron-accurate skin. The independent lowest skinned distal vertex is within 5 mm of the new source on every strike. The other pad clears the rail by more than 8 mm. The helper rotates two home-hand measurements with the chest and solves reach at the existing mark. Unknown or interrupted poses retain seat placement; no new sound or suppression. The 96-event JSON through the last strike has identical SHA-256 after replacing tap positions alone with null (f4dfbb74e90434a828b0abfd2326125fd25f4f286a5259e0ae814ee20ab52047). No listening, rendering, player, mix, stock test or inventory change. Not F1 sign-off.

## Execution on 2026-12-21, MST

1. 04:56:40–42, estimate/cap 90/180 s: exact base, copied reference verification, 17,251,393,536 bytes free.
2. 04:57:43–04:58:05, 100/200 s: exact rough and film bodies and heads, 17,240,010,752 bytes free before test. Vitest 13.19 s, rc 1 as intended: both tiers fail 0.25 mm.
3. 04:58:57–04:59:53, 120/240 s: 17,239,994,368 bytes before Vitest, 17,239,977,984 before tsc. Vitest 35.23 s rc 0, four passed, seven filtered out. TypeScript noEmit rc 0 (17 s including guard). All starts consumed.

Rechecked 15 copied SHA-256 pins against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 outside the approved directory. Final selector: vitest run tests/B16330/rail.test.ts tests/sound.businessmark.test.ts -t "F1.44|the table names the drumming|with a row that is on the list|the reading alone" --reporter=verbose.

- red.txt SHA-256 c19266ef1f2ca99bd5d63ef94c314e44ec67de4283ec7ee934c8b76440867f62
- final.txt SHA-256 7213dc57be26e2dd7e0a8e9178a1c620699449aae43fb95e7db10947233acb49
