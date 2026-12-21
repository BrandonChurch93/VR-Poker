# B17022 — credit reconciliation at fec3d08d4

25,526 credits spent; 4,281 not kept, including 113 held. All 859 ledger calls are closed, including T3 (859, 11 charged rather than 12 planned); 858 have positive charges and row 4 costs zero. The difference to the 26,400 cap is 874, not authorization. B16974 already includes T3. No missing rows or changed classifications were found against that snapshot.

## Stock only

| Group | Calls / credits | Contributed / credits | Paid not kept / credits | Of those, held / credits |
|---|---:|---:|---:|---:|
| Sound | 344 / 8,531 | 300 / 6,768 | 44 / 1,763 | 3 / 33 |
| Voice | 515 / 16,995 | 424 / 14,477 | 90 / 2,518 | 13 / 80 |
| Total | 859 / 25,526 | 724 / 21,245 | 134 / 4,281 | 16 / 113 |

Contribution means at least one piece in the tracked manifest, not listening, runtime use or approval. The 724 calls cover 556 ledger IDs: 97 IDs have multiple contributing takes (265 calls / 4,181 credits), so discarding all but one take per ID would be wrong. Conversely 78 calls yield multiple outputs; charge each once. The two formats carry the same 305 sound pieces across 132 items, 635 voice cuts and five supplied music pieces. Only 940 stems trace to these purchases.

Outside holds, 118 paid calls / 4,168 credits comprise 96 negative checks / 3,368, 20 superseded passing alternatives / 767, excluded F1.17 (#840) / 5 and no-file glass.smash (#45) / 28. Of the negative checks, 87 / 2,804 share an ID with stock. The older whole tape failures (#323, #336; 66 combined) remain unkept. F1.41 #847 (6) failed; only replacement #856 (7) is held.

## Counterfactual additions, not adopted

| Add to stock | Contributing calls / credits | Not kept / credits | Still held / credits |
|---|---:|---:|---:|
| T1–T3 (#857–859) | 727 / 21,278 | 131 / 4,248 | 13 / 80 |
| F1.10 (#854) | 725 / 21,251 | 133 / 4,275 | 15 / 107 |
| F1.43 (#843) | 725 / 21,253 | 133 / 4,273 | 15 / 105 |
| Both voices | 726 / 21,259 | 132 / 4,267 | 14 / 99 |
| Cassette and both voices | 729 / 21,292 | 129 / 4,234 | 11 / 66 |

Only already-paid rows move between categories. The report also gives each voice with cassette; no scenario changes expenditure or assumes replacement of another cut.

## Reproduce offline

Run from the repository root with the pinned objects locally available and this branch's unchanged pipeline modules. The audit disables Git lazy downloads, reads public assets and tracked metadata, and checks source names in tree listings without opening source recordings. It validates all running totals, the ordered pipeline notKept list, B16967 held take mappings, T1–T3 record entries, and public file identities, sizes and manifest hash prefixes. This does not validate private audio or provider balances.

```sh
set -o pipefail
node tests/B17022/audit.mjs | cmp - tests/B17022/report.json
node tests/B17022/audit.mjs --rows | sha256sum
# Optional with B16974 commit 531127fc4 present: direct CSV, report and tree checks
node tests/B17022/audit.mjs --prior | cmp - tests/B17022/report.json
```

The reconstructed CSV must match rowsSHA256 in report.json even without the prior commit. It is not duplicated here.
