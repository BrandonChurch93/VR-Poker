# B15636 · AU stock room shaders

Both tests passed in [one stock run](stock1.log) on e7c9f3947963f0a6cded297b02a1b16b975ea96f (tree 69f7e8bb61f2d8b9b39dc14f1fa23bbc7500e88d). The shader counts, wall samples, slots, error counts and drawn photo matched the [AT parent run](https://github.com/BrandonChurch93/VR-Poker/blob/1487a75148712bd6b201fad40d13fe7258e4e823/deliver/looks/B15630/shaders/README.md). The wheel listener and tests changed, not the stock shader test, print rows or package lock.

| Tier | Seconds | Compiled | Linked | Wall RGB | Shader errors | Console shader errors | GL errors | Print slots |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Rough | 30.481 | 142 | 71 | 117, 84, 60 | 0 | 0 | 0 | 6 |
| Film | 179.554 | 216 | 108 | 116, 83, 59 | 0 | 0 | 0 | 6 |

Both tiers: night.later print_1, made.1, picture=true, share=1, drawn=1. Exit 0; 2/2 tests, no skips or retries. Wall 219.035 s, Vitest 216.60 s, setup through postflight 232 s. The bundler emitted an inlineDynamicImports deprecation warning. This is a local software WebGL2 check, not a deployment or a live performance test.

```sh
timeout -k 4s 538s npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

Fresh sparse checkout, offline npm ci. Clean status, exact SHA/tree/parent, dependency and test inputs, Chromium 1255 executable and external reference copy verified before and after. Free disk: 7,729,300 to 7,722,388 KiB. Raw log SHA-256: `281eb01bdcf221f38177d41bbc8427e69f8e6a98bb9638ef27c37f64ae610ea4`.
