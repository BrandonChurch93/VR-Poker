# B15695 · Pay a hand, then hold the Leave pad

This is a proposed desktop observation, not a record of a completed visit. The hand uses keyboard controls. Only the final Leave action tests a continuous pointer hold. It is not an all-mouse hand, a public visit or a headset test.

## One visit

1. Open a fresh, focused 1280 × 900 browser context at scale 1. Verify accelerated ANGLE on NVIDIA T4 and the blank-page WebGL2 pixel check. Navigate to the sealed local root without parameters. Click Sit down once, verify the first seat capture and open the visible panel with Backquote.
2. Act only on a matching, current “You” prompt in hand one. A antes, B bets or raises when asked, D stands pat and S shows if requested. A fold by the other players can end the hand early. Require a positive push, an end-of-hand pot of zero and a subsequent ante round. Save a separate checkpoint before proceeding.
3. Wait for the player's second ante prompt with $30 in the pot. Do not pay it. W raises the watch and H opens Help. With no item picked up and no hand switching, the right hand should be free. Do not infer a verified grip state from that expectation.
4. Require three matching images of the Help sheet, including one after moving the pointer. The target is the **dot on the small red pad to the right of “Leave the table”**, not the letters. The upper dark pad is for seat adjustment. Use one left-button down, no movement or keys while down, and one up. The [documented control](https://github.com/BrandonChurch93/VR-Poker/blob/5e2e592c/README.md#L114) requires one second of game time after fingertip contact, not after mouse-down.
5. Require two images showing growth of the lower red progress bar, then hold for at least another second before release. Require the visible “Good night” sentence, enabled Sit down and How to play controls in the original tab. Do not re-seat. The hold duration is elapsed time at the browser driver, not a measured interval of fingertip contact.

No fallback key, second click, retry, reload, autoplay, game-state access, clock stepping or projection helper is used. Missing prompts, focus loss, obstruction, ambiguous target, absent progress or missing lobby confirmation mean incomplete evidence. A keyboard hand alone does not establish that the pad worked.

## Preparation

- Use a clean, separately approved build that includes the desktop pad change. This branch contains the observer, not the target build. The earlier AX package is explicitly excluded. Do not serve the observer directory.
- Verify [SHA256SUMS](SHA256SUMS) from this directory. [driver.mjs](driver.mjs) and [panel.mjs](panel.mjs) use Playwright Core 1.65.2, Node 20.20.2 and Chrome 159.0.8154.6. [pad.py](pad.py) uses Pillow 11.3.0 in the observation environment. Keep the [earlier guide image](https://github.com/BrandonChurch93/VR-Poker/blob/dee8e543f12af4332860a47cf49bf8207f72ae21/tests/B15534/evidence/guide.jpg) next to the detector as guide.jpg. Verify SHA-256 bb8fc73f40ee295f2989339deffb23f8a73630f02c83eb353de98e5b13e5027a. It is only a visual matching reference. Never serve it or present it as a new result.
- Supply the static build in a separate site directory and a pin.json containing commit, tree, index, siteHash, manifest, files and bytes. Match the commit and tree against the independent release record. Run `python -B seal.py` to validate all site bytes. The site digest hashes each sorted relative path, newline and raw contents; the manifest digest hashes tab-separated path, decimal size and lowercase SHA-256 rows ending in newlines. Index is the digest of index.html.
- Before authorization, check both JS files with `node --check` and parse all Python modules without executing the driver. Keep more than 5 GiB free at every boundary. This package does not start or authorize a visit.

## Receipt

The driver writes a partial receipt before navigation and records only counters, graphics checks, input timing, visible panel facts, visual matches and image metadata. An early stop retains the latest observation. The first checkpoint is written separately on seeing hand two. The terminal receipt is not a replacement for the checkpoint.

[review.py](review.py) checks the input sequence, hand transition, pot amounts, pad locations, growing bar, release interval, return message and recorded hashes. Full review requires every original image and remeasures the three targets and both progress extents. For a retrieved subset, `python -B review.py DIRECTORY` checks the terminal receipt and hashes of available frames, not missing pixels. Inspect the original game images before publication. Retain incomplete results as such.

Only prior stills were used for detector preparation. The earlier Help sheet on a 1280 × 900 field with a 31-pixel top offset yielded a lower dot at (901, 506). None of the nine [previous hand images](https://github.com/BrandonChurch93/VR-Poker/tree/a4f93c08ab08329f947056137d4ad1abdf050f90/tests/B15662/observed) produced a match. This does not validate a new build's pad, the unseen progress animation or recovery to the lobby.
