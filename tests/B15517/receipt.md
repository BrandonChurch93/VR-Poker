# B15517 · A wager before the first room check

AK ba3be675201f7ba9cd3cd32427ebede5fd1aac0c. Test-only 2bb842a7758a6137dfbdbe67582debb608075f81. Dec 20 MT.

External whole copy, 15 SHA-256 checks passed. Free bytes before install 18119135232, before test 17658843136. npm ci --ignore-scripts --no-audit --no-fund: 123 packages, 5.512 s. Single isolated unit start, 60 s estimate / 120 s limit:

    VRPOKER_REFERENCE_COPY=/home/user/workspace/out/shopref timeout 120s node_modules/.bin/vitest run --project unit tests/B15517/queued.test.ts --maxWorkers=1 --reporter=verbose --no-color

Stock SHA-256:

    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
    42570a5416c9bc2280e370ef77219be29918ff39db99095f06e4c27473a319f9  tests/B15517/queued.test.ts
    70852cd886d312cb9b8e9a123cab093e86e64a25ea625d8b3366dab21ba9add5  src/shop/buying.ts
    a75eb7d060391026d69130e5723dd50f46ad6f7ba9c3acfa56ffc0f00ef30dd2  tests/B15517/stock.txt

Start 1: exit 1, 15.89 s. Live game, scripted Buy taps, A/B through the poker shortcut reader. No controller, rendering, or headset claim. The ordered money_spent sequence was camera 40, camera 40, boombox 50, ball 10, ball 10, darts 20. The room held all eight pieces. A $10 ante left $20 off-pot. Hairspray entered the queue at 8598 for $20. During E2.m02 a $10 opening bet increased the pot by $10. At 9101 the queue entered waiting, not paid, with ORDERED and $0 available despite $10 in the seat. No short, fullOrders, or further price to that point. The test stops at that failure; no later guard expiry was measured. The separate queue-level restoration control passed.

kit/13-SHOP.md §4 permits orders at any time, never spending the pot. The live card reads src/shop/plate.ts:9–13,44–60 via draw3d.ts:2802. B8838 treats a called ante separately; B9940 does not reserve predicted bets. The actual move crossed the price before the cap was asked for this order, unlike the already-waiting case in tests/bet-before-service.

## B15527 · Recheck the queued head

fecb738f185d18b83fc1c6b8782608f8ac212fd0, tree 9a351da425e3c0896443ef35e51dd0ff89186ea1. Only src/shop/buying.ts changed. The first unpaid order qualifies before as well as after the first room check; the wager crossing, wallet recheck, take-off rules and Sal's gate are unchanged.

Start 2: external copy 15/15, free 17658703872 bytes, same command with 30 s estimate / 60 s limit. Test and lockfile unchanged. Exit 1, 15.70 s.

    42f206731aea254e2a6d8d58de9b072aee7e2b8e8fdf15cf9b3fc5e5373f049a  src/shop/buying.ts
    a1a3bee0d334c1ae3e00cc329e1f95385f8a8c21d88b9ccf3f2dd9761288f48f  tests/B15517/fixed.txt

At the same gap 9101 the queue was empty, the hairspray plate NO MONEY, seat and card both $10, prices and stock unchanged. A lighter order was accepted. The three-second plate and recovery control passed. The next assertion at line 88 compared the single event's own tick 9101 to the expected world observation tick 9102. The earlier bet-before-service fixture reads w.tick, not e.tick (lines 68 and 191). Later assertions in this case were not reached.

## Both clocks

34cd55ee3db6d66964ec3c1c766aed4ccda50eb9 changes only the fixture. The shop dispatches to the game for the next tick (src/shop/system.ts:1299–1300); after the systems step, the world clock advances (src/core/engine.ts:80–85). Assert a single observation with both timestamps relative to removal, not an absolute tick. No production change since fecb738.

Start 3 of 3: external copy 15/15, free 17658540032 bytes, same isolated command and limits as start 2. Exit 0, 16.16 s, 2/2 passed.

    200325f38f45ae3a867ff69b274f15ce40c72b8b2a8c923e05f82f6d1cc01db3  tests/B15517/queued.test.ts
    1ac44b690e4cd0570fd733f32c75856a11e55621ba4d962496cce57088a0b268  tests/B15517/verified.txt

The $10 bet stayed in the pot. At 9101, NO MONEY on hairspray and $10 available, one buy.short event at 9101 observed at 9102, no full order, no removal, no refund, no new price taken. A $10 lighter could enter the queue; this does not establish its later delivery. The independent restoration case retained the order through a full table, then asked for its price exactly once when room opened. No other test file was run.
