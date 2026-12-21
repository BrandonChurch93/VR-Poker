# B15024 · guest, local player build

MEASURED on 20 December 2026 MT. Candidate 0400f69da12acf40f970f99134dcc52422129481, tree 28bc8fad31072b95219619fdf1d7b2ce1660be57. The test checkout is distinct from this evidence worktree. Local desktop Chromium and software WebGL only. No public hosting, headset, real-time performance or wider gate claim.

## Reproduction and build

- Fresh depth-one blobless sparse checkout. No masters in the worktree. Initial direct object fetch reported a bad revision; batch-check by object ID subsequently resolved 16 blobs. The unchanged bootstrap verified its separate out/work copy (16 Git IDs, 15 manifest checks, 14 keys). See receipt.json, including the stock siteHash.
- G24-I 16010 npm ci --no-audit --no-fund: 123 packages in 6 seconds. G24-B1 56292 stopped on a missing sparse path (audio/FORMAT.json, build.log). After including audio JSON, G24-B2 44617 ran npm run build:play unchanged (build2.log). Zero porcelain lines before and after. Build stamp, lobby metadata and file ledger included. No asset budget failures; initial code is not the sum of subsequent network requests.
- Stock serveDirs from tools/lib/frozen.mjs, loopback only, served out/work/play/site (job 64946). G24-V 55773: node tools/visitor.mjs --address http://127.0.0.1:41315/ --seed 1987 --every 0 --out ../g24/visit. No move shortcuts, no script changes.

## Frames

- first.jpg and seated.jpg: stock visitor full browser viewport captures, not canvas reads. First shutter still shows loading at 100%; the click subsequently seated the player, and the table, three men, both player hands and the opening caption are visible. The prebuilt lobby still uses its own seed 2. The visit uses 1987.
- shot-0.jpg: G24-S 49499 fresh stock web_game_playwright_client.js, same seed, one iteration with 12 neutral frames, default pause. Exit 0, no errors JSON, but the exported canvas is entirely black (RGB maximum 0). Not a visual pass. This helper prefers canvas.toDataURL over the composed page. It did not capture the surrounding DOM or yield a text-state file. Do not infer a black browser page from this output.
- All JPEGs are full-frame quality-95 encodings from original PNGs, no crops, scaling or retouching. originals.sha256 lists the initial PNG hashes. The visitor state is from the stock hook.
