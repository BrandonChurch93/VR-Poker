# B752 / B763: a push squeezed into a run

Everything here is a reading or a tool's output; none of it is an approved picture or record.

- Code commit: `e0c6c727b9053cc37124c39d00b0769ae63c6a77` (branch `agent/rough-bodies`). `tree.txt` is
  `git status --short --untracked-files=no` on it when these were made: no line follows the heading.
- `failing_once.txt`: MEASURED on the code of `d6a50151` (before the mend), `tests/men.test.ts -t "stacks a
  man pushes"`: Donnie raise at tick 81803 of seed 3, 0.2908 m against 0.16 m.
- `passing_after.txt`: the same test on the code commit.
- `squeeze_test.txt`: `npx vitest run --project unit tests/men.squeeze.test.ts` on the code commit.
- `releases_built.txt` (B763 (2)): `npx tsx pipeline/look/bench/men_pace/proofs/b752_squeeze/releases_built.ts 2 1987 3`.
  MEASURED, whole nights of seeds 2 / 1987 / 3, rough tier: on the tick of every release's mark of every
  ante, push a bet, call, raise and match the keys of Vince and Donnie, the built right hold's distance
  from the table's middle. Every one of them is 0.16 m or more: the largest Vince 0.4719 m (raise),
  Donnie 0.4302 m (call). The stand-in's hand on the same ticks is at most 0.0985 m.
- `push_reach.txt`: `npx tsx pipeline/look/bench/men_pace/proofs/b752_squeeze/push_reach.ts`. MEASURED, the
  clips alone: over every step of every push's performance the built right hold comes no nearer the
  table's middle than 0.3955 m (Vince) and 0.3824 m (Donnie). The line's ring is 0.16 m.
- UNKNOWN: where the built fingers' tips are at those steps (the hold is in the palm), and where the
  table draws the pushed stacks on those ticks.
