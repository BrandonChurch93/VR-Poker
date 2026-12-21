# B15306 · One close at the end of a slide

V 23ba1ce767353ddc89cc44add14a86de5d8c37d6 → C1 cd06a055c5466f990b7416386a872b50c4ef9dfc → C2 214c276bc7fa16012e6ecf579a96a4e3497ff24d. Integrate through C2 only. Test blob 7d5bfbc98c499cfb26326546d0efe0833d15d45a unchanged. Only product file src/scenes/table/index.ts, blob ab8a671a12486642a7d6611d43c49582d9e92678.

Live night.later 1987. Two simulated controllers through headsetSource; physical ante, left takes house card, right touches Fun and games, camera, buy on the held card on polls 1474/1528/1582. No named grip, supplied press, game action or world edit. Active You turn before draw throughout purchase and lift. Same single $40 spend, prompt, cards, pot and one camera. Peak input reach 0.54 m, head travel 0.310736 m through poll 2141. Left still holds the menu when the right lets go.

EDGE columns: input tick, following world poll, location, owner hand, path active, grip timestamp, first poll with receipt (-1 while absent). The bought row is dated B = 2112.

| Measurement | C1 | C2 |
| --- | ---: | ---: |
| Single squeeze | 2105 | 2105 |
| First camera grip timestamp | 2105 | 2112 |
| First visible ownership | 2106 | 2113 |
| Path still active at poll B | no | yes |
| Full grip samples through 2141 | 30 | 23 |

The two C1 assertion failures are early ownership and a grip timestamp preceding the receipt required by src/shop/hears.ts. The test lifts and releases; it does not measure a throw or NPC response. Not a hardware run. No mouse replay or independent B-1 start. Named paths bypass the new check. The per-side table record only remembers the target of this close; hands still have to find the item inside their original timing and reach. No time extension or automatic pickup.

16 GiB free. Vitest 4.1.12 estimate 50 s limit 100 s per run. C1 exit 1 in 9.88 s, C2 exit 0 in 10.18 s. Native scoped TypeScript on C2 estimate 30 s limit 60 s, one start exit 0 with empty output. No stock probes. Raw logs adjacent.

```sh
timeout 100s node_modules/.bin/vitest run tests/B15306/slide.test.ts --maxWorkers=1 --testTimeout=60000
timeout 60s node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/scenes/table/index.ts tests/B15306/slide.test.ts
```
