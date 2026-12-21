# B14997: changing the reader with one ten still short

MEASURED in Node using the real headset source, game and table, with the timing list read. The scripted hands generate wrist and finger samples only. No input packet was omitted, and the other hand kept the fan.

- Base: `3e91f0f805d937ffd288424d32cac14f68062696` plus only the new test, blob `37f164497b4d3e54b1a4e96ad1cdade1bdfe13a6`. The same test blob is in the fix.
- Clean product and test commit: `6be6613589db0195021d863794674c9af8ff4d90`. This evidence directory is separate.
- Seed 1987: first ten (stack.You.12) counted short at tick 3045. Second ten (.13) held over the line at 3163. Closed controller → joints → controller and the reverse at 3164–65. The first ten was an intentional partial wager, not an accepted call.
- Before: both grips still held .13 after the two switches. Opening committed a $20 call at 3253, reducing $190 to $170 and increasing the pot from $60 to $80 without a new pickup.
- After: both switches cleared the stale grip. The first ten remained counted, no extra debit through tick 3260, then one deliberate $20 call with the same two stacks at 3443. The test checks unique live money IDs and $800 total through the wager, and verifies the two IDs in the pot.
- Scope: the player’s held stack when a prior short wager is already counted. The test does not establish all possible stack placements, browser behavior, or physical headset behavior.

## Receipts

The logs below combine stdout and stderr and include the exit code. The checkout path is replaced by `<checkout>` and trailing whitespace normalized. The initial test and type runs are working-tree diagnostics; the closing unit and type runs identify their clean commit and commands.

- `baseline.log` and `fix.log`: `node_modules/.bin/vitest run --project unit tests/B14997/cash-switch.test.ts`, 2 failed before and 2 passed after.
- `types-pre.log`: `node_modules/.bin/tsc --noEmit` on the base plus the test, exit 0.
- `unit.log`: 18/18 passed in 6 unit files on the clean commit, including 16 original controls.
- `types.log`: TypeScript on the clean commit, exit 0.
