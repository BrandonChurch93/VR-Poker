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
