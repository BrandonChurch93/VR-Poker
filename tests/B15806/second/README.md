# B15806 · second direct desktop visitor

The [first visitor](https://github.com/BrandonChurch93/VR-Poker/tree/fc693729804515b596a2adced507851bb67eff73/tests/B15806/first) missed the server overlap condition. Its failure stands. This second attempt changes only the launch arguments to a smaller desktop viewport (864 × 540, above 820) and the stock visitor frame limiter. This is a live requestAnimationFrame visitor, not a frame-stepped capture or benchmark. See the [stock packed visitor](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/tools/packed-visit.mjs#L38) for that setting. Both changes together are one setup, not an attribution experiment.

One clean process, no warmup, no concurrent renderer, no third attempt. The [package](https://github.com/BrandonChurch93/VR-Poker/blob/87308ec6a0232b45fb1a7a303b29849769c40fa9/tests/B15821/pin.json) and observer are unchanged. The 90 s draw, 40 s click, 145 s visit and 180 s hard outer deadlines still apply. The observer retains the +100 ms draw rule, two failures, original response, 6 s probe hold, timing, caption and attribution gates. No application or URL change.

This state-only protocol stores no images or audio. Browser callbacks and HTTP send times are measured by the runner; the snapshot clock belongs to the page. No inferred internal decoder state, output quality or audible recovery.
