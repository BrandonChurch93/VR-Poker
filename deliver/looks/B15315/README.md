# W · Last isolated controller checks

MEASURED on clean 8396e3e267a1199b3ebc22afecf5b8cfd79ddcf4 after the [static preflight](../B15313/README.md). Synthetic CPU inputs only, not hardware. One invocation for both fixtures, the third and final start of each. No further starts.

## Preflight

Read both receipts and the B15306 red/green logs. Compared fixture blobs across red, green, receipt, W and disk, and checked that each product file on W matched its green commit. Verified public/audio/manifest.json present (blob 48219cb8271a9cbd58860769acc8e16d03320886), audio/FORMAT.json and the retained source inputs. Same external approved copy as B15313.

- tests/B15306/slide.test.ts 7d5bfbc98c499cfb26326546d0efe0833d15d45a. Red cd06a055c5466f990b7416386a872b50c4ef9dfc, green 214c276bc7fa16012e6ecf579a96a4e3497ff24d, receipt 0e5d689d189fba310acd58cc630098d385c2b034:tests/B15306/README.md. src/scenes/table/index.ts ab8a671a12486642a7d6611d43c49582d9e92678.
- tests/B15307/head-only.test.ts 260f5c8b8239233a29a72cedadb050f3ea8bed1e. Red e9d8c891a4b2fe0ad3eb0968fea70a36ce30c52a, green 55bbf1c49e44caf1d37dfffb2d3e1e2c5879630f, receipt 693b34c76d6117d71c06ae562122fb116fa18fb4:tests/B15307/receipt.md. src/hands/system.ts 0f8bc1e215abe6da76b2f33e351502cbc140b629.

## Result

Job 77569, December 20 2026, 8:15:42–59 PM MT. Free before 5,745,272 KiB, after 5,745,280 KiB. Estimate 120 s, cap 240 s. [Vitest 4.1.12](fixtures.log) passed 3/3 in two files, 14.76 s, exit 0. Log SHA-256 4fb6d11496c7dfa797fa2d55cf7d0a1cc840215eb117e28abc5592ada6d83fe2.

`timeout 240 node_modules/.bin/vitest run --project unit tests/B15306/slide.test.ts tests/B15307/head-only.test.ts --maxWorkers=1 --testTimeout=60000 --no-cache --reporter=verbose`

- Slide: category, camera and buy at 1474, 1528 and 1582. One $40 debit. Single close 2105; still in flight and unowned at poll 2112, receipt 2112. First grip timestamp 2112, owned by right at poll 2113. Left retained the house card as right lifted and released the camera. One camera only.
- Watch: Help opened at 506, down at 562, up at 583 with continuous contact or 595 after withdrawal. Both 90-sample windows retained a single press and Help stayed open. Both fresh taps closed Help; their exact closing ticks were not logged. Minimum clearance 4.978 mm.

The W siteHash matched again after the tests. Neither fixture ran against a public address.
