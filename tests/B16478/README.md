# B16478 · Sal's two landed stages

The four named unit rows retain the original fitter arguments and input/output SHA-256 checks. Donnie still goes directly to the working landed pair after the teeth pass. For Sal, the recorded landed fit is the one at a523cca8. Check that record and both complete fresh files first. Then, without substituting comparator bytes, run the following six passes in order, checking every serialized result before forwarding it. Either Sal row runs the entire pair; the other shares that outcome, including failures.

| Generated operation | Historical comparator | Additional inputs |
|---|---|---|
| Rough lip flap | 173fd3f9 | ca90e5df gives the pre-edit rest correspondence and morph baseline; b7e730e8 supplies the edited jaw and upper-lip values. |
| Film normal repair | aabb19bd | 8739fea9 supplies the clean normal-map texels, not the fitted texture. |
| Rough upper alignment | 5f2a92a9 | Nearest eligible skin neighbors on the just-generated film head. |
| Film lids | 3596bfb5 | 12462df0 establishes the pre-edit smile baseline; 28222294 supplies the changed left and right values. |
| Film brow | 023fffa2 | Sequential local median paint and the first fitting JPEG encoding. |
| Rough brow | a09de377 | Five painted texels and PNG encoding. |

Both results must independently equal HEAD and disk. The same exact comparator must reject a bit flip and the genuine earlier fit. The helper is a local extraction of the B16468 reconstruction (9702616e09163b75d5927dadf3a7339d51727c22), following B16471 (86c2fd23ea58f3f18f3cd8a1054349bc5b866b19). Inferred thresholds and encoder choices reproduce these bytes, not necessarily the unique original authoring process. No archived script runs. No final head is an input.

## Before disconnecting

Use a non-shallow checkout of the candidate based on fc1164091fe81c60d171cccecaf7be814e37b436. Keep the project sparse exclusions and verified detached reference copy. Provision the lockfile dependencies and Python environment first. The proof environment uses Git 2.53, Python 3.14.8, NumPy 2.5.5, SciPy 1.18.1, Pillow 13.0.0, libjpeg-turbo 3.2.0 and zlib 1.3.1. Python isolated mode must see the post-fit dependencies. Codec differences can break exact equality.

An ordinary full clone can lack the four trial commits outside the base ancestry. In an authorized connected staging session, fetch the exact objects below if needed. Keep them available through verification; unreferenced trials can be garbage-collected. No depth limit. The other revisions are listed explicitly for clones with incomplete local object stores.

```bash
set -euo pipefail
test "$(git rev-parse --is-shallow-repository)" = false
git fetch --no-tags origin \
  ca90e5df406b3e84b5cfb1434a608ff5556b7289 \
  b7e730e81622afb33438990c35182f59eccf7740 \
  12462df04b42f1ed643d1d90c858ee2ed434d1f0 \
  28222294e887cb70ce65793dcc8899f4126b9f49 \
  135e59528a2035c938f6c7586e23d81595e27f89 \
  7396dda57a3dfc869c8a2149048277dad556570c \
  a523cca8ba4c20284e2ed9b0b15af14337408967 \
  8739fea9679ddf7cab8d99bc18bfed069ec419d9 \
  173fd3f9a4c1c2cf0ebac7c58d7af83948ce5bc6 \
  aabb19bd0ebf4aecc3f510733bce727c4965e758 \
  5f2a92a9c62d12795f55d9f2d5600a96a05dd3ef \
  3596bfb5ec8e4540e8b4da964e24c5e69075ff0e \
  023fffa224f4b92a8fa4f8780f717ed4c2088a86 \
  a09de37706935bf84f875fe39db1acb01dfda758
```

For a filtered store, materialize the following paths while connected, then repeat this check offline. A full clone with all five trials can start here offline. Set the offline exports before checking.

```bash
set -euo pipefail
export GIT_ALLOW_PROTOCOL='' GIT_NO_LAZY_FETCH=1 GIT_NO_REPLACE_OBJECTS=1
test "$(git rev-parse --is-shallow-repository)" = false
git cat-file blob a523cca8:pipeline/mouth/built/bytes.json >/dev/null
for tier in film rough; do
  git cat-file blob "135e59528:public/assets/men/donnie-head.$tier.glb" >/dev/null
done
for spec in 7396dda57:film 7396dda57:rough a523cca8:film a523cca8:rough \
    ca90e5df:rough b7e730e8:rough 8739fea96:film 12462df0:film 28222294:film \
    173fd3f9:rough aabb19bd:film 5f2a92a9:rough 3596bfb5:film 023fffa2:film \
    a09de377:rough HEAD:rough HEAD:film; do
  git cat-file blob "${spec%:*}:public/assets/men/sal-head.${spec#*:}.glb" >/dev/null
done
node_modules/.bin/vitest run --project unit tests/pipeline.mouth.bytes.test.ts --reporter=verbose
```

Require four passes and no skips for proof. The historical missing-commit policy only permits a reported skip when Sal's actual readAt commit is absent. A present commit with a missing blob, absent trial, mismatched object, failed command or divergent byte is an error. The test never provisions objects or changes Git settings.
