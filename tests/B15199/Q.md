# Q · B15237 · December 20, 2026 MT

MEASURED detached 7594175b506ef163df656bebf353d59ac9411f7e, tree 2a4dcb7516075fd132197d687c687a64f0612870. Sole parent P 552e08463ec93f41eaee5fa28526944e5fdf09c2. Diff check clean, 58 insertions and nine deletions confined to src/core/world.ts, src/scenes/men/{contactbeats,gesture,lineplay}.ts and src/scenes/table/peanut.ts. No change to the installed dependency inputs, cast, prior tests or poker engine. Witness 52ca11b315715b3fa94739eb4197c961b979940c differs from Q only in six pipeline/b15222 files.

## New checks

Clean porcelain before and after each, existing clean install as for P, external approved copy (15 manifest entries). One execution each, no retry. Q-output.json contains exact commands, logs with checkout path normalized, disk bytes, comparison code, input hashes and pose rows.

- 37604, 19:38:07–16: stock typecheck exit 0.
- 35030, 19:38:32–19:39:01: stock tests/men.glass-business.test.ts blob 11b65a13bea0046bc40eb6d65e40d6b0ba62dbed, 90/180 seconds, one worker. Both cases passed: Sal's displaced glass through Donnie checking and a player exchange. Adjacent hand continuity only, not a new flame or rig test.

## Read-only comparison

Compared fda4872afe20aa465cd9581c16aee156a0b8d49b:pipeline/b15217/physical.jsonl to observed.json and paid.jsonl in the witness by unique actor and stage. All 29 fields equal on all five rows after removing only since, share, motion, samples and draws. This includes actual inputs, payment, lines, contact, ledger, winner, push and hand end. Share changed from zero to one throughout the set.

Independently checked poses.jsonl values against the recorded limits. No faults, six or more full contacts each, max wrist step 39.130 mm rounded up against 60, target error below 0.001 mm, left/settle/seek zero. Times in ticks:

| Actor / stage | Receipt expiry | Start | Back | Predicted action | Spare |
|---|---:|---:|---:|---:|---:|
| Vince deal | 1810 | 1816 | 1948 | 2071 | 123 |
| Donnie deal | 1896 | 1900 | 2044 | 2097 | 53 |
| Vince before_draw | 1816 | 1816 | 1948 | 2071 | 123 |
| Donnie after_draw | 3745 | 3364 | 3464 | 3503 | 39 |
| Donnie showdown | 4658 | 4276 | 4376 | 4386 | 10 |

## Scheduler judgment

No evidence the helper delays a poker turn. In gesture.ts:111–145,242–274 the late exception consumes an already promoted matching receipt with idle body, held fan, post-cue look and clear hands. It can wait through open_round only if another puppet sample fits strictly before expiry + 8. The first three starts intentionally reach or exceed the old receipt expiry by 6, 4 and 0 ticks. Not a strict original-expiry guarantee.

It tests a fresh turn (age 0–4), not an explicit first-turn ordinal or matching pending actor. It may play across another seat's decision. known.ts:74–145 rejects queued work or awaits, uses the scheduled due tick for his own turn and lower-bound intervening waits for other actors, with no delay credited to the player. Booking requires the full stroke plus four ticks. No write to the game clock. A short gap drops the late opportunity; losing the free hand can terminate a booked stroke without replay. The witness deadline uses this same predictor, not an independent measurement of every future action. No universal guarantee for unseen turn sequences, unscheduled interrupts or other seeds.

## Separate history and limits

- B15222 records F B15090 16/21, O B15217 five reproduced misses and the candidate as the third observation for these five. No paid replay here. The other sixteen are not newly covered.
- B15222 reports 83/84 on windows plus B15214: expiry declines other event saw 1900 instead of undefined after a late first scheduler call discarded the unpromoted flame. The revised fixture schedules earlier and asserts the retained flame before injection. Reported targeted 21/21, not a consolidated green run.
- Addendum to P history: B15222 reports a joint invocation including tests/B15214, hence an additional window start beyond B214-A (setup, no case evidence), B and C. Same window blob 4bc783d4d8a7bb1151e909b46ca5888673955e9f. Count four starts, not an eligible retry. No B15213 or B15214 run here. Prior unrelated reds stand. No release, pixel or headset claim.
