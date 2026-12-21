# B15930 · Signed-out desktop visit after X

One Incognito navigation to the existing [VR Poker address](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg) on December 21, 2026. The host resolved to app 12013ac6-3b27-4b2f-b869-8afb649a39be. No sign-in, reload, second visit, game instrumentation or input replay. This is directed guest QA, not an unaided usability study. The evidence branch parent does not identify the deployment.

The embedded frame's public Resource Timing entries showed index-SWD_l_Tv.js, 1,036,836 decoded bytes, and watch-seat-B_2UKQEN.js, 10,492 decoded bytes. The entry matches the supplied [X revision](https://github.com/BrandonChurch93/VR-Poker/commit/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd) package identifier, not BN's index-Bsojwj3K.js. No second fetch or remote SHA measurement. A read-only loading-state query timed out; the visit continued by visible pixels, without another navigation.

## What was visible

Mountain Standard Time (UTC−07:00). Input times approximate; image times are source screenshot timestamps, not game ticks or latency measurements. Each JPEG crops the 1670×698 game pane at (125, 256) from a 1920×1080 desktop capture, without scaling. No host or browser controls are included.

| MST | Observation |
|---|---|
| 01:08:09 | Navigated once in fresh Incognito. |
| 01:08:46.850 | [Lobby](lobby.jpg): Sit down enabled, How to play and Credits. |
| 01:08:48 | One pointer click on Sit down. At the felt by 01:08:52.914. |
| 01:08:55 | W once. |
| 01:08:57.478 | [Greeting](greeting.jpg): “There he is!” with cash, hands and the three men visible. |
| 01:09:04.650 | [Watch](watch.jpg): wrist lifting during the greeting. |
| 01:09:07 | H once. |
| 01:10:20.538 | [Help](help.jpg): How to play, Set my seat again, ante and other rules, Leave the table. “Guys, this is my buddy I was telling you about.” |
| 01:10:23 | Guest tab closed. No live ante prompt observed; no A, bet or balance claim. |

Chrome showed its speaker indicator during the greeting sample. That is evidence of tab audio activity, not proof that the greeting voice was audible or intelligible. No system audio was recorded.

One start. Session 01:07:59–01:10:23, 144 s including preparation, estimate 210 s and cap 420 s. Free bytes 6,082,621,440 → 6,070,939,648. [SHA-256 checksums](SHA256SUMS) cover the four game-only JPEGs.
