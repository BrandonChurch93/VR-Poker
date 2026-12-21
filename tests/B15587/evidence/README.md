# B15587 • AQ • One live visit, partial

Sal collected the $100 pot. The visitor then raised the watch and opened Help with a stationary click during the second hand's ante. **Leave and the second Sit were not attempted.** The driver stopped at 184.822 seconds because it required starting Leave before 183 seconds to reserve time for the farewell and lobby. This was a driver cutoff, not an observed game lock. Later checks did not run.

This was one continuous desktop visit with no reload or second attempt. The operator observed one managed T4 invocation and the stop confirmation. The worker checked the sealed [build](../build/), hardware rendering and a live table frame before proceeding. Input was browser automation, not a human or headset. All 36 recorded input events were browser-trusted. The sampled balances and pot added to $800 across 13,359 checks; no page errors or context loss were recorded.

## Reading the evidence

- After the ante and check, the visitor pulled the third card while holding the fan. Only the third position changed, from two of spades to ten of diamonds. The [replacement](exchanged.jpg) is visible before the $20 call. The call was accepted at tick 6820.
- Both hands were free when the show prompt arrived. A new grip held all five cards. Two separate Shift-wheel events (each −100 vertically) turned the fan toward the men. The game dated the orientation to tick 7752 and recorded the show at 7824, 72 ticks later. The grip was still intact after acceptance; release came at 7833. Compare [turned](turned.jpg) with [accepted](show.jpg).
- The [payout](payout.jpg) shows the transfer, not a settled pile. The pot was empty and Sal went from $170 to $270. All ten old bundles were assigned to Sal and still moving at tick 9233. By the next ante nine were resting in his pile. One (stack.Sal.14) had returned to the pot only after the zero interval, alongside two different bundles. The new $30 was not unpaid winnings.
- W raised the watch with Help closed. Down and up at the same coordinates and tick produced a watch hit, then Help was visible. Both hands started this transition empty; it does not test a simultaneous grip or a second player ante.

The four images are the returned game frames. Ticks in measurements.json distinguish game events from later observer samples; the stills were captured after their associated state reads. Only selected public play data are included. SHA256SUMS covers those files and this note.
