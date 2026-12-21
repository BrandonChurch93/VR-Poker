# B15350 — regular Y capture build and sidecar preparation

One detached clean checkout of lead/join-b15345, 002c1c618a2938d7a835dbedce59ed511c4816b4, Git tree e14557ded20998e3c24419723ab7501f2b44746c. Sparse regular build inputs only. Verified reference tree ID 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, copied the whole authorized directory with cp -a to out/work/B15350/refs; compared all copied blobs with the pinned tree. Only this copy via VRPOKER_REFERENCE_COPY. Node v20.20.2, npm 10.8.2. All checks below ran before GPU submission; no test page or game visited by the capture harness.

## Build log summary

Dec 20, 2026, 8:28:43–8:29:13 PM MT. git status --porcelain empty before and after. npm ci --no-audit --no-fund: 123 packages installed, exit 0. npm run build: exit 0 in 19.955807561 s per stock build.json, reproduced here with its full file list. Bundler warnings: inlineDynamicImports deprecated, some minified chunks exceed 4000 kB.

- Config: valid with what is on disk. 657 faces and 38 sidecars; 946 Opus files in nine packs. Cache vr-poker-002c1c618.
- Lobby still: dist/lobby-still.png 1604.5 KB. Site 3917 files, 285515185 bytes of 400 MB. Largest assets/men/vince-head.film.glb 9989532 bytes of 10 MB. First code 6859070 bytes; not a hostcheck first-load result.
- dist.stamp.json embedded false, changes empty. snapshot.mjs independently walked every regular file, sorting by path and hashing path plus LF plus bytes; probe/pin.json records this and the name/size/SHA-256 TSV digest. dist.tar contains that directory alone. The archive is staged privately, never committed. No other site, fallback or player-only artifact.

## Passive helper

The B15346 index-sal-take.js file is pinned as supplied. The separate smile-index.ts passive parser (SHA-256 45cea8f3e54067a33d96ad7cc60b0061818b5a83c7ffeee6a23fc206bf271640) was bundled from stdin at the exact clean Y root. One esbuild invocation 8:29:47 PM MT, 8.4 GiB free, exit 0, 33 ms, 136.5 kB. All 46 non-stdin inputs in meta.json matched Git blob IDs; 36 contributed output bytes. No DOM, network, engine creation or take execution calls detected in the expression.

```
timeout 20s node_modules/.bin/esbuild --loader=ts --bundle --platform=browser --format=iife --global-name=SalIndex --minify '--banner:js=(text)=>{' '--footer:js=return SalIndex.default(text);}' --outfile=out/work/B15350/smile-expression.js --metafile=out/work/B15350/meta.json < /path/to/smile-index.ts
```

Output SHA-256 a6b235027b42076afa517f660634977988e7386bf5cb52aa3cab6d89a8ff47ae. Metafile SHA-256 6fa386905368479ab517a5fec306c10bc782d09b4578be1b0c2131b207436842. Candidates are nominal values only. No new shots are selected by the smile parser, and no misses are replaced.
