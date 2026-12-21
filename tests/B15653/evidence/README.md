# B15653 · Public guest visit stopped before lobby verification

One signed-out browser attempt stopped at the navigation guard. **No gameplay or footage was verified.** There were no game inputs, game images, or observed game transitions.

## Measured

Chrome 159.0.8154.6 reported NVIDIA Tesla T4 through ANGLE. Before navigation, a blank-page WebGL2 check cleared a 4 × 4 buffer to magenta. All 16 pixels matched RGBA (255, 0, 255, 255), with no GL error or context loss. This verifies the browser’s test surface, not a game frame.

Navigation began 8.1163 seconds after the run clock started. The guard stopped the observation at 8.2016 seconds, 85.3 milliseconds later. There was no second attempt.

## Unknown

The guard required both a successful response and the expected page address. The record does not distinguish which condition failed. The interval is not a game load time. This attempt establishes neither public availability nor a game failure. The lobby, seating, ante and hand completion remain unverified by this visit.

[Measurements](measurements.json) contain only the probe and observation counts and times. [SHA256SUMS](SHA256SUMS) verifies the two published files, not any game build.
