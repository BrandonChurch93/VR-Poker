# B15922 · Paid ball wall identity, final comparison

**Green, 1/1 test, both arms.** [Product d5bcb6ee0](https://github.com/BrandonChurch93/VR-Poker/commit/d5bcb6ee0c50f26051a22d63c962377b6586b923), tree 2d6a6d77a91ae0fd106492b5d7de839f01a8cafe, direct child of T 6fdb2ce4a946799829931bb36eb4a9f64321fe9a (tree 05d25fa7818370694a3e676bfe4f8f3091296b76). The only product edit extends src/shop/engine.ts:988 by `|| id === "ball.wall"`. The separate checkout branch [observer 03dfc9188](https://github.com/BrandonChurch93/VR-Poker/commit/03dfc9188529e37fd68c6bf98feb53e054f3d52e) overlays only the two original observer files. [Red on Q and history](https://github.com/BrandonChurch93/VR-Poker/blob/f919eb2869cf33ed42e5af47f8ddb28556975e6f/tests/B15922/RESULT.md). Between Q and T only src/shop/temper.ts changed, so this is not a same-base product A/B. No difference in any recorded field except the later ball event's position.

## Final start

2026-12-21 UTC 07:56:56.661–07:57:13.167, wall 16.459 s (Vitest 15.80, test 11.345), estimate 25 s, hard 50, exit 0. Free bytes 16,272,986,112 → 16,268,926,976. Wall starts exhausted: #1 B15915 mixed diagnostic 14.543 s, #2 paid wall red 16.539 s, #3 this green. No timeout, retry, unrelated test or media render.

Before launch: 685 materialized product files matched Git blobs in src, config, manifest, package and lock. Clean checkout. No diff from red observer 126da142d2c4c8d48c283f835cac985145426ff5 under tests/B15922. SHA-256 [wall.test.ts](wall.test.ts) 2f2e8531cdd609a69ed04d1d4a2c8b3d0c7f61afa7c87464b76ee09afe782a05, [isolated.config.ts](isolated.config.ts) 2dc26ae017130d1117ca56fd0b14086dc66fb10d6adb6df2e0c056fb2fd4737b.

    NO_COLOR=1 timeout -s KILL 50s npm test -- --config tests/B15922/isolated.config.ts tests/B15922/wall.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

## Red versus green

Live mode, seed 2, two distinct scripted purchases, same timing manifest (772 items, 635/657 timed lines, 597 kept word rows). In both runs and both arms each $10 spend was read at 3625 and 4217, deliveries at 4156 and 4960. The game served bought.1 at [.21,.77,.12] and bought.2 at [−.18,.77,.07]. At tick 4961 the test placed one delivered body at [.14,1.25,.79] and invoked letFly with [0,.25,4.5] m/s. The other stayed idle. One actual wall hit at 4976, speed 4.476061896791414 m/s, impact point [.14,.963538888888889,1.97]. The moving body's post-substep position was [.14,.9569666666666667,1.9668916236827838] in all four observations.

| Mover | Q event at | Fixed event at |
|---|---|---|
| bought.2, bought.1 idle | [.21,.77,.12] | [.14,.9569666666666667,1.9668916236827838] |
| bought.1, bought.2 idle | [.14,.9569666666666667,1.9668916236827838] | [.14,.9569666666666667,1.9668916236827838] |

Each arm, both runs: one raw hook `{"id":"ball.wall","tick":4976,"source":"ball"}` with no at. Group shop, ranks [2,1,0]. The entire emitted row for each green arm and for the red control was:

    {"tick":4976,"action":"play","id":"ball.wall","kind":"sound","at":[0.14,0.9569666666666667,1.9668916236827838],"source":"ball","gain":0.973556,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}

The next step moved the body; the snapshot remained fixed without another wall row. The change reuses the existing guarded per-hook identity resolution, not a new serialized source, order rule, cooldown or level. This verifies game sound rows, not a manual hand throw, native audio output, all other events or headset playback. Paid credits 0/0.
