# B7631 — World Light Builder Pre-Launch Paper (Pushed BEFORE Launch)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Run script**: `scratch/world_light_b7623/run_b7623.mjs` — **0 lines changed** from `da4e4c6d45926ca79e7fdce695b89df8bd1febf8`.
- **Guard check** (MEASURED): All hashes, counts, and names in B7631 match `da4e4c6d45` and `728d5ed731`.
- **How the 14 approved pictures were copied into `/dev/shm/b7623_tree/references/approved/`**: Plain read-only `cp` from `/home/user/workspace/VR-Poker/references/approved/` because `/dev/shm/work_bfa3d3fa` is a `--filter=blob:none` clone whose local object store does not hold those 14 blobs; zero symlinks, zero moves, zero writes inside `/home/user/workspace/VR-Poker/references/approved/` (`git status --short references/approved` empty and `MANIFEST 15 OK` verified before launch). Every copied file's git blob hash was verified equal to `07307998`'s (`hashDiffs=0`).

## (a) & (b) `vite.config.ts` (`virtual:vr-poker-facts` -> `tools/lib/facts.mjs`) and `assertConfig` (`src/core/validate.ts`) Audit

Directories read by `pageFacts()` (`tools/lib/facts.mjs:11-14, 38-44`) and checked by `assertConfig(config, { files: facts.files, look: lookFile })` (`src/main.ts:59`, `src/core/validate.ts:163-173`):
- `references/approved/` (14 PNGs listed in `config/showcase.json` `keys.*.file`)
- `config/` (`config/showcase.json`, `config/look.json`)
- `script/` (`script/review_set.json`)
- `node_modules/@iwsdk/core/` (`package.json`)

Read-only verifier script pushed alongside this paper: `scratch/world_light_b7623/check_facts_b7631.mjs` (no Vite, no browser). Exact print (MEASURED):

```
PAGE_FACTS files_count=16 configSha256=0f38b8059782 lookSha256=e592d9238f78 sdk=1.1.0
  [keys.P1.file] references/approved/VR Poker - R4 P1 - 2400x1792.png | exists=true inFacts=true | blob=e7b423b31219df75d06b03fab418c80c53f2c996 == e7b423b31219df75d06b03fab418c80c53f2c996 (MATCH)
  [keys.P2.file] references/approved/VR Poker - R4 P2 - 2400x1792.png | exists=true inFacts=true | blob=c64a953b56ad3b485c08dcd42517079532433a5d == c64a953b56ad3b485c08dcd42517079532433a5d (MATCH)
  [keys.P3.file] references/approved/VR Poker - R4 P3 - 2400x1792.png | exists=true inFacts=true | blob=0bdc611a47dafdafdf47d6f3c364a5954e28348f == 0bdc611a47dafdafdf47d6f3c364a5954e28348f (MATCH)
  [keys.F1.file] references/approved/VR Poker - R4 F1 - 2400x1792.png | exists=true inFacts=true | blob=9b28dd943615a2b3162da06bc7b0bec37eb8166b == 9b28dd943615a2b3162da06bc7b0bec37eb8166b (MATCH)
  [keys.F2.file] references/approved/VR Poker - R4 F2 - 2400x1792.png | exists=true inFacts=true | blob=33ec8bc186ee179f71c68d0fd639281b628a777c == 33ec8bc186ee179f71c68d0fd639281b628a777c (MATCH)
  [keys.F3.file] references/approved/VR Poker - R4 F3 - 2400x1792.png | exists=true inFacts=true | blob=6876e24c8ce6127e5a2b8ada02d04c2274cfd99c == 6876e24c8ce6127e5a2b8ada02d04c2274cfd99c (MATCH)
  [keys.L.file] references/approved/VR Poker - R4 L - 2400x1792.png | exists=true inFacts=true | blob=fb701d47b6e13f94bd5d0e22595ee39f07f23b99 == fb701d47b6e13f94bd5d0e22595ee39f07f23b99 (MATCH)
  [keys.V1.file] references/approved/VR Poker - R4 V1 - 2720x1530.png | exists=true inFacts=true | blob=126f5732bfc3f0aa532ede4275efc34a10e1dfc3 == 126f5732bfc3f0aa532ede4275efc34a10e1dfc3 (MATCH)
  [keys.V2.file] references/approved/VR Poker - R4 V2 - 2720x1530.png | exists=true inFacts=true | blob=42baffdcfc26713ca234a790675fa72a3fd33a4b == 42baffdcfc26713ca234a790675fa72a3fd33a4b (MATCH)
  [keys.V3.file] references/approved/VR Poker - R4 V3 - 2720x1530.png | exists=true inFacts=true | blob=8b842b08f2a38969e8472d156e57cdf5c5116723 == 8b842b08f2a38969e8472d156e57cdf5c5116723 (MATCH)
  [keys.T.file] references/approved/VR Poker - R4 T - 2720x1530.png | exists=true inFacts=true | blob=9179d5f05563c0f34921e150d4e07781a302e250 == 9179d5f05563c0f34921e150d4e07781a302e250 (MATCH)
  [keys.H3.file] references/approved/VR Poker - R5 H3 - 2752x1536.png | exists=true inFacts=true | blob=9dccb4bb6b0906bae9c400be60b3cd29113d0317 == 9dccb4bb6b0906bae9c400be60b3cd29113d0317 (MATCH)
  [keys.H4.file] references/approved/VR Poker - R5 H4 - 2752x1536.png | exists=true inFacts=true | blob=461b55e7a9904764baef7f83c92dde0309262d19 == 461b55e7a9904764baef7f83c92dde0309262d19 (MATCH)
  [keys.H5.file] references/approved/VR Poker - R5 H5 - 2720x1530.png | exists=true inFacts=true | blob=837c26b41487b6d7873b47921ef591d7ff6611f7 == 837c26b41487b6d7873b47921ef591d7ff6611f7 (MATCH)
  [look.file] config/look.json | exists=true inFacts=true | blob=15a5ac9440b2c54cb020ee9eef2e06e6a6486257 == 15a5ac9440b2c54cb020ee9eef2e06e6a6486257 (MATCH)
  [talk.reviewSet] script/review_set.json | exists=true inFacts=true | blob=e130ca9aab57383f1da3c69a836cb8f2cf1fd4fc == e130ca9aab57383f1da3c69a836cb8f2cf1fd4fc (MATCH)
  [config.showcase] config/showcase.json | exists=true inFacts=true | blob=2874227e87f3c4f38f30f1cf0960358db2bd0cd6 == 2874227e87f3c4f38f30f1cf0960358db2bd0cd6 (MATCH)
  [sdk.package] node_modules/@iwsdk/core/package.json | exists=true inFacts=true | blob=n/a(node_modules)
CHECK_SUMMARY total=18 missing=0 hashDiffs=0
```

## (c) Script Lines Changed from `da4e4c6d45`
- **None** (0 lines changed in `scratch/world_light_b7623/run_b7623.mjs`).

## (d) Pre-Launch Resources (MEASURED)
- `pgrep`: `0`
- Available memory: `5,969 MB` (`>= 1,800 MB`)
- Disk free: `/` `1,869 MB` (`>= 1,000 MB`), `/dev/shm` `2,800 MB`
- `references/approved` hygiene: `git status --short references/approved` empty, `MANIFEST 15 OK`.

## (e) Seconds Forecast Anew
- **Low**: `95 s`, **High**: `150 s` (`<= 160 s`, so **`timeout 188`** = `1.25 * 150 s`). Box and L/R forecasts unchanged from `PAPER_b7623_prelaunch_world_light.md` (`1348288f29`).
