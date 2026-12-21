# B16797 · The full seat at hand end

At 5824 the original crowded setup now shows the purchased can. It is absent on the preceding kept tick, visible again at release, clipped in flight and offscreen on first floor contact. The [old missing return](https://github.com/BrandonChurch93/VR-Poker/blob/d7fba3048cb558b909475f873715c239a919f758/tests/B16774/seat/original-return-5824.png) and [matching turned seat here](comparison-5824.png) share direction and initial pressure. Neither is the default eyes.

## Frames

Every PNG is a whole 960×540 film-tier canvas, 16 samples, 70° vertical field of view. Five default images use the unmodified scripted player's head (GameScene.aim(null)). Two extra camera directions are explicitly labeled. Each matching JSON records the physical inventory, draw IDs, head and camera. T is completed tick; world and frame-info tick are T+1. No cropping, normalization, retouch, pose edits or shader changes.

| Frame | Seat | ≥12 / ≥40 | Observation |
|---|---|---:|---|
| [2780](last-reserved-2780.png) | Eyes | 923 / 683 | Last reserved, partly behind glass. |
| [5823](last-kept-5823.png) | Eyes | — | Still kept, no model; all 48 singles drawn. |
| [5824](return-5824.png) | Eyes | 5015 / 3927 | Fresh release beside hand at far left. |
| [5830](flight-5830.png) | Eyes | 7784 / 6392 | In flight, clipped at upper left. |
| [5881](landing-5881.png) | Eyes | 0 / 0 | Model present below image, projected y=1141–1422. |
| [5824 comparison](comparison-5824.png) | Turned to B16774 aim | 1655 / 1305 | Same seat position, aim [−0.4,1.04,0.15]. |
| [5881 alternate](alternate-5881.png) | Turned to landing | 42 / 15 | Only a sliver by the chair edge. Not a demonstrated mouse view. |

Counts are changed pixels inside the projected model bounds at two absolute RGB channel thresholds. Each PNG was exported first; a separate diagnostic pass hid only the can for comparison. Counts can include shadows and do not prove grip. The sleeve crosses the table prominently. The raised sleeve and upper-left clipping are present in the original frames.

## What the run establishes

[Route](route.json) uses night.later seed 1987, scripted hands and a real can purchase. The same supply array as [B16774 original](https://github.com/BrandonChurch93/VR-Poker/blob/d7fba3048cb558b909475f873715c239a919f758/tests/B16774/seat/loss.json) adds 48 singles, not purchases, at state tick 1942. The take at 1954 loses its claim at 2781; the return at 5824 has a new one. All frames have 48 distinct shop IDs. With the can present, made.48 is omitted. At 5830, 37 of the 48 supplied singles are asleep.

First floor contact is at [0.290925718863973, 0.0875, 1.0584991681596967] m on 5881. This is not a rest measurement. The run stops on contact, not after settling or a later hand. No engine checkpoint is stored. Neither a successful regrip nor removal nor any subsequent position was observed. The two landing frames are identical in time but different in direction.

## Contract and code, not a pickup test

- [Vince's hand-end release](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/shop/vincekeeps.ts#L239-L251) uses the [ball return](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/shop/ballback.ts#L290-L355). The short roll checks reach. The fallback throw targets [0,0.98,0.7] after 0.55 seconds per [throw parameters](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/shop/ballback.ts#L83), not a guaranteed reachable resting place.
- [The table](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/scenes/table/bought.ts#L694-L710) returns ownership to You. A [floor hold](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/scenes/table/queries.ts#L345-L355) is allowed for an otherwise eligible purchased item; [mouse lean](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/hands/sources/mouse.ts#L789-L805) and [actual grasp distance](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/hands/sources/mouse.ts#L6803-L6805) still matter.
- [Shop §7](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/kit/13-SHOP.md#L114-L118) calls for unseen between-hand tidying. Hairspray is not on the [automatic return list](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/config/showcase.json#L1285-L1291). The [floor eligibility](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/scenes/table/acts.ts#L85-L91) and [physical cleanup](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/scenes/table/acts.ts#L187-L229) specify other kinds, not an intact can. [Shop cleanup](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/shop/comeback.ts#L323-L329) resets mess flags; that alone is not removal of a physical thing.
- A distinct [20-dollar in-game purchase](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/config/showcase.json#L1243-L1247) is possible subject to [funds](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/shop/buying.ts#L401-L440) and [serve capacity](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/src/shop/cap.ts#L100-L113). The supplied singles are not bought orders. This is not free replacement.

## Record

Clean source e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2, tree 50d524badff8ed0c07b3d6336a2a354aec1aec92. Separate proof worktree. On 21 Dec 2026 America/Boise: setup 10:23:30–10:23:33 (180 s estimate, 360 s cap); [render](render.log) 10:23:53–10:32:16 (440 s estimate, 880 s cap, one estimate overrun). One Chromium, no third start. Each projected 1 GiB growth with 5 GiB reserve. Detached copies matched 15/15. [Browser](browser.json) records version, requests and errors.

[Launcher](seat.mjs) and [observer](seat.ts.txt) run as out/work/seat.mjs and out/work/seat.ts with VRPOKER_REFERENCE_COPY pointing to verified detached copies. Recorded command: `node out/work/seat.mjs film97 film 960 return last-kept flight last-reserved comparison landing alternate`. See [SHA-256](SHA256SUMS) and [PNG git blobs](images.blobs).
