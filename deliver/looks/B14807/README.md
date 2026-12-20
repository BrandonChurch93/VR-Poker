# B14807 · Ranking-card arm and reading

**Trial 2 passed all four frozen cases and typecheck** on `c4df2c62f7bc54836bd621e5cf7cf3b39a270ebd` (agent/rank-arm-b14807, mouse.ts blob 0e7f55dbe1905f8bfdeb02008ea3f0a27d9e2405). No further rank trial. This is a mouse arm result, not a fix for the separate shop tap or a headset/render test.

Frozen before product changes: `1b994f170c591477e718334c3568ceeafb64d458` on public `802f114e207b3ee382032ad9355de4de2dd112cf`. Derived tests/rank-arm/night.test.ts from B14804 b5525acc5. No edits to that original or any existing test. Approved external reference copy: identical subtree 4af43bbcb, 15/15 SHA-256. Typecheck passed. Run: `./node_modules/.bin/vitest run tests/rank-arm --maxWorkers=1 --reporter=verbose`. Original numeric RANK rows in red.log; metres for positions and mm for summary distances.

## Trial 1: strict red, four failures

The left seated input matches B14804: room.v1 16:9 live byHands night.later 1987, no autoplay, pointer to centre, Tab, down 298, grip 320. First excess 303 and peak 678.934 mm at 352. The active wrist and sleeve draw shoulder both exceed the 560 mm two-segment length. Right seated also peaks at 678.934 at 352, first excess 299. The seated fault persists through reverse (675.492 mm) and release (659.267 left, 619.217 right). It is not an unreachable final reading pose: both settle at the KeyF target facing the eye. An unmodified grip is too far from the seated shoulder; clipping the wrist there would lose contact.

With E held from before the press through release, both sides stay within arm length but hit the head proxy going into read (left 458, right 457; worst gap −30.711 mm for each). These are bench ball clearances, not mesh measurements. The regression checks arm and head every tick, both hands, through an intentional left-hand $10 ante after HOME. Proximity probes against unrelated table objects are diagnostics, including pre-input overlaps. The separate unsolicited buy.card opening (B14806) is reported in firstMenu, contacts and moves, not scored as a failed arm or allowed to place an order. It occurs at 587 seated and 677 leaned. No fixture, timing or balance changes between trials.

## Trial 2: support the grip and clear the face

In src/hands/sources/mouse.ts, support the far ranking pinch from the shoulder along the pressed ray. Check the empty crossing against lean travel; the hold is not pulled back to a short catch. Existing on-arm follow applies during carry and recovery. F had been asking the leaning wrist to go straight to a fixed room target through the head. Ease the head toward the seat while bringing the reading pose with it, then restore the lean on reverse. The explicit E key stays down during this transition; the head does not stay frozen in its E pose. The selected grip, table, shop, face target and finger withdrawal code did not change.

| Input | Active pickup max mm | Read ticks within tolerance | Minimum hand / head gaps mm | Grip / free / HOME | Ante paid |
|---|---:|---:|---|---|---:|
| Left seated | 553.654 | 64 | 38.860 / 160.756 | 320 / 586 / 596 | 1073 |
| Right seated | 559.998 | 64 | 42.182 / 160.756 | 320 / 586 / 596 | 1083 |
| Left E | 542.857 | 53 | 55.249 / 106.411 | 410 / 676 / 686 | 1253 |
| Right E | 559.998 | 53 | 29.823 / 102.917 | 410 / 676 / 686 | 1263 |

Full green.log includes the actual hand/head traces, phase maxima and firstMenu. All four: 559.999 mm maximum over both hands including the ante, using both the shoulder displaced with the head and shoulderFor. Head speed ≤0.700 m/s, wrist speed <2.200 m/s, no under-felt penetration, zero pre-grip push. Grip held 266 ticks, 6 blend and 260 full, depth 1.743 mm, thumb error 0. Release within 91.903–92.055 mm of HOME, asleep 10 ticks later and no HOME drift. Exactly one deliberate $10 ante paid, no order or purchase. The independent unwanted menu event persists at the same ticks as red.

At the left seated grip the head was [0,1.1011173,.7410045] and wrist [−.0377956,.766,.3006547]. At the read the head was [0,1.2,.9], wrist [−.0210002,.9769998,.7169998]. In every final read snapshot, dot(rot(card.q,[0,1,0]),norm(head−card.p)) gives 0.942736 to six decimal places (about 19.484° off normal); closest wrist error rounded to 0.000 mm. The head at the end of reverse exactly matched the pickup head in all four, including E left/right [±.0783632,1.0826119,.6104478]. This measures facing, not text legibility.

## Static integration with B14788

git merge-tree from 180303f02 to the red test is clean (tree 91a2a485a6b169ecadc204eb8ba9d07c5bcc8a55). To green there is one textual conflict, both inserting immediately before “The close stays at the original pinch.” Preserve the full 34-line high-handle block followed by the full 27-line ranking block, including each block's own three closing braces. Expected combined mouse.ts blob **0d5b0f59c2cf29fdbc325e944de9ce106455ad40** parsed with esbuild in memory. High-handle requires a standing served item; ranking requires ranking_card. No combined product branch, shop edit or combined test run here. No assertion about other hand-busy, watch-up or off-centre approaches.
