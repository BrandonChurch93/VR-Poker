# B15165 · Phase 7 coverage and B15173 visitor triage

Read-only census, not a new run. L is 77744960e84f712b58a7f8d3af8bb9789b1d02b8, tree f68a03791206c5a835b3e041dae07288944e29f9. B15162 at 2e91d82425422d59e28197448e85fc1114a9661d differs under src, tests and pipeline only in src/copy.ts. No assertion, input, deadline or product changed. Receipt IDs below are commit prefixes under deliver/looks, except historical journal entries at 7446b4ba:kit/PROGRESS.md (secondary evidence, not reread raw runs).

## Inventory versus results

Git trees, not this sparse checkout: tests/**/*.test.ts plus pipeline/**/*.test.mjs. The two latter paths count as units. The two lists in vite.config.ts:123–234,263–302 did not change membership.

| Revision | Unit | Nights | Browser | Total | Relative to d02: added / changed test files |
| --- | ---: | ---: | ---: | ---: | ---: |
| d02b2c427 | 1586 | 33 | 93 | 1712 | 0 / 0 |
| F 47fb7b45 | 1738 | 33 | 93 | 1864 | 152 / 8 |
| K 12ae8714 | 1755 | 33 | 93 | 1881 | 169 / 8 |
| L or B15162 | 1763 | 33 | 93 | 1889 | 177 / 8 |

- Last unfiltered npm test identified: B14591 on 7fbc86e34, journal line 1099. External cutoff 113 min, rc 124. Of 1780 files: 201 green, 19 red, one collection error, **1559 without a result** (1433 units, all 33 nights and 93 browser). Of 4037 reported cases: 3960 passes by subtraction, 60 failed, 14 skipped, 3 todo. Missing sparse inputs included kit/07, out/night and Tripo metadata. Separate B14597 on restoring Vince collection: 10 toothpick failures, not cleared by restoring inputs. Neither 1559 nor 1889 minus 221 is a current unrun count. No complete L report.
- Separate d02 unit slices, journal lines 1240–1262: by range 1–87, 88–100, 101–151, 152–196, 197–200, 201–300, 301–350, 351–500, 501–850, 851–1586 the red-file counts are 14,0,5,2,1,6,2,8,19,17. Reconstructed 1506 green, 74 red (including setup/time defects), 4 skipped files, 2 held (#259 tools.checks and #382 sheet). No action on held files. B14277 reported 22/93 browser files, 16 green and 6 red. B14320/21/27 additionally account for 14+9+14 distinct remainder files, including failures #27 and #54. Remaining 34 in this accounting were assigned separately; no inference that they were untouched.
- **No defensible untouched ordinary game, talk or hands job.** families.tsv reconstructs d02 descending Git blob bytes then C path tie break, omitting browser/nights. Rank anchors #55,66,124,141,202,259,312,382,396,1030,1447,1494 agree with historical labels. Unit coverage ranges include all 14 game, 76 talk and 266 ordinary original hands paths. All 356 blobs unchanged; range coverage is not an individual pass or attempt count. The other two hands originals are nights (mouse-press 5/5, stroke-calls 1/1 at B14875). Only new literal family file is hands.desktop-letters, run on K and L. A dash is absent path-level evidence here, not an untried case.
- B14870 7ed9ac2d files.tsv, filtered to game.* and checked all blob IDs against L: 246 pass, 10 fail, zero unknown across all 14 on 2e4a0c8. The same stay input cannot satisfy both game.controller-swap-exit:42,45 ($10 at 2802, card.33 at 3137) and controller-exit-windows/windows:12,63,127 (2837, 3141). Two swap failures at debit, eight game.controller-late-exit:27 at 3137 before path. B14291 reports 23 exits with one refund each; no double charge established. This is a conflicting contract, not permission to repin.

## Exact gate evidence

| Candidate | Unmodified subsets, not additive to other rows | Local play package |
| --- | --- | --- |
| F | B15052 56dac73 types, 301/301 in 47 added files. B15053 3b5f7bf7 shaders 2/2. | B15056 in 3ba0083 build.log: build:play 0, 124 files, 143821130 B |
| K | B15125 daab0c90 198/198 in 15 files; B15127 23a8e321 shaders 2/2. | B15124 bb9f83c2 clean embedded stamp, 124 files, 143829186 B |
| L | B15153 d5215edf types + 8/8. B15152 8502dab8 shaders 2/2. B15156 3303feb3: 46 passes, lean-camera/pickup right still timed out 32256 vs 30000 ms, released E and switched back unreported at external rc 124. No failed grip assertion established. | B15153 build:play 0, 124 files, 143837869 B |

K and L B15126 0048e21 / B15151 7bef9da: hand.whole determinism 6/6 each, same stock 23-hand seed 1987 night; not an ordinary visitor or coverage of view-dependent recovery. Latest standalone and strict-host proofs located: B15026 C standalone build and strict host 14/14; B15044 D 38518e72 standalone strict host including rebuild 14/14 and separate packed strict host 14/14. No standalone build + strict host result credited on F/K/L from a play stamp. D parts:made 0, parts 1 (1815/1838). Register 54566e61 and tools/parts.mjs c49aba37 identical D through L and B15162. Counted 22 F1 stand-ins and sound.tape.load in L register; no inference all other linked files still pass.

## B15173 · What a visitor could notice

1. Cash can silently wait. See B15179 for recovery and a separate physical overpayment question. Historical withdrawal:135 was a new click while cash was airborne. B14772 bb6912de measured 1.324 mm inside house, 9.184 mm outside ranking, single wager, $190 left. Explicit retargeting worked. Not evidence a second click cancels a wager. B14822 96a95fd6 handback:132 landed in 76 rather than 180 ticks from pickup, not a missing stack. Reserve-payment 1/6: expected windows miss Donnie 62316 and Vince 78636/61188; B14778 f82fdfd3 separately saw groups and landings, B14802 11751233 real Vince stack/roll intersections. Neither proves a lost pot.
2. B14875 5e60bb0a at 2e4a0c8: 21 green files, 8 red, 4 unknown (oneglass rough/film 5/9), 245/21/4 cases. shop.takeoff-table 12 failures, including actual delays: 21/123 orders over 5400 ticks, 12 already late at front. B15005 23fcde99: 14 late served, six short before payment, one unclassified. buying.ts:87–88,686–691 excludes behind-queue time from guard. No proof of lost money. Other nine failures: cuts 1, headturn 1, lookstand 3, rowswhole 1, b707 sip 1, b720 historical bankroll snapshot 1 and placer CPU 1. The $0/26 vs $60/10 at a fixed tick is not a conservation test.
3. B14871 123ca2b1 independent shop units: 2106 passed, 4 expected failures, 18 unexpected (15 nomoney order/plate, one fresh lighter broken-cap:152, two early XR Sal contact misses). Not generic ante locks. B14696 journal:1085 talk.siren 19/22, seed 2 timing crossing lockout, distinct from missing sound content. Historical heldlines negative control and whiskey timing remain unwaived, not L results.
4. B14886 2bc15446 rail spill with Vince temper response persists as a source-level risk, not a new L observation. L glass.ts:78 emits loss at source. shop/hears.ts:1547–65 tests held position with manAt, not landing; same handhold/target key prevents another response even after a pause. manAt and table glass/pour/pourdraw match fb08a31, but deduplication differs. Do not import the held B14900 delivery candidate. L does carry separate paid-flight attribution, desktop letter handling, rear-ten recovery and submitted-view guards. Its source game rules, shortcuts, moves and table-port match F; upstream inputs and motion still matter.

No new run recommended from these historical failures. Resolve conflicting expectations with the owner, account for missing receipts and setup separately, and do not equate a selected pass, a test timeout or a play package with a clean Phase 7.

## B15179 · Recovering the ante on desktop (L source only)

No demonstrated ordinary-input hard lock. A cash grip in either hand blocks the key (table-port.ts:137–141,583–590; moves.ts:330–336), without necessarily issuing move_refused for the UI. Tab parks the other hand rather than releasing it (mouse.ts:6455,6755). Switch back, drag slowly to your side and release. Let an in-flight wager resolve before making a second move. Rear cash recovery depends on stable support and current and previous views clearing both cash and home (hidden-cash.ts:136–169). A live desktop view can do this; stepped capture lacks the same signal (capture/api.ts:308,521–533,1022–1032). Do not assume every lost stack returns instantly.

Suggested existing How to play A entry: “Pay the ante or call. Set down any cash on your side of the line and let it settle first.” Longer README only if needed: “If a stack is missing, use a free hand to drag on empty space until your piles are out of sight. Look back and press A only if you still owe the ante.” Do not suggest blind repeated payments or change the printed key by physical location.

No new spoken line, overlay or world prompt. See kit 02:79,123,127,134–137,200; 03:169; 05:115; 13:116. The existing 6/15 s ante nudges use A1.m02/03 (game/night.ts:410–434; talk/adapter.ts:177; triggers.ts:203–204), with up to 1.2 s hold for pending payment. Addendum 003 A4 concerns men, not extra human guidance. A separate physical roll while the last loose ten is away is an open source question, not a finding of overcharge or lock.
