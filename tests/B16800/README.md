# B16800 · Joined hand-end return, audio and room verification

MEASURED on de8a1651407949dfd644b549e326d9aca84a5f50, tree cca127111e7e7ed1a12f30816662293affe3fa15. Parents in order: 0fccac00ec4e171909edb92ce905c5602b2c88be and 834830a61d5cc1ff2a87775168ff54abfb959216. Each check was bracketed by matching HEAD and index trees and empty git status --porcelain -uall. All logs went outside the tree until verification ended.

## Starts · 2026-12-21 UTC

- J1 STATED by lead: previous sandbox completed clone and parent/reference checks but lacked disk headroom. No replacement start. Only J2 and J3 ran here.
- J2 ENDED 17:28:43–17:29:23, estimate/limit 180/360 s. Reused B16796's sparse Linux x86_64 workspace (4 CPUs, 8343830528 bytes RAM, Node 20.20.2, npm 10.8.2). Fetched lead/join-b16799 with depth 2 and blob filtering. New branch fast-forwarded from parent one. Dependency inputs, reference helpers, Vite config and room test unchanged; npm ls --depth=0 succeeded against existing lockfile install. Stock prepareReferences verified 15 hashes and 14 configured names using the detached out/work copy, tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. No masters checked out. Strict TypeScript and Vitest both exited 0. All 107 tests in 11 files passed, including 29 release cases, eight wake and 15 lead cases. The release trace shows cancellation at tick 2781 and one visible bought.1 at tick 5824 with 48 singles asleep. That is a model count, not a pixel or occlusion measurement.
- J3 ENDED 17:29:29–17:33:09, 300/600 s. Original browser project, WebGL2, sequential stock 180/360 s tier deadlines. Room test blob 2fb2084325d3d290102f5b715d45ab35b1020eef. Exit 0, 2/2 passed. Rough compiled/linked 142/71, wall RGB [117,84,60]; film 216/108, [116,83,59]. Both had six slots and one developed photo drawn, zero shader, console shader and GL errors. Build emitted a deprecation warning. Over 17 billion bytes free at all recorded checkpoints.

## Commands

```bash
git -c gc.auto=0 -c maintenance.auto=false fetch --no-tags --depth 2 --filter=blob:none origin lead/join-b16799
node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16785 tests/B16653 tests/B16613 tests/B16629 tests/B16644 tests/cutter-return tests/shop.kept.test.ts tests/B16788 tests/B16784 --maxWorkers=2 --reporter=verbose --no-color
node_modules/.bin/vitest run tests/room.shaders.test.ts --reporter=verbose --no-color
```

## Sanitized logs · SHA-256

Local root and remote URL replaced, terminal colors and trailing spaces removed.

```
abeb594fce4a7f99a23b0799bacedc55091a5534e15c22540485aace6676d47f  j2.log
3d180d289433aeab7b3de765e940f46ae832a4480d5ed8db473f9fdda9a289fd  j3.log
```
