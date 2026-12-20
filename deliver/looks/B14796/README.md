# B14796 · Local desktop package and guest

The detached source was 94cf328739c0421fe0f631a038c46d816e3c13c6, tree 40497a46f51cad9e91f3017bcf20cf0af6dc8ccd. B14794.bundle verified against its prerequisites and SHA-256 06909440661a92df164cb32d6537b78257d6fa5c643fa20002c10971ee11cdce. The proof branch starts at 802f114e207b3ee382032ad9355de4de2dd112cf, not the private build. The external reference archive passed all 15 manifest checks and matched all 14 configured picture names. The source checkout excluded references. No product, test, pin or deployment change.

## Package

The clean build produced 128 files, 143,804,403 bytes. Stock siteHash SHA-256: ff31e619c9d23a4806c46fab339ea8ec49a610440ef8c27f7d0c5d59b01b3510. The manifest package.sha256 is relative to out/work/play/site and verified there with sha256sum -c. The original build report and stamp are included. The packer checked 3,820 members and both audio sets.

All 14 strict local host checks passed. The button required 7,392,412 bytes; the game requested 70,454,564 bytes through readiness. Each is 593 bytes above B14782, as is the package total. The host-summary extract keeps the request lists but omits machine details. Its cleanBuild=false means the checker used the existing clean package. Local permission is not a headset or live-site test.

With VRPOKER_REFERENCE_COPY pointing at the fresh external out/fresh directory, run:

    npm ci --ignore-scripts --no-audit --no-fund
    npm run build:play
    node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site --record ../seat14796-out/host.json

Dependency installation took about 5 seconds, the build 21.6 seconds wall time and the host check 16.8 seconds. Free space before each gate was at least 15 GiB as displayed by df -h.

## Stock desktop guest

The stock visitor exited 0 in 213.27 seconds, with zero missing files on the local server. Use serveDirs(["out/work/play/site"]) from tools/lib/frozen.mjs and substitute its allocated loopback port:

    node tools/visitor.mjs --address 'http://127.0.0.1:36415/?w=800&h=450' --seed 1987 --again --storage-refused --every 0 --out out/work/B14796/guest

All five pointer presses were on the canvas. The guest moved the ante (3927), checked (4825), kept all five (5660), carried two stacks to call (7234) and showed (8167). No direct move keys or page errors were recorded. Vince's tens won the 12-stack pot. At hand 2 ante (9577), Donnie, guest, Vince and Sal held $170, $170, $290 and $170, with $0 in the pot and $800 conserved. Watch help opened at 9759. The guest left at 10521 after a 540-tick farewell, unseated with Sit down visible. The drawing register still reports 23 stand-ins, no fallback and zero flagged.

## Comparison and restart

Both raw game snapshots are byte-identical to B14782 at 960bf8366052cdf973e4658ee5f7c4a3739ed689, with no timing or non-timing differences. The separate visitor record is not identical. See comparison.json for raw hashes and every differing JSON field, with no exclusions.

Storage was refused, writes were zero, neither saved value was present and the restart check reported no faults. On the same page both visitors seated night 2 and observed Donnie E3.04 at tick 13 (8 ticks waited here versus 6). Both reloaded into night 1, but the first observed speaker and line differed: Donnie E1.01 at tick 1 after 1 tick here versus Sal E1.02 at tick 252 after 240 ticks in B14782. Both were moment E1.m01. This is an observation after the hand snapshot, not evidence of identical dialogue on reload or of a particular cause. Other differences were run metadata, port and wall times only.

The four JPEGs are full-frame reductions of this run's 1280 × 720 screenshots: seated, end at the next ante, same-page again, and reloaded. The visitor and state JSON files are unmodified. No reruns.
