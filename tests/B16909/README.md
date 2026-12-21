# B16909 — cassette parts, evidence only

**Hold. No new budget request.** The Dec 21 yes fixes the cap; it is not itself
a cassette-specific opening. The strongest general authority is Dec 7's “OK
to finish generating the rest of the audio” plus B349(2–3), not an account
balance. No recorded M50 opening found. The controlling texts are:

- [Dec 2 original M50, point 3](https://github.com/BrandonChurch93/VR-Poker/blob/fad11b8719941ea165d4ee48ca64fdbd952dccc5/kit/journal/PROGRESS-0001-0930.md#L5223):
  “The buy is Brandon's to allow ... No call of it is made until I pass on his
  yes and say in that mail that M50's calls are open.” Also addendum 012 line
  62, M80 in kit/notes/mgr/M79-M81.txt line 13 and addendum 016 §3.
- [B349](https://github.com/BrandonChurch93/VR-Poker/blob/fad11b8719941ea165d4ee48ca64fdbd952dccc5/kit/journal/PROGRESS-0001-0930.md#L2109)
  puts managerial rulings with the lead and lifts the general Review 2 hold
  for needed calls, not the user's own decisions. [Dec 7 and 21 words, cap,
  buyer limits](https://github.com/BrandonChurch93/VR-Poker/blob/27fbd0d7e69980c619680ffa57400b2eb479f479/config/showcase.json#L304-L314).
  [Decision 8](https://github.com/BrandonChurch93/VR-Poker/blob/fad11b8719941ea165d4ee48ca64fdbd952dccc5/kit/PROGRESS.md#L821)
  supersedes the old 25,000, not scope by itself.
- [Dec 21 B16826/32, B16858–71](https://github.com/BrandonChurch93/VR-Poker/blob/fad11b8719941ea165d4ee48ca64fdbd952dccc5/kit/PROGRESS.md#L373-L383)
  say no third call, then explicitly keep both the third whole take and M50
  shut. No automatic retries. Do not treat a third whole call as a part.

## Minimum before any component order

1. Lead must document why a verified user instruction actually includes this
   reserved re-buy. If not established, ask only: “May we use the existing
   audio allowance for three separate cassette sounds, open, drop, shut,
   planned 36 credits total, no whole take or automatic remake?” Do not
   infer this from headroom. No contact with a former manager.
2. A new written lead ruling must reconcile the above holds, explicitly open
   only T1–T3 and define any separate remake authority. No rocket, other row,
   automatic fallback, general switch in Git or ordinary third-take path.
   M50 itself extends the one-event method to this one row and expressly
   permits **36 vs 34** (the +2 rounding difference); no appeal to the 500
   credit M14 pool. The paper plan is not a buyer. A separate tested, scoped
   buyer would need a per-part ledger identity, no-repeat protection and
   no ability to buy the whole or accidentally start another unit.
3. Only the designated buyer, one lead-approved call at a time on the
   newest reconciled audio chain. Check exact prefix, no open rows, sums,
   active reservations and remaining ceilings before each call; record plan
   first, actual charge and receipt, original PCM, measured checks, commit,
   push, verify and log before the next. Stop on uncertainty; never guess at
   a charge or retry. Keep the paid switch closed in the repository.

[Ledger 855](https://github.com/BrandonChurch93/VR-Poker/blob/ed4f587ae85426893b5f85e65f92d239da84c14f/audio/LEDGER.csv)
matches B16893, SHA-256 9f946edaf4783d25847e5252d536a02dcac9f687eda7214cb7cc34a4afb59b35.
25,486/26,400; 79 of 993 incremental used. The lower 25,999 B4173 order
guard is for the F1 list, not an SFX grant; preserve it conservatively and
leave at least 400 for mends (pipeline/sound/lib/rest.mjs:145–158).
With the lead's 7 F1.41 reservation and 12+12+12, projected 25,529 (470 to
guard, 871 to cap); even 72 instead of 36 projects 25,565 (434/835).
These are snapshot plans, not charges, live balances or permission.

## Measurement and blind diagnostics

[Historical record](https://github.com/BrandonChurch93/VR-Poker/blob/27fbd0d7e69980c619680ffa57400b2eb479f479/audio/records/tape.load.md):
two 3 s rejected whole calls, 33 each. SHA-256 checked against both originals.
Historical gaps 1.19 and 1.75 s; [B16859](https://github.com/BrandonChurch93/VR-Poker/tree/91a0f34a553824bf8130d0e38a998e10eb71fb27/tests/B16859)
reports 1.33 and 1.75 after B3641 vs 0.75 normal limit. Neither archived
blind misses nor the later M25 evidence rule constitute a usable recording.
No re-cut, fragment, button, rocket precedent, or synthetic substitute.

- T1 open, T2 drop, T3 shut: one each, exact PART_ROWS sentences and closing,
  same SFX model and settings; no voice changes. M66: 1 s ±10% raw, measured
  as one, head/tail trim only, no fade over first sound. Record starts, lengths
  and brightness outliers. Silence 0.15–0.45 s twice, T3 loudest, others
  within 3 dB, laid peaks within 0.2 dB before common M80 gain; joined ≤3 s,
  no minimum 2.7 s. Record true peaks before/after, levelling and two codec
  readbacks. [B16888](https://github.com/BrandonChurch93/VR-Poker/tree/bdda11b8256753cd737e91d4c1a507bae7c40a1a/tests/B16888)
  covers stereo mechanics, not approval. Its conservative blind predicate
  rejects misses and lacks whole-file asks. Do not relabel misses to pass it.
- After measured checks, each part separately and then the joined whole,
  neutral anonymous copies, one unhinted question per ask, record tool replies
  verbatim and times. Not listening. Addenda 006, 009 §6 and M50: pass first
  ends; negative first needs two more real answers; empty asks count neither,
  retry up to three more per B34 then record not run. Unavailable free tool:
  log not run separately, not failed; this draft does not certify absent asks.
  Name the row to listen first and put tool words on sampler card. Preserve
  misses and must_not separately. A miss is not a failed take or remake.
- M50 is the specific written exception: at most one remake of a part, only
  after measured failure (free remedies first) or ≥2/3 real answers naming
  the prohibited VHS machine, never two generic misses. No automatic action;
  obtain individual authority within the new ruling. Failed remake holds
  the row. No such exception for the joined file. Do not feed invented files
  to the existing ledger-writing described.mjs batch path.

## Offline use

Clean e4c9daf9c6b79dfa9429a6cc914d65963e596f12 on B16893:
`node --test tests/B16909/check.test.mjs` 39/39; `node tests/B16909/check.mjs`
reports BLOCKED and exits 2. Missing packet exited 1. No real parts exist;
no full positive genuine packet, human hearing, provider call or shipping test.

Optional `node tests/B16909/check.mjs PRIVATE_DIR INDEPENDENT_SHA256`:
pin blind.json bytes separately after independent original/receipt review.
Only the exact 855 snapshot is recognized. Evidence only, exit 2 even when
structurally complete, exit 1 on error. No writes. Fields are exact:

- blind.json: row tape.load, reviewer, question “What do you hear?”, records
  in T1,T2,T3,joined order. Each: key, sha256 of KEY.wav, measuredReportSha256
  of KEY.report, unique call reference (joined null), asks. PCM16 48 kHz WAV.
- Each ask: globally unique ask, when (ISO UTC milliseconds), heard, c
  (p identifies that event/sequence, a names VHS, b misses, n no answer).
  Classifications require independent review, not keyword inference.
- KEY.report JSON: row, key, sha256, call, measured “pass”; for originals
  also model, prompt, prompt_influence, seconds, loop, format; for joined
  instead parts, the ordered three WAV hashes. Keep detailed measurements
  separately. Hashes bind bytes, not authenticity. The checker repeats
  per-channel basic and one-event checks; it cannot verify hearing, origin,
  join derivation, complete DSP, payment authorization or delivery.
