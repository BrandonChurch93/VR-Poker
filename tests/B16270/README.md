# B16270 — keyed bottle and horn motion

[Implementation](https://github.com/BrandonChurch93/VR-Poker/commit/c8e0e645bfd870a8e450840ff1e1394b9988cb02), tree `7ff655974783f7c6a10bd736e2988d68a04639f7`, changes tools/mix.mjs and adds [one regression](flow.test.ts) only. The parent is [B16262](https://github.com/BrandonChurch93/VR-Poker/commit/bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd), tree `1904ed23c3fde09c46b6f860d1833220b23519f3`. The initial push could not resolve a promisor delta base with lazy fetch disabled; the same commit pushed with no thin pack or delta search.

## Evidence

Using imposed grips and motions, the table's liquid steps and the shop's two served tanks produced the actual keyed rows. Each isolated voice plays at 0, changes owner at 12 and stops at 36. The bottle moves during its 15-tick hold. Poses after event T are recorded at T+1. Only the direct mix of the shipped files was measured; no headset, browser or human listening conclusion.

Right-minus-left energy divided by total, ticks 3, 8, 14, 20, 29 and 36:

| Loop | Before | After |
|---|---|---|
| pour.stream | −.785, −.785, +.773, +.773, +.773, +.773 | −.785, +.859, +.773, −.835, +.816, +.816 |
| ext.blast | −.615, −.615, +.615, +.615, +.615, +.615 | −.615, +.787, +.615, −.758, +.737, +.737 |

In [red](red.log), moving and stationary hashes were identical. In [final](green.log), both stationary hashes still match the original, motion changes both and the fade holds the last active pose. The test file hash is unchanged. A missing, malformed, ambiguous or wrong-kind owner cannot transfer the voice. Spray is excluded: src/shop/items.ts changes nozzles via stop/play, not a keyed set.

## Three starts, Dec 21 2026 MT

| Scope | Start–finish | Estimate / group kill, seconds | Free bytes before | Outcome |
|---|---|---:|---:|---|
| [Sparse base](setup.log) | 04:16:36–38 | 75 / 150 | 6,818,197,504 | Exact base, external reference copy checked, existing locked dependencies |
| [Stock mixer](red.log) | 04:17:05–13 | 90 / 180 | 6,817,947,648 before tests | Four intended failures; last shell date returned zero, not a test success |
| [Grouped verification](green.log) | 04:17:27–04:18:41 | 180 / 360 | 6,817,947,648 before each | Vitest 119/119, 19 files. Combined exit 1: TypeScript TS5112 before analysis. No rerun. |

The first group added the pour and slide suites, the second the two-extinguisher fixture and shop helper. Each group used a 5 GiB floor. Output is preserved without terminal colors or trailing whitespace. The TypeScript command passed files alongside an existing tsconfig without --ignoreConfig; type safety remains unverified here.

~~~sh
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16270/flow.test.ts
node_modules/.bin/tsc --noEmit --skipLibCheck --strict --isolatedModules --resolveJsonModule --types node,vite/client --target ES2022 --lib ES2022,DOM,DOM.Iterable --module ESNext --moduleResolution Bundler src/core/facts.d.ts src/scenes/sal/puppet/system.ts tests/B16270/flow.test.ts
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16270/flow.test.ts tests/sound.pour*.test.ts tests/both-extinguishers/ tests/B162{17,31,35,46,53,54}/ tests/tools.{mix,mixsilent,places,room,duck,duckfurther}.test.ts
~~~
