# B14824 independent controls — original evidence and type-only correction

The original house run passed 1/7 and the HOME regrab run passed 2/2. The first fixture pair failed typecheck. Only typecheck was repeated after the tuple correction; it passed. No product edits, Vitest repeats or private ancestry in this proof.

## Locked inputs

Start detached on private B14816 d5fe7e2f6a21610dec5d3b4ebc1711878df8294f (tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63). Before sparse checkout, archive that commit's references/approved subtree into a fresh external out directory, verify MANIFEST.sha256 (15/15), and check the 14 distinct PNG names from config/showcase.json there. Keep references/approved absent from the worktree. Fetch the test-only agent/house-expiry-b14824 history; the first fixture's parent is 802f114e207b3ee382032ad9355de4de2dd112cf.

The local-only commit recipe below records tree construction and original metadata, not instructions to repeat the simulations. Git used gc.auto=0 and maintenance.auto=false. Commit author and committer were Brandon Church <200545962+BrandonChurch93@users.noreply.github.com>. Each commit message had the subject given below, a blank line and the trailer Co-authored-by: Perplexity <noreply@perplexity.ai>.

1. Apply `git cherry-pick --no-commit 9402e2adaad1e8b75b7b6d17fd5cb3f31c1c2efa dd19e555eb1fe0111fbefe33c5b115aeec4ea8b9`. Only tests/house-expiry/night.test.ts (de30a18ebbc172bb0ae09e33a3740c6370428635) and regrab.test.ts (0c0a2b21a9e42266847a866a3d5e8d1e457fc3a7) added. Subject: `B14824: local-only house and regrab fixtures on locked B14816`. Author and committer time 2026-12-20T22:01:29+0000. Commit 1d9e1e434ddb0d62ea1eaf8afc8775c9f8477a4e, tree ec7f4466615b92e7e7905236cb9b48a05efe2962. Both JSON reports and run.log belong to this tree.
2. On that child apply `git cherry-pick --no-commit 749682b55f4d0441ef1f59bd597c72c19152e519`. Only regrab.test.ts line 25 changed from `[first,next]` to `([first,next] as const)`, blob d204d0ff49887af162cddd7312ddad43523eac12. Subject: `B14824: apply type-only tuple correction for isolated typecheck`. Author and committer time 2026-12-20T22:02:48+0000. Commit 1bc3e7c718d78a513704ec7bb333b9602cbffde3, tree 0e928d4591cb6e5062e65bdd78a08fd1d731bbe2. Only typecheck-corrected.log belongs to this tree.

## Commands recorded

Free space was 14 GiB before checkout and 13 GiB before each check. Install took 5.333 s. Original commands on the first tree:

```sh
o=/home/user/workspace/house14824-out/out
export VRPOKER_REFERENCE_COPY=$o/fresh
npm ci --ignore-scripts --no-audit --no-fund
time timeout 420s node_modules/.bin/vitest run --retry=0 --maxWorkers=1 --reporter=json --outputFile=$o/house.json tests/house-expiry/night.test.ts
time timeout 420s node_modules/.bin/vitest run --retry=0 --maxWorkers=1 --reporter=json --outputFile=$o/regrab.json tests/house-expiry/regrab.test.ts
time timeout 420s npm run typecheck
```

House exited 1 in 20.350 s. E held with no Tab passed. Seated no Tab failed right arm/drawn at 434; seated Tab+0 and Tab+6 failed right arm/drawn at 426 and 432, pre-grip at 427 and 433 respectively. E held Tab+0 failed pre-grip at 511. E held Tab+6 reported wrong initial target at 509, with pending, expiry, grip and firstOpen all −1; this does not establish a pending-grip expiry. Left with right fan failed left arm/drawn at 5318. Only E held Tab+6 lacked grip/open.

Regrab exited 0 in 10.843 s. Both directions: initial grip 320, release 586, sleep 596, HOME offset 0 mm, opposite grip 814. Original typecheck exited 1 in 8.419 s, TS7053 in regrab.test.ts at (57,15) and (88,12). On the corrected tree only `time timeout 420s npm run typecheck` ran, exit 0 in 8.517 s.

## Raw evidence SHA-256

```
9adac9c6a8b658ec0f713e2d40bb3b4310c0f9d9082798f63dd88dcbfcf5502f  house.json
28d32af54b3528da6c245b2853a35aeb39bc534d4b37c4b3aac1513d246493f6  regrab.json
dab3c156d6833268fb4f27b8802406c502c4988936a6c46b834cdd07f6f4fcc6  run.log
4bb79774efe707791ecb1004daaec7e704505486df34e64d6ff77361498185ce  typecheck-corrected.log
```
