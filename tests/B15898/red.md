# B15898 • Direct shop playback • start 1

On [a4e96397](https://github.com/BrandonChurch93/VR-Poker/commit/a4e96397b191eb69611090b635f26a8dafe4d62c), tree 85b8c7cc893f1e04a4d07ca2d207d0fcf8fe4341, no tracked changes. The new [observer](direct.test.ts) had SHA256 449ece19d9a9805602538a9a865c03a6df6c901503236a109c4d26b6e0d275da before and after the run.

December 21, 2026, 00:44:38.209–00:44:43.846 MST. Estimate 30 s, hard limit 60 s. Free bytes 6209646592 → 6209654784. Vitest 4.1.12, 3.20 s, exit 1: all three tests red on selection. No rendering or listening.

`VRPOKER_REFERENCE_COPY=/home/user/workspace/out/AH15486-approved timeout -k 2 58 node node_modules/vitest/vitest.mjs run --project unit tests/B15898/direct.test.ts`

Seed 15898, shop system stepped in live and capture modes. Identical results across modes. Engine operations only, not a test of hand tracking, purchasing, playback hardware or other systems. Four snaps succeeded and four were blocked during recharge. Tape keys (16), camera.shot (4) and camera.print (4) always wrote [0,1] as [take,gain]. Tape hiss and music each had eight play/stop pairs; camera.charge (4) and unshipped tape.load (3) stayed [0,1]. The eight menu.tap rows matched their own named streams: [2,.927683], [3,1], [1,1], [3,1], [1,.904882], [2,1], [1,1], [3,1].

Separate collision inputs yielded the right eight ordered rows (two ball.floor, ball.table, ball.wall, drop.can_floor, spray.shake, ext.down, darts.bounce) but all at [0,1]. The speed-based oracle wanted [0,.214690], [3,.872515], [1,.302509], [0,.759274], [1,.234156], [0,.368554], [1,.318678], [1,.242581].

The isolated synthetic callback matrix found all 26 eligible shop families missing selection (65 ranked pieces). It also checked that 34 protected cases, including rocket.launch, explicit zero fields, unknown and non-shop hooks, stayed out of selection and consumed neither sound stream.

| SHA256 of JSON | Baseline |
| --- | --- |
| Complete ordered action rows | f7a81f659db307cd9d7c7f430eef63cdd3e4d369116aca14e972dc96d788d264 |
| Action rows excluding take and gain only on the 26 targets | 046ca1496db336e98c3ba3f692b283ed9555415b6a5d9b72407ff98542f2e85e |
| Menu taps intact | 7e8a42dadbc5de7e98566c65ae5fa4f73f6cc57a46623d3e96499d362f7e382f |
| All non-target rows intact | c7e1381640c1d1427c849734070ba388e56e3319a445cd1a87dc5afe5a360b53 |
| Shop state, recovery, raised and dispatched events, hooks | ed9c9723624a083fc09ce04eeae5f90a8a49745732b5e4ba695e067dbeefabe6 |
| Ordered impacts excluding take and gain | a388b5ced5145edb758f532ece78e310b6b0556d0fc7f634d2ac937a391d43ac |

Unrelated game.deck stream state: [2468790244,707859923,3881383186,3082439473].
