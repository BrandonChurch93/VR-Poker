# V3 seat observation — original pressure

Clean 0af3f6419aff512098280419ce3f97e7a6f5c64b, tree 2777f921b242bfb9a8565c1b3566824dddb2e587. [Scripted night](https://github.com/BrandonChurch93/VR-Poker/blob/0af3f6419aff512098280419ce3f97e7a6f5c64b/tests/shop.vincekeeps.test.ts), seed 1987. The observer adds 48 sleeping loose firecracker singles at tick 1942, not purchases; supplied coordinates are in route.json. The can itself is bought, served, gripped, aimed and used through the scripted input source. No can, hand, face, confiscation or return pose assigned. The game steps the props; their motion is not suppressed.

All PNGs are whole, original 960×540 canvas exports, film tier, 16 samples, named vince.seat, 70° vertical. World tick = completed tick + 1. GameScene.draw and Sampler use the original assets, lights, materials and grade; frozen world, no next step for shutter interpolation. For measurement only, render the same world a second time with the can holder invisible. Count pixels where the largest absolute RGB channel change is at least 12 (or 40 for strong contrast), within the projected can world bounding box. Lighting and shadows can contribute; this is not a segmentation mask or proof of physical contact.

| Completed tick | State | Inside ≥12 | Inside ≥40 | Observation |
| --- | --- | ---: | ---: | --- |
| [1954](grip-1954.png) | Take requested, still in player's hand | 0 | 0 | Projected in-frame but occluded by the raised sleeve. |
| [2002](catch-2002.png) | Catch | 3520 | 2642 | Can visible. Fingers appear through denim; not a clean handoff. |
| [2070](rail-2070.png) | Far rail | 821 | 587 | Partly visible by the glass, at right. |
| 5824 | Return command | — | — | No can model among 48. No image saved in this pass; see start2.log and route.json. |

The return is a separate missing-model result, not camera occlusion. To reproduce, copy run.mjs and observe.ts.txt (as observe.ts) into out/work on the clean pin. With VRPOKER_REFERENCE_COPY set to verified detached copies, run `node out/work/run.mjs trial2 film 960 grip catch return rail`. Outputs are from Chromium with local Vite and the repository browser launcher, not a live site or headset.
