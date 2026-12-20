# B14747 · Shop reach audio on the B14744 join

MEASURED on the clean joined commit identified in comparison.json. The evidence branch is based separately on a951fb86b, not on the join. No audio was generated, mixed or auditioned. Listening, device latency and physical headset behavior remain UNKNOWN.

## What changed

The 3 nights placed 58 orders. There were 48 debits and deliveries totaling $850, 10 cancellations and 30 reaches interrupted after the arm first matched. All 144 live starts (48 at each of three draw cadences) used the original piece and offset zero. No duplicates or stops occurred on these continuous runs. Of these starts, 135 kept their frozen timings. Nine moved to the first draw at or after the arm, covering only these three orders:

| Seed / order | Debit | Recorded row | Frozen live | First arm | Joined live |
|---|---:|---:|---:|---:|---:|
| 1 / 4 | 3308 | 3611 | 3612 | 3696 | 3696 |
| 1 / 34 | 42931 | 43235 | 43236 | 43320 | 43320 |
| 2 / 4 | 3430 | 3731 | 3732 | 3816 | 3816 |

The table uses a draw every tick. A row written during tick T is first seen at world tick T+1. All times are 60 Hz ticks unless marked otherwise. The change is live only: the capture log still requests these sounds before the physical reach. No claim is made about a rendered soundtrack or the duration of the order queue.

## How to read the records

- comparison.json: the hashes for the frozen baseline, the live gate and the joined proof, plus 14 paired receipt hashes. The ledger is SHA-256 of the lines in receipt order, each joined hash followed by two spaces, its receipt name and a newline. Names label external raw results, not additional files in this directory. The hashes compare gate vs joined; the timing columns compare frozen vs joined. Columns ending in 1, 7 or 16 are actual live source starts at that draw interval. The interruption column records the first subsequent loss of the matching serve while still reaching. No interruption is null.
- holds.json: the fourth order in seed 1, including a control without leave and five leave presses. Starts are [world tick, offset seconds, stop time seconds or null] for that cue. An empty list means no start. Each leave returned $10 once. Leaving before the arm suppressed the cue; leaving after a start did not replay it. A stop timestamp on resumeArm is the deliberate stand-up fade, not a duplicate.
- determinism.json: the six checks from the default determinism command, including the original record hash, with local machine details omitted. This is a rough-tier repeatability check, not a quality score.

## Method

The queue probe replayed the moving-head input of tests/shop.takeoff-table.test.ts in night.later with the shipped list read, autoplay, seeds 1, 2 and 3. Purchases started at tick 30 every 300 ticks, rotating through the catalog by seed. Separate live and capture runs compared complete game happenings and sound log hashes, order timelines, debits and recorded rows. For live playback the real player read manifest-backed ready buffer metadata on FakeAudio. Each step supplied the reach observer with the stepped state and pre-increment tick, independently of draw cadence. The first arm was Sal's serve action for the matching uid. The separate repeat scenario pressed beer on 30, 31, 32, 330, 630, 930 and 1230; all seven were served, with only its fourth start displaced. It was live only.

In holds.json, resumeWait, stopped, otherNight and resetLog intervene at 3620. ResumeArm intervenes at 3697 and resumeNormal at 770. TwoSync draws twice. JankFirst omits draws 3612–3696, jankPending omits 3613–3699 and jankAcross omits 3613–3849. The first two start once at 3697 and 3700. The last exceeds the one-shot grace and does not start. Load5 and load16 release a held file 5 or 16 ticks after the arm. The latter drops; a file released after the refund cannot revive the order.

The separate loader rows use createSound with the real loader, a fake site, two draws per step, an isolated puppet and an arm on 85. File arrival at arm +0, +1 and +15 starts at offset zero; +16 drops. With a hold of 7 ticks, refund, stand-up/return, log reset or a new night on 87 suppresses the old cue. A fresh arm on 110 starts once, including when the new night reuses the uid. These synthetic cases test control flow, not measured network speed.
