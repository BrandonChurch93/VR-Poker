# Work of the shop's that is written and not committed as code

Kept here so that it is on the branch when the shop's builder stops (the lead's mail B445, Dec 4, 2026).
Nothing in this folder is loaded by the page or by a test.

## `props3d-b381.patch`

A change to `src/shop/props3d.ts` for the lead's ruling B381: the extinguisher's hose and handle brought inside
its kind's row, and the roll of quarters made 4.4 mm smaller across. It is not applied on the branch.

MEASURED on Dec 5 (sandbox UTC), applied onto `5297bc02262d2144c287cf84a708e0b025fd541c` in a second tree:

- `git apply --check` passes; `npx tsc --noEmit` 0 errors; `npx vitest run tests/shop. --project unit`: 39 files,
  454 passed, 0 failed.
- The model against its kind's row, in mm over the row in x, y, z as the drawer sizes it: the extinguisher
  -2.2, 0, -2.2 (as it stands on the branch: 65.4, 0, 3.6); the roll of quarters 0, -0.2, -0.2 (as it stands:
  0, 4.4, 4.4).

Not done with it: no picture of the two models was drawn after it; the whole test was not run on it; B381's
test that no model is over its row by more than 1 mm is not written (five others are still over: whiskey bottle
25.6 mm, peanut bowl 20.3 mm up, a dart 11.1 mm, beer 11.6 mm, lighter 8.9 mm).

To apply: `git apply pipeline/look/bench/shop_tools/owed/props3d-b381.patch`.
