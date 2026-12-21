# B16862 — RED, not for integration

Base 9ffb52bc7e4709700c66e5db3bb9bac4b0b6320e. Setup plus two runs, closed. Only engine-level mouse inputs in the paid path; no frame/render or headset claim. Read each log with its own commit's test. No game retry after the last run.

- 363b35908ccabb217796dd8b8392731ab1f1626f: extracted 49a9ab75 rear hold only (grips.ts, state.ts, system.ts and sources/mouse.ts in src/hands). No previous branch needed.
- 4f60a7bfc3d531bf4048767c1b4d88d9c6159607: clearance.log and test; src/hands/{table-port,port,system,sources/mouse}.ts for isolated carry prediction and grip lifecycle; src/shop/hears.ts for final 13×3 tooth grid veto, in addition to the old gate. Typecheck passed. Left passed. Right failed at Donnie haircut. No paid regrowth proof.
- axis.log: changed only src/hands/sources/mouse.ts in production, to request local +Z along the existing cursor during settled leaned carry. Normal qSlerp at 0.22 times carry rate still applied; no change to trigger, camera, input acquisition or XR. No independent angular-speed measurement. Typecheck passed. Both tests stopped on the copy-only negative control, before the contact detail log, Donnie, release, and tonic. Moving the table row 1 m up on a copy, with fresh work memory, gave guarded=false, legacy=false, not the required false/true. This is inconclusive, not a successful negative control.

## Measured scope

Both routes used seed 877 and charged two in-game amounts of 30, not external payments. The cross-source checks are on copies of a real paid hold: XR-marked and tracking-loss inputs cleared the flag. Cancel retained the latched grip as intended. Other-prop checks compare fist geometry only (tonic, hairspray, camera). These do not prove live headset, full pause/resume, or all handoff behavior.

- clearance.log: right/left settled counts 1833/1418. No measured positive finger depth at any checked clipper hold (limit 4 mm); settled blade residual under 0.00009 mm (limit 0.01 mm), zero shifts over 0.001 mm. Stroke max wrist step 37.40/36.67 mm, max shoulder span under 560 mm, max lean under 450 mm. Sal R ticks 5988 and 6515: 21 and 11 of 39 inside, zero grey; L tick 5992: 27 inside, zero grey. Motor-off check quiet. Donnie 12 crown centre-only samples; tick 6976 skin event with 27 inside including 26 painted and one unpainted. No mullet cut: the centre was in skin. Mixed skin/hair is not evidence of clean hair contact in the required zone.
- axis.log: 737 settled samples per hand up to first skin event at ticks 5991/5995. Zero measured positive depth and zero shifts over 0.001 mm, blade residual under 0.00009 mm, observed wrist steps under 36.67 mm during the partial stroke. Both off checks quiet. No complete pass bounds or verified false-positive count here; the negative assertion fired before recording contact details. No claims about unobserved ticks.

The full production diff is confined to src/hands/grips.ts, state.ts, system.ts, port.ts, table-port.ts, sources/mouse.ts and src/shop/hears.ts. No files in this series are recommended for integration without new evidence.
