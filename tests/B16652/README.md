# B16652 — one opponent fold flutter at the discard pile

Base fc110fb83072a5558cde5481986a4b334735e54f. On the scripted night.later seed 268 ante/bet route, red.log shows one positional failure and three passing fallback controls. The 14-line system.ts change in 18c697a41d3c570b7fcd51fcc3c46e4c0d74408a uses the table's common discard centre [0.141, 0.74, -0.217] for one composite flutter, not a first-contact marker. The logged JSON records match exactly after replacing only the three pre-change play positions with that pile.

| Seat | Fold and sound tick | Landings after sound (ticks) | Distance to centre (mm) |
|---|---:|---|---:|
| Vince | 1704 | 31, 35, 39, 43, 59 | 17.48–33.26 |
| Sal | 1844 | 31, 35, 36, 39, 43 | 17.54–33.30 |
| Donnie | 1994 | 31, 35, 35, 39, 43 | 17.75–33.45 |

Measured for these 15 cards only, not a timing guarantee. No listening or headset claim.

Three starts (estimate / hard stop; projected growth; measured duration): setup 60/120 s, 512 MiB, 1.406 s; red 90/180 s, 256 MiB, 9.926 s; combined 420/840 s, 1.5 GiB, 399.895 s. Each began with over 17.9 billion bytes free.

Despite its filename, green.log is a **mixed** result: scoped strict tsc 0, Vitest 1; 17 of 18 files passed, 129 passed, 2 failed, 1 todo. Focused 4/4 including abstract Vince, You and disabled; B16153 5/5 and hands.qa5-bluff 4/4. Both table.carryfan tiers stopped in builtVince at the forbidden stand-in callback before fan assertions. Built men GLBs are not staged in this sparse checkout. No substitutions or retries. Combined log opens at the red commit and shows the working-tree product diff before its commit.
