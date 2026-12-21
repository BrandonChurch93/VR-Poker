# B14995 · Headset emulator and local host checks

The original headset and session tests passed 22/22, and the clean strict host check passed 14/14. These are local software-rendered browser and emulator results. They do not establish behavior on a physical headset or a live host.

The measured checkout stayed detached and clean at `3e91f0f805d937ffd288424d32cac14f68062696`, tree `9fa4df62941eb084433755978eb95ce93cc58d1e`. Only evidence was added in a separate worktree. All times below are December 20, 2026, Mountain Time.

## Preflight and test run

At 5:15 PM the external approved copy matched 15/15 manifest entries and all 14 keys. A fresh checkout used an independent copy of the pinned dependencies after comparing both package files with the prior clean install. Every Git-tracked public file matched its blob, with no omissions or extras: 3,897 files, 233,683,166 bytes. Both audio decoder probes were also identified by ffprobe. See `public-preflight.log`.

The single test run started at 5:15:50 PM and took 392.56 seconds in Vitest. The raw output, including the terminal formatting and final blank line, is in `headset.log`.

```sh
VRP_SHOTS=1 npm test -- tests/engine.headset.test.ts tests/capture.headset.entry.test.ts tests/capture.headset.seatagain.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
```

- The original engine file passed its four logic checks and four browser checks. The Meta Quest 3 emulator reached a game picture in one pump in each setup, including the stock delayed-image case. The tracked-hand session drew both eyes, ended and reopened. The context-loss checks held play and resumed without page-frame faults. The full-size test drew 20 stereo frames with four samples, no lost ticks and no page errors.
- The entry file passed 13 checks, and the seat-reset file passed one. Nothing was changed in the test files or helper.
- `headset-emulator.png` is the original stereo output from the 640×360 page setup, not the separate full-size test. Its two-eye image is 1280×720.

## Strict host and nested guest

From 5:22:29 to 5:23:07 PM, `npm run hostcheck -- --strict` ran with an external record destination and no pre-existing dist or stamp. Its new standalone build contained 3,917 files and 285,480,627 bytes. The first load was 6,829,999 bytes. The top-level local page allowed the headset feature. See `hostcheck.log`, `hostcheck.json` and `dist.stamp.json`.

From 5:23:25 to 5:23:58 PM the same unchanged dist was served locally under `/site/` without a root alias. The ordinary desktop guest made 56 server requests through the seated screenshot, all HTTP 200, none outside the mount. There were no console errors, page exceptions or failed requests. The two separate HTTP checks below were made before the guest opened and are not attributed to game traffic. All five bodies matched their Git originals. See `nested.json` for individual hashes, sizes, source blob IDs, request paths and game state, and `nested.log` for the raw output.

| Request under /site/ | Requested by | Bytes |
|---|---|---:|
| audio/opus/decode-test.ogg | Independent probe | 4,214 |
| audio/mp3/decode-test.mp3 | Independent probe | 5,780 |
| assets/ui/portrait-sal.png | Guest fetch | 388,219 |
| assets/ui/portrait-vince.png | Guest fetch | 382,941 |
| assets/ui/portrait-donnie.png | Guest fetch | 393,428 |

`nested-ready.png` shows the enabled “Sit down” button. `nested-seated.png` shows Donnie’s opening caption “There he is!” after the click. The guest reported seed 3711500503 and caption E1.01 at tick 8 before the screenshot. All three screenshots were viewed whole and have adjacent records.
