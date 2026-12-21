# B16119 · Signed-out desktop visit 2 and B16202 timing review

One directed Incognito visit on December 21, 2026. The guest reached Hand 1, but **Donnie still had the ante prompt** at the last observation. No player payment, deal, showdown, payout or second hand was observed. This is neither an unaided usability study nor a pass on a new build.

## Method and limits

The [existing address](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg) was opened once, without sign-in or reload. The comparison is [visit 1](https://github.com/BrandonChurch93/VR-Poker/blob/e062bbda674d17d1aa32dcb95cf20ead992c7ffa/tests/B15930/guest.md). This visit did not inspect requests, establish a remote SHA or read live engine state. The evidence branch does not identify the running build.

The foreground sandbox desktop measured 1920×1080. The Incognito outer window was resized before navigation to 1003×743. The host content area was approximately 993×642 and the game pane approximately 968×578 by screenshot, not DOM measurements. Each linked picture is a stripped 960×570 JPEG crop at (21,152) in the window, without resizing. The game note and captions are part of the game. No browser chrome is included.

The estimate was 22 minutes with an inclusive 43-minute limit, ending at 03:31:19 MST. Start to confirmed closure was **2,562 seconds (42:42)**. Disk free immediately before navigation was 15,549,272,064 bytes; after closure it was 15,527,428,096. One browser visit, no parallel render, no live instrumentation, no replay, no artificial stepping, no simulated inputs beyond ordinary desktop pointer and keyboard controls.

## Observations

Mountain Standard Time (UTC−07:00). Navigation, input and closure times are wall readings to the second. Fractional times are screenshot file timestamps rounded to milliseconds. They establish what was visible by a sample, not when a line began. The 45 window samples including loading are **not** a count of game draws, callbacks or ticks. The seven linked crops are the public evidence.

| MST | Visible state or action |
|---|---|
| 02:48:19 | One navigation. |
| 02:49:11.240 | Lobby, Sit down available. |
| 02:49:13 | One click on Sit down. |
| 02:49:25.612 | At the table with the greeting, note hidden. |
| 02:49:32 | Backquote once. An earlier unsupported key name was rejected by the desktop tool before dispatch. |
| 02:49:36.796 | [Donnie: “There he is!”](greeting.jpg) Hand 0, Sal: start hand, pot $0, player $200. |
| 02:50:00.500 | Donnie introduces his buddy. |
| 02:53:50.864 | Sal asks about the money. |
| 02:55:22.096 | [Donnie replies](reply.jpg). |
| 02:57:41.376 | Sal: “Sit! You're sitting, good.” |
| 02:59:16.848 | Sal introduces himself. |
| 03:02:54.036 | [Sal introduces Vince](vince.jpg). |
| 03:06:14.860 | [Sal mentions the kid](kid.jpg). |
| 03:11:13.068 | Sal asks for the guest's name. |
| 03:13:00.944 | Donnie says the guest has a name. |
| 03:18:23.968 | “New guy it is.” Still Hand 0. |
| 03:19:57.568 | First observed Hand 1, ante. Donnie: ante, pot $0, player $200. |
| 03:20:58.300 | [Sal explains the $200](stacks.jpg). |
| 03:23:21.024 | Sal: “Every stack is ten bucks.” |
| 03:24:34.024 | [Vince warns about the pot](pot.jpg). |
| 03:26:43.040 | [Donnie replies about the last guy](warning.jpg). |
| 03:28:46.616 | Sal: “We don't talk about the last guy.” |
| 03:30:57.600 | Sal begins explaining the ranking card. Hand 1, ante, pot $0, player $200, Donnie: ante. |
| 03:31:01 | Confirmed the guest window closed. |

The Hand 0 to Hand 1 transition was bracketed between about 29:11 and 30:45 after Sit. “You: ante” was never seen, so no A or other poker key was sent. There was no watch or help action. No conclusions about speaker output or intelligibility were drawn.

## B16202 · Why slow progress is not proof of a stall

Visit 1 saw the felt within about five seconds of Sit and the greeting within ten, then the second greeting line at a sample about 93 seconds after Sit. This visit saw the greeting within about 13 seconds and the second line at about 48 seconds. The samples, dimensions and inputs differ. Those are not benchmarks or evidence that resizing fixed anything. The long interval here occurred with advancing dialogue and visible changes, not a continuously blank page.

In [X's startup](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/src/main.ts#L521-L546), readiness checks for the opening precede seating. That does not exclude later resource pressure, but the seated pictures do not establish a stalled startup decode. The [live loop](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/src/capture/api.ts#L659-L734) advances the engine before checking a pending graphics fence. An unsignaled fence can suppress a new drawing while sound and the open note still advance. A lost graphics context or compilation can hold the loop separately.

The [configured clock](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/config/showcase.json#L642-L647) targets 60 ticks per second. The [clock implementation](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/src/core/tick.ts#L44-L54) allows at most four ticks per animation callback, discarding excess time. Fewer than 15 such callbacks per second cannot sustain the target. That is a bound on callbacks, not displayed frames. Sparse callbacks under rendering or main-thread pressure are plausible. Actual callbacks, ticks, frame rate, GPU backend, decoding cost, memory paging and resource waits were not measured. No defect on a hardware-accelerated device is established.

The [default picture dimensions](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/src/main.ts#L72-L83) come from the preview format, not the outer window. A future separately authorized local comparison could change only the internal 16:9 drawing size and compare callback gaps, long tasks and timed dialogue progress. Faster callbacks and lines together would support a rendering-cost explanation. Normal callback cadence with little progress would instead call for examining context holds and dialogue waits. No such comparison was run; no change to the simulation clock is proposed.
