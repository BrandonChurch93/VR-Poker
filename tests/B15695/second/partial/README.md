# B15695 start 2: visible exit and lobby verified, bar-growth gate not met

One private AZ desktop visit on a Tesla T4, not a headset, public visit or all-mouse hand. This is a **partial** under the [frozen second protocol](../README.md). The [receipt](receipt.json) and [worker summary](summary.json) record the run. The [production pin](../../build/pin.json) was f0155065f8f70bb7ee8eeb8672f6f9db3b638a268d6157518dbae94f550f88ad for AZ 81fd612b9eb1bd16ed8c9decfcc4f937f5779d7c.

## Observed sequence

Times are elapsed worker seconds. The panel and browser state are observations, not access to game internals.

- Sit, Backquote, A, B, D, B, S. Sal [pushed $280](h1-pot.jpg) at 167.2762; [the pot was zero](h1-settled.jpg) at 179.1415, player $130. [Hand 2](h1-next.jpg) reached ante by 183.7039. No second player ante.
- W at 186.0258 and H at 189.3556 on the player's $30-pot ante prompt. Three matches at (901,506); [aim](aim.jpg) before Down. No L. One stationary left-button hold, Down complete 195.0102 to Up start 208.5570, **13.5468 s**. One mouse-up, no re-seat.
- [Progress](progress1.jpg) sampled at 196.4052–196.6083, detector extent 22. Three successive readings of 22 at samples 5–7, then zeros. None reached 36. No qualifying second growth frame. The [early frame](hold-early.jpg) at 197.6912–197.7858 already shows Help gone and the panel in the end-night sequence. Departure began before the late release. No claim that contact or the bar lasted for the entire mouse hold.
- [Middle](hold-middle.jpg) and [last](hold-last.jpg) show two farewell moments. The driver observed “The night is over.” at 208.5568 while still focused, before releasing. The [return capture](returned.jpg) at 221.5665–221.6100 shows “Good night. The chair is still warm if you want another go.” The observer rechecked enabled Sit down, aria-busy false, unobstructed hit target and How to play at 221.6268.

## Timing and scope

The receipt has 46 screenshot intervals, extents and hashes, and 734 passive animation-frame timestamps during the hold (733 adjacent deltas; median 16.7 ms, maximum 166.7 ms). Those callbacks are not a count of draws or simulation ticks. The game [requires continuous fingertip contact](https://github.com/BrandonChurch93/VR-Poker/blob/81fd612b9eb1bd16ed8c9decfcc4f937f5779d7c/src/hands/system.ts#L1518-L1535); actual contact duration was not independently measured. The missing second bar frame remains missing despite the independently observed lobby.

Sanitized log, UTC 2026-12-21: submission 06:12:21, 15,031,836 KiB free, T4 and site at 7.778 s, hardware and seat checked, first checkpoint committed 185.857 s, released, lobby verified, observation partial return progress, worker 223.619 s, driver exit 0. No observed page exceptions, HTTP errors, failed transports or external requests. Same-call receipt retrieved and explicit stop acknowledged true by 06:16:37. No retry. The return-size limit allowed 9 of 19 retained JPEGs. All 9 are original captures verified against both receipts. The other images were not locally inspected. No complete-run review is claimed.
