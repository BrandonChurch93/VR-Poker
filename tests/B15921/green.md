# B15921 · start 2 · GREEN

4/4 passed on [product](https://github.com/BrandonChurch93/VR-Poker/commit/6fdb2ce4a946799829931bb36eb4a9f64321fe9a), a direct child of [Q](https://github.com/BrandonChurch93/VR-Poker/commit/f009d923403c5fecf2e8682c9078399e224470be). Product tree 05d25fa7818370694a3e676bfe4f8f3091296b76. Only src/shop/temper.ts changed, blob 8d0c0dc2251d3f20d18c6e356e26d3885f6fca5c, SHA-256 fe31b40ccdebed53a74ba217f7164e960b0c8c9a8fd260df18db7dc2bdd7c245.

Separate [verification checkout](https://github.com/BrandonChurch93/VR-Poker/commit/77e655c189c3b38ee733aa22bcfd4203323c12a0) clean before/after. [Observer](peanut-warning.test.ts) SHA-256 6ddd108709bd3a7d87bfb59f3bfa1cafbcc4b1e4eceadff52d8c2b0d8655c3f6 verified against [RED #1 on P](https://github.com/BrandonChurch93/VR-Poker/blob/47cf9bce0673b6caf36f76fd77a2ec86f3988e7c/tests/B15921/red.md) before launch. Same hook, reference copy, dependencies and command.

```
timeout -k 2 58 node node_modules/vitest/vitest.mjs run --project unit tests/B15921/peanut-warning.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

30 s estimate / 60 s hard cap. Wall 5.815 s, Vitest 3.68 s, exit 0. Free bytes 6,082,727,936 → 6,082,719,744. [Log](green.log) SHA-256 f2ea72b82541a4bc3638c8d75077322e542e3f9f08954f456aa8c63847144256 (ANSI, edge whitespace and worktree path scrubbed; local original db26b294d9fec960b7e446ab2da57d333efbc8e25f047580cd1328b01a8f96c6).

Supplied paid stock, withdrawals, table hits, hand boundaries and half-second line lengths. Actual hold, release, shop qualification, gives, Game.player and talk scheduling. No full poker play, collision, puppet or audio claim.

| Tick | RED | GREEN |
|---|---|---|
| 100 / 189 | C6.07 starts 220; +89 ignored | Same |
| 340 / 429 | Both events given 341; C6.09 starts 385 and H2.04 starts 460 | Only peanut given 341; C6.09 starts 385. Own stamp 340 survives +89 |
| 580 / 820 | Third catch requested, C6.10 starts 592, pending through 621, dodge 622, silent 820 | Same |
| 1100 | Fourth after cooling reaches two. H2 given but already spent | Both events given 1101; only H2.04 starts at 1220 |

Independent shop controls: rejected +89, accepted +90, cooled third owns warning at 270. Fourth gets H2 at 360; same-engine new night restores own warning at 540. Wordless unrelated throw still gets H2 at 180. No further starts.
