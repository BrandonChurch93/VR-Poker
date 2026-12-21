# B15889 · Scoped compatibility diagnostics

Complete, zero diagnostics in the scoped check. [Stock B15893](https://github.com/BrandonChurch93/VR-Poker/tree/a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed), tree 6a36c12f6ec0e412e5b52c7efd7543e567f5788b. Compared with BN d8a7906215f926f64056f2ef6f153a3d72aac60a. This is not a full typecheck, build, runtime test, shader test, standalone transpile or Phase 7 clearance.

One invocation, 21 Dec 2026 07:41:34.774–07:41:56.421 UTC, exit 0, wall 21.637 s (30 s estimate, 60 s hard stop). Free bytes before/after 17439682560 / 17439035392. No retry, install, alternate baseline or fallback. [Observer locked separately](https://github.com/BrandonChurch93/VR-Poker/blob/51f524036d74de645d74a2088e8e472ad73b7124/tests/B15889/audit.mjs) outside the measured project:

    timeout -s KILL 60s node tests/B15889/audit.mjs ../b15889-stock

Detached sparse stock worktree, no tracked changes, only the authorized dependency link untracked. Git-blob verification on 3336 materialized files, including all 2607 exact TS/MTS roots under the original tsconfig and all non-library program sources. Package and lock blobs 841b22884a039c2b6c726156057367c02434f6a5 / 311fe9aedbe1735f976057892739a223459a5644. All 123 installed package metadata entries matched locked version and integrity and on-disk package versions, no missing nonoptional entry. This checks installation metadata, not an independent rebuild or rehash of package contents.

Node 20.20.2 and native Linux x64 TypeScript 7.0.2, unstable/sync API, one project snapshot; unchanged strict, Bundler, resolveJsonModule, isolatedModules, skipLibCheck, noEmit and original node and vite/client types. 3654 program files. Project config parsing, program and global diagnostic arrays all empty.

The entire src delta is ten roots: main.ts, hands/{moves,state,system,sources/mouse}.ts, scenes/table/index.ts and shop/{engine,hears,items,system}.ts. Traversed SourceFile.imports through checker symbols to declaration paths in that same program; de-duplicated files, not edges. Included src/core/facts.d.ts. Every one of 520 reachable local files (including 54 JSON) got individual syntax, bind and semantic calls. All 1560 result arrays were empty. No local triple-slash references, unresolved or missing edges.

| Import classification | Edges |
|---|---:|
| Local source | 2633 |
| Local JSON | 85 |
| virtual:vr-poker-facts → src/core/facts.d.ts | 2 |
| Two font ?url imports → vite/client.d.ts | 2 |
| External declarations: three 96, GLTFLoader 7, BufferGeometryUtils 9, SkeletonUtils 2, iwer 1, node:fs/path/url 3 | 118 |
| Total | 2840 |

External declarations and standard libraries are project context, not extra product roots. Coverage means statically recorded compiler imports, not arbitrary dynamically computed runtime requests. [Full JSONL audit](audit.jsonl) includes original options, declaration paths, sources, diagnostic arrays and timing. SHA256 acfb208d624ff208aa0e8cd1b088618012b283399625c7b1f998926cd4fee5d1.
