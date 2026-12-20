# B14929 · Interaction candidate, independent clean run

Not all green. Detached lead/join-b14928 c7b76b5f02d38d0390f1b47365a909325e90fa76, tree 6ab437634d7f057d3e702de812cf3728d9702368, only parent 802f114e207b3ee382032ad9355de4de2dd112cf. No overlays or test changes. identity.log includes the raw blob delta, binary patch SHA-256 and kit blob identity. git diff --check passed. Separate proof branch from the parent. Verified an external git archive copy (manifest and prepareReferences covering 14 keys); no originals checked out.

| Group | Count or result | Seconds |
| --- | --- | ---: |
| All changed tests vs parent | 173/173, 27 files | 244 |
| Unchanged controls | 182/184, 25/26 files green | 487 |
| Room shader checks | 2/2 | 212 |
| Typecheck | exit 1, incomplete sparse checkout | 9 |
| build:play | exit 0 | 23 |
| Strict local hostcheck | 14/14 | 17 |
| Determinism | 6/6 | 15 |

## Two real assertion failures

controls.log lines 795 and 801, details 859–876. In both rough and film, tests/floor-cash-visible/visible.test.ts:87:16 expected man and got floor. Seed 1987, scripted right toss toward [1.4,0.9]. The control expects floor at 1509 and Donnie carrying at 1510–1557. No exact failing tick or coordinates were printed. Balance, single visible row and continuity assertions precede the failed check; this is not a reported shader failure. Neither the later launch nor rest assertion is cleared on this route. The other three controls in that file passed. The new left-hand hidden-cash seat test does not substitute for this route. No replay, retiming, baseline verdict or exception.

## Typecheck limitation

typecheck.log reports TS2307 in tests/faces.backed22.test.ts(13,26). The sparse checkout omitted kit/notes/third_reader/backed22.ts. The file exists in both candidate and parent as 0e921c5404c8fd21f358e156e7cce8c532d90499. This invocation failed; it is not a complete type verdict. No retry.

## Scope and evidence

Changed tests include 117 interaction cases, 19 paid peanut, one keys peanut, five paid ball answer, two comeback, 21 hidden cash and eight desktop field. The keys throw launched at 8551, hit Donnie at 8578 and returned at 8651; keys settled to Sal by 15016. The ball was held from 2206 and returned once at 2729, airborne at 2730. The showdown-fire tests used high-level scripted actions, not physical input. These results do not clear a headset or full suite.

Stock rough 142 compiled / 71 linked in 29,019 ms; film 216 / 108 in 175,057 ms. Shader, console shader and GL errors all zero; one developed print drawn in each. The strict --skip-build local check used the just-built embedded play site, not default dist or a deployment. site.sha256 covers the 128 retained files at out/B14929/play/site outside the checkout, verified with sha256sum -c from that directory. Manifest digest cba76d5790c5e8916b2bc2f76ceb6603e79202d7d931d797363c12285de22c61. No site bytes pushed.

check.sh records target, clock, free bytes, command, status and clean checks. B14929_OUT, VRPOKER_REFERENCE_COPY and EXPECTED_TREE refer to external logs, verified copies and the stated root. Single-worker serial groups, 5 GiB minimum, twice-estimate caps. Reused dependency files from the B14889 clean install after comparing package manifests, with separate writable caches. Initial external wrapper transcription included numbered lines and stopped before setup. A trailing number caused a wrapper exit 127 after the successful dependency check; removed before the first test. No setup or test was repeated. counts.log identifies the decompressed changed.log; changed.log.gz was compared byte for byte. SHA256SUMS covers the receipts.
