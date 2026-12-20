# VR Poker · B14775 · whole-night verification

December 20, 2026, Mountain Time. This is a Node simulation of the game, not a browser, sound playback or headset assessment. No game changes, generated audio or renders. Only the output and checks belong to this evidence branch.

## Inputs

- Evidence base: origin/lead/gameplay-096ef406 at ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. Private run: detached B14767 at 802f114e207b3ee382032ad9355de4de2dd112cf, tree b8b7c1f291d4efbf9c901b0ff5a01db9542f629b. Local bundle verified by git bundle verify; SHA-256 68e9860b42081c27d40607ec921d17d7ca9ee5c166320aba68a9fbf4c1136016. No private history on evidence branch.
- External reference copy: git archive HEAD:references/approved | tar -x -C ../out/refs on base; sha256sum -c MANIFEST.sha256 in that copy verified all 15 files including the contact sheet. Configured 14 distinct pictures present; prepareReferences() verified external copy against both checkouts. VRPOKER_REFERENCE_COPY set to absolute path of ../out/refs.
- Node v20.20.2, npm 10.8.2, npm ci --no-fund --no-audit. Sparse runtime, tests, tools and public/audio/manifest.json from the exact private commit, no gate-run history. Clean git status --porcelain before runs. Disk free 17 GiB.

SHA-256 from the private checkout:

```
0ac9eb0ac7d665827e7a0b187114b5c8e75e4097651a3bb68556bafffc9d1295  tests/night-deck-strict/proof.ts
99abeb76d064bed0e02bf39bab3a7baf5f95197d1f071a364aff3fff81159125  tests/night-deck-strict/deck.ts
aed2f302735cae67ad1be0d08eaa022b0d602dfa5f798b26ff7759a768dc3f74  tools/lib/gate-night.ts
60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a  public/audio/manifest.json
fe651bbca4e64fca10b9e987404aa0828462fbcb56b014b051948b853e31d555  src/sound/testing/listread.ts
```

## Launch record

14:13:24, strict attempt 1: exit 1 before any game step, ERR_MODULE_NOT_FOUND pipeline/blender/sal/sal.json imported by src/faces/rest.ts. Added tracked pipeline/blender/sal/sal.json, pipeline/heads/vince/presets.json and pipeline/blender/*/body.json to the sparse checkout. No edits. Setup-only issues: git sparse-checkout add inherits non-cone mode rather than accepting --no-cone; the optional cgroup v2 stats files were absent.

14:13:34, strict attempt 2; 14:13:43, stock gate attempt 1 on another CPU. No package script named nights. Commands from the clean private root (wall-time guards only):

```sh
timeout 52m ./node_modules/.bin/tsx tests/night-deck-strict/proof.ts
timeout 40m bash -ec 'for m in capture autopilot; do date -Is; ./node_modules/.bin/tsx tools/lib/gate-night.ts --mode "$m" --seeds 1987,1988,1989 --timed list --out "../out/$m.json"; done'
```

Both printed: THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

Checkpoint only. The strict proof requires its terminal passed: 6 record. Stock gate compares final event fields and numbers of happenings, not full event traces.
