# B14937 — Car keys beyond all six arms

No instant man pickup in this case. A real over-edge release never reached the floor: the game routed the same keys home directly, even with the destination in frame. This does not test a settled floor pickup, settle the §7 question for other paths, or establish pixel visibility.

Base c7b76b5f02d38d0390f1b47365a909325e90fa76; unchanged src e4ed7a0df4d606b41963edeed4fbb84843ba7e4b. Clean test commit b0cbd19765f752eea490289d4dd85f700ba065a0. Run `npm run typecheck` and `npm test -- --maxWorkers=1 tests/returned-property-b14937/`. Logs numbered 2 passed (one paired test). Logs numbered 1 preserve e5acf9d8fc6cad7624c5f8429577eab27a6f234b: types passed, fixture exceeded wrist reach (0.565884 vs 0.56 m), not a game failure. Reduced rearward head travel by 4 cm, unchanged reach limit.

## What was measured

- Live night.later seed 1987, autoplay off, ordinary hand 1 before draw. Scripted finger inputs for ante and left take, then tracked joints for carry and stationary opening. No injected ownership, floor placement, game events or holds. Grip 1336, edge 1394, release 1523. Maximum shoulder-to-wrist distance during this interaction 0.52936 m; largest wrist step 0.02594 m.
- Last held center in metres [-0.1283168, 0.9625171, 1.3262014]. Both GLBs have maximum vertex radius 0.050422 m; table disc 0.045 m. Used larger 0.063765 m box half-diagonal for both reach and view tests. After shoulder allowances from hidden-cash.ts, minimum remaining gap 0.118334 m. No stack changes.
- Each DROP row reports signed metres outside the raw and world head frusta respectively, each triple [release, home, current]. At 16:9, vertical 70°, horizontal 102.448°, the watched home was inside by 0.561 m during return; both endpoints first outside together at 1790. In the other run both endpoints were out throughout return (release 0.295 m and home 0.787 m outside). This is geometry, not an occlusion test or headset recording.
- In both runs the no-fall rule in src/scenes/table/letgo.ts routed the keys home. 41 ticks marked path plus arrival at 1564; first and last steps 0.00230 m, peak 0.04906 m. No floor, came_back event or man handback. The floor branch in src/scenes/table/queries.ts remains untested here; synthetic placements are not proof of player reachability.
- No action during handling: step 11, pot $40, player $190 throughout. Keyboard B/D/B/S/A from 2007 produced push one, knock, push four, show and hand 2 ante_paid $10 at 5783. Next player betting turn step 43, pot $50, player $130, same single owned keys and no offer or stake.
