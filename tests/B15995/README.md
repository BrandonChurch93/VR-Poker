# B15995 · Third and final start: rejection between draws

[Product](https://github.com/BrandonChurch93/VR-Poker/commit/da473a187f1a2a34dd29a8f452e9c8420a193030) tree e11e63294d898f3efc13adbf6d2d5e612fb4c747 and this evidence are separate children of [S](https://github.com/BrandonChurch93/VR-Poker/commit/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206), tree c37167be2676b8d499c251dcb299f5814af715ca. Both fixtures were untracked beside the two production edits for the sole run. [Previous starts](https://github.com/BrandonChurch93/VR-Poker/blob/531d232d32b678ca099fa9dd8ee578d35a2f7785/tests/B15995/README.md) covered refusal before draws and successful pending wake.

## Unpatched S: code analysis only

No new baseline run. [S's suspended scan](https://github.com/BrandonChurch93/VR-Poker/blob/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206/src/sound/player.ts#L1300-L1332) retains an unheld cut still within the original file while the resume is pending. [Rejection](https://github.com/BrandonChurch93/VR-Poker/blob/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206/src/sound/visibility.ts#L41-L58) marks refusal but does not inspect voices. An immediate [retry](https://github.com/BrandonChurch93/VR-Poker/blob/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206/src/sound/visibility.ts#L136-L142) can reopen the clock before the next draw sees that refusal. Graphics loss itself holds game time; [restored live frames](https://github.com/BrandonChurch93/VR-Poker/blob/1bd7c8a5c0f5495a0f7215bfbebd81e563a4f206/src/capture/api.ts#L661-L713) are not blocked by an unresolved audio wake.

The change retains one check for the latest suspended draw of a pending owned wake. A current visible refusal on the same suspended clock reuses the suspended scan with that draw's tick and log limit. It neither advances the cursor nor starts audio. A completed attempt or leave clears the check.

## Measured on product only

[Raw output](third.txt) SHA-256 9335947bc73e7f31217574174cb3c7df9989864e4c295e14e53847eda5e53a7a. [Original](refused-cut.test.ts) unchanged Git blob c002b97f3769dc92865f4e1f6ee460bc3379ed51, 13/13. [Additional](pending-boundary.test.ts) blob 28db660e7ed68b18b90ecd266ad3a48d8945a3aa, 13/13. Both verify the compressed hashes and FFmpeg frame counts for shipped D4.05 and A2.01. Three event rows from the [recorded hand](https://github.com/BrandonChurch93/VR-Poker/blob/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed/sound-events-api.json), controlled timing, production player and visibility owner, modeled loader, audio graph and clock. XR and desktop name the retry APIs, not real trusted events or headset input. No headset, listening, browser policy, audible-output, typecheck or frequency claim.

- Freeze after draw 3581. Stop 3648 read at 3649. At 3652 only three of four fade ticks have elapsed: the old source still had a destination route at native retry. At 3653 and 3663 the route was gone at the XR retry call and one audio tick later before the next draw. Desktop 3653 matched. The stop time equaled the frozen audio time.
- Pending success kept the donor. Hiding, leaving the visibility owner, switching the active clock or a clock already running did not trigger a native retry or a cut at rejection. An artificially advanced suspended clock, held start, earlier key reuse and no-stop case retained the route. The controls test the owner and player boundary, not full teardown. No new B16028 fixture invocation.

## Receipt

Dec 21 2026 09:17:21 UTC. Preparation 0.404 s checkout/materialization and hashes + 0.304 s external-copy verification (15/15), estimate/ceiling 10/20 s. Before run 8.9 GiB free, 7359736 kB available memory, no competing named process. Group 10/20 s, actual 3.730 s wall, Vitest 1.53 s, tests 409 ms, exit 0, PGID 18957 gone. No retry or fourth start.

```bash
set -eo pipefail
test "$(df --output=avail -B1 . | tail -1)" -ge 5368709120; test "$(awk '/MemAvailable/{print $2}' /proc/meminfo)" -ge 2097152; if pgrep -x 'node|chrome|blender|ffmpeg'; then exit 77; fi
export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16013/approved" NO_COLOR=1 NODE_OPTIONS=--max-old-space-size=1536
python -c '
import subprocess,os,time,sys,signal,resource
resource.setrlimit(resource.RLIMIT_CPU,(20,20))
t=time.monotonic()
print(time.strftime("%F %T UTC",time.gmtime()),flush=True)
p=subprocess.Popen(sys.argv[1:],start_new_session=True)
try: s=p.wait(timeout=20)
except subprocess.TimeoutExpired:
 os.killpg(p.pid,signal.SIGKILL);p.wait();s=124
print("wall %.3fs status %d PGID %d"%(time.monotonic()-t,s,p.pid))
try: os.killpg(p.pid,0);print("still present")
except ProcessLookupError: print("gone")
sys.exit(s)
' node_modules/.bin/vitest run --project unit tests/B15995/refused-cut.test.ts tests/B15995/pending-boundary.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose 2>&1 | tee /tmp/b15995-3.log
```
