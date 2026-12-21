# Sal's lean-back: static diagnosis only

No geometry test ran. No baseline, remedy, typecheck or passing result is claimed. Base 457cd2e72cf32e5102dbb8ace374dcd413c9cbea, tree 3d2bb1deda5154073a3c56e7b04dec0497fb7c5d. No files outside tests/B16391 changed. The driver is an unexecuted proposal outside discovery.

## What is distinct

The question is whether Sal's right wrist jumps on the lean's own step 5 to 6 when the lean comes from ordinary rest, not whether the preceding action should continue. The puppet reacts to the loss of a showdown, or a startle aimed at nobody (src/scenes/sal/puppet/respond.ts:94,176–180,214–222). Lean back has three variants (puppet/actions.ts:766), and variant 1 selects performance 2 (built/played.ts:268–269). The proposed driver never sets the variant, the pose, the action start or the lean history.

This is not the Dec 4 B385 left-card clearance fix, nor the issue of idle ending inside a cut sip. The latter's B5516 row is zero-based variant 2 (performance 3), a one-step idle, then a sip cut by another idle. The 60 mm three-night test in tests/men.wrists60.test.ts explicitly excludes Sal. No existing failing result on this particular non-cut lean is inferred from the earlier cut.

## Candidate cause, not a measurement

The file's named holds are home, table, lean_back_belly, table, home (steps 0, 4, 10, 38, 43; built/record.seated.film.json). In the earlier base's rough and film body records, upper_arm_R uses keys 0, 2, 3, 4, 6, 7, 8, 9, 10 in the approach. The ordinary integral-step sampler in src/scenes/sal/built/man.ts:485–494,829–866 chooses the preceding key. At a missing step 5 it thus holds 4, then applies 6. The generic transition chain lasts nine steps and has no unconditional release on step 6 (1935–1991). This is a reason to look at that pair of authored samples, not proof of how much the wrist moves. The standing-money guard, look, wrist limits and actual incoming mix all matter.

Only if an ordinary production lean independently fails and the right wrist is responsible: consider rebalancing that one right-arm sample within the existing four-tick hold using the adjacent authored right-arm rotations. Preserve the shoulder, fingers, left arm, both named endpoints, step count and all event clocks. Do not interpolate on substeps or retime the whole body. Reject a fix that transfers the peak to a neighbor, changes the shoulder or other actors, enters props, creates continuous drift, or changes an unrelated pose on re-seek. There is no candidate production patch here.

## Accounting

Planned envelopes were setup 5/10 minutes, baseline 6/12 minutes and proposal with regression checks 12/24 minutes (estimate/timeout). Only the setup envelope ran. The two later starts were consumed by sparse-checkout work, not geometry:

1. setup.log: pinned worktree checkout, detached copies by Git blob IDs, manifest verified 15/15, fresh dependency install. 9.513 s, exit 0.
2. While reading typecheck imports, git sparse-checkout add rejected the redundant --no-cone option. The worktree was already non-cone. The option error was counted as a failed setup start.
3. Manual relaunch without that option materialized only the omitted source/import path patterns; setup.log was copied and status and talk/adapter.ts lines inspected. No test or install was part of this relaunch. See checkout.txt for the saved command record.

No fourth start. The two later operations were not timed. Do not treat an unrun proposal as a tested fix.
