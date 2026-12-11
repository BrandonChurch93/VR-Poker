# hands.resilience and hands.fuzz read to the end. FORECAST, pushed before the read. 06:50 MT Dec 11
By file at ad2d9f1e, no test run.
1. resilience: of its 7 calls of trackedHand(s), none has a bar on a hold taken or let go by a pinch of joints
   (they hand bad joints, lost tracking and jumps): 0 bars.
2. fuzz: its held ticks come from a hand with joints in the tracked mode, shut for several ticks running: yes.
   A bar counts them only as over 0. With a let-go 2 ticks later under 0.4 m/s the bar holds.
3. Neither file names a tick of a take or a let-go by a tracked hand other than the tick the tracking is lost.
