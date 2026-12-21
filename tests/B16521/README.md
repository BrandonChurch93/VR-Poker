# B16521 — denied player start in a seated immersive session

25/25 unit checks passed in three files (exit 0) on clean [74a1610d](https://github.com/BrandonChurch93/VR-Poker/commit/74a1610dcf4816eb5b47e3971ebe1c12a96d19a4), tree f451c14806220ca696e8ffecc649405ee825d549. The candidate touched only src/sound/index.ts and src/sound/visibility.ts. The [new test](./initial-xr.test.ts) on [ee7956ee](https://github.com/BrandonChurch93/VR-Poker/commit/ee7956ee3fedabfcdcc1675b38d7156652b75ad8) was unchanged before and after, SHA256 ad4c1eda7b6950d36ad162a524b680608d5b8dff8cb711451ad54242bf819cc7.

## Scope

Static precondition only, not an executed RED: [the baseline guard](https://github.com/BrandonChurch93/VR-Poker/blob/3b019415c5284aa799a15e670c8e1b92620ef874/src/sound/visibility.ts#L145-L150) returned on denied initial Sit. The [B16028 generic owner control](https://github.com/BrandonChurch93/VR-Poker/blob/db4ca2d4fb42fea1bcb49bc302add5e079988997/tests/B16028/xr-refused-wake.test.ts#L134-L142) stays out of scope for retry. Only createSound opts in with the player callback that opens the master. Prior B16028 evidence was read, not run.

The five new cases use startHeadsetSession and the sound player or a generic negative control. Both select/squeeze orders reach the second attempt synchronously after a settled denial and the third after a fresh rejection. The observed downstream handler still receives the event. One master opens; the expired line does not start, and the current line starts once at 0.5 seconds. Other checks cover pending calls, invalid events, graphics hold, stale denial across seats, outside suspension and bare native callbacks. The remaining 20 checks are seven desktop visibility and thirteen headset entry controls.

The session, renderer, event trust flag, audio clock and files are modeled. This is not a browser activation, main page integration, headset, audible output, typecheck, deployment or public route result.

## Three starts

1. Provisioning stopped after a filtered Git fetch did not supply six non-reference blobs (0.604 s). No tests ran.
2. Retrieved only those six pinned blobs by Git object API, verified each identity, switched to the clean base (3.941 s). Node 20.20.2 and Vitest 4.1.12 already installed. Lock blob 311fe9aedbe1735f976057892739a223459a5644.
3. One group, estimated 30 seconds, hard cap 60. Free bytes 16,499,253,248 before, 16,499,240,960 after. Detached copy under out/work via VRPOKER_REFERENCE_COPY, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 hashes verified. Wall 8.121 seconds; Vitest 5.86 seconds. No retries or further starts.

    timeout -s KILL 60 node_modules/.bin/vitest run --project unit --retry=0 --maxWorkers=1 --no-cache --reporter=verbose tests/B16521/initial-xr.test.ts tests/livesound.visibility.test.ts tests/capture.headset.entry.test.ts 2>&1 | tee out/work/B16521-3.log

[Readable output](./run.txt) omits ANSI formatting and outer whitespace. [Original combined output](./run.txt.gz) decompresses to 6,264 bytes, SHA256 f6ca3a5482d7ee40b78e2a4867521deb0a00fcbeb427049b4db718bc62b687f1.
