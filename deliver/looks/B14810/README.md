# B14810 — interrupting lighter Detail before Buy

**Passed this desktop route.** The player kept the same right-hand card and the lighter detail through a genuine browser focus change. Back worked on the next deliberate tap, both hands emptied on release and only the subsequent ante took money. No app edits. This is not a repeat or a resolution of the B14805 reach failure.

## Browser evidence

The five 960×540 JPGs are whole player-eye screenshots of one run. receipt.json is the matching input, event, state-transition and DOM log; switched.log contains the checkpoints. The clean local build stamp in build.log and receipt.json is B14794 94cf328739c0421fe0f631a038c46d816e3c13c6, seed 1987. The runner is external to this private worktree. Chrome for Testing 159.0.8154.6, headless SwiftShader, ordinary seat click, keyboard and browser mouse input. The page diagnostics only advance simulation time, read state, and project positions. No game-state edits, forced moves, named shop presses, fabricated blur events or purchase clicks.

| Checkpoint | What happened |
|---|---|
| 01-detail | Right took house_card t3735; F, Tab, release; left mouse down on lighter t3941. Detail opened t3965, pictured t4001 with the button still down. |
| Focus loss | Browser activated another tab. Game window blur t4001, document.hasFocus false at t4002. Only the away tab received the button-up. The game regained focus t4092. |
| 02-return | t4182, same holder, pose, lighter Detail, $200 cash / $30 pot, no pending order. |
| 03-back | One deliberate click at Back t4212–4220, grid t4236; pictured t4320. No Buy click. |
| 04-release | Tab back, regrip, F, move home, release. Menu closed t4541. By t4705 both hands empty, card asleep at [0.005, 0.7405, 0.286], unchanged $200 / $30. |
| 05-turn | Left took stack.You.14 t4757. One $10 ante observed t5069; first player turn t5943 with $190 / $40. No other player charge. |

The receipt's dom rows are [tab, event, isTrusted, hasFocus, hidden, simulation tick, buttons]. Chrome emitted trusted blur, focus and away pointerup. Focus emulation was disabled on both tabs and again after game navigation, before sitting. The game document stayed visible in headless Chrome: this tests focus loss, not visibility suspension, reload, a new session or physical hardware. The desktop run saw one change into Detail and one back to grid, no intermediate grip loss and no observed order, reservation, service, spend, bought item or refusal. The game names the ordinary opening interaction buy.card; it is not a purchase.

## Independent source test and controls

Public test branch agent/house-resume-b14810 at 39389898cee61dd948fd997ec7f3504f7658d9f0, based on 802f114e207b3ee382032ad9355de4de2dd112cf. Only tests/house-resume differs. The live night.later test uses the mouse source cancel event, not a browser focus claim. It records the shop's physical finger reader directly: one pick, left lighter, left Back, one put. The same select/cancel case starts earlier in the night than the browser lobby. The source test and 11 unchanged hands.mouse-price controls passed (control.log); those original purchase controls are separate from this no-spend route. final-tsc.log and final-input.log are checks on the final runner commit.

    npm run typecheck
    NO_COLOR=1 node_modules/.bin/vitest run tests/house-resume tests/hands.mouse-price.test.ts --maxWorkers=1

From the clean B14794 worktree with the verified external reference copy and a fresh external output folder:

    npm run build:play
    node ../resume/tests/house-resume/desktop.mjs ../out/B14810/switched

## Retained negatives

first/input.log at 9f23d2094 stopped at Donnie's turn after the correct ante. The corrected wait requires both actor You and phase turn. first/desktop.log, first/receipt.json and first/01-detail.jpg at 7b780a235 show the earlier aborted browser attempt: switching tabs did not remove forced focus after navigation, so the guard rejected it before release. It is not evidence of interruption. The final runner changed only the browser setup after that attempt.
