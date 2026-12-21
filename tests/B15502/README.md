# VR Poker · B15502 AJ stock verification

Both stock shader checks and one player build passed on `lead/join-b15495` at `a0e05049d3875d7ef76815bf2a9776dc3b6946d4` (tree `747c31ada7a6a5b7e37c35ffe4a1da8534506466`). This records only the local shader and build checks. No hosted, full-hand or headset result is inferred.

## Fresh checkout

Command ID 34331 created a shallow single-branch no-tags blob-filtered checkout on December 20, 2026 at 21:28:51 Mountain Time. Available bytes were 16,897,781,760 initially and 16,099,450,880 after materializing the cone paths in `setup.txt`. No prior AJ attempt ran on this worker.

The approved tree, package and lock blobs matched the [AH run](https://github.com/BrandonChurch93/VR-Poker/tree/535394ad8af60adb81d73c57ef97521360e105f6/tests/B15486). Both package files also matched byte for byte. A fresh copy of that locked npm ci installation excluded .vite and .vite-temp; a second rsync checksum comparison found no differences. A new external copy of the entire previously verified reference folder passed all 15 SHA-256 checks and stock prepareReferences. The number 15 in the logs counts matching external entries. All jobs used TZ=America/Boise, NO_COLOR=1 and the explicit external VRPOKER_REFERENCE_COPY path in the setup log.

## Results

- ID 33908, 21:29:31.007–21:33:10.770 MT, estimate/cap 300/600 seconds: `timeout 600s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose` exited 0. Rough compiled 142 shaders and linked 71 programs; film compiled 216 and linked 108. Neither reported shader, console shader or GL errors. Both developed a picture with six print slots. Wall RGB measurements were 117/84/60 and 116/83/59. The bundler warned about deprecated inlineDynamicImports. The frozen shader code and public assets are hashed separately in `shader-sites.txt`.
- ID 74744, 21:33:13.621–21:33:35.766 MT, estimate/cap 45/90 seconds: `timeout 90s npm run build:play` exited 0 with a clean stamp and no recorded build failures. The build checked 3,820 embedded members and 3,162 named sound files. The initial code is 7,443,986 bytes, not a measurement of total traffic. The largest file is 8,276,780 bytes.

The two commands ran once each, in order, without other active renderers. Their original logs include the working commit, tree, free bytes and actual exit codes. The stamp is renamed for storage. No player bytes are included.

## Byte identity

The private site contains 128 files totaling 143,859,281 bytes. `pin.json` records the SHA-256 digests of the index, site and inventory. The site hash uses stock tools/lib/frozen.mjs: each lexically sorted relative path, a newline and the file's raw bytes. The inventory `site.tsv` contains the same paths, byte counts and individual SHA-256 digests separated by tabs, with LF line endings.
