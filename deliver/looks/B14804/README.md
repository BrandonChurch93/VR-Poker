# B14804 — Left ranking card: correct return, unintended shop visit

RED twice on clean B14794 (94cf328739c0421fe0f631a038c46d816e3c13c6) plus only the new test. Public test branch agent/left-rank-read-b14804 from 802f114e2: 24c43c1e then b5525acc508e7732d711d8dc661ea7ab427f7849. Run logs identify local equivalents and test blob IDs. Both typechecks completed (ranktypes1.log, types2r.log); rank1.log and rank2r.log preserve failures. The second trial traced touch and shoulder state, distinguishing the required ranking_card.pickup (src/core/activity.ts:123) from unexpected moves. Identical shared result fields except errors and trace. No third trial, scripted source, product edits or render.

For inspection parse the single JSON line after RANK in rank2r.log. errors gives first observed ticks, trace includes snapshots for first faults, controls and state transitions, far the peak arm snapshot, contacts the shop transition. Measurements run every tick; snapshots are selective. Positions in metres, summary distances in mm.

## First faults and scope

- t1 before aiming: conservative point/radius probes flag left stacks 9/11/13 and roll 0, right glass (knuckle3 −11.5 mm). t313 left wrist vs house −1 mm. Not mesh proof or evidence of a shove.
- t303 first reach beyond 560 mm, 572.353 mm. Peak t352 left wrist [−.0377816,.766,.3003661] from [−.2,1.04,.9], 678.934 mm; shoulderFor agrees. Input already at y .7656194. This exceeds the two segment sum, not a measured rendered defect. Inspect src/hands/sources/mouse.ts pickup/lean planning independently of shop touch.
- Both hands and head checked through t1338, minimum interhand clearance 50.803 mm, head 160.756 mm, under felt 0, peak wrist speed 2.199991 m/s. Right empty throughout. Neither this nor the correct return makes the row green.

## Ordinary input and HOME

Live byHands night.later seed 1987, room.v1 16:9. Aim centre [0,.7404,.161], Tab left, down t298, actual ranking hold t320 for 266 ticks (6 blend, 260 full, skin depth 1.743 mm, thumb seat error 0). F to read (65 qualifying ticks), reverse Shift-wheel one notch to return, move +80/+50 mm X/Z over 40 ticks. Carried 94.366 mm, up t570 at 94.027 mm from HOME, unheld t586 at 91.891 mm.

Requested [.08,.211] is inside the 150 mm return zone. freePlaceNear answers HOME [0,.161]; nearest dice.0 gap 6.032 mm at original footprint exceeds 3 mm clearance. Actual asleep t596 back at HOME, orientation check satisfied and maximum horizontal drift 0 through t1338. Left down on stack.You.14, through [.115,.74,.19] to [−.04,.74,.09], up: single push_stacks, $10 ante paid t1073.

## Unrequested shop opening

No new mouse down during withdrawal. L index gap 18.383 mm t585 while holding, 5.154 mm t586 empty, 2.674 mm t587 empty over stationary house face UV [.968,.701]. This crosses the 4 mm threshold; t587 input presses empty, actual touch presses [shop.card.pick], menu open, right fingertip 89.962 mm clear. t588 left gap −17.896 mm; buy.card observed with happenedTick 586. Shop still open after ante at stop; zero orders and zero bought.

src/shop/touch.ts:374–404 arms at distance and checks current hold, not release history, when interpreting the approaching fingertip. src/shop/menu.ts:114–135 emits buy.card on first opening, not a purchase. This is a real unsolicited visit during mouse withdrawal, not a wrong ranking pickup or placement error. The trace does not decide whether withdrawal geometry or tap recognition should change.
