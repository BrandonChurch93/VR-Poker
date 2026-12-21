# X · One local visit in Playwright Firefox

MEASURED Dec 20, 2026, Mountain Time. Playwright's patched Firefox 159.0 (Gecko), not a retail Firefox, Safari, public-host, headset or AA test. This is the local embedded X player as a top-level page, not a full standalone build. No paid work, audio generation, new build, application edits, public request or deployment.

## Identity and process

- Source 39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb. Existing [site inventory](../B15323/site.tsv) matched all 127 paths, sizes and SHA-256 values before launch. Site 143,851,401 B, siteHash ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266. The clean [stamp](../B15323/dist.stamp.json) says embedded.
- Installed playwright-core 1.65.2, same repo lock. Ubuntu 26.04 x64 has the 25 Firefox packages listed by that release. The release maps it to [Firefox revision 1572, Ubuntu 24.04 x64 payload](https://cdn.playwright.dev/dbazure/download/playwright/builds/firefox/1572/firefox-ubuntu-24.04.zip). At 8:40:53 PM, 15,431,556 KiB free. One HTTPS transfer with one redirect, 200, 118,965,377 B. Local archive SHA-256 189ce3e09c61776010ab8a7cbffaa016b8b1914d3c9b50cb5ab6d0c5db4c368f. All 54 entries ordinary files or directories under firefox/, no duplicate or traversal paths or symlinks; CRC clean. 331,773,029 B unpacked with no overwrite in a new ignored folder, 15,315,380 KiB free before extraction. Executable SHA-256 e6310be5c0676269cd7361da247d52687fd2ea5c0edd739d201525350e7859f1. No changes to system dependencies or existing browser cache.
- Job 37543 at 8:41:23 PM, 14,991,268 KiB free before launch. Stock serveDirs on loopback only. One headed Firefox under Xvfb, launch guarded by exclusive directory creation. One navigation, viewport 960×600, no WebGL forcing, off-site page requests blocked. Entry and pack manifest HTTP 200. The seated canvas reported WebGL 2.0 and “llvmpipe, or similar”. No player state changes by script; ordinary inputs only.

## Visit

Seconds are elapsed wall time, not game time. Screenshot times are completion of screenshot and page readout, so a changing percentage may differ slightly.

| Seconds | Evidence |
|---:|---|
| 3.375 | [First picture](first.png): packaged room still visible, loading, Sit down disabled |
| 4.351 | [How to play](how.png) opened by click; closed by its Close button |
| 26.833 | [Ready lobby](lobby.png): game picture, Sit down enabled |
| 27.137–28.456 | Clicked Sit down, [seated](seat.png) |
| 29.504–35.420 | W, [dial visible](dial.png) |
| 38.929–44.562 | Primary click at (560,445), [wrist Help visible](help.png), including seat adjustment and Leave. No H key. |
| 48.689–53.075 | Moved clear to (830,520), W, [watch lowered](back.png) |
| 91.766 | [Sal prompts](ante.png): “See the line on the felt? Push one stack past it.” |
| 95.534–96.138 | First A. [Immediately after](paid.png), no visible player payment. The local file name is not evidence of payment. |
| 105.701–135.737 | [Three stacks](pot.png), “One stack past the line, new guy.” [Still waiting](still.png), same three stacks. |
| 135.737–136.736 | Second A following the wait, [immediate view](second.png) |
| 141.929–161.037 | [Fourth stack](further.png), then [dealing](dealing.png) and [“On you. Knock on the table to check.”](five.png) |

Both A presses were on the seated page, after closing the lobby dialog and lowering the watch. Neither wrist Help nor a separate keyboard display covered the table. The first A did not visibly advance play; the introduction can suggest paying before the player's decision is active. The player must have a pending turn for the shortcut to work ([code](../../../src/hands/shortcuts.ts)). The exact pending actor, focus, balance, amount accepted and timing of any input rejection were not recorded. This observation does not prove their cause. No J or H press. The second A was followed by a deal and the player's betting prompt. Four card backs are clear; the left wrist obscures most of the leftmost position. This is not an independent count of five cards, a finished hand or evidence about the public player.

## Close

[Elapsed log](events.log) in milliseconds; screenshot labels are operator labels. At 174.935 seconds: 101 responses, zero page or console errors, no HTTP ≥400 or failed requests observed and no missing local files. Firefox reported 33 warnings; the log preserves the first 12, including WebGL probe context losses, a deprecated renderer extension, autoplay gating, microtask order and glyph adjustments. Audio playback quality was not assessed. Site hash, count and bytes unchanged. Browser and loopback closed, job exit 0. [SHA-256 inventory](SHA256SUMS) covers the retained full-viewport PNGs and log.
