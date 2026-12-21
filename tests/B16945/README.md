# Wordless completion audit · Dec 21, 2026, 12:18 MT

**No new voice order.** Thirteen reusable V4 cuts, not thirteen approvals.
Do not try to turn 22 silent-act IDs into 22 voice files. The game has 20
gesture owners, including two actions which need effects rather than voice.
Its approval register is empty. All listening, device sound and subjective
identity remain UNKNOWN. Nothing here writes the game, ledger or decisions.

Use the [B16942 game](https://github.com/BrandonChurch93/VR-Poker/commit/8e9c338827acdd516d1521b6add11df9f8ead89a),
[hearing ledger](https://github.com/BrandonChurch93/VR-Poker/blob/a4cb864f6ffd730ef845d5c4946593d9669c6273/audio/LEDGER.csv)
and [matched comparison](https://github.com/BrandonChurch93/VR-Poker/blob/ff8f8c4977d737b917239a0978a1bce24a260f4b/tests/B16936/README.md).
The last is a reclassification of B16913 starts, not a new capture or a
reader test. Whole/start means the first burst finished, not EOF, human
hearing or an acceptable take. The guard removes one .11 fragment only.
The .41 remake has no comparable playback measurement. All 59 complete
first bursts had a measured shape addition in both modes; only 26 files
completed. Never infer a release from the 59/168 aggregate.

## Cue decisions

Voice names are Sal, Vince and Donnie – VR Poker, as bound by
[config](../../config/showcase.json); actor only for physical effects.
Costs are planned/charged credits per prior call, in order. A dash means
no standalone purchase, not a free new recording. Each retained cut
costs zero additional generation credits to evaluate or stage.

| F1 | Actor | Actual cue and clock | Prior p/c | Whole/start | Next action |
|---|---|---|---|---|---|
| .07 | Sal | Loud bah, his bet raised | 5/5 | 0/2 | Keep turn exception; no full burst. |
| .09 | Sal | Ohh at another shown loss | 6/6 | 0/7 | Require room before pot push, not a second trigger. |
| .10 | Sal | Throat clear before naming showdown pot | 6/6 | 13/69 | Reserve the announcement; do not delay it. |
| .11 | Sal | Short cough, seeded puff variants 0/2 | 7/6 | 9/14 | Check both bursts and cough vs clear; no new roll. |
| .12 | Sal | Slow puff, variant 1 | 6/5 | 15/25 | Breath only over cigar.draw; no EOF in sample. |
| .13 | Sal | Three quick bluff puffs | — | — | No admitted triple token. Preserve three tobacco marks, no duplicated .12. |
| .14 | Sal | Happy ahh, sip hold ends | 8/7 | 7/15 | Require uninterrupted release; no EOF observed. |
| .15 | Sal | Bad hum at shuffle onset | 10/9 + 8/7 | — | 2 and 0 notes vs 3 required. Spent; no third. |
| .17 | Vince | Nasal exhale, pleased lean-back | 17/16 twice + 6/5 twice | — | Existing reactive pool only; excluded fourth. No duplicate, pilot recut or D2.r04. |
| .21 | Vince | Inhale through teeth after another shown strong loss | — | — | Held; no inhale token. Do not substitute exhale. |
| .28 | Vince | Toothpick against teeth at settled idle | — | — | Survey effect only; prove pick moving, no current/recent tell. |
| .30 | Vince | Sip and quiet swallow | — | — | Survey effect only; actual carried glass, not timer alone. |
| .36 | Donnie | Long ohhh at big pot pushed | 6/5 | 1/2 | More than one complete witness needed for confidence. |
| .37 | Donnie | Wince as bad-beat observer | 7/6 | 0/0 | Establish live onset, not a test witness alone. |
| .38 | Donnie | Low impressed whistle, strong winner | 8/7 | 0/1 | No first-burst signal; check pucker, not just jaw. |
| .39 | Donnie | Off-key tune, quiet non-late radio-off lull | — | — | No authorized tune string. No whistle reuse. |
| .40 | Donnie | Hum along to continuing radio piece | — | — | .15 failed prerequisite. Listed first string would price at 11; forbidden, not a budget line. |
| .41 | Donnie | Head-on-table groan on own shown loss | 7/6 + 7/7 | n/a | Original failed 0.50 s gap. Use only measured .93 s alternate for separate review; no third. |
| .42 | Donnie | Gasp on physical thrown/dropped hit | 7/6 | 2/2 | First private candidate. Neither EOF. Test prior-hit overlap and speech cancellation. |
| .43 | Donnie | Pff at own bet raised or free-check fold | 8/8 | 12/31 | Preserve both witnesses; suppress fragment starts. |
| .44 | Donnie | Two fingers on rail | — | — | Already six table.fingertap knocks. No new voice or duplicate event. |
| .46 | Donnie | Hidden yawn in late lull | 6/6 | 0/0 | Establish natural onset before filler, not a constructed success. |

Authorities: [script](../../script/lines.json), [act table](../../src/faces/acts.ts),
[witness](../../src/faces/witness.ts), [body](../../src/faces/body-act.ts),
[owner exclusions](../../src/faces/gesture-cue.ts), [standalone orders](../../pipeline/sound/rest/first.json),
[.15 misses](../../audio/trials/b4285/README.md), [.17 removal](../../audio/trials/b4697/README.md),
[.41 record](../../audio/records/talk.F1.41.md) and [prior gap evidence](https://github.com/BrandonChurch93/VR-Poker/tree/182f8df9362b01651881f46a06e11c35df496766/tests/B16890).
The .17 first two double-burst pilots were investigated, the third gap was
.29 s below the .30 s threshold and the fourth had 54/149 pitched slices
against 5% allowed. Do not transfer pilot findings or change counters.

## Effects and costs, outside the voice path

At receipt 858: 25,515 charged of 26,400. The 885 difference is not
authority. Originals 87 planned/79 actual, alternate 7/7, T1 and T2
12/11 each, above the pre-batch 25,407. The [planner](../../pipeline/sound/lib/plan.mjs)
uses [measured prices](../../pipeline/sound/lib/ledger.mjs) 11.050097593/s
and .439681267/character, not configured fallbacks 40/1. Round up per
call. No retry, third whole, changed string or reserve implied.

- [Catalog](../../sound/sounds.json) vs [manifest](../../public/audio/manifest.json):
  132 of 133 effects meet keep count; 305 shipped pieces have both codec
  paths. Only tape.load falls short. This is metadata coverage, not a new
  playback test. Beer cap and rocket launch both retain 1/1 despite
  excluded take 2. Rocket already ships [the exceptional whole](../../audio/records/rocket.launch.md)
  after five calls/165 charged; M50 R1/R2/R3 paper 12+17+6 is not a need.
  Do not transfer its authority. No other catalog effect needs a first call.
- Cassette: whole attempts spent 66; [T1](https://github.com/BrandonChurch93/VR-Poker/blob/a4cb864f6ffd730ef845d5c4946593d9669c6273/audio/records/tape.load.T1.md)
  open and [T2](https://github.com/BrandonChurch93/VR-Poker/blob/a4cb864f6ffd730ef845d5c4946593d9669c6273/audio/records/tape.load.T2.md)
  drop are separate checked raw first takes; reports say blind review pending.
  [B16939](https://github.com/BrandonChurch93/VR-Poker/blob/6f9955bc4cae985b5c9bf5ca96a747b53c681cc3/kit/PROGRESS.md)
  opened T2 only. T3 close is the sole outstanding catalog component, paper
  12, not open here. Require separate authority, all part checks and review,
  [M50/M66/M80 join](../../pipeline/sound/lib/parts.mjs) and actual insertion
  alignment before shipping. Keep buttons separate. No new whole.
- [Vince survey](../../pipeline/sound/proposals/sounds-vince-F1.28-F1.30.json)
  is outside the 133. Conditional only: .28 three half-second calls, 6 each,
  keep three complete 2–3 tick accents. .30 two 3 s calls, 34 each, keep
  one whole sip plus swallow. Total 86, not a live order. Resolve count and
  loudest-stretch truncation issues first. Require lead catalog decision,
  non-looping effect IDs, event-edge implementation and muted controls.
  .28 once per settled moving idle; .30 glass top 23, swallow target 28,
  finish by back 39. No invented mouth pulse, delayed sound or set-down.

## Private checks before any later activation

1. Test .42 first, then .10/.11/.12/.14/.36/.43 separately. For the
   remainder, solve the missing witness or truncated window before proposing
   playback. The .41 alternate is a different cut; never inherit prior timing.
   Preserve the raw full SHA, matching voice, wordless metadata, correct
   physical edge and existing speech priority. No reroll, late catch-up,
   caption, cached hit, cold start or fabricated log. Four ticks of advance
   speech protection alone did not solve fragments.
2. Use [individual private staging](../B16938/README.md) with the original
   metadata digest. Verify both codec decodes, shared level, sound interval,
   pulse timing, mouth movement and full event at normal speed. Test against
   muted control and normal room mix. Keep listenFirst and UNKNOWN; neither
   ASR nor machine checks nor private tests are a listening decision.
   [Addendum 009](../../kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md)
   and [quality bar](../../kit/07-QUALITY-BAR.md) leave hearing with Brandon.
3. A separate, explicit authorized decision must precede changing the private
   [register](../../src/sound/gesture-approval.ts). One matching id/man/role/
   full raw cut only; .12 is breath-only. Preserve 635 prior voice entries
   and all silent faces. Add manifest line, voice record, listenFirst, hashed
   voice media and sidecars under both codecs, indexed non-silent pulse alias.
   [Inventory](../B16829/inventory.ts) verifies exact gain-only reconstruction
   and regenerated timing. .42 alone binds the stamped PCM to the raw alias;
   [both reader paths worked privately](../B16942/RESULT.md). Never repin.
4. Rebuild [packs](../../tools/pack-assets.mjs) including first-face alias,
   both audio tiers and sidecars. Verify live [slack decoding](../../src/sound/loader.ts),
   [fresh offers](../../src/sound/wordless.ts), [player ownership](../../src/sound/player.ts)
   and [face reader](../../src/faces/store.ts) together, loose and embedded.
   Run B16401, B16823, B16825, B16829, B16938, B16940 and B16942, with
   explicit absent/wrong hash, duplicate, mute, stale, seek, interrupted and
   speech controls. Only then reassess actual game and headset evidence;
   never convert a private result into part sign-off.

## Reproduction

Run `node tests/B16945/audit.mjs` for JSON including all raw and sidecar
digests, and `node --test tests/B16945/check.mjs` for falsification checks.
Use Git supporting --no-lazy-fetch with the pinned comparison README and
hearing CSV already present, and the hearing remote-tracking ref refreshed
separately. The offline tool cannot know about an unfetched remote change.
It refuses a changed local tracking tip, not a missing new remote event.
