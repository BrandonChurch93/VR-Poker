# B16226 — viewer recovery at live source start

The [test](ear-recovery.test.ts) is the only change from AI 04558ed03a54a82bb3687d14c869b74be0e0c641 to 2e4a37b2b0e830996fac57ba76113affa616ce6e, tree 291b625c86236176fcfb33870888ee08b468e832. The test's SHA-256 is identical in the unit and type logs. No production or existing test files changed.

## What the simulation demonstrates

The session and input adapters, engine, hands system, loader and live player are real. The frame poses, controller, table, audio data, clock and nodes are simulated. The test writes controlled sound rows with addSound and calls player.sync on stepped world states. It does not exercise the renderer, actual WebXR, a browser audio thread, a device, audible quality or the talk system.

- Both cases follow a right controller through the hands system. One HRTF panner follows its wrist while the head leans. A null viewer holds that head; a recenter request remains pending until the floor pose is available. Rejected frames are not stepped.
- Release: Sal's delayed line starts at offset zero on the first recovered tick with the listener already at [−0.12, 1.18, 0.8], facing approximately [−1, 0, 0]. The listener was sampled inside the fake source start, not inferred after synchronization.
- Stop: the stop row evicts the waiting line during the gap. Releasing its file never starts it in the observed recovery or following tick. Both cases retain the same loop and panner without a stop.

## Starts and limits

Dec 21, 2026, MST. Each group guarded at 5 GiB (5,368,709,120 bytes) immediately before use, with a group kill at twice estimate. These are all three starts; no retries. Logs remove terminal styling and trailing spaces.

| Time | Free bytes | Estimate / cutoff (s) | Actual (s) | Result |
|---|---:|---:|---:|---|
| 03:45:53 | 6,914,101,248 | 45 / 90 | 0.704 | [Setup](prep.log), exact AI and existing locked install, 15 external references verified |
| 03:46:28 | 6,914,035,712 | 75 / 150 | 8.562 | [Serial unit tests](unit.log), 60 passed: 2 new, 58 stock |
| 03:46:41 | 6,914,031,616 | 90 / 180 | 1.606 | [Scoped typecheck](type.log), exit 1, three TS2339 diagnostics |

Node 20.20.2, Vitest 4.1.12, TypeScript 7.0.2. The [setup log](prep.log) includes package-lock.json SHA-256. Commands from the repo root, using the locked bins:

```bash
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16226/ear-recovery.test.ts tests/B15303/resumed-viewer.test.ts tests/{capture.headset.seatagain,talk.heldolder,livesound.player}.test.ts
node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B16226/ear-recovery.test.ts
```

The scoped invocation reported missing ManState.heldBusiness at [gesture.ts](../../src/scenes/men/gesture.ts#L117) lines 117, 168 and 247, not in the fixture. The [module augmentation](../../src/scenes/sal/puppet/system.ts#L64) lives outside the selected root. This was not a passing typecheck. A full-project typecheck including that declaration was not attempted.
