# B15785 #2 · BJ native tab trial with a name-only launch diagnostic

Preparation, not a result. [BI #1](../first/README.md) consumed one start, stopped at the command-line check and produced no game observation. Two starts remained at this lock. This is the same effort, not a fresh quota. No separate browser probe or automatic retry. A GO covers #2 alone.

## Scope

Use [BJ production](https://github.com/BrandonChurch93/VR-Poker/tree/cb421301d794a71b2e59bc953fc0ccbd10a1186e/tests/B15789), commit 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487 tree c140061cfed4e5c603cd09c24ab50f5b584045e9. The [BI to BJ change](https://github.com/BrandonChurch93/VR-Poker/compare/09a7d21af6803e885878c3ddf790945e28658a61...4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487) affects only src/sound/visibility.ts: a trusted later press can nudge an owned pending wake, not a pending suspend. All audio packs and the audio index remain byte-identical. Reconstructed separately: 97 BI-identical files plus 31 verified regular files, 128 files and 143874517 bytes. Do not substitute BI or alter the prior receipt.

Keep the [original controls, timing, input, audio thresholds, deadlines and shutdown](https://github.com/BrandonChurch93/VR-Poker/blob/55df8db13234151def10efb2304d22f6727095a1/tests/B15785/README.md) unchanged. One T4, one headed Xvfb Chrome 159.0.8154.6 with stock sandbox, one normal BJ visit only if every preflight passes, 275 s estimate / 550 s hard including preparation and stop, worker 310 s. More than 5 GiB free at all original boundaries. No new switches or changed values, no visibility override, no forced refusal, no audio hooks, no PCM retained.

## Strict gate and interpretation

The pinned Playwright coreBundle.js converts ignoreDefaultArgs true into ignoreAllDefaultArgs (65413), uses the explicit argument list (41586–41587), passes it to launchProcess (41616) and then childProcess.spawn (10338). The executable is the pinned Chrome ELF, not a shell wrapper. This does not establish that Chrome reports the same switches after startup. No retained evidence identifies the extra switch in #1 or justifies changing the launch command.

- Compare the spawned child argument array after the executable with the original ten arguments in memory, including order and values. Fail if not identical. Independently require all ten exact arguments in Browser.getBrowserCommandLine and the original zero unlisted switches, excluding only the two previously accepted empty flag delimiters.
- Keep the count, comparison boolean and switch names only. Names must start with a lowercase ASCII letter followed by up to 62 lowercase ASCII letters, digits or hyphens and terminate at the first equals sign or end. Suppress malformed names without suppressing the failure. Never retain argv, values, environment, profile, executable or other paths.
- If the launch argument list matches but the browser reports an extra switch, stop before WebGL, tabs and navigation. This differentiates an explicit launcher mismatch from a discrepancy in Chrome’s report; it does not prove why the switch appeared or whether it is safe. It cannot retrospectively identify the #1 switch.
- If clean, proceed directly to the original hardware and trusted blank calibration gates, then native Sal interruption, pre-key clock observation, Backquote, isolated digital matching and first turn. Automatic running before input is not proof of pending-wake recovery. Suspended before input and advancing after is temporal evidence only; no claim about promise state, event counts or unique causality.
- No #3 without independent review and GO. A repeated mismatch is not grounds to relax the gate. Reserve the final start for an evidence-backed way to preserve the command and all gates, or leave it unused.

## SHA-256 lock

- Site: bac4d88559ba20a71bce2ddb65476dabb448e196b2d32f7ce765c61b5402142a
- Pin: 0e3d78ed0d917323839a64d55d12e96a55fed4f9af9432f710e4641cb2db663e
- [Observer](observe.mjs): 1273e0cb352eaafaab97aa1515a84af6121b627a9ef969e88c11d095ab6cf18b
- [Unchanged analyzer](../record.py): ccb5931a5480d1ec2adcfa240892303506a9c14b9fc9e4d90c0860f9d24fa211
- Private operator inventory: d26519bd1f283c6bf78ca09be8d5463480a4b5f756ab5415dc14b7c6d92d212c
