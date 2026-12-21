# B16471: from Sal’s unfitted heads to both shipped GLBs

**Exact match, not a stock QA pass.** On a clean [fc116409](https://github.com/BrandonChurch93/VR-Poker/commit/fc1164091fe81c60d171cccecaf7be814e37b436) checkout, the untouched stock fitter reproduced both historical mouth outputs. The six recovered postpasses then reproduced every checkpoint and both final public files byte for byte. The [raw run](start2.log) includes each expected and generated hash, byte count, source object, donor, timing, and rejection. The [proof](chain.py) ran from ignored scratch before this evidence was committed.

## What was compared

The original pair came from [7396dda57](https://github.com/BrandonChurch93/VR-Poker/commit/7396dda57a3dfc869c8a2149048277dad556570c), never the public working files. Film was 9,426,848 bytes, SHA256 `d8ca9014976f53408dfd19e462cf0fc80789f165d39059f50c7575bd9d47224c`; rough was 3,890,096 bytes, SHA256 `c48cb2a35a492ff10e63034ad7eefe29052fad5e82354518a53f09148b4e81b1`. Both equal [the record’s](../../pipeline/mouth/built/bytes.json) Sal input pins. The historical and stock record blobs differ, but their Sal rows are identical, including `landed: true`.

Each table row reports the same expected and measured size and digest. The check also compares the entire byte arrays, not merely the hashes or decoded geometry.

| Generated candidate | Comparator revision | Bytes | SHA256, expected = measured |
| --- | --- | ---: | --- |
| fit-history film | [a523cca8b](https://github.com/BrandonChurch93/VR-Poker/commit/a523cca8ba4c20284e2ed9b0b15af14337408967) | 5378748 | `120129b402d5b89f1dbf34081126acfec8a47c426d7241ff1ff9c0257054727c` |
| fit-history rough | [a523cca8b](https://github.com/BrandonChurch93/VR-Poker/commit/a523cca8ba4c20284e2ed9b0b15af14337408967) | 3354136 | `e9947cac015a56b8273123eb0056f75b7e12db1c74a22e1c514fedbe4b8a8434` |
| stage-1:flap rough | [173fd3f9a](https://github.com/BrandonChurch93/VR-Poker/commit/173fd3f9a4c1c2cf0ebac7c58d7af83948ce5bc6) | 3359724 | `a25104b6fcfe7a826bdc047ff6287a7fc4734a2a17c868cae6f0a95b5677bf8e` |
| stage-2:normal film | [aabb19bd0](https://github.com/BrandonChurch93/VR-Poker/commit/aabb19bd0ebf4aecc3f510733bce727c4965e758) | 5451236 | `5356fb21a9c7558ccd6438ff29f1dc0c291e8e3065c57fcfdaee19ff20dd6583` |
| stage-3:align rough | [5f2a92a9c](https://github.com/BrandonChurch93/VR-Poker/commit/5f2a92a9c62d12795f55d9f2d5600a96a05dd3ef) | 3397200 | `ffcee66d0c2474eefa6616b4c713fdb3276b7f6dd5084ef7508c1f22024e1b9d` |
| stage-4:lids film | [3596bfb5e](https://github.com/BrandonChurch93/VR-Poker/commit/3596bfb5ec8e4540e8b4da964e24c5e69075ff0e) | 5451236 | `5ca16388881d0c7c64130ebd683f99e0af9bbab2435a95bea4cdf9e68f2b1251` |
| stage-5:brow film | [023fffa22](https://github.com/BrandonChurch93/VR-Poker/commit/023fffa224f4b92a8fa4f8780f717ed4c2088a86) | 5451236 | `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351` |
| stage-6:brow rough | [a09de3770](https://github.com/BrandonChurch93/VR-Poker/commit/a09de37706935bf84f875fe39db1acb01dfda758) | 3397200 | `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54` |
| final-tracked film | [fc1164091](https://github.com/BrandonChurch93/VR-Poker/commit/fc1164091fe81c60d171cccecaf7be814e37b436) | 5451236 | `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351` |
| final-tracked rough | [fc1164091](https://github.com/BrandonChurch93/VR-Poker/commit/fc1164091fe81c60d171cccecaf7be814e37b436) | 3397200 | `b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54` |

The final working files independently matched both generated heads. For each tier the comparator rejected a one-bit change and rejected the genuine fresh fitted intermediate as a final file. Only the one-bit mutation was synthetic; it existed solely in memory after the replay. The [stock assertions](../pipeline.mouth.bytes.test.ts#L74-L78) require a single fitted hash to equal both recorded and public bytes. Both fitted-only rejections show why this remains impossible on this tree; no test, skip condition, pin, model or production behavior changed. No stock test or release gate was run.

## Why this is a chain rather than an archive comparison

- The proof checks eight working files against both the stock and historical fit commits: [the fitter](../../pipeline/mouth/fit_mouth_first.py), [Sal’s settings](../../pipeline/mouth/fit/sal.json), glbio, flesh, look, both piece NPZs and the piece JSON tongue table. The tool defaults load the real fit and pieces, with no fit override, regeneration or teethNodes step. Each subprocess writes only into a new scratch directory. Its JSON report and stdout must agree on the source hash, original revision, size and tier.
- Only the reviewed [B16468 implementation](https://github.com/BrandonChurch93/VR-Poker/blob/7bf853f8fa7086cc9665fe10c553217c461640dc/tests/B16468/replay.py) is loaded. Git blob `a2b1d1a67a8154e9c1b9c5e8d90c28c83367b647` and SHA256 `5b52c9aafb6edd896ff76a0f812c7d011b48b3550b21b07ad577d53c295bfe3c` must both match before execution. Its main routine is never called: that routine would seed from archived fit outputs. Instead its Git function is disabled in memory and its blob reader restricted to exactly five independently checked trial objects. No file in the implementation is edited.
- Fresh fitter outputs seed both tiers. Checkpoint comparisons return no bytes. The generated rough flap edits 14 jaw and 19 laugh vertices. Film’s normal changes 29 donor texels (281,009-byte JPEG). Rough alignment uses the generated second-stage film and first-stage rough, changing 26 jaw and four laugh rows. Film lids transfer 107 left and 109 right smile rows. Film brow changes 60 texels (Q93, subsampling 2, 562,753 bytes); rough brow changes five (569,893-byte PNG). The working heads are only read as comparators after the six serialized candidates.
- This demonstrates reproducible bytes with those trial donors and codecs, not unique reconstruction of every original artistic choice. The [B16468 research note](https://github.com/BrandonChurch93/VR-Poker/blob/9702616e09163b75d5927dadf3a7339d51727c22/tests/B16468/README.md) distinguishes historical sources from inferred thresholds, packing and encoding. Dropping the five donor inputs, or changing JPEG or PNG behavior, is not covered.

## Reproduction

Use a clean non-cone sparse checkout at the exact stock commit with tree `ed27f115904c118d0cd3e9efc32c6a6f084fde55`, not the evidence branch. Keep a reviewed copy of [chain.py at ee6a6a98](https://github.com/BrandonChurch93/VR-Poker/blob/ee6a6a98a06c8abb71c2f1646c0435789fef7a5b/tests/B16471/chain.py) outside the target, setting `PROOF` to its absolute filename. Do not check out reference originals. The measured run used the [B16465 sparse profile](https://github.com/BrandonChurch93/VR-Poker/blob/86f016e463f19f0fa3019a80b39d198940f56068/tools/qa/frozen-inputs.sparse), 14,961 selected paths, 8,766 skipped, and an independent 15/15 stock reference copy under out/work. No reference image is an input to this proof.

Start 1 used an isolated new linked worktree on an already provisioned filtered Git store. It fetched stock and implementation metadata with `--depth=2 --filter=blob:none --no-tags`, the historical trees with depth 1, and missing blobs by exact Git IDs. A pre-existing 7396dda57 tree and pair were reused. The following equivalent connected staging is for an authorized runner already at the clean stock target, with all stock files and Git blobs locally present. It fetches no other heads or public assets. Keep the independent trial histories; a clone of only the stock branch may lack them. Start with a clean environment and a process-group deadline approved for the runner.

```bash
set -euo pipefail
space() {
  local free
  free=$(df -B1 --output=avail . | tail -1)
  (( free >= (5 + $1) * 1073741824 ))
}
test "$(git rev-parse HEAD)" = fc1164091fe81c60d171cccecaf7be814e37b436
test "$(git rev-parse 'HEAD^{tree}')" = ed27f115904c118d0cd3e9efc32c6a6f084fde55
test ! -e references
test ! -L references
space 3
git fetch --no-write-fetch-head --no-tags --depth=1 --filter=blob:none origin \
  7bf853f8fa7086cc9665fe10c553217c461640dc \
  7396dda57a3dfc869c8a2149048277dad556570c \
  a523cca8ba4c20284e2ed9b0b15af14337408967 \
  173fd3f9a4c1c2cf0ebac7c58d7af83948ce5bc6 \
  aabb19bd0ebf4aecc3f510733bce727c4965e758 \
  5f2a92a9c62d12795f55d9f2d5600a96a05dd3ef \
  3596bfb5ec8e4540e8b4da964e24c5e69075ff0e \
  023fffa224f4b92a8fa4f8780f717ed4c2088a86 \
  a09de37706935bf84f875fe39db1acb01dfda758 \
  8739fea9679ddf7cab8d99bc18bfed069ec419d9 \
  ca90e5df406b3e84b5cfb1434a608ff5556b7289 \
  b7e730e81622afb33438990c35182f59eccf7740 \
  12462df04b42f1ed643d1d90c858ee2ed434d1f0 \
  28222294e887cb70ce65793dcc8899f4126b9f49
ids=$(git --no-lazy-fetch rev-parse 7bf853f8:tests/B16468/replay.py a523cca8:pipeline/mouth/built/bytes.json
  for pair in 7396dda57:film 7396dda57:rough a523cca8:film a523cca8:rough \
      173fd3f9:rough aabb19bd0:film 5f2a92a9:rough 3596bfb5:film 023fffa2:film a09de377:rough \
      8739fea96:film ca90e5df:rough b7e730e8:rough 12462df0:film 28222294:film; do
    git --no-lazy-fetch rev-parse --verify "${pair%:*}:public/assets/men/sal-head.${pair#*:}.glb" || exit 1
  done)
test "$(wc -l <<<"$ids")" -eq 17
space 3
git fetch --no-write-fetch-head --no-tags --filter=blob:none --stdin origin <<<"$ids"
```

Offline phase, on the same machine. No installer is needed on the measured image: Git 2.53.0, Python 3.14.8, NumPy 2.5.5, SciPy 1.18.1, Pillow 13.0.0, libjpeg-turbo 3.2.0, zlib 1.3.1 and zlib-ng 2.3.3. Matplotlib 3.11.2 was available. The preflight uses 5 GiB free plus 1 GiB projected headroom before the batch, each fitter and postprocessing.

```bash
export GIT_NO_LAZY_FETCH=1 GIT_ALLOW_PROTOCOL='' GIT_NO_REPLACE_OBJECTS=1
test "$(sha256sum "${PROOF:?absolute proof filename}" | cut -d' ' -f1)" = 20b4664a8725ffe712e0add3bd63e1cb9a52f889d2954aa5d9bb00db6d51cb8b
space 1
timeout -s KILL 720 python3 -I -B -u "$PROOF"
```

## Run accounting

Dec 21, 2026, MT. Two starts used; no timeout or retry. Start 1, staging, estimated 8 min / hard stop 16 min: 07:35:20–07:35:47, 16,086,933,504 bytes free initially, 16,075,137,024 before checkout and 14,909,702,144 before the safe copy. Start 2, complete proof, estimated 6 min / hard stop 12 min: 07:36:24–07:38:08, exit 0, 103.529 s measured within the script. Film fitter 82.567 s, rough 18.061 s. Free bytes before batch 14,831,575,040; before film 14,822,150,144; before rough 14,812,856,320; before downstream passes 14,809,481,216.

The worktree remained clean before and after the batch. Original inputs, newly fitted pairs and reports stayed under ignored out/work; postpasses were in memory. No binaries are included here. [start2.log](start2.log) SHA256 `57bb3d5374fadd5a9ed9c636c85b5ab41b87e405b8d45ba60d762925fa910e93`; the committed script was compared directly with the executed scratch script.
