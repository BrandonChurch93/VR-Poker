# B15040 · D desktop guest

MEASURED 20 December 2026 MT. Local player build and stock desktop visitor PASS on df7cd43343ac660a526380394ec247e0c1c9a1b0 (tree ac53c98b5351fca394098a4934f3709a4f5bcaf0). Clean sparse test checkout, separate evidence worktree. No deployment, production, headset or frame-rate claim.

## Build

- Job 47101: fresh npm ci --no-audit --no-fund, 17:55:30–17:55:36. Stock bootstrap checked a separate out/work copy against 16 object IDs, 15 manifest entries, 14 configured keys. See receipt.json.
- Job 89136: npm run build:play 17:55:38–17:56:04. Stock build clock 23.5 s; 126 files, 143,820,915 bytes of 400 MB. Largest file 8,276,780 bytes of 10 MB; initial page and code 7,406,322 bytes of 25 MB (not subsequent loading). Audio audit 3,162 files. See build.json, build.log and dist.stamp.json.
- Job 77139: stock serveDirs, only out/work/play/site on 127.0.0.1, closed after the run. siteHash from tools/lib/frozen.mjs before and after was d622bf8151eb5fe13abd11a0e62cea59b5bdc17d7d51f454e1a4193a67838d12. In sorted relative path order, it adds each path with newline then the raw file bytes to one SHA256. site.sha256 separately lists all 126 members, checked after play.

## Visit

Job 39833 ran once, 17:56:10–18:08:18 (728 s wall, software rendering with screenshots). Command: `node tools/visitor.mjs --address http://127.0.0.1:41351/ --seed 1987 --every 240 --out ../g40/visit`. HTTP 200, exit 0, five on-picture pointer downs, no move shortcuts, no page errors or console entries. All three men built, no fallback or flagged item. Register still reports 23 stand-ins. See visitor.json, visitor.log and the before/after states.

| Tick | Observation |
| ---: | --- |
| 12 | Seated; first view in 9.9 s, seated in 22.9 s |
| 3931 | One stack for ante |
| 4829 | Knock to check |
| 5664 | Keep five with free-hand knock |
| 7238 | Two stacks for call |
| 8171 | Turn and show |
| 9581 | Hand 2 ante, Donnie pending, pot empty |
| 9763 | W then H opened watch help |
| 10525 | Held L; after farewell the night ended, Sit down visible again |

Vince won the 12-stack pot with tens over nines, fives and seven high. Each seat began with $200. Vince's balance reached $290 and the other three reached $170 each, $800 total unchanged.

## Full frames

All eight reviewed JPEGs were encoded at quality 95 from whole 1280×720 visitor PNGs. No resizing, cropping or retouching. first shows loading at 100% before the enabled-button read; seated shows the opening line. The visitor's periodic p00012, p00017 and p00020 became draw, show and winner respectively. They show Sal taking three, the player's raised fan, then the face-up layout and “Vince takes it.” These indices are not exact tick stamps. end shows the cleared pot, help the readable watch, and left the farewell and focused button. The stock clip was not used as the image source. The build's lobby image is its own preset at seed 2, not the visit.

opening.sha256, action.sha256 and finish.sha256 identify original PNGs. files.tsv records Git blob ID and SHA256 for each evidence file except itself.
