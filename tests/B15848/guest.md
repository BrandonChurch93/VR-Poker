# B15848 · Signed-out desktop after the BN update

December 21, 2026, Mountain Standard Time (UTC−07:00). One fresh Chromium Incognito window on a sandbox desktop, one navigation to [VR Poker](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg). No login, reload, second navigation or retry. This was directed guest QA, not unassisted play. The archive parent does not identify the deployed build.

The address bar changed from the supplied slug to the same app's UUID, 12013ac6-3b27-4b2f-b869-8afb649a39be. The host showed “Made with Perplexity Computer”, “Build your own” and “Copy Link”. No sign-in wall, verification prompt, error or separate XR launch was visible in the samples. This is not a measurement of XR permissions or headset support.

The embedded page's public Resource Timing entries showed these file names and decoded body sizes. They match the [BN inventory](https://github.com/BrandonChurch93/VR-Poker/blob/7eec4de427731e985ef88908bf14a3d92ddad887/tests/B15862/site.tsv). Only the entry script distinguishes BN from [BM](https://github.com/BrandonChurch93/VR-Poker/blob/72146d563aba632e428509c647dfeeb291043466/tests/B15839/site.tsv) among these three. No remote hashes were taken.

| File | Decoded bytes |
| --- | ---: |
| index-Bsojwj3K.js | 1,031,443 |
| watch-seat-B_2UKQEN.js | 10,492 |
| lobby-still.png | 1,643,010 |

The JPEGs are original 1920×1080 desktop captures. The matching game PNGs retain the complete 1670×698 app pane at (125, 256), without scaling. Times below are capture file times, not input times or a frame-rate measurement.

| MST | Original | Visible result |
| --- | --- | --- |
| 00:33:28.710 | [Address](address.jpg) | Incognito, supplied slug during loading. |
| 00:34:08.962 | [Lobby](lobby.jpg) | [VR Poker, Sit down, How to play, Credits](lobby-game.png). |
| 00:34:21.790 | [Seat](seated.jpg) | Clicked enabled Sit down once. [At the felt with cash, hands and “There he is!”](seated-game.png) W had been pressed once; watch not yet raised in this sample. |
| 00:34:31.310 | [Watch](watch.jpg) | [Watch raised](watch-game.png) during the greeting. |
| 00:34:34.762 | [After H](after-h.jpg) | H pressed once; no Help card visible in this sample. |
| 00:35:19.590 | [Greeting later](greeting-later.jpg) | “There he is!” still visible. No Help card yet. |
| 00:35:43.302 | [Help](help.jpg) | [How to play, Set my seat again, Ante: 1 stack ($10), Leave the table](help-game.png). The caption now reads “Guys, this is my buddy I was telling you about.” |

The Help card was readable in the sample 68.54 seconds after the first post-H image. This is not a key-to-display latency measurement. The greeting was still underway. The ante rule is not a live payment request. No further action was taken at the table. Neither the balance, audio, ante, hand completion, Leave, reseating nor a headset was verified. No power warning was visible. The tested pane width is an observation, not a minimum supported width.

The [four delivery copies](small/) are 1280×535 JPEGs of the complete game pane (Lanczos, quality 96, 4:4:4). [Checksums](SHA256SUMS) cover the original captures, game crops and delivery copies.
