# B14996 — a player reclaim or a longer skid

Branch agent/reclaim-b14996 from K 3e91f0f805d937ffd288424d32cac14f68062696. Only new tests/B14996 ran. The unchanged witness blob is 628d4ba7d46e590ed2af090dc0912894ae6f9f67. This is a bounded correction to a moving target, not a change to the initial reach strip, tap or poker orders.

## Three runs

- d902fa4850a70ef9db71c10d36ed93ba66070efb, red.log. MEASURED three reclaim passes, four unattended failures. Ordinary fallback claimed the ten on 2058 or 2061 with zero vertices in the stack; first skin 2114. 56/53 missed held samples and right jumps up to 389.62/277.80 mm.
- 73ac5202c076a22376e39a9293db455b456d4256, probe.log and type.log. Same failures, type passed. A settled skid can reacquire only if free throughout, on the original clock and with a bounded excursion. The first guard declined both because the exit had held ticks and fewer than 80 ticks remained after the resumed approach.
- b264fea40ae5c43be35c53197d4a491ca62afa41, tree 4855f3c59bed0a08368b1c50fbbe0b2d3500dbb9. final.log 7/7, type-final.log passed. No more attempts. Reserve at least 64 ticks for both legs and never grant extra held time on that resumed pickup. Resume once from the actual withdrawal phase, only after sleep within 50 mm of the original anchor and at most 12 mm past the strip. Target the part of the paper within reach, and only project during floor or man poses. A grip or loss of eligibility revokes the restart. Larger excursions and tighter deadlines retain the existing fallback, not verified here.

## Measurement bounds

MEASURED on both built tiers, night.later seed 1987, tracked scripted fingers through ante and toss. One deliberate new input after published 2049: wake the free stack and set x velocity to +0.57 or −0.94 m/s. The real solver moves and settles it. Not a claim of spontaneous live play.

| Velocity | Displacement | Cancel | First skin | Claim | Held with contact | First air | Rest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| +0.57 | 16.08 mm | 2051 | 2075 | 2077 | 45/45 | 2122 | 2151 |
| −0.94 | 46.18 mm | 2050 | 2083 | 2085 | 37/37 | 2122 | 2151 |

The second centre ends 9.25 mm beyond the strip. Each had one claim and one owned ten throughout, unchanged pending turn, player and pot counts and worth. All settled 180 ticks after exit 1971. Right step ≤29.82 mm, left ≤1.94 mm, cash ≤35.40 mm, head mismatch <0.018 mm, distal skin above boards. readback.log derives from the four 171-sample traces (2010–2180), not another run. At 2121 the stack was at the release point with 18 distal vertices inside on both tiers. The stack passes the fingers on departure: overlap through rough 2123 and film 2122. No later overlap. Maximum right step from air <21 mm, reservation gone 2143, stable on the table through 2180.

MEASURED separately at the table contract: real grabNear, hold and carry at one, three or six ticks into a free skid, before or after cancellation. The player retains the same ten through 155, with no return path or notification and monotonically withdrawing reach. UNKNOWN whether a human in a seated headset could reach those boards. No human or browser claim. Tests check simulated identity, not table mesh instance counts.

Logs include commands, times in Mountain Time, disk and exits. Node 20.20.2, NO_COLOR=1, verified VRPOKER_REFERENCE_COPY under out/work/b96. refs.log verifies all copied hashes and configured keys.
