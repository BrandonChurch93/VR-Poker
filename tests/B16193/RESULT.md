# B16193 — private X rollback reproduced

MEASURED Dec 21, 2026 MT. The clean detached X checkout b95e17eb6c27c5aad5ef266e36aea3328a3a64bd (tree 35f373b02d44c23b06462f0658eafa27a4b99d9d) produced exactly the [B15925 package](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/RESULT.md). No deployment or edit to the output. Only the receipt is committed.

| Single start | Mountain time | Elapsed, nearest second |
|---|---|---:|
| Sparse setup, external reference verification (15/15), prior input digest checks and root npm ci | 03:29:50–03:30:02 | 12 s |
| npm run typecheck and npm run build:play | 03:30:04–03:30:37 | 33 s |
| Inventory, member comparison, seal and rehash | 03:30:44–03:30:51 | 7 s |

All starts completed within their 90 s estimates, with more than 5 GiB free. The tree stayed clean.

- All 128 paths matched the [X inventory](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/site.tsv), including lobby metadata. Total 143,885,373 bytes. TSV SHA-256: 5ec3938f205e04aa96a52e15bc70fdbb1ae5cfb84a09012ce9d8fe2a4a31056f.
- The sorted path, LF, raw-bytes site digest was 0f20ad1ee48c12e7b8ec3303937485fad9af261b9dd0a5c7747bcc570b94027d.
- The private full archive matched the [B15925 seal](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/seal.json) at 119,915,151 bytes and SHA-256 b7b130e87ca5f811332b5bbc7c05d60cfec91f95cf19df6bd0a2779e06a7b012. The ordered member list and all decompressed contents matched the folder. See comparison.json, pin.json and seal.json.
