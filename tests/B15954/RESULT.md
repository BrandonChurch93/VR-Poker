# B15954 · H packaged desktop opening

The stock clean visit passed. A real Sit click led to a seated live game and one Web Audio start for the correct shipped Donnie recording. This is not an acoustic test or an observation of later poker controls. The visit process returned 0; the enclosing shell reported 1 after all post-check output. That discrepancy remains unresolved.

## Identity

Tested detached a9fbcc94274ea34879e24688003976a44f2c963a, tree ab8169f0eedb6b5b2bf0349e249262af6977f91a. Only the two PLAYED indexes changed from e504a80adae7f5f042acf8d2aa65b1cb0d00da66. No evidence in the tested tree. The full public tree 9b3d275849ff1fefce3391349e7805eee86095b0 matched Git byte for byte.

Separate sparse checkout with complete src, tests, tools, public, config, script and parts. Node 20.20.2, npm 10.8.2; existing dependencies copied after package and lock comparison. VRPOKER_REFERENCE_COPY named a separate verified copy. All 15 hashes matched, and its manifest matched Git. No install, deployment or paid service.

## Execution

Preparation preceded authorization. Times are 21 December 2026 Mountain Standard Time, durations from the command clock, not simulated game time.

| Stage | Start | Estimate / stop (s) | Observed s | Exit |
|---|---|---:|---:|---:|
| Prepared checkout identity and file checks | 01:18:34.884 | 45 / 90 | 1.507 | 0 |
| npm run typecheck | 01:18:36.391 | 20 / 40 | 9.411 | 0 |
| npm run build:play | 01:18:47.582 | 40 / 80 | 21.966 | 0 |
| External seal guard 1 | 01:19:11.676 | 25 / 50 | 0.505 | 1 |
| External seal guard 2 and private archive | 01:19:33.404 | 25 / 50 | 5.408 | 0 |
| node tools/packed-visit.mjs out/work/play/site clean | 01:19:42.034 | 90 / 180 | 17.016 | 0 |
| Rehash and archive comparison | 01:19:59.053 | 10 / 20 | 1.604 | 0 |

The [first failure](first-stop.txt) is in the external inventory guard. [paths.mjs](../../tools/lib/paths.mjs#L36) uses the short revision for [packing](../../tools/build.mjs#L74-L76); the guard incorrectly required a full SHA there. Only the external guard was corrected with authorization. The second pass required the exact Git short SHA for pack and build metadata, independently required the full SHA for HEAD and the clean stamp, checked the stamped index hash, empty build failures, every listed file and size and computed [all hashes](site.tsv). There was one build and one visit.

The [visit output](visit.txt) records exit 0. The enclosing shell used errexit for post-checks and reached its final UTC timestamp at 08:20:00.661517402 after the successful comparisons, then the command runner reported exit 1. No rerun. Free space 15,760,027,648 bytes before typecheck and 15,487,807,488 after rehash, above 5 GiB throughout sampled boundaries.

## Scope and seal

The [stock observer](../../tools/packed-visit.mjs#L45-L107) used the clean mode, seed 1987, 384 × 216 query and no autoplay. It verified one full default request per tracked resource, decoded-byte identity, one start with offset zero and duration 3.99 s, no loose voice fetch, missing file or page error. The [browser](../../tools/lib/browser.mjs#L7-L23) is muted. Offset is not wall latency. Three stepped ticks after seating do not establish voice synchronization, audible output, a hand or exit. The [lobby image](lobby-still.png) comes from the stock build, not a seated screenshot. No browser play image was emitted by this command.

The pre/post [inventory](site.tsv) matched exactly: 128 files, 143,887,038 bytes. Each of 3,162 indexed audio members matched the corresponding checked-out bytes; the player manifest matched after removal of record and listenFirst. The private archive compared cleanly to disk before and after. No archive is included.

- Site SHA-256 (sorted relative path, LF, then file bytes): 149b4c2137c445781db32e961b4c8d3edddeca843aaa69af24f01523141c23b8
- Inventory SHA-256: f0519c7c24c439209c5ca08ec46d6a41810298e52dabb5a868eb6e868dd93388
- Index SHA-256: 33a9d97de5fd8fe8ac8683f63de063e008cdbb37d4bb95a609e1a38b4047b264
- Private archive SHA-256: f8497d9a1617e5cba5f4b98ce9b9614d910a663b39c9452a5a0349e580c32d83
