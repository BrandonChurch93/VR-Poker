# B15031 · Stock Phase 7 scripted night, capture seed 1987

MEASURED Dec 20, 2026 MT, C 0400f69da12acf40f970f99134dcc52422129481, tree 28bc8fad31072b95219619fdf1d7b2ce1660be57. The stock whole-night line passed. The player left after 23 hands with 840 dollars. A separate read-only replay measured the final pot at zero and total at 1,800 dollars.

## Stock gate result

tools/lib/gate3.mjs:697,744–751 selects the configured seed alone in capture. Command from repo root, with only the new output destination set externally:

    npx tsx tools/lib/gate-night.ts --mode capture --seeds 1987 --out ../out/phase7.night.capture.json

Job 28080, 17:51:24–17:52:29 MT, 65 s, estimate 120 s / cap 240 s, exit 0. See stock.log and phase7.night.capture.json. The original nightLine evaluator returned pass for this JSON, [1987], capture. No ceiling or timing flags: 432,000 tick ceiling, 7,200 tick stuck threshold, default sound list (772 items, 635 of 657 lines timed to files, 597 word-time sets retained).

- Ended left after 121,132 ticks at 60 Hz, 1,729 happenings. Longest quiet 779 ticks. No exception.
- All 121,132 ticks had 52 distinct rank/suit pairs. Of 645 spoken lines none repeated back to back and no once-only line repeated.
- The stock result includes playerDollars but no pot or total. It checks night.first with autoplay true, not byHands. The named moves stand-in is present (src/capture/worldtake.ts:111–168, src/core/systems.ts:95–130). This proves neither a hand-played path nor a full Phase 7 pass. No browser, render, headset, other seeds, autopilot mode or deployment.

## Separate balance replay

Job 40646, 17:52:39–17:53:41 MT, 62 s, estimate 120 s / cap 240 s, exit 0. See balance.log for the inline command, top-ups, all hand-end balances and final observation. This is a separate process, not part of the gate. Same list read, preset, seed, mode, autoplay, ceiling and single-tick stepping; no input overrides. Runtime standIns was ["moves"], handsSource absent. No seed 2 replay.

Each post-step view had nonnegative balances and pot. Seats plus pot plus cumulative spend equaled totalDollars and the configured opening 800 dollars plus logged top-ups on all 121,132 ticks. Five top-ups of 200 dollars (Donnie, Sal, Vince, Sal, Vince), no spending. Peak pot 360 dollars. Final Donnie 590, You 840, Vince 80, Sal 290, pot 0. This checks game accounting, not physical cash locations or every payout decision.

The last hand closed at post-step tick 120,381. Night end event tick 121,131 corresponds to post-step tick 121,132. End reason, hand count, player dollars, ticks and happenings matched the stock result.

## Provenance

Clean sparse checkout before and after both jobs; external outputs copied only after both. UTC logs are dated Dec 21. More than 17 billion bytes available before each. Same Node 20.20.2 and npm ci dependencies as B15021. Verified reference copy external to checkout. Original gate-night.ts blob e3c32a6f3fc84ef5b80744b5f25beef2fdcf594e, gate3.mjs eb35f12d5af39207594938bb81a098a4713dad13, public/audio/manifest.json 48219cb8271a9cbd58860769acc8e16d03320886. No changes to scripts, game, tests, thresholds or pins.
