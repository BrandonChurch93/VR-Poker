# B15472 · Interrupted private live night

Incomplete. The [original managed log](managed-original.log) records two payouts and an A key at the third ante. It does not establish the end of the night, return to the lobby, fresh seating, complete ledger or error-free gameplay. No JPEG or checkpoint was retrievable. No second GPU submission.

## Input and limits

Private [AG player](https://github.com/BrandonChurch93/VR-Poker/blob/ab07f0b2be6c6ffd6024e2ad8318a0c759655a3d/deliver/looks/B15476/README.md) b76266d0e0f7c9e1aca1bae0874e3f1ea79e6ae9, not the AF parent of this helper branch. External copy [15/15](refs.log), [approved pin](approved.json) SHA-256 75431612b000a987d3fce4e44a1270f7bb586dc7f514141c45e22dc31de857b7. All 128 files, 143,858,620 B, siteHash ba1737b5848ab33ed0b3d703f67f1fb68fcb15162a605b6bc4417ff437ba23dc verified locally and by the GPU helper. Seed 1989 on private loopback, no published address. Actual ephemeral port unavailable.

Frozen helpers 6ea833b361081007d1dcfb713f3b4e3531f76aa6 copied to AG/out/work/B15472. Single T4, 2 CPUs, 8192 MiB, max one container, retries zero. One detached submission on Dec 20, 2026 MT at 21:24:11; free 5,569,916 KiB. Estimated 14 minutes, 28-minute stop by 21:52:11. Original app ap-eZ209lfJPacDGTVOWS1Dr9; function fc-01MABDFJD08P6PK5Y7ZSRGWY7R. [File checksums](SHA256SUMS).

## Observed progress

- 1.224 s: remote fingerprint verified. 6.158 s: ANGLE NVIDIA Tesla T4/PCIe/SSE2, OpenGL ES 3.2. 21.078 s: first rough frame check passed; night 1, starting total 800.
- Hand 1: A, B, 1, 3, D, B, S logged. Pot 180 at step 28; payout checkpoint at 160.342 s showed pot 0 and total 800.
- Hand 2: A, B, 1, 3, D, B, A, S logged. Pot 260 at step 57; payout checkpoint at 240.949 s showed pot 0 and total 800.
- Hand 3: last progress 249.701 s, A at step 67, tick 13725. No evidence whether the third ante settled.

## Interruption

The [same-call waiter](managed-wait.log) ap-IZzgHYeIuEMrhL8FSTE5Ue started 21:24:26 and exited 1 at 21:28:30 with an invalid or expired session. Both apps reported an SDK stop. At 21:28:56 the original log also showed TargetClosedError and Runner terminated. The logs do not identify who or what caused the stop. The original function had already terminated before the deadline.

Managed read of vr-poker-b15472:/B15472/checkpoint.json was denied (404). One authorized zero-timeout get of the same call, local waiter ap-36yLYevgf5UU6dMaDyjRYS, exited 1 with RemoteError at 21:29:03. The original log mentions 01-seat.jpg and 02-play.jpg; neither image was recovered. No completion claim, replay, storage changes or release.
