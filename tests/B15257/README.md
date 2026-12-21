# B15257 · First paid dart contact, not release

Q 7594175b506ef163df656bebf353d59ac9411f7e. Isolated branch, no game changes. First job red 0/3, no new coverage. Tests here are an explicit diagnostic; do not join the failed job to a green suite.

## Attempt history

B15075 (33520076e) reported 312/315 paid aimed cells on F + J. B15109 (dda5db78f) ran 21 paid launches on F, 18 distinct impact cells. Early ante launches at 1178 hit at 1195/1196. Releases at 1650 in deal hit at 1667/1668 in before_draw. All six deal and before_draw launch receipts showed first deal at 1650. B15110 on J put an unlit single, not a dart, into deal at first pending deal + 240 (1277 to 1517). No prior late-ante dart flight to first deal contact identified with the gate referee. Not the B14857 superseding release, B14860/865/935 desktop timeout, or injected dart tests.

## First job

Live night.later 1060, two simulated tracked controllers and ordinary decisions. Same B15109 house card purchase, pickup and aimed stroke. First pending deal at 1255 following shuffle_started 1254. Forecast 1495 after the normal four-second shuffle. Three closed wrist ticks then open at 1478 for Sal and Vince, 1477 for Donnie. No physics, clock, stage or decision overrides. Each bought.1.2 struck its intended man first at 1495, but the stage was ante. All failed at the natural dealer timeline assertion (line 261); assertions after that point did not execute. The correct answer cannot be inferred from an elapsed shuffle alone: src/game/night.ts:443–448 also requires mayMove. Sal was idle around contact. This log did not isolate the gate.

| Target | Confirmed use | Game tick | Line start | Actual pre-step deal | Pot push | Hand end | Next turn |
|---|---:|---:|---:|---:|---:|---:|---:|
| Sal | 1496 catch | 1497 | 1649 | 1844 | 5736 | 5876 | 7131 |
| Vince | 1496 catch | 1497 | 1649 | 1650 | 5542 | 5680 | 6937 |
| Donnie | 1495 bounce | 1496 | 1649 | 1650 | 5542 | 5680 | 6937 |

All reached settlement before the stage check: one $20 house debit, $160 showdown award to You, payout, physical stack reconciliation and a new 52-card deck with matching seats at the playable next turn. Motion rows are rough Tripo wrist bones and drawn head center on the world after the listed input tick; no extra reach registered. Peaks from hit through +120 ticks in mm L/R/head: Sal 230/337/41, Vince 6/584/6, Donnie 56/258/34. Movement includes ordinary play, does not prove a gesture or visible grip, and ends before the line starts. No audio playback, render or hardware claim.

## Job bounds

8/16 min assignment. Verified external manifest, 16 GiB free. Compiler 25/50 s each: first exit 1 TS2339 key.id (string), TS2451 local order collision; corrected logging and variable name only, second exit 0. One all-three job 90/180 s, 02:46:16–02:46:59 UTC Dec 21, exit 1, 43.11 s. No retry. SHA256 deal.test.ts 8680fed7e3f4f2959b12a1c2e52e7151770ac7877a491a7b0c416e5bcb063761, attempt.log e286af66b8fb1e17d17e3e6937b0302d763e64e56be48dd444b84631ec0403cf.

    timeout 50 node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15257/deal.test.ts src/core/facts.d.ts
    timeout 180 node_modules/.bin/vitest run tests/B15257/deal.test.ts --maxWorkers=1 --no-color
