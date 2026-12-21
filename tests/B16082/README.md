# B16082 · How to play in a denied private frame

[Change and tests](https://github.com/BrandonChurch93/VR-Poker/commit/3af770e89385f1b8eaabaee1f6b1abc4186a455f) directly on [V](https://github.com/BrandonChurch93/VR-Poker/commit/619f39edf7fe4176b8e9b39d88a35fed4cba5e40). The dialog omits the general controller paragraph only for an unavailable route. The headset heading and existing restriction remain, as do the separate watch instructions. No text changes, address, policy, lobby, Sit behavior or hostcheck changes.

[Three new cases](../page.headset-hint-b15665.test.ts#L137-L164) inspect the dialog appended by the real page builder to the stub document. A private denied frame has only the restriction in the headset section. A public denied frame retains both the instructions and the standalone directions. A normal top page retains instructions only. Existing lobby and link assertions remain. This is unit evidence, not an observation of a browser, host policy or physical headset.

No equivalent omission run found in available history. One start December 21 2026, 02:32:51.422 MST, estimate 30 s, hard kill 60 s, PGID 18522, exit 0 in 3.211 s wall. [Receipt](run.txt) with terminal styling and trailing spaces removed: 44 passed across four files. Product and test SHA-256 matched the run after commit. Existing dependencies copied after matching package and lock; only the external verified reference copy supplied to Vite. No install, build, deployment or repeat.

```
node node_modules/vitest/vitest.mjs run --project unit --maxWorkers=1 tests/page.headset-hint-b15665.test.ts tests/page.blocked-lobby-b15485.test.ts tests/tools.framed.test.ts tests/ui.ownpage.test.ts
```
