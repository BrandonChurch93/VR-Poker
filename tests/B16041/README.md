# B16041 · Low slide at You:show · attempt 1

INCONCLUSIVE — no release. One physical pinch succeeded. No claim about a §7 return, stranding, refusal or subsequent turn follows from this run.

Clean 850548242592f8d3c9146e541dac5a1b46e88775 on e2bf5641ed6298a768ec80d7e810ad980e3369e6. The sparse checkout was already non-cone; an unsupported add flag was rejected in 0.105 s. Adding the test directory and verifying the independent VRPOKER_REFERENCE_COPY then took 0.704 s (prep estimate 15 s, ceiling 30 s). Before test: 17,988,165,632 bytes free. Test estimate 35 s, ceiling 70 s; exit 1 after 10.217 s wall, 7.94 s Vitest, 4.61 s case. One start, no overrun.

    timeout -s KILL 70s node_modules/.bin/vitest run tests/B16041/slide.test.ts --maxWorkers=1 --reporter=default

Raw case stdout:

    {"exit":{"tick":4361,"p":[0.19062567702574346,1.0639333059225626,0.5716404858053598],"v":[0,0,0],"height":0.32393330592256264,"where":"hand","spot":"fan","path":false,"id":"card.24","place":2,"faceUp":false,"faceNormal":[-0.19883064199278802,0.7750691897843599,0.5997783981202988],"heldBy":"right","inFan":true,"onFelt":false,"pastLine":false,"atRest":false,"pending":{"actor":"You","what":"show"}}}
    {"lane":{"x":-0.21,"gap":0},"before":[["card.9",0,4,"d"],["card.36",1,11,"c"],["card.24",2,8,"c"],["card.45",3,13,"d"],["card.42",4,12,"h"]],"pinch":{"tick":4488,"p":[0.13552099616393265,1.1107007991875595,0.4953647973692151],"v":[0,0,0],"height":0.3707007991875595,"where":"hand","spot":"loose","path":false,"id":"card.24","place":2,"faceUp":false,"faceNormal":[0.27287320459184916,0.4217388388015142,0.8646829280505806],"heldBy":"left","inFan":false,"onFelt":false,"pastLine":false,"atRest":false,"pending":{"actor":"You","what":"show"}}}

    AssertionError: INCONCLUSIVE: no clear lane
    tests/B16041/slide.test.ts:111:3

The maximum minimum gap against all unheld table footprints was zero across 22 candidate strips, x = ±0.21 to ±0.31 m, half-width 33 mm and z = −0.27 to +0.355 m. This conservative full-length rectangle is not a physical trajectory. The run did not identify the blocking objects. The earlier exit line is a setup artifact: the complete fan's center for this card was outside the 0.6 m radius before the left hand pinched it. A single-card exit clock must arm on the new individual grip, not when the fan is still in the right hand.

If a real stranded slide is later shown, preserve grip priority, natural turns, laid shows and legal moves. Limit the proposed free return to the player's own still-live unclaimed loose card, past reach, not a toss, accepted discard or fold. Budget pickup, look and flight from original center exit, not refusal. A visible pickup needs a continuous path and an available man; a bare row warp or a fresh three seconds from pickup would not prove §7. Verify the same card, slot and hand before retaking the row. No product changes here.
