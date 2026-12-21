# B15630 · Stock room shaders on AT

Both tiers passed in one [stock run](stock1.log) on a296a676cf3be97013aecd6a35503bb73b7d25c0 (tree b117a00aa9e33701d35d2af9cb513f80e9b46c48). Exit 0, 2/2 tests, 1 file, no skips or retries. Wall time 218.595 s; Vitest 216.12 s.

| Tier | Seconds | Compiled | Linked | Wall RGB | Shader errors | Console shader errors | GL errors | Print slots |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Rough | 31.118 | 142 | 71 | 117, 84, 60 | 0 | 0 | 0 | 6 |
| Film | 178.066 | 216 | 108 | 116, 83, 59 | 0 | 0 | 0 | 6 |

Both tiers reported night.later print_1, made.1, picture=true, share=1, drawn=1. The bundler emitted an inlineDynamicImports deprecation warning. This checks local software WebGL2 on Chromium 1255, not guest performance or a published build.

```sh
timeout -k 4s 575s npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

The first scratch preflight stopped before any test because an output symlink was untracked. A separate clean sparse checkout used the stock ignored work directory and a complete copy of dependencies from offline npm ci against the identical lock. The environment selected a verified external directory copy. Both before and after, HEAD, tree, input checksums, clean status, dependencies, Chromium executable and reference guard matched. Free disk: 8,491,924 to 8,485,012 KiB, above 5 GiB throughout the two checks.

Raw stock1.log SHA-256: `de18a88e9a0a1b711ade72cdd131cea264f72d1e18cf054b890f5514d88ef49a`. The log contains both preflight and postflight checks.
