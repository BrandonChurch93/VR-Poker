# B15994 · L clean standard build and strict local hostcheck

14/14 passed, no warning rows, cleanBuild true, stock exit 0. Detached [L 523e2e362b92d322c562bceb0fb756d1af6750e0](https://github.com/BrandonChurch93/VR-Poker/commit/523e2e362b92d322c562bceb0fb756d1af6750e0), tree cb266575090286439eaa57deafca68a98a8518e5, lead/join-b15996. Empty git status --porcelain before and after; evidence committed separately. No deployment, live address, public embed or headset hardware test.

    npm run hostcheck -- --strict

One invocation, running the package build body (node tools/build.mjs) once, including its stock rough opening still. No play, embedded or skip-build flags. No old dist, stamp, build or hostcheck records or Vite caches existed; the stock deletion message is unconditional. [Console](./console.txt) retains the chunk-size warning tail; the host tool buffers the build log. [Host record](./hostcheck.json) has the explicit VRPOKER_AGENT=joined_shader_operator. NO_COLOR=1.

## Results and comparison with K

[Standard build](./build.json): 20.117 s, no failures, 3,917 files, 285,555,147 bytes, largest 9,989,532 (vince-head.film.glb). [Stamp](./dist.stamp.json) matches full L and index hash, empty changes. Button 4 files / 6,904,519 bytes in 0.676 s. Ready 55 files / 74,043,288 bytes in 9.037 s. No missing files or outside calls. Local top page allowed xr-spatial-tracking. Both sound sets, 3,162 named files, 5/5 music credits.

Unlike [K](https://github.com/BrandonChurch93/VR-Poker/blob/ab6336610397496b6d480be0a468b09207b74dba/tests/B15985/README.md), where only 13 lines had full runtime inputs and the tracked policy file was inspected separately, L has all 14. The final stock row reads “vercel.json sets no Permissions-Policy header” with the actual [tracked file](https://github.com/BrandonChurch93/VR-Poker/blob/523e2e362b92d322c562bceb0fb756d1af6750e0/vercel.json) present. File count and largest unchanged; total, button and ready each +798 bytes. Different candidates and individual timings, not a performance study.

## Isolation and preflight

Dec 21 2026 MT 01:51:50.157324–01:52:28.874324, wall 38.717 s, 60 s estimate, 120 s dedicated group SIGKILL deadline. Verified PGID 28841 gone normally before subsequent work. Four CPUs, 7,513,939,968 bytes memory available. Disk free 8,854,269,952 → 8,560,480,256 bytes; floor 5,368,709,120. Node 20.20.2, npm 10.8.2. Independent permission-preserving checksum-verified dependency copy without .vite*, all nine pins match declarations and lock. Independent copy of 16 Git blobs from reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 16 object IDs and 15 manifest SHA256 verified. VRPOKER_REFERENCE_COPY points only to out/work/B15994; no original reference checkout.

Shallow sparse worktree. Compared all 7,500 materialized tracked files to Git objects, including all 13 top-level files below. Full config, kit, parts, public, script, scripts, sound, src and tools. K to L changes only src/scenes/table/{index,stack-lift,things}.ts and src/sound/index.ts. New imports things and room/solids present. Checked look, review_set, lines, sounds, parts and music inputs. A preflight file probe found no src/hands/grips.json; it is optional in tools/lib/facts.mjs and not tracked at L. This was not a build attempt.

The only sparse omissions were 11,725 pipeline files (included body.json for Donnie, Sal and Vince, Sal sal.json and Vince presets.json), 3,644 audio source files (included FORMAT.json, LEDGER.csv and all five music sources; shipped public/audio present in full), 362 tests, 318 tracked out files and 69 references. No additional required reads identified from omitted files. New out/work records only. Root object IDs:

    46957f78237ca5eef4ac8000f9bd0eb067b02b24  .gitignore
    67b6a5fda7dafd5e96558119929fabe88d0d3a9e  .vercelignore
    b54a7253f7f33873c6d8089f523f7166ca6cbb44  AGENTS.md
    4af22251da0de1ec9d68f61da4e1d9c47acb21be  ASSETS.md
    cac8ecbfa50cec53292c1797f3f3af2ffea68f2a  CREDITS.md
    af8c5a27620235a701e459bdc99074adab313ba0  FILMING.md
    2c46047aea46851cf62f167e2d7b41b3cee79cd8  README.md
    4f487a18794c128fa8b57ae58a89a1df89e773ff  index.html
    311fe9aedbe1735f976057892739a223459a5644  package-lock.json
    841b22884a039c2b6c726156057367c02434f6a5  package.json
    50680b2088df4a6293fa983116fd0d201338a240  tsconfig.json
    15d3b9f5947a8de1a25ffb9f065dc77fd89f2f54  vercel.json
    dc334f17473b514384bbd27a3f9aa7b4c8f76c41  vite.config.ts

## SHA256

    1180a275f9bc09b77b115b4e2ef24724f3bcd56608b6bd527dfa6aed2b0eae49  build.json
    070352498cbf1cb71ab0030fee9dea595aaf8871921bc76584d58cf6b551ef80  console.txt
    c81b3419625967797700b59cadab518082c131f8a1d9929bdc24e8930a5c7cca  dist.stamp.json
    c62966753bf677dd3a4c7d88481ebd6fb57a49d7c42d859c65714a1f2aad8477  hostcheck.json
    3fc194af38b288594c4a25c1810a3ec40e0ca0ef54fdecc92a031441296347c7  dist/index.html
    2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394  dist/lobby-still.png
    f011e33f640af8fdd3cf145a09338808f390883769790142a9151396f44a5e13  vercel.json
    43a2a1c53287ec0213a5a34a52392629a0c82a45f99d37b285725aeb3b546dc9  tools/build.mjs
    1f3e79070566e2aba5473db61c407cfe876cded74a31bbad43b39c94745e6cbc  tools/hostcheck.mjs
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
