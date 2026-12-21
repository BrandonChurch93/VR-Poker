# B16643 — signed-out rollback retrieval stopped

The existing viewer opened the game. The first explicit asset request returned HTTP 401. No asset body was read, no retry was made and no further retrieval was attempted. **0 of 212 files recovered.** No rollback archive, byte comparison of a recovered site, build, deployment or change to the game.

## Scope and timing

December 21, 2026, Mountain time. Absolute expiry 09:49. Before each start the reserve was 5 GiB plus 1.5 GiB projected growth. Two starts used; neither overran. The subsequent seal step (3 minutes estimated, 6 minute cutoff, 1 GiB growth) was not started.

| Start | Time | Estimate / cutoff | Available before | Result |
| --- | --- | --- | ---: | --- |
| [Private setup](setup.log) | 08:41:46 | 60 / 120 s | 14,529,871,872 B | Verified 212 unique safe relative names and manifest digest. |
| Existing public viewer | 08:41:50 | 12 / 24 min | 14,529,843,200 B | Stopped by 08:42:14. HTTP 401 for index.html. |

The allowlist was [B16421/site.tsv](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/site.tsv), SHA-256 `205d6cdde0a19b139d482e618c723c7e87f9822d38623e449dde380aafa650c1`. The target was the player based on `cece056a0cf90915b5db718778a6035ee3182cf6`.

The sandbox browser showed VR Poker, Build your own and the Embedded App frame. Inside that frame the document title was VR Poker and the document base had the frame's origin. The single explicit request used the allowlisted relative name index.html with same-origin mode, credentials omitted, redirects rejected and no referrer. The status ended the attempt before reading the body. No sign-in or permission change. The private stage directory remained empty, with 14,446,440,448 B free at the final observation.

This result applies only to the attempted independent file retrieval. It does not demonstrate that ordinary embedded play fails, or that any of the other 211 files is unavailable. No private URLs or response data are included.
