# B16031 · F1.20 after transport recovery

One isolated [test](idle-retry.test.ts) on [R](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2. [Raw output](red.txt): eight controls passed; only live failed. No production changes. A transport model, not evidence of a packet loss in an observed game or of what a listener hears.

The in-memory site serves a reduced compact index of original Opus and MP3 clips and the shipped face row. FFmpeg decodes actual bytes; the device graph, transport and time are controlled. The radio is loaded before the check. Its next piece is not due. Both voice packs return 503 for their initial transfer and immediate built-in repeat, one failed file ask altogether. With background work idle, a drink poured for Vince at tick 30 creates the F1.20 want. First eligible retry: 1000 ms. Event: tick 81, not a shifted start.

| Case | Observed |
|---|---|
| Live | No new request, file waiting, silent, no start |
| Direct stock demand | One Opus request at 1000 ms, one decode and start |
| No want, capture, stood up, night over, pack generation reset | No new requests or starts |
| Another retry held | G3.07 at 1000 ms; F1.20 at 1100 ms after release; one at a time |
| Exhausted before want | Three failed file asks at 0, 1000, 5000 ms; no more, even after cooldown |

The control with explicit demand is not the proposed page behavior. [B12440](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/tests/talk.reask.test.ts#L8-L15) needs another want to engage the retry path. [B11507](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/sound/wants.ts#L60-L67) does not put a waiting gesture in that list. The [resident reader](https://github.com/BrandonChurch93/VR-Poker/blob/3aac0ae8f17139aab6d6deba5c8840052cbc8451/src/sound/loader.ts#L1221-L1235) does not take failed jobs from the retry queue.

Prep 1.307 s (15/30 s), previously verified external archive copy rechecked 15/15. Start 2026-12-21 09:09:24 UTC, 6.336 s wall (25/50 s), PGID 13226 gone, status 1. No real external audio fetch, browser, purchase, generator or other unit invocation.

    export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16013/approved" NO_COLOR=1 NODE_OPTIONS=--max-old-space-size=1536
    node_modules/.bin/vitest run --project unit tests/B16031/idle-retry.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

## Attempt 2 · quiet live draw

[Product diff](https://github.com/BrandonChurch93/VR-Poker/commit/8879f6dfddcb3384914ec9f87ba95dc339c997d2), tree 8efd8f5a8eb732e862b6c7455b4de8ea567ee989, direct child of R. This evidence branch does not include the product change. The invocation used the product files with the unchanged [fixture](idle-retry.test.ts) from 0ba67372daab0ce0db100e1e812494664645f15d present only in the working tree. [Combined output](green.txt), SHA-256 5afebab928385f0e5edd0230c1cf80feba40f23994a6f11430d024f267d1b1c8.

| File | Git blob | Result |
|---|---|---|
| tests/B16031/idle-retry.test.ts | 8e6d018cb23157615b86b2ba769ab7b73f207c81 | 9 passed |
| tests/talk.reask.test.ts | fd826454adb96321035b45aee44d5ab836df145b | 13 passed |
| tests/talk.wordlesswants.test.ts | d8cb20c36cdf72ea527fc5f052ea8b794666d33e | 1 passed, 6 excluded by filter |

The one B11507 case exercises the page-want contract on Donnie's pour. Other reader, story and whole-night cases were not selected; talk.wordlesswire was not invoked. No retries. The live F1.20 case now has one additional Opus request at 1000 ms, one decode, one start at the original tick 81, not silent. No new requests in none, capture, stood, nightOver or reset. Serial: G3.07 then F1.20, maximum one at a time. The cap control exhausted the file by explicit demands before the gesture, not three autonomous idle attempts.

### Command and limits

Node v20.20.2, Vitest 4.1.12. Before launch: external reference copy rechecked 15/15, 8.9 GiB disk free, 7342096 kB memory available, no competing node/chrome/ffmpeg/blender. Preparation estimate/ceiling 15/30 s; branch and input materialization 0.304 s, copy verification 0.203 s. Group 60/120 s; start 2026-12-21 09:10:56 UTC, wall 15.736 s, Vitest duration 13.59 s, tests 8.16 s, exit 0, PGID 14564 gone.

```bash
set -eo pipefail
export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16013/approved" NO_COLOR=1 NODE_OPTIONS=--max-old-space-size=1536
python -c '
import subprocess,os,time,sys,signal
t=time.monotonic()
print(time.strftime("%F %T UTC",time.gmtime()),flush=True)
p=subprocess.Popen(sys.argv[1:],start_new_session=True)
try: s=p.wait(timeout=120)
except subprocess.TimeoutExpired:
 os.killpg(p.pid,signal.SIGKILL);p.wait();s=124
print("wall %.3fs status %d PGID %d"%(time.monotonic()-t,s,p.pid))
try: os.killpg(p.pid,0);print("still present")
except ProcessLookupError: print("gone")
sys.exit(s)
' node_modules/.bin/vitest run --project unit tests/B16031/idle-retry.test.ts tests/talk.reask.test.ts tests/talk.wordlesswants.test.ts -t "idle after lost F1.20, radio loaded:|B12440|the page's wants: the file is asked for while the want is held" --maxWorkers=1 --retry=0 --no-cache --reporter=verbose 2>&1 | tee /tmp/b16031-2.log
```

### Static review, not additional test results

- [The reader](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/core/systems.ts#L61) supplies [deduplicated current wordless IDs](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/faces/wordless.ts#L285-L293). [pageWants](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/sound/wants.ts#L52-L68) completes both pendingLine loops before pendingSound. [Draw](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/sound/index.ts#L242-L278) appends A2 first, then counts every waiting gesture it appends. The resident reader does not reorder the array. For A A2 entries and G gestures the starting index is (A + G) − G = A. Gesture order within that suffix need not be stable: [takeAgain](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/sound/loader.ts#L447-L458) selects in failure order.
- [retryGesture](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/sound/loader.ts#L1236-L1254) excludes firstLoad=false per candidate, without shifting the boundary. It trusts suffix membership, not an F1 prefix. A future interleaving such as gesture, A2, gesture could omit the first gesture and admit a failed eligible A2. A different reader returning speech IDs would also violate the assumption. Neither is the current production path.
- Speech exclusion is conservative resource priority, not an audibility requirement. It avoids taking the shared retry latch during active talk even if the voice is already buffered. It cannot reserve the latch for speech that starts later. [Ordinary rows](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/faces/wordless.ts#L425-L458) need a quiet gap and no other wordless sound. A live wordless sound alone does not block preparation of another. [F1.27](https://github.com/BrandonChurch93/VR-Poker/blob/8879f6dfddcb3384914ec9f87ba95dc339c997d2/src/faces/wordless.ts#L390-L400) specifically needs the story still speaking. This new path cannot recover it during that speech; existing resident reads, fetched-file wants and normal retries still operate. A held ID after the story ends may be too late to help.
- A draw does not retain IDs or schedule a timer. A transfer already underway can outlast the window and consume bandwidth; it cannot restamp the original event. A final eligible draw can spend an ask without a usable future start. No dedicated dynamic proof here for expiry in flight, multiple simultaneous gestures, active speech, stale unrelated retry entries, or repeated failures driven solely by the new method. Controlled transport and device, not a listener or real-network trial.

## Attempt 3 · final, failed group

[Review-only product](https://github.com/BrandonChurch93/VR-Poker/commit/90c8b56f7c6dc2c92d7b24176107f0f3467e2285), agent/b16031-r-idle-f1-final, direct child of R, tree 4572b7ff12666d5451954ea1aa889ee5dfcf1041. Only src/sound/index.ts (+10) and loader.ts (+20). This evidence branch is separate. [Raw output](final.txt), SHA-256 9fb9a45711727c544d485dba6be594485a632cbcac2ad93a9ba746afceceea65. No repeat.

Same three fixture blobs as attempt 2 plus [guards.test.ts](guards.test.ts) 3142129246fab13c65deb7fa4aedae3653e02661. The support setup uses the same real bytes and decoding approach with extra failed packs, separate from the original cases. External reference copy 15/15; prep 0.225 + 0.304 s (15/30 s), 8.9 GiB free, 7355436 kB memory available, no competing node/chrome/blender/ffmpeg. Group 35/70 s. Start 09:14:07 UTC Dec 21 2026.

- 23 prior selected cases passed. Live F1.20 one retry at 1000 ms, one decode/start, tick 81. Same six cases filtered.
- Six new guards passed. A2 coming and set-off withheld recovery until removed. Active speech through expiry: no subsequent recovery. Held transfer: one request, tick 110 silent, no late start. Repeated draws at fixed simulation tick with advancing transport time: three logical failures, no fourth. Invalid non-F1 reader: no transfer.
- **underCut failed** at guards.test.ts:160 via :145. Expected no additional requests across the story draw and the three subsequent draws; observed packs/opus-F1.20.bin, packs/opus-F1.27.bin, packs/opus-F1.45.bin. The later assertion about two concurrent gesture IDs was never reached. Do not claim a dynamic pass for the under-story exclusion.
- Static explanation, not an instrumented comparison: the guard supplied [D2.m02's opening](https://github.com/BrandonChurch93/VR-Poker/blob/90c8b56f7c6dc2c92d7b24176107f0f3467e2285/script/moments.json#L8280-L8316) on the first eligible retry draw. [Player sync](https://github.com/BrandonChurch93/VR-Poker/blob/90c8b56f7c6dc2c92d7b24176107f0f3467e2285/src/sound/player.ts#L1344) calls [askRows](https://github.com/BrandonChurch93/VR-Poker/blob/90c8b56f7c6dc2c92d7b24176107f0f3467e2285/src/sound/player.ts#L598-L608) for [later sequence IDs](https://github.com/BrandonChurch93/VR-Poker/blob/90c8b56f7c6dc2c92d7b24176107f0f3467e2285/src/sound/player.ts#L325-L336). These are absent from the reduced manifest, but a [stock B12440 want](https://github.com/BrandonChurch93/VR-Poker/blob/90c8b56f7c6dc2c92d7b24176107f0f3467e2285/src/sound/loader.ts#L1302-L1321) can pump unrelated due retries. Whole-page silence is not an isolated measure of [retryGesture](https://github.com/BrandonChurch93/VR-Poker/blob/90c8b56f7c6dc2c92d7b24176107f0f3467e2285/src/sound/loader.ts#L1236-L1255), which excludes F1.27. No separate baseline or fourth start.

```bash
set -eo pipefail
test "$(df --output=avail -B1 . | tail -1)" -ge 5368709120; test "$(awk '/MemAvailable/{print $2}' /proc/meminfo)" -ge 2097152; if pgrep -x 'node|chrome|blender|ffmpeg'; then exit 77; fi
export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16013/approved" NO_COLOR=1 NODE_OPTIONS=--max-old-space-size=1536
python -c '
import subprocess,os,time,sys,signal
t=time.monotonic()
print(time.strftime("%F %T UTC",time.gmtime()),flush=True)
p=subprocess.Popen(sys.argv[1:],start_new_session=True)
try: s=p.wait(timeout=70)
except subprocess.TimeoutExpired:
 os.killpg(p.pid,signal.SIGKILL);p.wait();s=124
print("wall %.3fs status %d PGID %d"%(time.monotonic()-t,s,p.pid))
try: os.killpg(p.pid,0);print("still present")
except ProcessLookupError: print("gone")
sys.exit(s)
' node_modules/.bin/vitest run --project unit tests/B16031/idle-retry.test.ts tests/talk.reask.test.ts tests/talk.wordlesswants.test.ts tests/B16031/guards.test.ts -t "idle after lost F1.20, radio loaded:|B12440|the page's wants: the file is asked for while the want is held|B16031 guard:" --maxWorkers=1 --retry=0 --no-cache --reporter=verbose 2>&1 | tee /tmp/b16031-3.log
```
