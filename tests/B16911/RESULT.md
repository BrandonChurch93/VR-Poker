# B16911 — independent local player preflight

Dec 21, 2026, Mountain Time. Clean [B16908](https://github.com/BrandonChurch93/VR-Poker/commit/36d0cbae36edd8fb28d4f4864fea8d74443884a8), tree 5f8d83b8bfca0389e0866a49f08fe4902bc34e2f. The two stock room shader checks, player build, strict local hosting checks and complete before/after inventory passed. No type check, full suite, specific interaction validation, live visit or publication. No retries.

| MT | Seconds (estimate / cap) | Command and result |
|---|---:|---|
| 11:53:18–29 | 10.647 (180 / 360) | Fresh sparse worktree, npm ci --offline --no-audit --no-fund. See setup.txt for checkout, versions and input hashes. |
| 11:53:38–11:57:10 | 212.231 (300 / 600) | timeout -s KILL 600 npm test -- tests/room.shaders.test.ts, exit 0. Pinned Chrome 159.0.8154.6 revision 1255. Rough compiled/linked 142/71 and film 216/108; zero shader, console shader or GL errors; six slots and a developed print on both. inlineDynamicImports deprecation warning retained. |
| 11:57:14–56 | 41.985 (120 / 240) | timeout -s KILL 240 bash /tmp/B16911/check.sh, exit 0. npm run build:play 22.288 s then npm run hostcheck -- --skip-build --strict --dist /tmp/B16911/site --record /tmp/B16911/hostcheck.json 16.953 s, 14/14. |

All four per-file SHA-256 inventories matched: stock output, external folder before and after hostcheck, and an independent copy. No missing or outside requests. First load 32 files / 7,573,405 bytes, ready 104 / 70,645,330. Largest file 8,276,780 bytes. The hostcheck records cleanBuild=false because it checked an exact copy of the immediately preceding player build without starting another build. check.txt contains the stock stamp checks, clean status before and after, measured digests and direct folder comparisons. The trace omits no warnings; setup.txt excludes the sandbox shell preamble and shader.txt strips terminal color controls.

The site contains 131 files / 143,995,168 bytes. Sorted path + LF + file bytes SHA-256: 0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96. Inventory SHA-256: 834cd875cf05516e5dbbf4686714fc617059c04bcb9f0bb6d56b4f10dfb02ffc. The external rollback folder is an offline duplicate of this build. The previous offline [B16896](https://github.com/BrandonChurch93/VR-Poker/tree/3ec7df297c68b4b02c39e458f2bc9174a15815a1/tests/B16896) was independently copied and verified too. Neither is a live rollback.

Against [sealed AI with X](https://github.com/BrandonChurch93/VR-Poker/blob/1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc/tests/B16201/site.tsv), 81 files were identical, 46 current-only, 81 prior-only and four changed in place: index.html, lobby-still.json, packs/manifest.json and sw.js. No same-name immutable mismatch. Adding only the 81 missing old assets would project to 212 files / 167,145,802 bytes. This is arithmetic, not a staged or tested union. Old open tabs could still request missing assets. No live asset hashes or hosted acceptance claimed.
