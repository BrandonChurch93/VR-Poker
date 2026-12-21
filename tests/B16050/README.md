# B16050 — joined V grip and test-scene checks

Clean detached 619f39edf7fe4176b8e9b39d88a35fed4cba5e40, tree 0db1e33e0db48615703f0c63b5b766670559820d. Each command ran once. No changes to source, tests, clocks or settings. This is not a hand.whole, night, live input, physical headset or full-suite result.

| 2026-12-21 UTC | PGID | Job | Available bytes at start | Estimate / kill s | Wall s | Exit |
|---|---:|---|---:|---:|---:|---:|
| 09:24:28–09:24:41 | 21416 | sparse prep | 16890155008 | 90 / 180 | 12.123 | 0 |
| 09:24:43–09:24:55 | 21972 | npm run hands | 15854768128 | 60 / 120 | 11.745 | 0 |
| 09:25:01–09:26:12 | 22602 | npm run determinism -- --full | 15567306752 | 120 / 240 | 71.116 | 0 |

All 17 core grip checks passed. All 10 phase0.throw checks passed at the stock seed 1987. The 97-tick states and both 240-tick takes matched. Frame 33 matched its fresh draw after frame 20, after frames 30–33 and on repeat, separately in rough and preview at 640×360. Frame 20 differed in both. Vite warned about deprecated inlineDynamicImports; no change made. The JSON is stock output including its default agent label, not an assertion of who ran it.

The prep.log trace records the checkout patterns, package and lock digests, nine pinned versions and independent reference copy made by tree object ID. The source references directory was absent. Each command had its own timeout process group. The shell checked at least 5368709120 bytes free before prep and each launch. Before each gate it also checked the exact HEAD, an empty git status --porcelain and 15 manifest successes. Gate invocations from the detached checkout:

~~~sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798"
time timeout -s KILL 120s bash -ec 'echo hands_PGID=$(ps -o pgid= -p $$);set -x;exec npm run hands'
time timeout -s KILL 240s bash -ec 'echo determinism_PGID=$(ps -o pgid= -p $$);set -x;exec npm run determinism -- --full'
~~~

The raw combined streams include the surrounding resource checks and timing. SHA256SUMS covers the three logs and the stock JSON.
