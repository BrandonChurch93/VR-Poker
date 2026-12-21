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

## Outcome

G24-V PASS, exit 0, 17:44:44–17:50:25 MT. HTTP 200; first view 10.1 s and seated 21.8 s on this machine. On the DOM read following the first screenshot, Sit down was enabled. See visitor.json for all five pointer downs including pixel positions, the key sequence and result; visitor.log for the step transcript. Zero page errors, empty console list, no direct move keys. All three men built, none fell back, zero flagged; the register still reports 23 stand-ins.

| Tick | Stock visitor observation |
| ---: | --- |
| 12 | Seated, Sal about to start hand one |
| 3930 | One stack moved beyond the line for the ante |
| 4828 | Knock to check |
| 5663 | Knock with free hand to keep five |
| 7237 | Two stacks moved for the call |
| 8170 | Turn cards face up and lay them down |
| 9570 | Hand two, ante pending on Donnie, empty pot |
| 9752 | Watch help open |
| 10514 | Night ended by leaving, no longer seated, Sit down shown |

Vince’s tens beat Sal’s nines, Donnie’s fives and the guest’s seven high. The 12-stack pot paid out: all four started at $200, Vince ended at $290, the others at $170 each, total $800 unchanged. The showdown is recorded in visitor.json; --every 0 kept the next ante, not a dedicated showdown image. The two state files bracket the hand. Reviewed end.jpg (cleared felt and stacks after payout), help.jpg (readable watch instructions) and left.jpg (farewell and focused Sit down). These are whole browser frames, not raw canvas exports.

G24-D 30634 was a separate external Playwright probe using the existing browser launcher, #sit click and vrPoker.state/step only, no injected gameplay. HTTP 200, ready, clicked and seated. Starting at tick 8 it stepped 300 batches of 10 up to tick 3008; that tick held through a whole-viewport screenshot after WebGL drain and two animation frames. The extra check for the guest’s own turn exited 1: still Donnie’s ante, not You, at this fixed bound. No console or page errors. See ante.jpg and external.json. The separate stock visit above proceeded through the guest ante and payout. The page has its own hooks, not render_game_to_text or advanceTime. No repeat trial or deadline extension.

After the visit the original test checkout remained clean; siteHash was unchanged and the loopback server was closed. site.sha256 covers all 128 site files. warm.sha256 and frames.sha256 cover the later original PNGs and all seven JPEGs respectively.
