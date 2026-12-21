# B15720 start 1: headed preflight stopped before gameplay

This was one private Xvfb launch, 2026-12-21 06:08:41–42 UTC. The external limit was 240 seconds (120 estimated). The numeric process return code was 0 because the [observer](../voice.mjs) catches exceptions and writes a [report](report.json); that report says partial, headed, Error, 533 ms. Chrome reported version 159.0.8154.6, but the command-line inspection did not complete. No tab test, navigation, Sit click, screenshots, clock readings, PannerNode path or audio samples. The zero network and page counts do not exercise the game.

The [pin](pin.json) binds the clean BA package a3880ec62c79331273e225b5af11fd4f29823a61. All 15 external copies passed verification; 15,423,072 KiB free before launch. The observer verified site and packed greeting hashes before reaching the headed phase. The [start record](start.json) was written before the site check.

The exception text was not retained. A likely cause, not a captured exception, is that the [Chrome protocol](https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Browser.pdl) requires the enable-automation switch for Browser.getBrowserCommandLine. The installed playwright-core 1.65.2 Chromium defaults and this observer's launch arguments did not explicitly supply that switch.
