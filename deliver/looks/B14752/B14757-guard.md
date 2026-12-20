# B14757 — Clean join and guard cost

MEASURED from private incremental bundle B14757.bundle, 22,974 bytes, SHA-256 fdf67201388766b5bcdb219a5df29d5a8a0add6e562c4d303bd8989506898ea5. No private code or bundle included. Git fetch --filter=blob:none --no-tags origin lead/gameplay-096ef406 resolved to ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. git bundle verify succeeded; git fetch --no-tags "$bundle" refs/heads/lead/b14757-proof. Verified these detached worktrees in out/work/pose-join-B14752, clean via git status --porcelain:

```
joined
89fd02bb8188027a36b78f6c3de1671979faebee 66f538769584bf6612109c292039eac122cff837 b97633f7cc0f7a36bbd3d3faf1212b8134a8ce0a d4e5056a85843ca90501faa62fc2bcd97a036522 Check Sal’s wrist refresh with the visible return and live reach cue (B14757)
before
b97633f7cc0f7a36bbd3d3faf1212b8134a8ce0a a9fd21dc52c97a92d38c8965bd18067d3263a182 0478770680be9e9eeaf1b556298faa28dbbace31 7756259563b7f0c85070ea550dd4313e6551cd8a Check a visible cash return through the final pickup pose (B14753)
M	src/scenes/sal/built/man.ts
M	src/scenes/sal/built/wrist.ts
A	tests/sal-pose-cost/digest.ts
```

First parent = B14753. No differences vs d4e5056 in man.ts, wrist.ts, digest.ts, the seven tested files, package-lock.json or vite.config.ts. Original npm ci at enclosing root, Node v20.20.2. Free space above 10 GB. Parent lacks the digest; byte-identical harness under before/out/work/digest.ts preserves relative imports and clean status. A different parent checkout with an untracked out/B14757 harness was not used for any measured run.

## Original tests

MEASURED unchanged B4187: parent failure on 0.5031453621740293 > 0.361, joined pass at 11,388 isolated traversals over 71,057 draws, peak 4. No time or threshold changes; four unrelated rows not selected. Command in each worktree (r=before or joined):
```sh
set -o pipefail
../../../../node_modules/.bin/vitest run --project unit tests/scene.sal.draw-cost.test.ts -t B4187 2>&1 | tee ../${r}-4187.log
# joined only
npm run typecheck 2>&1 | tee ../joined-typecheck.log
```

Original outputs with ANSI removed. Parent B4187 exit 1; joined B4187 exit 0, npm run typecheck exit 0.

```

 RUN  v4.1.12 /home/user/workspace/posejoin/out/work/pose-join-B14752/before

stdout | tests/scene.sal.draw-cost.test.ts > the body's tree built by itself in a draw (B4187) > film: on night.first seed 2 the body's tree is built by itself no more than 111 times in one draw and 0.361 times a draw over the night
THE BODY'S TREE BUILT BY ITSELF, film: seed 2, 71057 draws (THE LIST READ (772 items, from public/audio/manifest.json on disk)); 3 parents over the body; built by itself 35752 times in all, 0.503 a draw, on 22164 draws; draws with more than 16: 3; the most in one draw 33 at tick 4312, "deal" since 4312

 ❯  unit  tests/scene.sal.draw-cost.test.ts (5 tests | 1 failed | 4 skipped) 194722ms
     ↓ film: sal.draw stays <= 2 ms/tick across 1000 ticks of night.first seed 9
     ↓ rough: sal.draw stays <= 1.6 ms/tick across 1000 ticks of night.first seed 9
     ↓ film: on night.first seed 2 every pose copied back is the pose made again, number for number
     ↓ film: on night.first seed 2 every asking left out, made all the same, gives the six numbers kept
     × film: on night.first seed 2 the body's tree is built by itself no more than 111 times in one draw and 0.361 times a draw over the night 194721ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL   unit  tests/scene.sal.draw-cost.test.ts > the body's tree built by itself in a draw (B4187) > film: on night.first seed 2 the body's tree is built by itself no more than 111 times in one draw and 0.361 times a draw over the night
AssertionError: times a draw the body's tree is built by itself over the night (35752 in 71057 draws; the most in one draw 33 at tick 4312, "deal" since 4312): expected 0.5031453621740293 to be less than or equal to 0.361
 ❯ tests/scene.sal.draw-cost.test.ts:282:161


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 4 skipped (5)
   Start at  20:46:32
   Duration  207.63s (transform 10.50s, setup 0ms, import 12.16s, tests 194.72s, environment 0ms)


 RUN  v4.1.12 /home/user/workspace/posejoin/out/work/pose-join-B14752/joined

stdout | tests/scene.sal.draw-cost.test.ts > the body's tree built by itself in a draw (B4187) > film: on night.first seed 2 the body's tree is built by itself no more than 111 times in one draw and 0.361 times a draw over the night
THE BODY'S TREE BUILT BY ITSELF, film: seed 2, 71057 draws (THE LIST READ (772 items, from public/audio/manifest.json on disk)); 3 parents over the body; built by itself 11388 times in all, 0.160 a draw, on 10164 draws; draws with more than 16: 0; the most in one draw 4 at tick 8440, "gather the cards" since 8432

 ✓  unit  tests/scene.sal.draw-cost.test.ts (5 tests | 4 skipped) 181356ms
     ✓ film: on night.first seed 2 the body's tree is built by itself no more than 111 times in one draw and 0.361 times a draw over the night  181354ms

 Test Files  1 passed (1)
      Tests  1 passed | 4 skipped (5)
   Start at  20:46:32
   Duration  193.02s (transform 9.45s, setup 0ms, import 10.96s, tests 181.36s, environment 0ms)


> vr-poker@0.0.0 typecheck
> tsc --noEmit
```

## Independent matrix check

MEASURED: ran probe.mjs exactly as in refresh.md, substituting before and joined for base and candidate. cmp matched for each tier; cmp against d4e5056 probe stdout also matched. Zero stale matrices over 1,527 samples per tier per revision including seeks, all seat/count strokes and sip cuts. The same source refresh contracts apply, since both product modules are identical to d4e5056.

```
{"tier":"film","kind":"seeks","frames":715,"stale":0,"bads":0,"first":null,"digest":"14b3de65e3e4d132d32ace491ae3910c90c0d331f920573552e243d8a6496e45"}
{"tier":"film","kind":"direct","frames":406,"stale":0,"bads":0,"first":null,"digest":"bc360da89cad29861202e24bcdd0cbac52fedaada6e9076118f7d4c1571b3c18"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19
{"tier":"film","kind":"sip-cut","frames":406,"stale":0,"bads":0,"first":null,"digest":"14cbcd0e01981008311182ac660f9df3197b97fddd5097ee889ed03da7974dc1"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 10,11,12,13,14,15,16,17,18,19
{"tier":"rough","kind":"seeks","frames":715,"stale":0,"bads":0,"first":null,"digest":"cbd3a5fec39036d1db753b90294b796470da90f89d0e4a8b1f7ec0e1b0a8eda0"}
{"tier":"rough","kind":"direct","frames":406,"stale":0,"bads":0,"first":null,"digest":"83b31391254df5e3c5f23ab6267102868c708393b40ac600f830577f99c8e31c"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19
{"tier":"rough","kind":"sip-cut","frames":406,"stale":0,"bads":0,"first":null,"digest":"d751789d0aeca8374a43ba3dfd5100f91a1ca7643f843fac44f18ed32f5ef773"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 10,11,12,13,14,15,16,17,18,19
c6fb3071b83705e1e3952623afff8c97f682de5ddce47077d67ab32c10582501  probe.mjs
a56add9a5a43ee06f8fe14e2e230ab3d2432afa6165e909999516204b31d357e  before-film-probe.log
e2d6e090c3d144d112d1ecf1b4d45e88ddfd50a5d8cf9e60df88f040a33148a1  before-rough-probe.log
a56add9a5a43ee06f8fe14e2e230ab3d2432afa6165e909999516204b31d357e  joined-film-probe.log
e2d6e090c3d144d112d1ecf1b4d45e88ddfd50a5d8cf9e60df88f040a33148a1  joined-rough-probe.log
c582ed9f8176793369c79bf9c19d12a1a457d7cb356b6a0f2584cdde46d722d3  before-4187.log
33100f5126acb226a3aa5d41eb9afea580fc17ab908af1d104c3bf83d6e193b7  joined-4187.log
898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1  joined-typecheck.log
ae069527350c20ba9110b550c1f548ceb32134d4360b10cc016d431df2de11fd  before/tests/scene.sal.draw-cost.test.ts
6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  before/vite.config.ts
9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  before/package-lock.json
60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a  before/public/audio/manifest.json
ae069527350c20ba9110b550c1f548ceb32134d4360b10cc016d431df2de11fd  joined/tests/scene.sal.draw-cost.test.ts
6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  joined/vite.config.ts
9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  joined/package-lock.json
60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a  joined/public/audio/manifest.json
09239b18ce1e6129658d7d76bc9a37be027b034f8e12271612f220172b75e9bc  before/out/work/digest.ts
09239b18ce1e6129658d7d76bc9a37be027b034f8e12271612f220172b75e9bc  joined/tests/sal-pose-cost/digest.ts
```
