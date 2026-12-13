# B7560 — Engine-owner paper on `src/core/sampler.ts` ownership and change requests

- Basis: by file and `git log` on local tree (zero starts; zero edits under `src/` or `tests/`).

## (1) Ownership, branches, unjoined changes, and other writers since `0743e0b4e`
- **Is `src/core/sampler.ts` ours today?** **YES** (`BY FILE`: `src/core/` is the engine owner's folder in `kit/05-ARCHITECTURE.md`).
- **Branches and tips**:
  - Active checked-out scratch branch: `scratch/engine-b7212-reload-readout` at `0c2f9af91` (clean working tree; does NOT touch `src/core/sampler.ts`).
  - Sole offered branch: `scratch/engine-firstload-mount-first` at `a5da067f6` (over `0743e0b4e`, `src/main.ts +2/-0`; does NOT touch `src/core/sampler.ts`).
  - Paper branch: `scratch/engine-b6671-paper` (this commit).
- **Changes to `src/core/sampler.ts` not on `0743e0b4e`**: **YES, on three unoffered scratch branches only** (`git log --all --no-merges 0743e0b4e.. -- src/core/sampler.ts`):
  - `a310a2d7b` (`scratch/engine-b7183-sampler-prime`, `src/core/sampler.ts +6/-1` light-state prime before sample 0);
  - `7505cbdbd` (`scratch/engine-film-onepass-step`);
  - `e705dfa18` (`scratch/engine-lobby-warm`).
  - All three stay on scratch, offered to no one.
- **Who else has typed in `src/core/sampler.ts` since `0743e0b4e` (by `git log` on local tree)**: **Nobody** (`0` non-merge commits by anyone else; remote refs not fetched since `0743e0b4e` are `NOT READ`).

## (2) Typing a quality-team sampler change on written request (`kit/REQUESTS.md` + lead)
- **Would we type it?** **YES.**
- **What we would need in the written request**:
  1. Exact goal, scope, and target tier(s) (`rough`, `preview`, `film`; live, capture, or headset).
  2. Exact parameter/formula contract, stating whether it is strictly opt-in/additive (keeping existing callers and `film` stills byte-identical) or an authorized pixel/look change.
  3. Determinism and shader-compile bounds (no wall clock, no unseeded randomness, no post-Sit shader compiles tripping `B4561`).
  4. Acceptance check (which vitest row(s), still/diff check, or look check proves it green) plus lead authorization and start budget.
