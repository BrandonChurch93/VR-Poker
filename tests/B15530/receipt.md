# B15530 · Generator stopped before geometry

The one authorized numerical start failed on module resolution. No rig, control, correction, material measurement, witness, interval or sampler check ran. No law was generated. The setup failure counts: B15442 (90497) was the first related authoring start and this was the second of three. No retry here.

## Frozen invocation

Clean f5a06368b7ebbe5ca7b292bef90141352bf53124, tree 503ccd2460ee627328bda557665d8ae30a7fa2a2. Job 31254, Dec 20 2026, 21:40:35.447491769 to 21:40:36.555740830 MT, 1.108 s. Estimate 240 s, cap 480 s, exit 1. No install; reused matching dependencies. The 123 entries of the installed package lock matched the pinned root lock by version and by integrity where recorded. Clean before and after, lazy fetch disabled, 10,568,306,688 B free, whole external reference copy verified 15/15.

    timeout 480s node_modules/.bin/tsx pipeline/look/bench/hands_tools/whiskey/bake.ts

- raw.stderr: 891 bytes, SHA-256 4aadb37d2d3cece43ad29b7b411f3f3d1d2f0a3a04789f70ea66b906b9fa60d4.
- law.stdout: zero bytes, SHA-256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.
- prefight.log (original filename): prelaunch source and asset hashes, tree and disk, SHA-256 f6ad833866721f0480880a432102d07f3d6c83b608fe30a4c02ca820f3248fe6. The files start, end and status contain the original UTC stamps and exit.

## B15531 · Static dependency repair only

The sparse checkout omitted a tracked preset. The import chain is bake.ts → skin.ts → hands_tools/hold_fit.ts → scenes/table/index.ts → glasshold.ts → sal/built/headdrawn.ts → faces/face.ts → faces/rest.ts. The last imports pipeline/blender/sal/sal.json (the reported missing module) and pipeline/heads/vince/presets.json. Both are now present by additive sparse checkout of unchanged tracked inputs at the same generator commit.

- closure.sha256 lists the 394 resolved local paths from a conservative text walk of relative import, re-export, literal dynamic and type edges, including .ts and directory index resolution. No unresolved local path found. It is not an execution trace.
- material.sha256 records 20 additional inputs including the four hand GLBs read by hold_fit.ts:60, two table GLBs read by wall.ts:46 and the conditional public/audio/manifest.json path in talk/system.ts:33. The six model JSON headers have no external buffer or image URIs. The face-row reader in laughbeats.tool.ts is reached only by a type import in laughs.ts:23. No draw system, browser asset loader, face tool or audio job is invoked by this generator.
- Both manifests verified 414/414 against the restored worktree. Local three module, GLTFLoader and both utility imports are present. Whole external copy verified again 15/15; manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83, approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. No product code, coefficient input, test, geometry or limit changed.

The static repair is not evidence of numerical feasibility. A final start would require separate authorization, the exact original recipe, clean tree, disk and hash rechecks and the original 240/480 s budget. No right/left transition, gameplay or headset result follows from this receipt.
