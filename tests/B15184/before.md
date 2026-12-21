# B15184 · Baseline sealed beer

Clean d22d9bab04ba971ed40b48a486ea0811b938b458, only tests/B15184/beer.test.ts on candidate 78b2c2318836505ce9ea617278c4a2257b26ae4f. Job 60040, 13 GiB free, estimate/cap 35/70 s, Vitest 4.1.12, 6.86 s, exit 1. New scripted joint-only lift from the near inner case cell at pending ante, night.later 3141. Not center pickup, mouse, opener, paid shop, or a wager. No world writes, render or named inputs.

    node_modules/.bin/vitest run --project unit tests/B15184/beer.test.ts --maxWorkers=1 --reporter=verbose --no-color

Original outputs (LIVE metres, CONTACT mm):

```text
LIVE {"target":[-0.73,0.75,0.811],"first":748,"full":63,"heldTicks":69,"lift":0.2168833,"reach":0.44070965498840614,"clearance":0.14133087697423471,"under":0,"axisError":8.612554917182301e-8,"centerError":7.775704004171721e-9,"matchError":1.993045536433795e-16,"shapeError":5.551115123125783e-17,"movingDepth":0,"pose":{"local":{"p":[0.04799999359700262,-0.04799999599720205,-0.0660000018549404],"q":[-0.4567259,-0.4567259,-0.5398161,0.5398161]},"curl":[0.33725,0.46075,0.48925,0.44175,0.38],"pinch":0,"around":1,"seat":[0.007084258604414362,-0.07227956346483938,-0.04837891042083842]},"stock":1,"tick":816}
CONTACT {"tier":"rough","vertices":6649,"faces":364,"irregular":0,"deepest":"thumb root","vertex":4201,"proxy":5.71774,"mesh":5.2409,"seat":3.54926,"thumb":0.10479,"index":1.41564}
CONTACT {"tier":"film","vertices":70694,"faces":624,"irregular":0,"deepest":"thumb root","vertex":49322,"proxy":5.77456,"mesh":5.61761,"seat":2.83344,"thumb":0.00018,"index":1.23203}
AssertionError: expected 5.717739413744101 to be less than or equal to 4
```

The game preserves axial rotation, not necessarily the exact authored quaternion. The bottle's center, axis, fingers, pinch and thumb wrap agree with gripFor at all 63 fully seated ticks; the actual transform is constant to the test tolerances. The vertex measurements use the first fully seated pose with its real axial turn. movingDepth is positive-only skeleton depth at every held tick; the zero here did not catch a deformed thumb-root overlap.
