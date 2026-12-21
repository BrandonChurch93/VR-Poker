# B16290 · Joined correctness check

Default project typecheck passed, then 238/238 tests passed across the 21 selected files in 180.59 s. The detached checkout was clean before and after. Tested commit a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2, tree 8ff94b7304a1f567dd63456a6a474b8ec25b9c32, parent bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd. This is not the whole test suite, a split-fan test, a listening verdict or headset evidence.

| Coverage | Files | Passed |
| --- | ---: | ---: |
| Physical five-card and desktop folds, crossed price, hand actions, refusals | 7 | 95 |
| Duplicate clipper motor and dual voices | 2 | 18 |
| Moving bottle and extinguisher, both extinguishers, pours, original mixer and silent rows | 9 | 53 |
| Live player and both sound inventories | 3 | 72 |

The [setup log](B16290-setup.log) lists the 21 test Git IDs and SHA-256 values. All matched the pinned tree before Vitest. Full src, tools, tests and vite.config.ts were present, including tests/B16270/flow.test.ts. Package and lock matched before reusing locked dependencies. Node 20.20.2, npm 10.8.2, Vitest 4.1.12. External VRPOKER_REFERENCE_COPY, 15/15 verified with MANIFEST.sha256 Git ID 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Free space remained above 15.4 billion bytes at every guard.

## Three starts, December 21, 2026

Raw logs use UTC. Each group had a hard KILL limit twice the estimate. No product, script, fixture or dependency changes.

| Log | PGID | Estimate / limit (s) | Wall (s) | Result |
| --- | ---: | ---: | ---: | --- |
| [Setup](B16290-setup.log) | 13196 | 120 / 240 | 11.40 | Pinned checkout, exit 0 |
| [Initial typecheck](B16290-typecheck.log) | 13414 | 60 / 120 | 10.30 | Exit 1, two TS2307 errors due to missing sparse imports. No Vitest. |
| [Final group](B16290-final.log) | 13834 | 420 / 840 | 194.44 | Restored both tracked imports, typecheck exit 0 then serial Vitest exit 0 |

Only public/faces/G5.15.json and kit/notes/third_reader/backed22.ts were added to the sparse selection in the final group. Their working file Git hashes matched the tree. Both typechecks used npm run typecheck (tsc --noEmit), without file arguments. The final log includes the full Vitest command and results. One unit worker, no file parallelism or retries, no changed test timeouts.

Raw log SHA-256:

    be44b3914a0b3e0e0fbf47c9ba1f905dcec76687ea09c1e3676b88d2e93655e8  B16290-setup.log
    11df47a79237b5fbd2c7d46b0ae2ec788edf9e87d2101a4c6f3fd042242e8ad5  B16290-typecheck.log
    c93a65ad9739235f4323ee646816ea9deaafda5abb283ea342cc40af0968d884  B16290-final.log
