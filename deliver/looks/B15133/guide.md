# How to play: last hand and one free hand

December 20, 2026, local K plus two rows in `src/copy.ts` under How to play → The moves. No game actions were replayed or changed. Nothing was published.

- Keys: `src/hands/moves.ts` reads the fresh release during an offer, not a grip carried over the line. The waiting period is the configured `keysHoldSeconds` (20 in this build), enforced by `src/game/night.ts`. The existing interruption and timeout cases in `tests/page.seatpress.test.ts` were inspected, not rerun.
- Shop: `checkFeltTap` in `src/hands/sources/mouse.ts` distinguishes a quick click from a pickup. Keep pointing at the same control while the hand reaches it. The existing `tests/house-card-tap/desktop.test.ts` covers this route with the fan in the right hand, including a cancelled Buy.

## Checks

At 18:53:50 MT both first attempts started. The new Vitest file `tests/desktop-layout/guide.test.ts` passed both checks. The local Vite visit (`node tests/desktop-layout/guide.mjs ../guide1`) used Chrome for Testing 159.0.8154.6 and exited 0 without uncaught page errors. No retries.

Tab to Sit down, Tab to How to play, Enter to focus Close. Home, PageDown and ArrowDown brought both new rows into view. Escape closed the guide and returned visible focus to How to play at both sizes. The second view used the same document resized to the first desktop width above the 820 px cutoff.

| Viewport | Dialog still | Down arrows after PageDown | Scroll (px) | Last hand / Shop bounds from dialog top (px) |
| --- | --- | ---: | ---: | --- |
| 1280×800 | [640×768](1280.jpg) | 5 | 870 | 102–174 / 178–250 |
| 821×600 | [640×568](821.jpg) | 10 | 895 | 77–149 / 153–225 |

The dialog and page fit without horizontal scrolling. The new descriptions use 16 px text on 24 px lines with 16 px between columns. Computed colors #cdbfa6 on #241a12 give 9.42:1 contrast. Both stills are original browser captures of the scrollable dialog, not full-page images.
