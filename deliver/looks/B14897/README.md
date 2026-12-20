# B14897 · Soot and a fine beyond the held flame

In one paid capture, Sal got two fire hits and a $10 fine was charged to the player. Neither ball reached Sal's drawn head. The first ignition occurred with the lighter's flame entirely behind the nozzle. This is a play consequence, not just a particle mismatch.

## What was measured

Base adaafe086ec83c30106bc2bd70d88ce3fe885ba3 (lead/join-b14888), tree 6a75e9804c07ddf516a4c5d865201de2bf95c5f3. Clean measurement commit ef76e1dccfa7699ce361ee6e671f5791b0aa51f8 differs only by measure.ts here. External approved copy 15/15 hashes, 14 distinct config files present; 11 GiB free. One invocation of node_modules/.bin/tsx deliver/looks/B14897/measure.ts, exit 0, captured in one.ndjson (SHA-256 7873690c244b3109c161a0c49fe3d69732d199bd0effdec3793eba94e762f2aa). Offline arithmetic: node deliver/looks/B14897/read.mjs. No test or product edits, no test reruns.

startNight night.later, seed 1987, capture, autoplay off. One semantic shop.buy:hairspray at input tick 30; a $20 house debit at 31, bought.1 delivered. Scripted hand take actions, wrist targets and pinch inputs operate the table lighter and can through the ordinary held-item reader. No directed use presses, target injection or state edits. The existing aiming helper turns the wrist toward Sal. No claim of manual shopping, byHands poker, hardware, browser pixels or a completed night.

| Action tick | Held centers | Wick along nozzle | Nozzle to Sal | Wick to Sal | Minimum core/lobe clearance | With glow included | Sal sootUntil |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1453 flowing, rear crossing | 148.1 mm | −132.3 mm | 1248.6 mm | 1386.0 mm | 658.2 mm | 243.6 mm | 3733 |
| 1640 fresh squeeze, front | 138.5 mm | +68.5 mm | 1212.6 mm | 1144.3 mm | 415.1 mm | 18.0 mm | 3920 |

Distances rounded to 0.1 mm. On both ignition rows the two grips are tracked at blend 1. Only Sal is in the wet cone (0.94° and 1.95° off-axis). On the rear crossing the nozzle points away from the lighter, not away from Sal. Even the forwardmost corner bound of the four actual flame sprites is 115.7 mm behind the nozzle. The independent worst-case allowance for all flame heights, lean and corners still puts them at least 88.7 mm behind. The front wick is 11.7 mm off the nozzle axis, placed under the stream; this comparison does not require a claim about an individual lit pixel.

## Receipt chain

- one.ndjson rows 21–23: wet spray has been flowing since 1392. The crossing at 1453 sets soot immediately and the next game step registers both use.hairspray.fire and use.hairspray.fire.sal. Rows 74–78: after release and re-press the same two events register again, followed by money_spent to Sal, one stack, $10, what=fine, hand 1, tick 1642. The last row reports all relevant shop acts and dispatches. The readout stops at 1721; it does not establish later physical collection or settlement.
- script/shop_events.json:307–311,327–339 assigns +1 to the initial wet hit, 0 to generic fire, +1 to each targeted fire. The fire hits are 187 ticks apart, outside the 90-tick repeat window. config/showcase.json:1293–1297 specifies three steps and one fine stack. See src/shop/temper.ts:205–229,296–325,97–101, laststep.ts:145–159 and engine.ts:2119–2129,2152–2165. This explains the debit from the observed sequence; no counterfactual run was made.

## Where the two decisions diverge

The requirement is a short ball leaving soot on what it reaches (kit/13-SHOP.md:75 and kit/addenda/001-shop-lines.md:106). In src/shop/hears.ts:420,922–930,1047,1127–1139, the 0.15 m condition is between held centers. Grip, ownership and tracking are checked, but neither nozzle direction nor wick intersection gates ignition. At :1099–1101 the targeted fire uses the same nozzle test as wet spray: src/shop/stream.ts:27–28,83–113 projects a 1.6 m, 6° half-angle cone against drawn head ellipsoids. src/shop/items.ts:564–577 applies soot and emits the targeted event immediately.

The renderer instead uses the live wick or a fallback nozzle, follows the can direction and moves the center 0.30 m with up to 0.10 m rise over 0.7 s (src/shop/uses.ts:61–66,152–155,253–264,311–342). Its actual particle generator usePieces is the same one called at uses3d.ts:75–84. The probe samples each post-step world at zero shutter, recording all 41 integer-tick burning samples per ignition, eight pieces per sample (six lobes, core and glow). It excludes the later non-burning smoke. Each raw particle is [suffix,x,y,z,size,alpha]. The first post-step sample is age 1 tick; not a synthetic age-zero frame.

pieces3d.ts:106,184,341–349 uses a square of side size with opacity above 0.002. For every piece and every recorded burning tick the lower bound is distance(center, Sal.headDrawn.p) minus size divided by sqrt(2) minus the largest head half-axis. This encloses the whole billboard in any orientation, even transparent corners, and the whole oriented head ellipsoid in a sphere. Positive clearance rules out contact with that head target at those samples, not 2D image overlap, all anatomy or every subframe. The moving wick and head were read each tick, not frozen at ignition.

## Earlier constraints

B14108 (c75a11db149b247d3b2d90c3566719c47e004f0a, Dec 20 01:44 MT) fixed a missed crossing in a held stream. Its original Donnie case in tests/flowing-mist/led.test.ts:56–76 measures center crossing and dispatch, not particle clearance. The new Sal trace moves the other hand and compares two distinct squeezes. Keep one ignition per squeeze, owner stream stop, stale-hand rejection and event order. Existing tests/hands.mouse-flame.test.ts:295–297, tests/shop.flame-spare.test.ts:130–146 and tests/flowing-mist/crossing.test.ts:74–107 protect proximity-based outcomes. A change in hit policy would need explicit review against those expectations, not a silent timing or radius change. This evidence does not prescribe a new threshold.
