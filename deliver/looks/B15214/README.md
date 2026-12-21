# B15214 · Donnie's free-hand check between wagers

MEASURED on clean a3783dc55e13914021334831deea31ef38e05cd2, based on O 51cc0f74089e92aee776461e6fcd7aab741c9f4b. No render, paid case, headset test, change to dialogue or game timing, or claim of a new night result. The B15108 six failures and B15120 one failure stand. In particular, the original Donnie after_draw paid case is **not** certified fixed by this focused check.

## Changes and limits

- Product only, in order: f80d77d80ed76209818d25e3b836ac13a00ba014 ports the two source blobs from 231795200bea2b335e45e3ff3c3d76cd3282345d unchanged. Then 111d1d6ce154880bf0df7108122e2f74ed9e8c5b adds the one-hand timing and saves the interruption clock. Finally 98ec885c11301abc282a6d306c63a3889d7a9f63 paces the lifted arc and checks that the body's last speech end is still the receipt's.
- New checks only: cd6cba16373004638b1184777cfadb8a187a76b8 and a3783dc55e13914021334831deea31ef38e05cd2. No edits to older tests. The two tiers use the same supplied actor asset tree as B15120, 6e058b53f86ef6042cb16dca6e057697a6d1b2fc.
- STATED by prior logs at 82bb476ccf07f06cf378620da1d829342716c251, deliver/looks/B15108 and B15120: contact 3629, words 3739–3990, own wager, then tick 4184 with only 120 known ticks. A 46-step (184-tick) booking fails. The later gap at 4500 is 871 ticks from contact, beyond the 768-tick limit. No widening the limit, borrowing from a wager, moving the speech or starting an expired reply.
- Only the missed Donnie clipper receipt, after matching words, at idle, left holding the fan, right free and another seat pending a turn can take the shorter path when the normal span will not fit. It requires the existing checks and at least 120 ticks. It reaches the same target in 12 steps, holds through step 17 (six inclusive full samples), withdraws over 12 steps and budgets a whole step at rest. Normal span always wins if available. The timing is immutable during a stroke. A peanut interruption retains only the clock for its existing lead-in, not permission to start over.

## Evidence

MEASURED B214-C, 35/35 in 9.48 s. Synthetic booking inputs, not paid purchases. The earlier successful windows at Sal 2272 twice, Donnie 2292 twice and Donnie 5036 still select 36, 46 and 46 steps respectively. Only the shown-card case uses both hands. In the 120-tick fixture, 4184 starts, 4232 through 4252 reach full share, 4300 is fully back, 4304 still at rest. A 119-tick window is refused. Checks cover normal preference, receipt and voice identity, interruption, short gap, busy and held hands, money, game queue, hand change, service, expiry and a peanut taking over without a restart.

| Tripo tier | Static max wrist step | Two look directions, worst step | Full poses | Worst index-to-target error |
|---|---:|---:|---:|---:|
| rough | 48.941 mm or less | 52.178 mm or less | 6 | under 0.000253 mm |
| film | 48.941 mm or less | 52.178 mm or less | 6 | under 0.000253 mm |

Static paired draws against the same state without the gesture: 491.551 mm peak right displacement, zero left wrist difference, zero right residual at both rest checks, zero fingertip seek error. Look changes and later A6.27 use separate pose fixtures. These use the 60 mm wrist, six-step contact, 12 mm target and 0.01 mm seek checks in tests/men.gestures.test.ts. The target is a rig point, not proof of skin contact, no clipping, or visible quality. UNKNOWN whether the complete live path has another blocker absent from the synthetic fixture.

## Accounting

External whole-directory copy verified before work. Install estimate 60 s, limit 120 s, actual 5.5 s. Free space above 5 GiB before each command. B214-A: sparse checkout omitted a required sound list, zero cases. B214-T: sparse dependencies missing. Both estimates 45 s, limits 90 s. B214-B on cd6cba1: 28/28 in 5.57 s, estimate 20 s, limit 40 s; peak 59.03 mm prompted pacing the lifted arc for more margin. B214-C on a3783dc: final focused tests above. B214-T2: after expanding the tests tree, missing helper modules and fixture files. B214-T3: restored the tracked dependencies, tsc --noEmit exit 0. Last three commands each estimated 30 s, limited to 60 s. No timeout or assertion changed. Logs include the failures. No more attempts made.

Adjacent open paths are separate: B15090 at 6666a102e120c61baff70aade243db02312d5af6 reports missing extra palms for Vince deal/before_draw and Donnie deal/after_draw/showdown despite leans. They share gesture.ts, physicals.ts and contactbeats.ts. Donnie's heat response has no targeted speech. Do not reuse a clipper speech receipt there.
