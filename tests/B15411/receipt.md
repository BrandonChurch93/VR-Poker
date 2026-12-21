# B15411 · A high pass is not always a shove

MEASURED Dec 20, 2026 MT. Both slow, open, tracked hands moved a standing whiskey bottle 14.890625 mm while clear. The same two passes now move it 0 mm. The other 14 directed records are unchanged. This is not a pickup, seating, head-worn XR or mesh-penetration result.

## Runs and accounting

Fresh branch agent/table-b15411 from lead/join-b15405 f6fdca817b6a8c29deebf067d539de736fc5ca35. Installation preparation 1 failed before npm: missing ignored out/work parent for the whole-copy destination. Preparation 2 created the parent, verified the whole copy (15/15), 17 GiB free; npm ci --ignore-scripts --no-fund --no-audit job 73215, 20:48:13–19, exit 0. No test at either preparatory step.

Both directed starts used a clean commit, 17 GiB free, same test blob 8be8015de3845c1d109168a8ff98748b2cf8df81 and same 60 s estimate / 120 s cap. No earlier start of this distinct directed proof found. Command from repository root with the verified copy:

    VRPOKER_REFERENCE_COPY="$PWD/out/work/B15411-refs" timeout 120s node_modules/.bin/vitest run tests/B15411/overhead.test.ts

1. Stock + frozen test 6645a57efbad95bedb05b45b02c60ce16660d8d7. Job 39323 20:49:19–26, exit 1. Only left clear and right clear failed (peak limit 0.001 mm); 14 passed. Ignored out/work/B15411-stock.log SHA-256 41f935605cd28fbd3ddc91319833de8d322f62c4b66f01b9960b8fed9c16b02a.
2. Product d73584e71d5e04d9c7c36263c8b06c0ea097cbfa. Job 66893 20:50:19–25, exit 0. 16/16 passed. Ignored out/work/B15411-directed.log SHA-256 fb74759489f6be4a6ca5a76b9a343bdf50183877777aec80ae6b29c319878c7c.

Third start reserved for independent verification. No B15218 or B15318 rerun, build, browser, render, standalone typecheck or launch of another test.

## Inputs and measurements

Each row below ran once per side per start. A fresh live engine stepped sessionInputs and headsetSource through handsSystem(tablePort) and tableSystem on the normal night.first arrangement, without a hold name, hand-state write or object write. The other side was untracked. The test starts above and outboard, descends outside the push disc, then moves horizontally at 4 mm/tick (fast control 40 mm in one tick). High grip centre 12 mm above the lip, open fingers vertical across the hand, thumb up. The initial pose is supplied, not a reach from rest.

Numbers in mm. Each side produced the same peak to the precision shown. Gates count candidate samples against the stationary original location, not impulses. Peak means maximum 3D displacement from home during the sweep; no assertion about subsequent settling.

| Path | Gates | Stock peak | Changed peak |
| --- | ---: | ---: | ---: |
| Slow clear | 5 | 14.890625 | 0 |
| Body | 18 | 53.606250 | 53.606250 |
| Neck | 18 | 53.606250 | 53.606250 |
| High finger first | 18 | 50.628125 | 50.628125 |
| High wrist first | 5 | 11.912500 | 11.912500 |
| Conflicting raw pad | 5 | 14.890625 | 14.890625 |
| Controller | 5 | 14.890625 | 14.890625 |
| Fast | 1 | 2.144792 | 2.144792 |

Diff of the 16 JSON records changed only the two clear peaks. On both clear paths the closest raw or posed non-wrist sample, padded by 12 mm, cleared the stationary radius-46 mm cylinder by 28.297 mm; padded wrist by 50.861 mm. This independent gap check uses the original envelope, not the moving mesh. Finger-first and wrist-first paths run into that envelope. The raw-pad challenge deliberately supplies an inconsistent little tip in the neck with the wrist still clear; it is a disagreement control, not a plausible player pose.

## Scope and limits

Only src/scenes/table/index.ts and queries.ts changed. After the ordinary broad gates, a slow, tracked live pass above an upright sleeping whiskey bottle may be rejected only if one plane separates the entire padded hand from the bottle. In pipeline/blender/table/build_props.py, build_whiskey_bottle, the radius at every profile ring is below 20 mm plus half the drop below the lip. The top 56 mm has radius at most 15.64 mm; even the widest rounded-square ring has radius below 54 mm, over 74 mm down. Linear interpolation between rings stays inside the bound. The plane faces the grip horizontally and rises with slope 0.5 in the projection. Its normal length scales the pad and one tick of speed allowance. Straight bones between safe endpoints are on the same safe side.

Both reported joints and posed chains must clear, including the wrist, palm and watch envelopes. No geometry is loaded at runtime. Missing data, controller, fast step, tilt, lower pass or uncertain separation takes the old path. This is conservative: false pushes may remain. It does not solve an arbitrary inter-frame finger sweep, and the fallback tests do not cover every invalid or tilted state.

STATED separately in B15403 e411964ac10dc851689f6093563ec1c6950513d6: the original nominal right approach crossed the glass with fingers at a grip height below the lip. That contact is outside the rejection by construction. UNKNOWN here: live B15218 trajectories, pre-close and held clipping, actual player motion, pours, full-night regressions and headset performance. No grip, pour, knock, model, tuning or spawn adjustment.
