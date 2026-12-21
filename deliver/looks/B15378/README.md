## Final 3/3 RED — do not count as green

One launch on clean 8c6512347bf08b33e35ef36d1e28b0ffe9ef2445, tree 4bffe717c640ee404dc83bf248c129a485916db0. External copy: 15 hashes OK and 14 configured keys present. Available disk 12152576 KiB. Budget 40/80s; wall 8.924s; exit 1. Unedited three.log SHA256 eb9b048382019f441697023ffee9ff1975ba187a8be05d440ba4c110f83946e0. [Pre-launch offline analysis](https://github.com/BrandonChurch93/VR-Poker/blob/e21bedb5db13a14d4ac99c1cbb66f0dc178507a2/deliver/looks/B15378/README.md).

~~~sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/lighter-copy-p)" NO_COLOR=1
timeout 80 node_modules/.bin/vitest run tests/B15378/rear-five.test.ts --maxWorkers=1 --no-color --reporter=verbose
~~~

### First inspected segment

1456 accepted slots 1 and 4. First inspected interval 1456→1457, last 1545→1546 inclusive. SWEPT.trace starts with tick 1457 and contains all five xyzw quaternions each tick. FIVE.issues includes both endpoints of the sole failed pair. The 1456 start was not itself a swept interval from 1455. On 1456→1457 both cards kept XZ and orientation; slot 0 remained at Y .00045 m and slot 1 climbed .00045→.0017596532335324155 m. Initial q values:

- Slot 0: [−0.6457426922478259, −3.9540336056704715e−17, 0.7635550899630816, 4.6754264844797864e−17]
- Slot 1: [0.7100850663266307, 4.3480170179962216e−17, 0.7041158985422105, 4.3114664068924025e−17]

These are horizontal boxes. For each of the four horizontal edge directions n, compute absolute projected center separation less the sum of the two projected half extents (31.75 mm and 44.5 mm along each card's own axes). Gaps −33.324, −17.032, −45.836, −12.186 mm. Y gap −0.300 mm. The start already intersects. The vertical lift opens the gap monotonically, reaching contact at 0.22907 of that segment under linear interpolation. TRACK also shows the same positions at 1453–1455, but not their quaternions. No earlier overlap duration asserted.

Test line 254 failed: 777 enclosing-ball and 122 axis certificates out of 900, one missing. All 344 turning segments had at least 11.4196 mm enclosing-ball gap. Peak step 49.7524 mm, peak turn 5.6412 degrees, observed not asserted after failure. No retries.

|Slot|Accepted|First rising sample|Home|From first exit|
|---|---:|---:|---:|---:|
|0|1457|1462|1537|150|
|1|1456|1457|1531|143|
|2|1457|1472|1544|155|
|3|1457|1467|1537|148|
|4|1456|1477|1546|158|

The captured ledger retained all originals and all 52 distinct cards without a charge, swap or accidental play. Right fan retaken 1669, check 1708; You to Vince before draw, 190 dollars each, pot 40, total 800. No other observer issue logged. This does not override the failed intersection assertion.

### Read-only risk review

- letgo.ts:643–673 only groups matching elbow paths. Positive goK never restarts: five ticks is launch spacing, not a proof for unequal route lengths. A lone first return may already be rotating before its peer is known. A later peer at goK ≥ 5 and no waiters takes the old single route. Cards can catch up.
- A zero-progress peer can be re-sorted before lift; after goK reaches 1 it cannot. Opposite sides use different elbows and are not scheduled together. Their row approaches can cross at the same height.
- No shared reservation survives removal. Each remaining card keeps counting its own wait (letgo.ts:677–693), so a removed leader can leave idle spacing but not deadlock a follower. An inactive path is disregarded and cards.ts:343–353 clears go fields on dropHomeWay.
- Five grouped launches can add 20 ticks of waiting plus the lift detour. Latest observed return had 22 ticks to spare; this code does not budget from first exit. For a 76-tick path and 20-tick wait, acceptance after 84 ticks from exit would miss the 180 limit. No general deadline guarantee.
