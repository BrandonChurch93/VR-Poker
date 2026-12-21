# K desktop focus and one keyboard hand

December 20, 2026, local only. The shipped public page was not opened or changed. Clean build input: `12ae87145f6eddabe405728a8561f56d80172ce5`, tree `5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf`. The TypeScript check and `npm run build:play` both exited 0. The build stamp is included.

## What ran

The built site contained 124 files, 143,829,186 bytes. Its sorted path-plus-content siteHash was `6d3e23343a9c0804ab245b4f8c1d369f5890a8829e35a538fe9798cd2923c327` before and after the full hand. The browser received `assets/index-BaHy7_lA.js` via HTTP 200, 1,007,672 bytes, SHA-256 `7cedd7b9c4ddd0f86e4fce9d54adb359cc3687342ca5b569cfa27f9241359b9e`, matching the local entry module.

Chrome for Testing 159.0.8154.6 loaded a local parent with one Notes field and a separate-origin game frame. Seed 17, 960×540 game, 1280×720 frame. The existing public step interface advances simulation ticks, not wall time. No game state or input handler was replaced. A French A was represented by DOM KeyboardEvents with key a and code KeyQ. All other controls used browser keyboard input. This is not a physical non-US keyboard or headset test. The local wrapper denied xr-spatial-tracking, reported on the console. No uncaught page errors or missing site paths were recorded in the completed visit.

## Evidence and steps

The first run, [first.jsonl](first.jsonl), exited 1. Its focus and draw checks succeeded, but its recorder required a physical Space knock to land one tick after the input. At tick 6401 no knock had landed. That is a harness timing failure, not a successful hand. The second run, [hand.jsonl](hand.jsonl), exited 0. It collects moves across each stepped interval and requires exactly one knock and one accepted check over the 61 ticks used for physical knocks. No other player move occurred until a separate call was requested.

1. Tab into Notes, type ahl, then Tab to Sit down. H and L do not start the game. Enter seats the player; watch and Help remain closed. At tick 3569 the player owns 20 stacks, pot 3.
2. Hold E, press Shift+Tab, release E outside. Replace the field contents with abxhl. [Focus](focus.jpg) shows the native focus ring at 3909. The lean has unwound; no move, held item, Help, Leave or payment. Tab returns to the canvas by 3957, still 20/3.
3. Only now send A/KeyQ. One $10 ante at 3958 leaves 19/4. Five cards are present by 4811. B bets $10 at 4812. Press 3 then D: the third card alone is exchanged at 5673.
4. At the first free post-draw turn, tick 6420, press Space. The knock checks at 6442. Vince bets at 6887; Sal calls at 7030. A separate A calls $20 at 7031. S shows at 7405.
5. Vince receives the 13-stack pot at 8712. [After payout](paid.jpg) is the later frame at 8842, player 16 stacks and pot zero. The sampled table total stayed $800. The two full-page JPEGs are resized to 960×576, not composites. Notes belongs to the local host, not to VR Poker.

The source byte counts matched the previous keyboard branch: main.ts 26,405; desktop-letters.ts 1,197; mouse-keys.json 9,558; shortcuts.ts 3,761; letters.mjs 3,501; reverse-tab.mjs 4,863. Those earlier browser scripts were not replayed. This was the separate combined built-site route. [SHA256SUMS](SHA256SUMS) covers both raw logs, stills and build stamp.
