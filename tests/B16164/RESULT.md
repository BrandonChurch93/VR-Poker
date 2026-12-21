# B16164 — AF play package stopped before build

MEASURED Dec 21, 2026, 03:21 MT. One authorized package start, 300 s estimate, 600 s limit. No retry. The detached source was clean before installation, before typecheck and after the stop. The checkout omitted two imports, so this is not evidence of an AF source defect.

- AF commit e81f0da73b5a07b8015e124b4c3e63c38ba238c3, tree c090a69ad1d312dec61ebeb7e6fa9be58c4710d4, parent d801855e8157c25184f2fd7193deef620707de57.
- External copy manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0; 15/15 digests matched. The sparse worktree did not include the originals.
- At least 5 GiB free before each launched stage. Node 20.20.2, npm 10.8.2. Root npm ci --no-audit --no-fund passed, 123 packages. npm run typecheck exited 1.

```text
src/sound/index.ts(21,20): error TS2307: Cannot find module '../../audio/FORMAT.json' or its corresponding type declarations.
tests/faces.backed22.test.ts(13,26): error TS2307: Cannot find module '../kit/notes/third_reader/backed22' or its corresponding type declarations.
```

Both paths exist in AF tree metadata: audio/FORMAT.json (32db6a0b515180eb46200ead3eaf40f857f2bd29) and kit/notes/third_reader/backed22.ts (0e921c5404c8fd21f358e156e7cce8c532d90499). Neither was in the selected sparse inputs. No build:play, hostcheck, archive, comparison with X, or deployment occurred.

## Three starts including setup

Times below are Dec 21 MT from the Git reflog, object and external file timestamps, stage guards and npm log timestamps. They describe one installation and one typecheck, not three builds.

1. 03:19:03–03:19:06. Shallow no-checkout blobless clone on AD 383d0a9, metadata inventory, then bulk Git fetch of object IDs with blob filtering. Failed with bad revision on the manifest object; no installation.
2. 03:19:10–03:19:18 for the external copies. Individual cat-file blob reads by ID succeeded, including the manifest; all 15 digests passed. Sparse planning checkout recorded at 03:19:23. Read the prior X inventory and staging evidence, without running the application.
3. 03:21:38–03:22:22. AF fetched and pinned, unchanged reference tree, external hashes rechecked; sparse expansion 03:21:45–03:22:04. Installation 03:22:06–03:22:12; typecheck 03:22:12–03:22:22. The command chain stopped at the two missing imports. No fourth start.

## Scope of the diagnosis

The prior X [package receipt](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/RESULT.md) records successful sparse stock typecheck and build:play, not its full sparse specification. Its evidence tree contains both omitted paths with the same Git blob IDs as AF. The [staging receipt](https://github.com/BrandonChurch93/VR-Poker/blob/fcc35d3ea3d8a1c49cc0d5a8491ef719d2feb94d/tests/B15938-staging/receipt.md) covers sealed bytes, not a fresh build.

This checkout selected audio/music/source and audio/LEDGER.csv, not /audio/FORMAT.json. It selected kit/shared, kit/addenda, progress and build order, not /kit/notes/third_reader/backed22.ts. Independently prepared stock AF checkouts including both exact paths alongside the source and tests should resolve these two imports without edits. This is a path diagnosis, not proof that AF passes typecheck or builds elsewhere. B16164 remains closed.
