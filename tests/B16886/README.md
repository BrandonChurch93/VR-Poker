# B16886 — one seated night, two paid orders, hair restored into hand two

Tests and proof only on 7c028b5b95c77dcc135d5001fe3ad18fb3213370. The continuous desktop action, head geometry, emitted sound, pose targets and poker transition passed. **Not a general hand-clearance pass:** a first left-hand placement exceeds the nominal reach for five ticks and a longer tonic lean displaces that bottle.

## Player actions at 60 Hz

night.first, seed 877, live, byHands, autoplay off, no stand-ins. The test loads the sound timing list. Every game action is a queued desktop mouse or key event. No injected prompts, moves, contact, orders, hair, clocks, actors, answers or audio. The NIGHT input record contains 1,577 pairs [tick,event]. Tick zero is the first engine step. The test samples the engine after each step, never replaces its source or jumps the clock.

| Ticks | What the player does and what the game does |
|---|---|
| 3767–5035 | The player owes the ante. Tap the house card, Bad ideas, clippers, Buy. Timer nudges due 4127 and 4667 (360 and 900 ticks; unchanged 6 and 15 seconds). Sal nudge action at 4127, one nudge knock at 4142, Sal A1.10 at 4338 and A1.11 at 4667, each once. The first voice did not start on the due tick. First in-game debit 30, bought.1 at 5035. |
| 5096–7543 | E, grab, release E. On successive left/right/left takes place above felt x,z (0.035,0.344), (−0.046,0.347), (0.037,0.350), Shift-wheel +100, wait 75 ticks, release and let settle. Tab between takes. Right takes the same tool. Tab, release, drag empty space (−0.96,0.45) to (−0.72,0.95), release, Tab, press again. |
| 7584–8629 | E, approach off, T at 7803 starts clip.on and clip.buzz. Sweep the temple, cut at 8055; clip.cut starts once and stops 8149. G5.m02 given at 8056, Donnie G5.03 once. Sal G5.r01 8319 and G5.04 8528. E up 8301; T at 8401 stops buzz and plays clip.off. Up 8420, both hands empty at 8629. |
| 8630–10175 | Reverse the empty drag to see the card; Back, tonic, Buy. Another 30, bought.2 at 9616. Sal G5.10 at 9627. Pick up with right, T at 10025 opens once. Tab to the empty left for the look-up drag and back to right. |
| 10216–10710 | At (0.54,0.57) hold E for half a second, release at 10246. No action depends on a detector firing. At 10241 the open bottle is moving, 397.608 mm from the drawn head centre inside the existing 400 mm tonic gate. This is not proof of bottle-to-scalp touch. One tonic.splash and tonic.grow on Donnie at 10241; G5.m09 given and Donnie G5.11 plays once at 10242. Let the hand return and release. |
| 10711–15934 | Look down. Left takes stack.You.13, drag past the line to (−0.055,0.05) and let go. One ante paid 11109, deal starts 11513. Right takes fan.You on the player's turn, drag to (0.06,0.05), let go. One fold 12410. Hand ends 15672; hand 2 starts 15792, seated and waiting for the player's ante at 15934 with empty hands. No duplicate use or speech through the transition. |

## Seat and pose evidence

At mask changes, the production applyHair reader received only the live shop state on detached Tripo Donnie heads. No edited assets or alternate actor. Both tiers start at zero changed vertices. Mask 1 at 8055 moves 102 rough and 517 film vertices. At 10241, and again at hand 2's ante, every vertex position exactly matches the original and no mask is unlaid. Moustache stays whole.

Seat projections are normalized screen coordinates from room.v1 at 16:9, 70° vertical. The NIGHT hair and hold rows include the eye pose and tool transform. The pose rows record the engine's linePoseAt two-hand targets and receipt, not rasterized hands or proof of visibility through occluders.

| Action | Face / tool at event | Both hand targets at full share |
|---|---|---|
| Cut | (0.529,0.158) / (0.705,0.469) | G5.03 t8128: left (0.748,0.304), right (0.547,0.243) |
| Growth | (0.496,0.140) / (0.638,0.865) | G5.11 t10316: left (0.392,0.354), right (0.317,0.311) |

## Scope and limits

The final run recorded zero tool shift and zero positive finger penetration in 2,146 settled clipper and 663 settled tonic samples. At the events, shoulder-to-wrist spans were 549.744 and 528.305 mm. The entire first left placement had five ticks above 560.003 mm starting at 5573; peak 564.224 mm at 5577, with no tool shift. The raw and clay wrist matched at first excursion. The right-hand cut and tonic approaches remained inside 560 mm. These are measured bounds, not a waiver of the placement defect.

Three starts including setup. First test at b03fc582b1217942d53fab3e5a86628594f06538 (run1.log, type1.log) passed the restoration and hand transition but continuing to lean after the tonic acted produced 44.976 mm peak displacement and 30.563 mm peak penetration. The sole changed input in run2.log is E up at 10246 instead of 10401, with all later controls still at the same ticks. No solver or deadline changed. Final test and focused TypeScript passed (run2.log, type2.log). No visual render or playback was attempted.

    node_modules/.bin/vitest run tests/B16886/ --no-file-parallelism
    node_modules/.bin/tsc --ignoreConfig --noEmit --target es2022 --module esnext --moduleResolution bundler --strict --skipLibCheck --resolveJsonModule --types node,vite/client src/core/facts.d.ts tests/B16886/*.test.ts
