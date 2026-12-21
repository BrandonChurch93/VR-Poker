# B15695 start 1 – partial, not a confirmed exit

One private Tesla T4 visit, AZ 81fd612b9eb1bd16ed8c9decfcc4f937f5779d7c, clean site [seal](../build/pin.json), [protocol](../protocol/README.md). No retry. The site was launched without a query. See [receipt](receipt.json) for observed panel states, hardware, inputs, shot intervals and detector data; [summary](summary.json) for hashes, worker and checkpoint. Times below are seconds on the recorded clock.

- Sal pushed $210 at 146.3195 (player $120); the end-hand reading at 154.1205 was $0 in the pot and $330 for the player. Hand 2 appeared by 158.7387. The player did not ante again.
- W and H were sent at the player's ante ($30 pot). The detector reported the same point (901,506) three times. Move, Down and Up used that point. No L. Down completed at 170.3977, Up began at 175.5882.
- Of 12 hold samples one met the first criterion: [progress1](progress1.jpg), extent 21, captured 171.6635–171.9035. No second accepted sample (needed at least 35). No lobby check. This does not establish why the second frame was missing or whether the exit eventually worked.
- 0 combined page exceptions and HTTP responses ≥400 observed; not a transport audit. The return cap allowed 9 of 15 original JPEGs, not the intermediate stable frame or every first-hand image. Hashes for files not returned are worker reports, not locally inspected pictures. No full-pass review claimed.

Sanitized run log (UTC, 21 December 2026): launch 06:01:31; hardware and seat verified, ante key 1, first complete, committed first 162.743, observation partial hold progress, terminal partial progress 15 179.948. Retrieved the same call only, verified returned bytes and pin; explicit stop acknowledged true by 06:04:52.
