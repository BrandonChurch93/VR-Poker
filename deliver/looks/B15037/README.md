# B15037 · Firecracker return clock

Tested C 0400f69da12acf40f970f99134dcc52422129481, tree 28bc8fad31072b95219619fdf1d7b2ce1660be57, with test and evidence additions only. The final test code is in a070f36af7ed25f237dab046a39935278077b18d. Local engine simulation only. No browser, rendering, deployment, physical fuse contact or visual acting claim.

## Findings

The original 17-piece case does **not** establish a missed §7 boundary deadline. No piece crossed the table radius, left the seated reach polygon or emitted left_table before assignment in any of the three cases. The farthest centers were 0.517000, 0.568662 and 0.592916 m (table radius 0.6 m). No exit-to-toss or exit-to-home interval was therefore measurable. No exit-qualified pass is claimed.

In all three cases the bang was at 1848, motion began at 1849, and every assigned piece rested in the correct owner's pile or row exactly 180 ticks after came_back. The original roll was assigned at 1892, first in flight back at 2043, settled at 2072: 224 ticks from bang. If motion itself starts the clock, 3/17, 2/14 and 0/14 took over 180 to start the return flight; all 45 took over 180 to settle. If only lifting off the surface counts, 15, 13 and 13 actually registered as air before assignment. None of those 41 settled within 180 of first air. These are distinct interpretations, not a change to config.

The two new placements are **red** on the existing strict 5 mm three-dimensional home criterion. In the outer pile, stack.You.4 arrived at 2045 before .2 at 2047, exchanging their layers. In near radial, .10 arrived at 2046 before .2, .4, .6 and .8 at 2047. Those four shifted up 6 mm; .10 shifted down 24 mm. All seven mismatches persisted through tick 2267. This is not evidence of missing money or a failed hand. The two assertions per mismatch test exact home and its timing; they are not separate losses.

## How to repair

In src/scenes/table/bought.ts stepJolts, capture pre-jolt pile identity and vertical order for free cash only. In queries.ts comeBack, reserve bottom-first landing ticks for still-eligible members of each affected pile, shortening waits of lower layers rather than extending any upper deadline. cards.ts:277–282 and 350–355 use the current pile height, so reordering arrivals is necessary; do not snap a piece through another or overwrite a newly bet stack. For a genuine §7 exit, use the earliest outside sample and remaining ticks instead of restarting the full allowance at pickup. Do not count a returner's own path as a new exit.

No-man path: the joined shop reported no displaced entries and no out_of_view returns across these windows. src/shop/comeback.ts:284–297 has a logical fallback, but src/shop/items.ts:605,662 supplies manCanReach:true, and the public engine setters displaceObject and setProtectedHomeInView have no callers in src. The table's comeBack chooses the nearest seat when a man is not supplied; it does not test whether any can reach or whether home is visible. This is a wiring gap, **not tested by forcing flags**. Use actual reachable grips and a live home-visibility query, retain the item when no grip is available, and restore only on the first hidden-home sample, respecting subsequent ownership changes.

## Reproduction and limits

Run node_modules/.bin/vitest run --project unit tests/B15037/return-clock.test.ts. The test uses night.later seed 1987 autoplay, a real shop purchase, scripted right-hand take and put, and the same stock light_string use press as shop.section7-joined. Only the requested put position varies. It does not retry the exhausted pot or physical fuse probes. No world writes. Observation lasts 420 ticks from the press, with no timeout changes.

- clock.log · ae248f85e · 84350 · exit 0, original 1/1.
- clock2.log · e365c7d38 · 88572 · exit 1, 1/2 passed. Undefined 5 mm home raised a matcher error. Retained.
- clock3.log · a070f36af · 93367 · exit 1, 1/3 passed. Same strict bound with explicit missing-home failures and independent rest coordinates.
- types.log · 65843 · exit 1, four excluded sparse dependencies. Restored only stock checkout files backed22.ts, lips_gap.ts, card_fit.ts and hold_fit.ts. types2.log (86066) and types3.log (45536) are empty on exit 0, node_modules/.bin/tsc -p tsconfig.json --pretty false.

## Per-piece record

Absolute ticks. Exit = first center outside TABLE.radius or insideReach polygon, or left_table, through pickup including its pre-relocation point. Air = first pre-pickup air. Pickup = came_back assignment, not confirmed skin contact. Toss = first observed air on the return path, not scheduled pathT0. Rest = first sleeping table sample after toss. Home = that condition within 5 mm of pre-jolt position. Dash means not observed. Raw positions and first motion are in clock3.log.

| Placement | ID | Air | Exit | Assigned to | Pickup | Toss | Rest | Home | Δy mm |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|
| row | card.3 | 1849 | — | Donnie | 1865 | 2010 | 2045 | 2045 | 0 |
| row | card.6 | — | — | Donnie | 1858 | 2005 | 2038 | 2038 | 0 |
| row | card.10 | 1849 | — | Donnie | 1868 | 2011 | 2048 | 2048 | 0 |
| row | card.22 | 1849 | — | Vince | 1861 | 2009 | 2041 | 2041 | 0 |
| row | stack.You.0 | — | — | Vince | 1856 | 2007 | 2036 | 2036 | 0 |
| row | stack.You.1 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
| row | stack.You.2 | 1856 | — | Vince | 1863 | 2014 | 2043 | 2043 | 0 |
| row | stack.You.3 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
| row | stack.You.4 | 1856 | — | Vince | 1870 | 2021 | 2050 | 2050 | 0 |
| row | stack.You.5 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
| row | stack.You.6 | 1849 | — | Vince | 1877 | 2028 | 2057 | 2057 | 0 |
| row | stack.You.7 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
| row | stack.You.8 | 1849 | — | Vince | 1884 | 2035 | 2064 | 2064 | 0 |
| row | stack.You.9 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
| row | stack.You.10 | 1849 | — | Vince | 1891 | 2042 | 2071 | 2071 | 0 |
| row | stack.You.11 | 1849 | — | Vince | 1871 | 2022 | 2051 | 2051 | 0 |
| row | roll.You.0 | 1849 | — | Vince | 1892 | 2043 | 2072 | 2072 | 0 |
| outer pile | card.22 | — | — | Vince | 1857 | 2005 | 2037 | 2037 | 0 |
| outer pile | stack.You.0 | 1849 | — | Vince | 1860 | 2011 | 2040 | 2040 | 0 |
| outer pile | stack.You.1 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| outer pile | stack.You.2 | 1849 | — | Vince | 1867 | 2018 | 2047 | — | 6 |
| outer pile | stack.You.3 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| outer pile | stack.You.4 | 1849 | — | Vince | 1865 | 2016 | 2045 | — | -6 |
| outer pile | stack.You.5 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| outer pile | stack.You.6 | 1849 | — | Vince | 1872 | 2023 | 2052 | 2052 | 0 |
| outer pile | stack.You.7 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| outer pile | stack.You.8 | 1849 | — | Vince | 1879 | 2030 | 2059 | 2059 | 0 |
| outer pile | stack.You.9 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| outer pile | stack.You.10 | 1849 | — | Vince | 1886 | 2037 | 2066 | 2066 | 0 |
| outer pile | stack.You.11 | 1849 | — | Vince | 1873 | 2024 | 2053 | 2053 | 0 |
| outer pile | roll.You.0 | 1849 | — | Vince | 1862 | 2013 | 2042 | 2042 | 0 |
| near radial | card.22 | — | — | Vince | 1857 | 2005 | 2037 | 2037 | 0 |
| near radial | stack.You.0 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
| near radial | stack.You.1 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| near radial | stack.You.2 | 1849 | — | Vince | 1867 | 2018 | 2047 | — | 6 |
| near radial | stack.You.3 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| near radial | stack.You.4 | 1849 | — | Vince | 1867 | 2018 | 2047 | — | 6 |
| near radial | stack.You.5 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| near radial | stack.You.6 | 1849 | — | Vince | 1867 | 2018 | 2047 | — | 6 |
| near radial | stack.You.7 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| near radial | stack.You.8 | 1849 | — | Vince | 1867 | 2018 | 2047 | — | 6 |
| near radial | stack.You.9 | 1849 | — | Vince | 1864 | 2015 | 2044 | 2044 | 0 |
| near radial | stack.You.10 | 1849 | — | Vince | 1866 | 2017 | 2046 | — | -24 |
| near radial | stack.You.11 | 1849 | — | Vince | 1873 | 2024 | 2053 | 2053 | 0 |
| near radial | roll.You.0 | 1849 | — | Vince | 1861 | 2012 | 2041 | 2041 | 0 |
