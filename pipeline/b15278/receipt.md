# B15278 — viewer loss cancels the physical watch

Clean tested commit e0281b797e029e0dbfa0667d684111b37bb50e80, tree cb5a2c46cacd0c9fe75aa55e24e0d5da8ce18a55. Product bd773dd9765a8de05230586a9145f3121480c344 on 7394828f. Existing tests unchanged. About 13 GiB free at each start; local verified reference copy in out/work/b15278. No renders.

- One `npm run typecheck`: exit 0, no diagnostics.
- One `node_modules/.bin/vitest run --project unit tests/B15278/viewer-watch.test.ts --reporter=verbose`: exit 0, 3/3 in 5.41 seconds, Vitest 4.1.12.

On a synthetic hands bench, invalid raw rotations and null viewer samples across catch-up ticks suppressed Help until clear and deliberate contact. A naturally pinched matchbook stayed attached through 68 missing-viewer ticks and a lift. The same numeric gap serial was honored again after a session break, including an intervening observe read.

Not evidence of physical hardware behavior, controller interruption safety, a joined build, or the independent Seat/Leave cases. Those suites were not run here.
