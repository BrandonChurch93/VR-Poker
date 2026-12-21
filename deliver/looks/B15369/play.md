# B15373 · Desktop inputs on the same Incognito visit

MEASURED, December 20, 2026 MT. All times are observations, not simulated time. The same loaded tab remained open. Two sampled animation-frame intervals were 3633 and 3533 ms in this sandbox. That is not a consumer hardware benchmark.

- 8:36:59 PM: W. The [watch was raised](watch.jpg) at 8:37:17. After H at 8:37:14 the card was not visible at 8:37:37. This observation does not establish why.
- 8:37:51 PM: clicked the watch face. [Fingertip at the watch](touch.jpg) at 8:37:57. By 8:38:09 Help showed “Ante: 1 stack ($10)” and “Leave the table”. W to lower.
- 8:38:31 PM: with canvas focus, the desktop backquote key exposed the player readout: Hand 0, none | pot $0 | you $200 | Sal: start hand. The earlier browser key command had not exposed it; the desktop tool did not recognize the alias grave. Literal backquote worked.

Both new stills are 1240×698 JPEGs of the gameplay area. SHA-256:

    a2397a528b1ce7d9bd6b0c8729cc35f5fbd418d6e170c46d8454f52ec03a1340  watch.jpg
    b23af6d2f8e4fb0c00219e5de782ed61a8f07c0179f275841b11a7c3d216ca5c  touch.jpg

## Visible player readout

MEASURED at the times below. The introduction advanced in real time without any change to the game clock. The visible line remained “Hand 0, none | pot $0 | you $200 | Sal: start hand” through the 8:53:21 PM observation. No turn for the guest appeared in these observations.

- 8:39:14 PM — Sal: The one with the money?
- 8:41:13 PM — Donnie: The one who... yeah, that one.
- 8:43:36 PM — Sal: Sit! You're sitting, good.
- 8:46:03 PM — Sal: I'm Sal — my bar, my table, my deck.
- 8:49:40 PM — Sal: That's Vince. Elapsed 14 minutes 2 seconds since seating.
- 8:50:55 PM — Vince: Pal.
- 8:53:21 PM — Sal: The kid you know. Sorry about that.
- 8:55:17 PM — Donnie: Uncle Sal!
- 8:57:11 PM — Sal: Kid, your friend got a name?
- 8:58:54 PM — Donnie: Sure he's got a name.
- 9:01:18 PM — [Vince: What is it?](vince.jpg) The watch and Help are still visible. The second W press above was an attempt to lower the watch, not a confirmed lowering. Canvas-only JPEG 1030×580, 201711 bytes, SHA-256 077f869825ec6c519d8c8294ef9d092f6bf4bcbfee12b03d608895d525ce137f.
- 9:03:18 PM — Final visible line: “Hand 0, none | pot $0 | you $200 | Sal: start hand”. Stopped after 27 minutes 40 seconds seated in this sandbox. No guest turn observed, so no player ante, deal, payout or subsequent hand was verified. No skip, reload, game injection or forced progression. Tab preserved.

## Browser observations

MEASURED at 8:57:11 PM. The top document and embedded game both reported visible and focused. The active element was IFRAME at the top and CANVAS in the game. At device pixel ratio 1 with the readout visible, the canvas measured 1031.109375×580 CSS pixels. The canvas backing size and WebGL2 drawing buffer were each 1280×720.

The browser reported WebGL renderer “WebKit WebGL” and unmasked renderer “ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)”. These are browser strings only. Physical hardware and acceleration are UNKNOWN. No FPS counter appeared in the player readout. A longer frame sample timed out; one more adjacent animation callback interval measured 3633 ms by 8:57:40 PM. These are individual intervals, not a sustained rate.
