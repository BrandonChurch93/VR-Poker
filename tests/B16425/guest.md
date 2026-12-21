# B16425 · public desktop guest · 21 December 2026

One uninterrupted visit through [the VR Poker viewer](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg), following the in-place update. Times below are MST (UTC−07:00). The sandbox viewer showed “Build your own” and allowed play without a login prompt. This is a guest-path observation, not an account or cookie inspection. No reload, direct inner-app navigation, local build, developer game API, autoplay or clock adjustment. The desktop viewport was 960×540 at 1×; the embedded game occupied 936×472 at (12,56).

## Entry and sound downloads

The script element identifies assets/index-CaPWXlub.js. Name and decoded length match the candidate from cece056a0cf90915b5db718778a6035ee3182cf6. The browser did not supply the loaded entry body for a digest; there was no refetch. This is not independent SHA-256 verification of the served build. In-frame Resource Timing readings by 06:36:04:

| Resource | HTTP | Decoded bytes | Transfer bytes |
| --- | ---: | ---: | ---: |
| assets/index-CaPWXlub.js | 200 | 1071684 | 361216 |
| audio/manifest.json | 200 | 410740 | 58441 |
| audio-index.1ed9ac90.json | 200 | 152870 | 34036 |
| audio-0.4b152eda.bin | 200 | 1606636 | 1606936 |
| audio-1.a97f341f.bin | 200 | 1096754 | 1097054 |
| audio-2.58815cdf.bin | 200 | 7290503 | 7290803 |
| audio-3.f3a21145.bin | 200 | 6344489 | 6344789 |
| audio-4.9d7c64c0.bin | 200 | 709139 | 709439 |
| audio-5.b5a218a3.bin | 200 | 4900840 | 4901140 |
| audio-6.97409e0f.bin | 200 | 7596035 | 7596335 |

Those are the game's requests, not separately downloaded samples. Neither transfers nor visible captions establish audio decoding, playback, synchronization or audibility. The browser tool did not expose a console event stream; no console-clean claim and no instrumentation added.

## Browser policy

The embedded frame had an empty allow string. Both documents reported xr-spatial-tracking disallowed and the browser's Page.getPermissionsPolicyState reported Header as the reason for each. The frame exposed navigator.xr but isSessionSupported("immersive-vr") rejected with SecurityError. No headset or permission changes; no claim about the literal HTTP header.

## Public actions and stills

JPEGs are direct game-area crops. Times are rounded file-save times, not exact input timestamps. The first capture's local save exceeded the shell argument limit, so the capture was saved in smaller chunks before seating, without another visit.

- 06:35:04 [Lobby](lobby.jpg). One mouse click on the visible “Sit down” at viewport (485,444) entered the game.
- 06:35:54 [Seated](seat.jpg). A plain backquote key request did not expose the panel; a physical-code Backquote keydown/up did. The panel showed Hand 0, pot $0, you $200, “There he is!”.
- 06:36:12 [Watch](watch.jpg). W raised the watch during Donnie's second line. A second W was sent at 06:36:19.
- 06:36:37 [Watch down](welcome.jpg). Both hands had returned to the table. The backquote panel remained visible throughout.
- 06:40:53 [Table talk](table-talk.jpg). Donnie: “The one who... yeah, that one.” This followed Sal's “The one with the money?”.
- 06:48:27 [Sal introduces Vince](greeting.jpg). At 06:49:42 the panel then showed “Vince: Pal.”, still Hand 0, $0 pot and $200 held. This was dialogue, not an ante prompt. No poker input yet.
- 06:58:26 [Conversation](conversation.jpg). Donnie: “Sure he's got a name.” The passive panel-reading loop reached its own execution limit at about 07:00. This did not reload or interrupt the game; observation continued in the same frame.
- 07:04:10 [Introduction](introduction.jpg). Sal: “New guy it is.” The welcome was still in progress nearly 29 minutes after seating on this sandbox. All times are wall clock, not simulated game time.
- 07:05:10 [Hand 1 begins](hand1.jpg). The public panel changed to “Hand 1, ante | pot $0 | you $200 | Donnie: ante”. It was not the guest's turn.
- 07:05:38 [Sal announces the stakes](stacks.jpg). The panel added “Sal: Five-card draw, that's two hundred in front of you.” By 07:07:56 it showed “Every stack is ten bucks.”
- 07:18:02 [Rules](rules.jpg) and 07:20:14 [Ante up](ante-up.jpg). Sal's “Alright, ante up!” was a line of dialogue. The panel still said “Donnie: ante” with the pot at $0; the guest did not pay on that cue. At 07:23:14 Sal's line was “See the line on the felt? Push one stack past it.”

- 07:25:47 [Vince's ante prompt](vince.jpg): pot $10, guest $200. At 07:25:57 [Sal's ante prompt](sal.jpg): pot $20, guest $200. No poker input from the guest.
- 07:29:13 [Guest's turn](prompt.jpg): “Hand 1, ante | pot $30 | you $200 | You: ante”. The browser issued one ordinary lowercase A keypress between 07:29:16.705 and 07:29:23.186. It did not inject an event into the DOM or call the game.
- 07:29:26.706 the panel showed “Hand 1, ante | pot $40 | you $190 | Sal: shuffle”. The [paid ante](paid.jpg) was saved at 07:29:30.821. This verifies a $10 game ante and the change of turn, not a real-money transaction.
- 07:30:15 [Cards coming](after-shuffle.jpg). “Hand 1, ante | pot $40 | you $190 | Sal: deal | Sal: Cards coming.” The [dealer action](cards.jpg) still read “Sal: deal” at 07:32:56.
- 07:33:44 [Deal phase](deal.jpg). “Hand 1, deal | pot $40 | you $190 | Sal: open round”. At 07:36:08 [cards on the felt](round.jpg) shows several card backs in front of the guest while Sal deals. This verifies a deal in progress, not a complete five-card spread, a draw or a payout. The latter stages were not reached in this observation window. No additional betting or draw keys were sent.

The uninterrupted guest path reached the personal ante prompt about 54 minutes after seating. Evidence is a sequence of stills and direct observations of the ordinary turn panel, not video. A later Resource Timing check around 07:33 still did not show pack 7; this does not establish a download failure.

Viewport qualification: the browser had reverted to 1694×766 (1670×698 iframe) when measured at 07:25. The earlier rules and ante-up JPEGs therefore show just a partial view; their panel readings came from the public text separately, not from the JPEGs. I restored the 960×540 viewport before the Vince shot in the same frame without navigation. No change to device pixel ratio or game time.

## Visible guest-frame cadence

At 07:07:35.617 the document was visible and focused. The only canvas measured 1280×720 backing pixels and 555×312 client pixels with the turn panel showing. A longer read-only native requestAnimationFrame sample timed out at the browser tool. Two shorter observations in the same visible, focused frame returned these consecutive callback timestamps in milliseconds relative to the document time origin:

- 07:08:03.412: 2007192.3, 2010592.2 (3399.9 ms interval).
- 07:08:30.974: 2031174.7, 2034707.9, 2038141.1 (3533.2 and 3433.2 ms intervals).

These are separate short samples, not a continuous trace. The three observed intervals correspond to roughly 0.29 callbacks/s in this sandbox. This is not game FPS, a headset benchmark or a universal performance claim. No page functions were replaced or game APIs called.

## File evidence

File-save times (MST) and SHA-256 of the JPEGs, not of the app:

```text
06:35:04.057 e63319a676dd1c1826dacbb39510fceef2b86818fdf0e40eab904f52b71ab7d0  lobby.jpg
06:35:54.597 5e41b6d19c6af935c207ab9f2b0adbc16139315e1e04158fe9debb995664ae7a  seat.jpg
06:36:12.897 fbf15423b8e14549f0f3af99ea7eca5d7b6b3c78aa1f6324407b9907c1a889b1  watch.jpg
06:36:37.729 526ca1daef1b950f6a6c6b83e08f5d45519081985847bdb0426c68b05b67f0d4  welcome.jpg
06:40:53.577 7cf136eb8e15f75f7cfe6f61158b260614ff13717f42e303b506fb566239a3e6  table-talk.jpg
06:48:27.565 6df90569abbcf66cd39826c08d537a729d8fd8053e0ec5d7d0e472ab273df583  greeting.jpg
06:58:26.185 25fea9a44fb0f2794c27e2a233504b09fa363d65ccc5c6a77e966a3f62b36e5c  conversation.jpg
07:04:10.933 fff5cb05182be6cd4f450335ec5e3f32ba38138a8c2cfdc6cd9a316b26470fa0  introduction.jpg
07:05:10.549 79cf024191a5fa9b42b8cf3fd4589dbee67a5168fd740f3fb27f1d9300415e0c  hand1.jpg
07:05:38.057 0c279647689aa5ad4c224a059b3cb237fd7bd8bc4f28031d9677ef89b81a2ad3  stacks.jpg
07:18:02.609 439e45b08aa54a68703f200ae673ee7b8ea13c2eb614165371a1a25d304a1f0a  rules.jpg
07:20:14.269 407db207a51e55780ade84aa7a9cd88be4e1f21377216b0e398c65f6212a2673  ante-up.jpg
07:25:47.761 9d0f12573266cc96ef3e0bb8afbe7111e4427762c3f00134edbbab1f69040c83  vince.jpg
07:25:57.969 851c562be6ec0e08f3093de340151e2fb90846de899eab3616172857ded8652f  sal.jpg
07:29:13.561 89cdbb0fb7df35921cdd7879679f7ddb6f96b9ac6bf6c7f7d957f26d709ac623  prompt.jpg
07:29:30.821 bbf4a784d6863ebcd11cfcd9e316c7c8e12d907d9369b438c720ac92141ef9db  paid.jpg
07:30:15.721 4c6d2c31bc9dde43e48ae1c0c1964a36be3ca8b856ea6a23a5e74c2d8c319f58  after-shuffle.jpg
07:32:56.477 38bad2ca3c436c013bfe5470c410df39de4f8ba9f845e04d885a885f80300205  cards.jpg
07:33:44.793 28a384d7b798d3b2f0849bcc955d83307cc306f3910a4da4affe34bb9a963782  deal.jpg
07:36:08.185 d0afa19789e6a451ea34fb226df3430fcdfccf0f1d205b19cc1b0e0b9a28d40f  round.jpg
```
