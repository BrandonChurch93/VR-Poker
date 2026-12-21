# B16244 — Joined sound verification

Verified lead/join-b16243 at 7b08cf0143d63c1616388ca70a2c566a25a15517, tree f7b4fa73ca9354a9cd29448bd9195dd25f34f0be, direct parent 28c8f077106f8551c58dfe5393d882bbdcfe0182. The stock typecheck passed. One serial run passed all 41 tests in all five requested files on a clean checkout.

| Start | Estimate / cap (s) | Wall (s) | Free bytes | Exit |
|---|---:|---:|---:|---:|
| [Exact setup and equivalence](prep.log) | 75 / 150 | 3.708 | 14,545,182,720 | 0 |
| [npm run typecheck](types.log) | 35 / 70 | 11.830 | 14,544,523,264 | 0 |
| [Vitest, one worker](tests.log) | 130 / 260 | 27.068 | 14,275,960,832 | 0 |

- B16231 flame: 4/4. Local timing, specific source, handoff, release fade and unchanged stationary controls.
- B16232 cash catch: 5/5. Stack and roll to Vince, roll to Sal and Donnie, and a miss.
- B16235 ears: 4/4. Listener rotation, moving held source, projection, and unchanged fallback cases.
- Both unchanged catalogs in the same run: livesound.played 17/17 and livesound.playedshop 11/11. No catalog was regenerated.

Setup confirmed exact filenames against the revision and tracked index, identical package and lock inputs, an external manifest matching blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 passing hashes. The setup log includes test and catalog SHA-256 digests. Numbered kit files were included for the catalog reader. Three starts, no repeats. Logs omit terminal styling and replace the checkout path. No product changes, rendering, listening, hardware session or publication.
