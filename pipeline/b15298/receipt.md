# B15298 — U integration, viewer regressions only

One invocation at 20:01:40 MST, December 20, 2026. Exit 0, 3 files, 8/8 tests, 9.58 s. Exact B15296 U refs/heads/lead/join-b15296, commit e6b26b725ec65f1f303e1af50750f91687817a7a, tree 7c588a96d102e66feeffc865402de0ae9dc01804. Clean before and after. Available 12,581,652 KiB at start, existing verified whole reference copy under out/work/b15278. No changes or test selection beyond the three paths listed.

## Transfer IDs

U parents: 250b147f4a7a751e165fd33dd8f5fb3a5cd8a229 and f39c7d6666185786ae9228274fb198c0e7782629. Viewer product B15278 bd773dd9765a8de05230586a9145f3121480c344; hand continuity B15290 4cc21cdfec970a09f94d5e89185def77fc49789b. Original B15275 and B15282 blobs checked against 7394828f727e00c7c7a42211534e110ad49918e6; B15278 against e0281b797e029e0dbfa0667d684111b37bb50e80.

| Transfer | Unchanged test blob | Start including earlier work | Pass |
| --- | --- | --- | --- |
| B15275 Leave | c1a543e9fb41e2cf6122280c193cd0d82db55495 | 3 of 3, final | 3 |
| B15282 Seat | 292448868f1cb26206d3821e0579c3350586cd47 | 3 of 3, final | 2 |
| B15278 Help / grip / restart | 3c35720dde0a111e47b8bdeba83eb988b9fc5606 | 2 of 3 | 3 |

Viewer loss canceled Leave at tick 735 and Seat at 609. Fresh interactions fired at 911 and 786, respectively. Controls without loss fired at 735 and 609. With early withdrawal, Leave fired only on the later hold at 807. No B15288, B15290, B15293, other suites, builds or real-device checks here.

## Historical command and output

Do not repeat. Full [stdout and stderr](unit.log), 24,597 bytes, SHA-256 dece01ecbfef8fb6de027cc6ef58d6d8b166fd614be63028d4cf622c87732d3a, Git blob d83fdd220ecc52fc9ad9493b6c1a997b57ea0158.

~~~sh
set -o pipefail
VRPOKER_REFERENCE_COPY="$PWD/out/work/b15278" NO_COLOR=1 TZ=America/Boise timeout 170s node_modules/.bin/vitest run --project unit tests/B15275/viewer.test.ts tests/B15282/seat.test.ts tests/B15278/viewer-watch.test.ts --no-cache --reporter=verbose 2>&1 | tee out/work/b15298-unit.log | tail -15
~~~
