# AA static player — single build

Detached clean 07f220cea07dc2136fb13d8bb90f7c05d52e7718, tree 29cef47b8e8cccb4b92c3454cac92ef1de6abac2. Sparse input set as for Y. The approved tree ID was checked against 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Used cp -a of the whole reference directory to out/work/B15371/refs, checked copied Git blob IDs and all 15 manifest hashes. Set VRPOKER_REFERENCE_COPY to that external copy. No reference files in the probe.

Node v20.20.2, npm 10.8.2. npm ci --no-audit --no-fund, 123 packages in 5 s. Free 7.6 GiB before build. Clean git status --porcelain before and after. Dec 20 2026, 20:38:08–20:38:30 MT, one timeout 60s npm run build:play, status 0, 20.229787174 s in the build report. No separate hostcheck, game test or deploy.

Config valid; 3162 named sound files present; 3820 checked members. 657 faces, 76 sidecars, 946 Opus and 946 MP3, 1270 timing files, 21 audio packs. Retained live tier and both sound sets, omitted 35 recording-only files. Lobby still 1604.5 KB; 128 files, 143852744 bytes, largest 8276780. Initial code 7437759 bytes. Stock AA/build.json and AA/dist.stamp.json accompany the pin. AA/site is staged privately by cp -a and compared recursively with the build output.

snapshot.mjs runs at the clean build root. siteHash is SHA-256 of each sorted site-relative path with LF then its bytes, concatenated. manifestSha256 covers tab-separated name, size, SHA-256 with LF per row. The worker independently matches both plus the index hash before page load.
