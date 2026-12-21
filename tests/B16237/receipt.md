# B16237 — regenerate the two sound inventories

The catalog branch adds only the two stock-generated reports in commit 3c16802f3796c57e62b0d9f06661f2b196bbc1b9 (tree 3bdb4569612529ac0e55d29daf9ca40397ab4f9b), directly on 4ebedb02d65bfd0834d57cccb9c1c0ee0ca28d04 (tree f90570a81b84e3ab0ef93dc16ca67c8e10524ba5). This is independent inventory maintenance, not a rerun or revision of B16232.

Manual review of the 11 replaced lines found the additional catch.palm hook at src/shop/system.ts:1458 in src/sound/PLAYED.md:111 and src/sound/PLAYED-SHOP-MUSIC.md:87. This handler checks the accepted cash piece, owner, tick and held position. Other changes are four-line shifts of shop system citations. Counts did not change: 89 game rows played; 48 of 49 shop/music rows played, with tape.load still marked PLAYED BY THE CODE, NO FILE.

## Three starts on Dec 21 2026 UTC

Each command checked 15 external reference hashes, package and lock identities, and at least 5 GiB free. Logs contain combined output with terminal formatting. The generation and verification logs show the parent HEAD and the identical hashes of the uncommitted output files before publication.

| UTC | Work | Estimate / cap (s) | Actual (s) | Free bytes before commands |
| --- | --- | --- | --- | --- |
| 10:53:05 | Exact sparse checkout | 75 / 150 | 1.604 | 17312817152 |
| 10:53:09 | npm run sound:played, then with --shop-music | 45 / 90 | 4.609 | 17312473088, 17312481280 |
| 10:53:20 | Both --check commands, then both complete inventory test files | 120 / 240 | 13.820 | 17312481280, 17312477184, 17312464896 |

Both checks passed. The stock livesound.played and livesound.playedshop tests passed 28/28. No code, test, script, asset or hand-authored inventory edits.

## SHA-256

    5a7c14744558950c3c7cd6cb3545ef502d1f05e62cf0e22c673b249dc79ef63d  src/sound/PLAYED.md
    145418d5d683f45123f0ae18e48a9a7e2efb78a2cff1b24dd35a1adaf41ef9c1  src/sound/PLAYED-SHOP-MUSIC.md
    6641d8f34413f90404c0254af2c3bdc8f44542a3317e0b29f641ae04ce3aab9f  tests/B16237/b16237-setup.log
    8f1fbd062ce98f60ed71acf6338d35565b5eb9143ef6c485c4e4fc3c4d797675  tests/B16237/b16237-generate.log
    a500ae4f5a630119b6525e1a7c913f197bcc788278b0e280374cfd3edb9cc992  tests/B16237/b16237-verify.log
