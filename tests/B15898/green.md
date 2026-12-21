# B15898 • Direct shop playback • start 2

The [private candidate](https://github.com/BrandonChurch93/VR-Poker/commit/a1036ad878107e0c91bc0801f1d199abe282a0d0) passed 3/3 on December 21, 2026, 00:46:28.091–00:46:33.704 MST. Clean tree 161fa3c205971ffead99c8473ad91ec168e7145a. The [observer](direct.test.ts) was unchanged from [start 1](red.md), SHA256 449ece19d9a9805602538a9a865c03a6df6c901503236a109c4d26b6e0d275da before and after. Vitest 4.1.12, one unit file, 3.38 seconds (178 ms tests), exit 0. Estimate 30 s, hard limit 60 s. Free bytes 6208974848 → 6208987136. No retries.

With VITEST_MAX_WORKERS=1 exported:

`VRPOKER_REFERENCE_COPY=/home/user/workspace/out/AH15486-approved timeout -k 2 58 node node_modules/vitest/vitest.mjs run --project unit tests/B15898/direct.test.ts`

## Comparisons

The complete action-row SHA256 changed from f7a81f659db307cd9d7c7f430eef63cdd3e4d369116aca14e972dc96d788d264 to 65dc6a4e22a54d8fc4f0f74736c4b3858b89ca3db81317b45ec9791caddb2f6e. All five comparisons below matched the baseline exactly, including the taps' own gains and takes. The unrelated game.deck state and the four blocked repeat snaps matched too. Within each run the live and capture shop simulations were equal.

| Compared JSON | SHA256 in both runs |
| --- | --- |
| Ordered action rows, excluding take and gain only on eligible IDs | 046ca1496db336e98c3ba3f692b283ed9555415b6a5d9b72407ff98542f2e85e |
| Menu taps intact | 7e8a42dadbc5de7e98566c65ae5fa4f73f6cc57a46623d3e96499d362f7e382f |
| All non-target rows intact | c7e1381640c1d1427c849734070ba388e56e3319a445cd1a87dc5afe5a360b53 |
| Shop state, recovery, raised and dispatched events, hooks | ed9c9723624a083fc09ce04eeae5f90a8a49745732b5e4ba695e067dbeefabe6 |
| Ordered impacts excluding take and gain | a388b5ced5145edb758f532ece78e310b6b0556d0fc7f634d2ac937a391d43ac |

## Raw observations

Seed 15898. These are the action observer's pairs [zero-based take, gain] in order for each ID. Tape play, stop, play, eject repeated four times; each camera snap was followed by a blocked one. In the baseline all non-tap pairs were [0,1].

```json
{
  "blocked":4,
  "unrelated":[2468790244,707859923,3881383186,3082439473],
  "byId":{
    "menu.tap":[[2,0.927683],[3,1],[1,1],[3,1],[1,0.904882],[2,1],[1,1],[3,1]],
    "camera.shot":[[0,0.845608],[1,1],[0,0.941001],[1,1]],
    "camera.print":[[0,1],[1,1],[0,1],[1,1]],
    "camera.charge":[[0,1],[0,1],[0,1],[0,1]],
    "tape.buttons":[[0,1],[3,1],[0,0.967186],[3,0.877135],[1,0.858466],[3,0.896823],[0,0.933187],[2,0.936662],[0,0.981977],[1,1],[0,1],[3,0.98263],[0,0.923225],[3,1],[2,0.858086],[1,1]],
    "tape.hiss":[[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1]],
    "tape.donnie":[[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1]],
    "tape.load":[[0,1],[0,1],[0,1]]
  }
}
```

The separate same-tick collision input produced these ordered [ID, take, gain] rows. The first two concern the same ball, at 0.4 and 3 m/s. The shake here is a can impact, not a held-can motion.

```json
{"rows":[["ball.floor",0,0.21469],["ball.floor",3,0.872515],["ball.table",1,0.302509],["ball.wall",0,0.759274],["drop.can_floor",1,0.234156],["spray.shake",0,0.368554],["ext.down",1,0.318678],["darts.bounce",1,0.242581]],"want":[[0,0.21469],[3,0.872515],[1,0.302509],[0,0.759274],[1,0.234156],[0,0.368554],[1,0.318678],[1,0.242581]]}
```

Isolated synthetic callback matrix: `{"missing":[],"protected":34}`. Across 64 unforced draws per eligible ID, all 26 families covered all 65 ranked pieces without an immediate repeat. This is not a claim that every piece is available at every force.

These are log and selection checks, not playback, decoding, listening or release clearance. In particular the six flagged families (shop.under, tonic.splash, coins.single, crackers.single, darts.wall, fire.ball) and the simultaneous camera stack require separate review.
