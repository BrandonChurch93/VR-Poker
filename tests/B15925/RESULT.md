# B15925 — locked X stock play package

PASS for local packaging only. The detached source stayed clean before and after all checks, with no in-tree evidence changes. No deployment, runtime or shader result is claimed.

- Source: b95e17eb6c27c5aad5ef266e36aea3328a3a64bd, tree 35f373b02d44c23b06462f0658eafa27a4b99d9d.
- BN baseline: d8a7906215f926f64056f2ef6f153a3d72aac60a, inventory SHA-256 3b0b5532f1991297f3d98b0933150103227f47daae4162bc659520cd8032068a.
- Sparse stock checkout; matching dependency manifests (inputs.sha256); VRPOKER_REFERENCE_COPY set to an external copy, verified against MANIFEST.sha256 (digest 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83). At least 5 GiB free at each gate.

## Single pass

Elapsed wall seconds include adjacent guard overhead. Total acquisition through final clean status: 73.330 s, including stage transitions.

| Stage | Exit | Seconds |
|---|---:|---:|
| Acquire and verify inputs | 0 | 23.572 |
| npm run typecheck | 0 | 10.472 |
| npm run build:play | 0 | 23.511 |
| Site inventory and audio comparison | 0 | 1.567 |
| Static entry and content checks | 0 | 0.772 |
| Seal and compare archive members | 0 | 7.501 |
| Rehash and final status | 0 | 0.786 |

## Identity

The 128 regular files total 143,885,373 bytes. site.tsv lists sorted relative paths, decimal lengths and SHA-256 values, tab-separated with LF endings. The site hash feeds each path, LF, then raw file bytes to SHA-256 in that order.

- site.tsv: 5ec3938f205e04aa96a52e15bc70fdbb1ae5cfb84a09012ce9d8fe2a4a31056f
- Site: 0f20ad1ee48c12e7b8ec3303937485fad9af261b9dd0a5c7747bcc570b94027d
- index.html: 4c3fe2a823b797ed58596c0b7a30f8cf1e8c346d327d047deaebbd8cd7bd5400
- X entry assets/index-SWD_l_Tv.js: 1,036,836 bytes, 057375d0a52b176738efe1d205c8f006997f39d4216be8029d7d9ed04f1f2e02
- BN entry assets/index-Bsojwj3K.js: 1,031,443 bytes, 410eea83d55090b35df0f978c05565ef924014f48416395be211a02923217e0c

entry.tsv covers HTML and its direct targets. delta.tsv compares X against BN: 97 identical paths, 27 unique to each and four modified in place (index.html, lobby-still.json, packs/manifest.json and sw.js). static.json records the bounded text checks and binary equality; this is not a live network test.

The public tree is unchanged at 9b3d275849ff1fefce3391349e7805eee86095b0. Each of 3,162 packed audio members matched both unpacked checkout bytes and its Git blob ID. audio.json records the member inventory digest, unchanged packs and the separately verified player manifest transformation. Only the commit field changed in the pack manifest.

pin.json records the pre-seal identity. seal.json records the two private archives: full and 31 changed or added paths only. Each ordered list and each unpacked member matched its site counterpart. The delta is not a standalone site. post.json records the matching site rehash, pin digest, build metadata hashes and successful archive rehashes.
