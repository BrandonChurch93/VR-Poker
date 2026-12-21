# B16935 — bounded tests for the same three witnesses

Base 6014e28c2245da555f566378dcb454a063e066d0. No game changes or regenerated pins. See scenarios.md for the failure map, input paths and limits. before.log is the original suite operator excerpt. B16931 410da3aab6a9a80c045c7fc1f4a77681c1923348 contains the matched seed 41 traces and extraction tool used for the original test source. Run guard.mjs on its old extracted source and the new root in separate processes:

~~~sh
node --import tsx tests/B16935/guard.mjs out/B16931/pin
node --import tsx tests/B16935/guard.mjs .
node_modules/.bin/vitest run --no-file-parallelism tests/shop.nomoney.test.ts tests/shop.new-price.test.ts tests/shop.buying.test.ts -t "seed 41 of the forty further|seed (52|122), the head still:|only a fresh price|a paid reach while Sal|shop.buying —"
npm run typecheck
~~~

pin.log and join.log record each held/started price and the full guard clock. In 52 the glass request is held at 11295 and begins 11430, but the last peanuts sale still finishes 14892. The guard is behind for 9126 ticks rather than 9102. In 122 clippers price waits from 2450 to 2553; the lighter, quarters and ball deliveries move by 20, 20 and 92 ticks; the camera guard is behind 8899 rather than 8807. The busy hand can delay upstream prices, not directly defer a refusal for insufficient funds (buying.ts checks funds before holdNewPrice). The paired measurements do not attribute every later change exclusively to that one conditional.

clock.ts uses the separate sale intervals or input + behind + 1800 eligible ticks, not the result under test. It requires the independent deliveries, a still unpaid matching order at T−1, guard age 1799 on that tick, one buy.short per short order and none for guard, no service/debit for the refused order, and engine/world edges at T−1, T, T+179 and T+180. The stock continuous count and exact identity, dollar, event and G1.02 checks remain. The end is T+182 as before, not an open wait.

after.log and types.log: four stock rows (41 twice, 52 and 122), all six buying controls including the player's turn and all nine fresh-price controls passed; stock tsc exited 0. All 11 affected plates show 180 then BUY and zero engine/world differences. Thirty other rows were outside the command filter; no skip was added. This is not full-suite clearance.
