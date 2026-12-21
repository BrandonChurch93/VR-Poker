# Picking up the returned can past the layout line

This first-hand short roll is recoverable with the scripted left fingers. No change to Vince's roll is justified by the can's center being outside the dashed line alone. This does not exercise a throw, desktop mouse control or a physical headset.

## Live engine

Base 955273a9832406cf65a41f410c07c4dd4d153f99, night.later, seed 877, one purchase. [hand.log](hand.log) records the command and outcomes. The player uses finger poses and a fresh pinch, not supplied holds, with poker keys for the game. Nothing moves the settled can into range beforehand.

- 956: bought.1 purchased. Vince takes it at 1997. After the whiskey bottle moves, the natural hand end at 6091 gives the same can back by a short roll.
- 6110: asleep on felt at x −0.194869, z −0.059303, outside the layout polygon. The near-object query names the can. Neither result decides whether to attempt the grip.
- 6186: left grip starts. At 6192 it reaches blend 1. By 6229 the can is 215 mm higher with no spray yet.
- 6299: new spray.burst play request from thing:bought.1 and use.hairspray.spray.sal on the same tick. These are engine receipts, not a check of speaker output.
- 6450: the A key pays the player's hand-two ante. Same held object and one order; no skipped take or measured bottle shift at the logged checkpoints.

The gameplay run is at 84b341ddb276563a294766cd8acea7e43d6ad927. The initial type check flagged two duplicate diagnostic keys; the logged rise is the instantaneous value, not the maximum. Only those two aggregate labels changed to peakRise in the test afterwards. The focused type check in [draw.log](draw.log) covers that change; no gameplay rerun.

## Seat evidence

[Grip](grip.png), [lift](lift.png) and [response](spray.png) are offline 960×540 rough-tier eyes renders, not live performance. World counters 6193, 6272 and 6305 follow the input ticks by one. The final picture is five ticks after the burst. The arm and bottle obscure parts of the grip and nozzle; use the engine receipts for identity and timing.

The test can write nine-state excerpts under out/B16818 with B16818_SAVE=1. The reader uses the last frame with the previous wrists, the captured head and HUD, and no camera or character adjustments. The sparse checkout lacks a parts register, 152 other facial rows and 12 audio requests. All three shipped men drew without fallback. All five referenced facial rows were present (A11.11, A6.73, B3.05, A1.02, G4.04). PNG hashes and draw reports are in draw.log. Files are written exclusively: use fresh output paths.
