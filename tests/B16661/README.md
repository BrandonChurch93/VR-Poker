# B16661 — Vince's confiscated purchase under draw pressure

Observation only on e55813b0bd0dc8cfcc6dc042a731a515947b0840, tree 77a93e77bfd7a6a5407b559e05746ea44e855fc7.
No source or existing test changed. Passing observations do not mean the purchase was always visible.

Both rough and film produced the following visible shop-scene counts for bought.5. All samples contained 48 models with distinct IDs.
The column labels count the other eligible things before considering the can.

| Phase | 47 others: tick / copies | 48 others: tick / copies |
| --- | --- | --- |
| Player grip | 3044 / 1 | 3045 / 1 |
| Take request | 3584 / 1 | 3585 / 1 |
| First away | 3585 / 1 | 3586 / 0 |
| Catch | 3632 / 1 | 3633 / 0 |
| Rest | 3700 / 1 | 3701 / 0 |
| Last kept | 3743 / 1 | 3744 / 0 |
| Return message | 3744 / 1 | 3745 / 0 |
| Table accepts in air | 3745 / 1 | 3746 / 1 |
| After one isolated physics step, now on table | 3746 / 1 | 3747 / 1 |

The shop bought four strings and one can for $100 in total. The engine pulled 43 or 44 singles; all lay asleep within head view.
The test supplies resting poses, grip, three spray contacts and hand end. Standalone temper resolution orders the take; keepStep, shop publication, stepBought and the production shop drawer do the transfers and drawing.
These are sampled headless model counts and pose checks, not a played night, rendered pixels or a continuous flight simulation.

At 48 others, the player grip and ordinary returned purchase displace made.44. During the intervening away samples, that single reappears and both kept and back refuse a full list.
The test logs that result rather than requiring future versions to continue hiding the can.

## Policy constraint

The frozen B16653 full-drawer check requires every made row to remain on release. Its makeThing defaults (src/scenes/table/things.ts:1637–1643) are asleep, unheld, zero linear and angular velocity, on the table.
These are stable priority-zero rows too. A sleeping-only exception cannot respect that test without distinguishing otherwise equivalent rows.

If the rule is explicitly changed later, use one rule for both kept and release: allow a uniquely identified away purchase to replace only the last stable, unheld, stationary disposable made row, never a print, purchase, gripped or active prop.
Keep the existing limit and order of survivors. The ordinary appendDrawnThing purchase path alone also permits priority-one motion to yield, so it is not that narrower rule.

## Receipt

- [Setup](setup.log): 180 s estimate, 360 s cutoff, 2 GiB growth plus 5 GiB reserve; 8.0 s, exit 0, 15/15 detached reference checks.
- [Observation and controls](observation.log): 150 s estimate, 300 s cutoff, 1 GiB growth plus 5 GiB reserve; 16.3 s, 20/20 including B16613, B16653 and shop.kept, full tsc --noEmit exit 0.

Both logs are normalized for ANSI color, absolute worktree path and trailing whitespace. No retries or candidate run.
