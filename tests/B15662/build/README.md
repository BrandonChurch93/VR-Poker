# AX · Player build and two-hand guest protocol

One stock player build completed on clean source 981a624b62ec217424b41c3783741d216dd2ef9c, tree 7e43c6d674a41e17494910ee9b562d8638404e86. The stock build report, pack manifest and lobby metadata identify 981a624b6. No commit abbreviation setting was changed. The build included one lobby still; this is not evidence of a completed guest visit.

## Package

The [pin](pin.json) records the SHA-256 of the 128-file site (143,866,650 bytes), index and [inventory](site.tsv). Each inventory line gives the relative name, byte count and SHA-256. The site hash covers each sorted relative name followed by a newline and that file’s bytes. The clean tree stamp, all 3,820 embedded members and the lobby still digest were checked. The lobby PNG SHA-256 is 2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394.

The pinned sparse checkout and locked install finished at 22:42:53 Mountain time on December 20, 2026. The [single build](build.log) ran from 22:42:57 to 22:43:20. A separate copy of all 16 reference objects matched the approved tree, including 15 verified manifest hashes. Free space stayed above 5 GiB at each recorded boundary.

## Proposed observation

The [browser driver](driver.mjs) opens only the verified local game, with no parameters and a fresh browser context. The graphics check uses an empty browser surface before navigation. It is not a game screenshot. At the table, the [reader](panel.mjs) uses the documented visible player panel, not an internal game API. Timings bracket automated button and keyboard actions, not physical player reaction or display latency.

The route waits for “You: ante” before A and uses B at a new betting turn. If the draw is reached, D stands pat on hand one. On hand two, 1 must visibly mark the first card before D. S is used only on a player showdown prompt. A hand can end by folds without reaching the draw or showdown. The driver requires the visible pot to drop between the dealer’s push and end prompts, followed by the next hand. It checkpoints hand one and sends no action on hand three.

A partial observation cannot establish both settlements. The protocol does not check hidden cards, exact tick accounting, real headset play, public access or sound.
