# B15908 · stock sound reports and room shaders on X

Both generated reports agree with the stock readers. Both sound test files passed (28 tests), and both tiers of the mandatory shader test passed. These are code and disk coverage reports plus a local software WebGL2 test, not listening or hardware proof.

## Pin and scope

Measured detached X b95e17eb6c27c5aad5ef266e36aea3328a3a64bd, tree 35f373b02d44c23b06462f0658eafa27a4b99d9d. Clean before and after, including the stock shader run. This evidence child was not the run tree. X adds only the two generated reports to W 1e13b0787101ec33dc11444b34d49754814b5f53 (tree 441085215e2239e4a3181246d52588bbea91b0c2). The earlier U report child a360a76c8d8c89f39474acc671b345c24f1c6a79 is not an ancestor of X.

First generation on U d5bcb6ee0c50f26051a22d63c962377b6586b923 read 45 played, 3 made not played, 1 code only in shop/music. The static reader did not follow the hook variable. W restored the literal push. Second generation on W and checks on X: primary 89/89, shop/music 48 played plus tape.load with code but no file. All seven passive routes appear via noisesHeard: darts.bounce, ball.floor, ball.table, ball.wall, spray.shake, ext.down, drop.can_floor. A parser count is not proof of audible playback.

## Timing and free space

December 21, 2026 MT. U preparation began 00:57:29. Shader invocation 00:59:57 to 01:03:34, before the 01:10:49 aggregate stop. Each command below exited zero, serially, once per indicated revision. Outer timeout used SIGKILL. Free bytes were read before each start; after shaders 7,264,501,760 remained.

| Revision and operation | Free bytes | Estimate / stop s | Wall s |
|---|---:|---:|---:|
| U primary write | 7363198976 | 10 / 20 | 1.809 |
| U shop write | 7055302656 | 10 / 20 | 2.507 |
| W primary write | 7630516224 | 10 / 20 | 1.605 |
| W shop write | 7630503936 | 10 / 20 | 2.507 |
| X primary check | 7271645184 | 10 / 20 | 1.605 |
| X shop check | 7271636992 | 10 / 20 | 2.407 |
| X both sound suites | 7271628800 | 25 / 50 | 11.423 |
| X mandatory shaders | 7271600128 | 260 / 520 | 216.965 |

An automatic Git repack temporarily took free space below the floor after U generation. No checks or tests started during the shortfall. It completed naturally before W was prepared.

    npm run sound:played
    npm run sound:played -- --shop-music
    npm run sound:played -- --check
    npm run sound:played -- --shop-music --check
    npm test -- tests/livesound.playedshop.test.ts tests/livesound.played.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

## Room result

| Tier | Seconds | Compiled | Linked | Wall RGB | Shader / console shader / GL errors |
|---|---:|---:|---:|---|---|
| rough | 30.818 | 142 | 71 | 117, 84, 60 | 0 / 0 / 0 |
| film | 177.086 | 216 | 108 | 116, 83, 59 | 0 / 0 / 0 |

Both reported six slots, night.later print_1 on made.1, picture true, share 1, drawn 1. Vitest duration 214.49 s. The bundler emitted a deprecation warning for inlineDynamicImports.

## Provenance

Fresh sparse worktrees; complete public audio and source inputs, all numbered kit pages. X included the public site, tests, tools, Vite config, register and imported pipeline data. Package pair matched staged dependencies, with no prior Vite cache copied. External VRPOKER_REFERENCE_COPY verified by 16 Git hashes and 15 manifest checks; no protected files checked out. Vitest 4.1.12. SHA256:

    8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
    00f768c2811fee08818b8877301a05528c5451d996746bd0dfe88c06fcde688e  tests/livesound.played.test.ts
    881376d46597d77792931e3e7b6f10b51d2df6a69ae8bc01a3acbb443e25a82c  tests/livesound.playedshop.test.ts
    abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
    6fec479f89811a1ed9ad96a4e149baae8b1b90e97b047166c49546d8db053367  package.json

Included transcripts strip ANSI SGR, substitute <X> for the checkout path, trim outer whitespace and end with a newline. Files without a revision prefix are generation on U. Local raw log SHA256 before sanitization:

    40d95e08ceeece6a6fc7086f02a9b62af749ad4f0bad99cde6be154d16acdb8f  B15908-primary.log
    b990b5aa043f64b1e6578737fc7488f891326184de90d314f7ef33346c02a900  B15908-shop.log
    e7866f29f23d604efd51985250328301abab37f7769d7d59310aa5a63559bfed  B15908-W-primary.log
    5ce1adf34fd90d3d7ec8ff1467141ed43983fd3d7ec89f0b9f1dafa343abb01b  B15908-W-shop.log
    9f9797eaff1abd1d04c6474e2be4a44e65b0c20a11f295f9d31b998c8d8e162b  B15908-X-primary.log
    546383e410589f7f4af5fcec421df039be16e27437497e2baebef9caad92832c  B15908-X-shop.log
    5968ab2bd7a74b007180bd11d9526540dea1a82a0a7c42688f54c980097109d2  B15908-X-tests.log
    6d4fe8de875c08cf0ff0aa3f058870a7f9589ebbf81a519548872cc248b4de1e  B15908-X-shader.log
