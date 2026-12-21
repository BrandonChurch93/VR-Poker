# B15985 · K standard build and strict local hostcheck, start 1

Stock exit 0, cleanBuild true, 14/14 reported, but **incomplete deploy-settings evidence**. Only 13 lines have the intended runtime inputs. The sparse checkout omitted the tracked root vercel.json. The final line passed on absence, not on the actual file. Do not use this start alone as a complete standard strict sign-off.

Separately, [K vercel.json](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/vercel.json) (Git blob 15d3b9f5947a8de1a25ffb9f065dc77fd89f2f54, SHA256 f011e33f640af8fdd3cf145a09338808f390883769790142a9151396f44a5e13) names npm ci, npm run build and dist. It sets no headers, hence no Permissions-Policy restriction under [the stock condition](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/tools/hostcheck.mjs#L390-L403). This is a static observation, not a rerun or a live-site result.

## Scope

Detached [K](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539) 099d9cb764aa6362d695fb55b127674687781539, tree 3ab7d8f6e4fad7a44c0e6c12a6622334b716ad6f, lead/join-b15980. Empty git status --porcelain before and after. No existing dist, dist.stamp.json, out/work/build, out/work/hostcheck or Vite cache. The stock deletion message is unconditional; the directory was absent. No previous work removed. The operator was joined_shader_operator, not lead; the unmodified host record's agent field is the paths.mjs default. A separate worktree holds only this evidence change.

    npm run hostcheck -- --strict

One stock standard build invoked inside that command (node tools/build.mjs, the package build script body) including its own 1280×720 rough opening still. No --play, --embedded, --skip-build or --live. No separate build, repeat, inventory or full gate. Node 20.20.2, npm 10.8.2, all nine pins checked, independent checksum-verified dependencies excluding .vite*; full public, config, src, tools, kit, script, sound, parts and audio/music. Independent Git blob copies under out/work/B15985, 16 object IDs and 15 manifest hashes verified, VRPOKER_REFERENCE_COPY set to that directory only. No protected originals checked out. NO_COLOR=1.

Dec 21 2026, 01:47:35.156517–01:48:14.282211 MT. Wall 39.125 s; stock build report 20.684 s. Estimate 135 s / 270 s dedicated SIGKILL deadline, verified PGID 26544, group gone normally. Four CPUs, 7,538,761,728 bytes available memory at preflight. Free disk 10,569,449,472 before, 10,275,655,680 after; floor 5,368,709,120 bytes. [Console](./console.txt) preserves the captured chunk warning tail; stock hostcheck buffers the build log. No hostcheck warning rows.

[Build](./build.json): 3,917 files, 285,554,349 bytes, largest 9,989,532 (vince-head.film.glb); no build failures. [Stamp](./dist.stamp.json) names full K, no changes, index SHA256 verified. [Local hostcheck](./hostcheck.json): button 4 files, 6,903,721 bytes at 0.606 s; ready 55 files, 74,042,490 bytes at 8.997 s. No missing or external calls. Local top-page permission only; no public, headset or embed claim.

## SHA256

    a2b56eddd3af989ec7c1e0112277cb34056e7a020e0d627fc95853d65814fd68  build.json
    43183dd80bc7b20ac7779b5db148f7daa642721472147d89ce9ca4c466adfdf4  console.txt
    caf298b846a8e4a65c074f41180db2c1535aee4637ea419992d2c58746e220e6  dist.stamp.json
    4fbe5dab8c5abc33b1f0e57fd9cf6048dcfe1142cc0f8c0104c2661c9c1e5419  hostcheck.json
    fa9b8450ff32182ab16382351a3437ce35bb8778952e389584d4844cda928d98  dist/index.html
    2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394  dist/lobby-still.png
    43a2a1c53287ec0213a5a34a52392629a0c82a45f99d37b285725aeb3b546dc9  tools/build.mjs
    1f3e79070566e2aba5473db61c407cfe876cded74a31bbad43b39c94745e6cbc  tools/hostcheck.mjs
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
