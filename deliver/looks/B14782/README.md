# B14782 · Independent local guest and package check

Both mandatory shader tests, the clean play build, 14 of 14 strict local host checks and the unmodified visitor passed. The requested B14767 byte comparison did not match: B14780 reached the next ante at tick 9577, not 9562. The B14780 post-hand file matches B14757 at tick 9577 byte for byte. The two earlier visitors and this one agree on the actions, hands, balances, end reason and return flow.

## Clean package

The detached source was e3d4a7570ba19a99133d120d137a8199e99e67ba, tree 25377e799c875c945910363373b8f444bb4f95b2. The evidence branch starts separately from 802f114e207b3ee382032ad9355de4de2dd112cf. The bundle verified against its prerequisites. The external reference copy matched all 15 manifest entries and the 14 configured picture names. No changes to source, tests, timings or the visitor. No publication or live-site request.

After npm ci, the stock room shader test compiled and linked both tiers with no shader, console shader or GL errors. See room-shaders.json for counts, wall samples, developed prints, test SHA and the nonfatal build-tool warning. The clean npm run build:play output contained 128 files, 143,803,810 bytes. The stock siteHash (SHA-256 of each sorted relative path, newline and file body) was 750f6edb366e20696e039531dc3dae942fe659d89ab404cd7797656dc78f728d. The strict host check used that package without rebuilding it. The first load was 7,391,819 bytes; 70,453,971 bytes had been requested by readiness. Local permission is not a headset test.

## Stock visitor

The unmodified command was `node tools/visitor.mjs --address 'http://127.0.0.1:33875/?w=800&h=450' --seed 1987 --again --storage-refused --every 0 --out out/work/B14782/guest`. The port was allocated locally by serveDirs for out/work/play/site. The viewport was 1280 × 720. The four JPEGs are full-frame 800 × 450 reductions of the stock seated, end, help and again PNGs. The two state files and visitor.json are the original output bytes.

The guest physically moved an ante, checked, kept all five, called with two stacks and showed. All five pointer presses were on the canvas. No direct poker shortcut was pressed. Vince's tens beat Sal's nines, Donnie's fives and the guest's seven high for $120. At hand 2 the pot was empty. Donnie, guest, Vince and Sal held $170, $170, $290 and $170 respectively, totaling the original $800. The page reported zero errors and the loopback server reported no missing files. The drawing register still reported 23 stand-ins, no fallback and zero flagged; this is not an art approval.

## Timing differences retained

The reference files came from 0b805fc42fcbc7a1658e94d83ff3cf45160a070c under deliver/looks/B14759, with B14767 in the B14767 subfolder. The B14757 visitor recorded a starting tick of 4, though its separate before-state file reads 8. The following are ticks as recorded, not aligned or resampled.

| Observation | B14757 | B14767 | B14780 |
| --- | ---: | ---: | ---: |
| Before-state file | 8 | 8 | 12 |
| Ante | 3927 | 3922 | 3927 |
| Check | 4825 | 4820 | 4825 |
| Keep five | 5660 | 5655 | 5660 |
| Call | 7234 | 7229 | 7234 |
| Show | 8167 | 8162 | 8167 |
| Next ante | 9577 | 9562 | 9577 |
| Help open | 9759 | 9744 | 9759 |
| Left, unseated | 10521 | 10506 | 10521 |
| Same-page wait | 13 | 4 | 6 |
| Reload wait | 240 | 243 | 240 |

B14780's five pointer downs and five action notes were each five ticks later than B14767's; the next-ante observation, help and exit were 15 ticks later. No cause is assigned. The actual after-state SHA-256 is 4783d21b577adeef3f1374997f4bb0a79a9aa3f32348ad7e8bac8df5046b1c0e, versus B14767's cd913061fe4c02bf6582827dc40341fa52d36328380e77d772ce3c61cc25677d. See comparison.json for exact hashes and comparison scope.

All three runs opened help, left with the watch, completed a 540-tick farewell, and displayed Sit down again. Under refused storage there were zero writes, no saved value and no faults. The same page seated night 2 with Donnie's E3.04 at tick 13. Reload seated night 1 with Sal's E1.02 at tick 252. The waits differed as shown, not the first lines or their game ticks.
