# AK B15511 · Final stock film check

The film case passed on the third and final start at 21:52:51 MT on December 20, 2026. The [first two attempts](https://github.com/BrandonChurch93/VR-Poker/blob/cf5b11f86263d42a67bd03f47ec3631ac2e58866/deliver/looks/B15511/README.md) remain part of the record: the first failed collection, and the second passed rough but timed out on film. The third start selected only film. These are separate rough and film passes, not a two-tier pass in one invocation.

The evidence branch is not the tested checkout. A separate clean [AK checkout](https://github.com/BrandonChurch93/VR-Poker/tree/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c) had tree cf439d71ff3891e9ac6a25752f97acf1ea34933f and [stock test](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/tests/room.shaders.test.ts) blob 2fb2084325d3d290102f5b715d45ab35b1020eef before and after. The locked AJ dependency tree was copied after both package files matched, excluding .vite and .vite-temp, then compared by checksum. The new external whole reference copy verified 15 entries. Node 20.20.2, npm 10.8.2, Chromium 1255 and Vitest 4.1.12 were used.

```sh
timeout 500s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose -t 'compiles and links every film room program with walls and a developed photo drawn'
```

The 360-second stock film timeout was unchanged. Film took 182.591 seconds (Vitest 189.46 seconds, shell 192 seconds, exit 0). The browser compiled 216 shaders, linked 108 programs and logged zero shader, console shader and GL errors. The wall sample was [116,83,59]. Six print slots were present and print_1 showed made.1 drawn once.

The [frozen site and preserved copy](shader-sites.txt) matched the previous site hash 37889cf6e1a3094a81339975b954884a0eada0405201aebdcafd2915100d560c. [Setup](setup.txt) and [film log](film.log) omit local workspace prefixes and terminal color codes. No product files or generated site assets are included.
