# A TRIAL, not a bound pair (lead's B1584 (2)): nothing lands from this branch

`vince-head.film.glb` and `vince-head.rough.glb` here are the pair of 57d1c55d (the files in the tree of cbb69f1f: film sha256 09ce94e7..., rough 7f4bc93d...)
with the hair's builder's hairline patch bound by his own binder:

- tools, on agent/head-donnie-hair d04c8b16e571d7928472ad702e3e80d4bcbe9137: `pipeline/look/bench/donnie_hair/tools/hairline_island.py` (the patch: the streaked rows of the
  hair's front wall on pieces of the picture of their own, colour and facing read from Brandon's file, hair rows from his hair only) and
  `pipeline/look/bench/donnie_hair/tools/hairline_bind.py` (the five steps).
- records: `pipeline/look/bench/donnie_hair/ears_tripo/proofs/vince.r21.hairline_island_baked.<tier>.json`, `vince.r21.hairline_bind.<tier>.json` on that branch.
- film: 27,670 -> 27,809 points, 50,600 triangles, 9,756,696 -> 9,764,548 B, sha256 2abe48141304b970b0e1bd302f909baceb45d30b3e3bbe021569388048cd3dad.
- rough: 7,298 -> 7,420 points, 12,646 triangles, 3,454,320 -> 3,494,796 B, sha256 7564d431474041e6ebde2a8836e116aa16baa0046beb9f7f87609ee596a05384.
- `VINCE_HEAD_DIR=pipeline/heads/vince/tripo/built npx vitest run tests/faces.head.vince.test.ts`: 11 pass (MEASURED 9:13 AM MT, Dec 6).
- `fit_head.py` does not make these files: a build from this tree gives the pair without the patch.
