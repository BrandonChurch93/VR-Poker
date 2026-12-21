# B16362 · No stepped-hand result

UNKNOWN: The browser never seated the player. There is no evidence here for or against watch withdrawal, native button starts, either voice, betting, draw or payout. No desktop stills were obtained. This is an operator failure, not a failed assertion about the game.

The pinned game was eceb7df972c9a4cd24ce2df2eaf4ec9d8dd18f08, tree 07aba5fbd2abd60ad7f968896f7072b4e811f6b8, parent e5d02889d07fc7ae0066fb58d4330317eacdce5d. The isolated approved copy was verified by the stock helper. The game, tests, site and pins were unchanged.

## Three starts, Dec 21 2026 America/Boise

1. Setup 05:32:13–05:33:40, estimate 10 minutes / cutoff 20. Read the stock harnesses and wrote an external script. At 05:33:40, 17,175,130,112 bytes free, node --check ../out/b16362/visit.mjs exited 0. No browser.
2. 05:40:53–05:42:38, estimate 22 minutes / cutoff 44. Ran the external visit.mjs with the commit, tree and external output directory as arguments. The stock frozenSite() succeeded. I chose an 800×450 viewport, inside the phone guard of 820 px or narrower (src/ui/tuning.ts:87 and src/ui/page/page.ts:254–264). Sit was hidden and disabled; the click timed out, exit 1. Missing file requests are listed in the trace; no key or game event was captured. See narrow/ for the original script, pin check, console and trace.
3. 05:42:57.513–05:42:57.626, estimate 22 minutes / cutoff 44. I attempted to copy the script with only the outer viewport changed to 1120×630. My copy included display line numbers, and I did not stop on the unexpected whole-file diff. Node rejected line 2 with SyntaxError before a build, browser launch or click. Exit 1; see desktop/browser.log. The failed copy is preserved as plain text, not runnable code.

Both visit commands used timeout 2600 node followed by their external script, the commit, tree and their separate output directories. Logs record free bytes. There was no further start.
