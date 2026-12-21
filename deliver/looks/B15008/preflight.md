# B15008 · L setup and provenance

MEASURED December 20, 2026, Mountain Time. The browser checkout is a separate, detached Git worktree at `f61b14f98e931ae7ce7a3dabcb382cad50e67450`, tree `e38c737f6088b6706aa1483d73efe4b5dab0c2c3`. The evidence directory belongs to a different worktree. No deployment, model, paid service, browser on a physical headset or external player was used.

- Approved tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` was archived by object ID to a separate copy. All 16 files matched their Git blob IDs. The 15 manifest hashes passed; all 14 distinct config key basenames were present. The measured worktree excluded the references folder.
- npm ci --ignore-scripts installed 123 packages. Before invocation, 17 GiB free. The browser invocations each had 16 GiB free on the same filesystem. Measured public directory: 3,897 files. All 3,897 files matched their Git blobs and totaled 233,683,166 bytes.
- The first invocation (5:30:52 PM, headset.log) began without all imported metadata present in the sparse checkout. A separate CPU-only inspection of the stock preset failed during module import in faces/rest.ts. The missing tracked data were added to the sparse checkout, with no file-content changes: the three body JSONs and sal.json in pipeline/blender, pipeline/heads/vince/presets.json, audio/FORMAT.json and parts/PARTS.json. All seven matched Git. The first invocation is retained for diagnosis, not used to certify the candidate.
- The CPU-only preset inspection then reached Donnie at 6704 and the player at 7064, with $20 due, $190 in hand and $60 in the pot. Those readings guided the choice of the built-in live preset and are not browser evidence.
- The complete second invocation (5:33:14 PM, headset-complete.log) began with an empty git status. The selected tests and helper were unchanged from B14995 evidence commit dca28f128e65c472d0d2536a8dc29fcdb35f9035. No script changes, test flags for skipping assertions or modified test timeouts were used.

```sh
VRP_SHOTS=1 npm test -- tests/engine.headset.test.ts tests/capture.headset.entry.test.ts tests/capture.headset.seatagain.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
```

The shell watchdogs around the command were 14 and 16 minutes respectively. The stock test writes its PNG to the ignored out/work directory. Browser gesture evidence uses the independent method in method.md, not an amendment to the suite.
