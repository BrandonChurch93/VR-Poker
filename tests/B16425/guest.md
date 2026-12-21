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
