# B15474 · Joined two-controller check

Both hands passed on unmodified AG lead/join-b15473, commit b76266d0e0f7c9e1aca1bae0874e3f1ea79e6ae9, tree 1f34f68f88d228af6add8cd7377660cedb902945. Both scoped TypeScript and the frozen regression have now used **three of three starts**. Neither may be repeated.

## Preflight

2026-12-21 UTC, 04:17:24–58 checkout versus 4/8 min allowance. Preserved the original branch. Sparse AG object preparation needed a targeted Git fetch after the initial filtered request for missing blobs. The first separate checkout showed a dependency symlink as untracked and was left untouched without launching either command. A new clean sparse AG checkout used a directory copy of the existing pinned installation instead. No install or build.

- Clean before and after each command, at least 15,254,687,744 bytes free. External whole-copy manifest rechecked 15/15 before each. Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 unchanged.
- Checked installed package-lock entries against AG package-lock.json for matching versions and integrity fields. TypeScript 7.0.2 and Vitest 4.1.12. Package and lock blobs unchanged from edb74df063e6532e31fcfefc09f594d5292ab273.
- [Frozen fixture](../B15466/contact.test.ts), blob 0ed9d24ea21a08b591678b0cf96b85a3eaf572a1, SHA-256 2f1a79a1405959fc869d604c35663627089e2ad1cab2841e399acf9da26ecc0c. src/shop/system.ts, blob e17e9a2d9db2889a4f80c9ebdabfde1f352185d7, SHA-256 24d0700029caad8e9765d88805e4d6ea893183402cfe73aba684eec410f2faa2. Both byte-identical to the isolated green source.

## Starts

First starts: b48750c11223b354da077bb4d60f137b47a91367, TS 56543 pass, Vitest 52185 one failed left-horn row and one passed control. Evidence c741d5558b302f8ce1e23f95a030db6606cffd2d, tests/B15466. Second starts: edb74df063e6532e31fcfefc09f594d5292ab273, TS 39433 and Vitest 71404 passed. Evidence 2405d22dfbdc2345b58504d2249b55b39e7b2115, tests/B15470. Neither earlier transcript directory is needed for execution.

- [Final scoped TypeScript](types.log), job 19955, 04:18:03–05 UTC, elapsed 2.305 s vs 45/90 s, exit 0. SHA-256 b978341615db2b259c2b90b02d948eccabb2c4050b0d9e94d5287d1fd76f59f4.
- [Final frozen regression](pair.log), job 28782, 04:18:09–32 UTC, elapsed 22.143 s vs 70/140 s, exit 0. SHA-256 98391aafcfa6252461fc43998076ad843e032e31aedebca5d36ce20a4e2c78da.

With GIT_NO_LAZY_FETCH=1, NO_COLOR=1 and VRPOKER_REFERENCE_COPY set to the verified external directory:

```sh
timeout 90s node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules src/core/facts.d.ts tests/B15466/contact.test.ts
timeout 140s node_modules/.bin/vitest run --project unit tests/B15466/contact.test.ts --maxWorkers=1 --no-color --reporter=verbose
```

## What passed

All 12 take, ready, pair, recovery and A continuation records matched the isolated green transcript byte for byte. Each route charged $40 once, acquired bought.1 and lighter with opposite hands, pulled the pin at 1740, lit at 1752, reopened the triggers, then contacted Donnie or Vince and started the horn at input 1764. Both contacts were delivered at 1765. Both grips stayed correct, the lit state, owner, held flame, lid and flame loop cleared on the first blast at 1765 and stayed clear at 1766, 1778 and 1862. A miss at 1850, release at 1862 and successful strike at 1874 followed.

After both hands released their props, the ordinary A shortcut at 1976 produced one ante and a player turn at 2952/2964 with $150 and four stacks in the pot. This was an emulated-controller route with a separate keyboard continuation, not a physical headset or general suite result. No source or fixture edits.
