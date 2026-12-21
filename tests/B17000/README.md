# B17000 — five silent performances

Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. No production, approval,
manifest, kit or media changes. The five sound rows are still stand-ins.
This is evidence about clocks and files, not a listening report.

## Suggested addition to src/sound/UNBUILT.md

Keep the Dec 16 sample dated. At fec3d08d, two autopilot samples show
five face actions, not five sounds. On seed 1987 Sal shuffles at 3644
(cards.riffle; cards.overhand in another shuffle at 13252). His hum is
missing. Vince's pleased lean starts at 18372; the nose breath is missing.
The once-only story cue D2.r04 is not replayed for him. His settled idle
accent begins at 33, not during a stopped-toothpick tell; there is no
toothpick click. His sip reaches the lowering step at 8264. The glass
return at 8308 is a set-down, not a sip or swallow. On seed 2 the
bad-beat face begins at 44796 after You showed two pair and lost to
Donnie. Vince did not win. There is no breath through the teeth.
These are clock starts; the first frame can be neutral, and speech
can interrupt an accent. Neither Sal's rejected hum takes nor Vince's
withdrawn cut has current clearance to ship.

## Measured on this base

[night.log](night.log) logs published world ticks after each engine
step. Every CLOCK has a nominal origin, first/last observed clock ticks,
and triples [first, last, count] for a positive authored contribution and
the separate gesturesAt candidate. A range need not be contiguous. Effects
are nearby play commands, not an attribution of ownership by proximity.
Read the seat and the action. No playback or display was evaluated.

| Row | Seed | First clock observed, inclusive | Positive contribution, first..last (count) | First window at origin |
|---|---:|---:|---:|---|
| Sal F1.15 | 1987 | 3644–3715 | 3645–3669 (25) | Speech already active, cut stamped 3658 |
| Vince F1.17 | 1987 | 18372–18443 | 18386–18394 (9) | Outside private gesture route |
| Vince F1.21 | 2 | 44796–44867 | 44797–44867 (71) | Candidate 44796–44840 |
| Vince F1.28 | 1987 | 33–103 | 36–91 (55) | Speech active; first clear candidate 4285 |
| Vince F1.30 | 1987 | 8264–8335 | 8265–8322 (58) | Candidate; glass returns at 8308 |

The old table's .15 and .30 ticks match first nonzero body samples, not
phase zero. Its .28 tick is also the first nonzero contribution. The .17
and .21 origins moved from 18360 and 44753 in that historical sample.
Do not replace the original observations or promise a universal schedule.

| Row | Clock windows, seeds 1987 / 2 | With a positive contribution | Candidate exactly at origin |
|---|---:|---:|---:|
| .15 | 4 / 10 | 13 | 3 |
| .17 | 1 / 3 | 4 | 0 |
| .21 | 0 / 1 | 1 | 1 |
| .28 | 23 / 76 | 92 | 60 |
| .30 | 3 / 4 | 7 | 4 |

Clock windows group by row and origin, not every reappearance. A candidate
is not a permitted start. The manifest has no voice file for any of the
five; each face JSON is silent, 1.2 seconds at 60 Hz (73 frame samples).
No play command of these five occurred in 75,600 ticks.

## Why the clocks differ

- [Sal and Vince body clocks](../../src/faces/body-act.ts): Sal's shuffle
  uses at most 72 ticks or the remaining action, whichever is shorter.
  The first own row or hit during .15 or .30 freezes phase and eases weight
  to zero over 12 ticks; action end bounds it. The [card sound](../../src/sound/system.ts#L277-L306)
  waits for the shuffle variant: index 1 overhand, otherwise riffle.
  Neither the deck nor ambient electrical hum performs Sal's tune.
- Vince's .30 uses the drawn sip, not an arbitrary delay after pickup.
  All three [variants](../../src/scenes/vince/built/seconds.json) lower on
  step 28 and return on 39, four ticks per step. All seven sampled lowerings
  had a seat:Vince glass.down_felt command 44 ticks later. The [physical
  return](../../src/sound/system.ts#L854-L900) requires a carried glass
  returning upright to felt. A cut before grab or a stolen or tipped glass
  is not a return. Glass clink, impact and breakage are not swallowing.
- .28 is one finite idle accent after eight settled steps: ages 33–103
  inclusive at these rates. The short transition's actionUntil is not the
  end of rest. The actual home performance is required. A current tell,
  active tell timestamp, tell ending after age 32, line/face line, a row
  starting in the window, gesture, counter, catch, occupied hand or recent
  hit can veto it. The idle clock does not prove a tooth strike. A curtain
  bead click is not a toothpick. No matching object row in [the list](../../sound/sounds.json).
- [.17 and .21](../../src/faces/acts.ts#L149-L190) have nominal 72-tick
  windows, with the face contribution eased in and out and handed off to
  the speaker's own row. .17 requires current lean back / pleased; another
  action ends it. [The reaction selector](../../src/scenes/sal/puppet/system.ts#L1501-L1523)
  can fall back to that silent pose when busy, locked out, at the night
  limit, out of choices or unable to start the line. The [once-only filter](../../src/scenes/sal/puppet/system.ts#L131-L137)
  keeps D2.r04 out even though it appears in inventory. .17 has no generic
  gesture owner. The B8049 test confirms this distinction on this manifest.
- .21 starts waitingSince + 1 while push_pot is pending at the pot stage
  after showdown. Vince must not be among winners; another shown nonwinner
  (including You) must have two pair or better. The winner's strength, a
  private hand, a lone strong losing Vince, or a fold is insufficient.
  The seed-2 wait started 44795. The nearby glass return was Donnie's.
- [Gesture selection](../../src/faces/gesture-cue.ts) vetoes active speech
  and any man's row since one tick before origin. This is distinct from a
  visible face sample. The [approval register](../../src/sound/gesture-approval.ts)
  is empty. [Live routing](../../src/sound/wordless.ts) creates no reader.
  Even with a future matching acceptance it requires continuous live seated
  play, exact onset, valid mouth, readiness, no speech/line/siren or
  reservation conflict and an exact immutable cut. A later clear sample
  is not a delayed start. Autopilot is not evidence of live audio.

## Historical verdicts and recovery

[history.log](history.log) preserves tree identifiers, ledger excerpts,
checks and decision text. Only metadata and text were read. No listening,
new media, vendor access, inference of rights or human approval.

- [F1.15](../../audio/records/talk.F1.15.md): two attempts, 9 + 7 credits.
  Counts 2 and 0 notes, minimum 3. [B4285](../../audio/trials/b4285/README.md)
  keeps both comparisons for review, forbids a third call and reserves
  acceptance to Brandon. Do not adjust the counter or treat the comparison
  as an approved cut.
- [F1.17](../../audio/records/talk.F1.17.md): four attempts, 16 + 16 + 5 + 5.
  The first three failed stop-start. The fourth passed that check and its
  0.870 s cut survives. [B4697](../../audio/trials/b4697/README.md)
  records pitch detected in 54/149 sounding frames versus 1/141 for D2.r04.
  [MISSING-TAKES](../../audio/records/MISSING-TAKES.md#L22-L26) records
  withdrawal for pitch. Its historical stand-in statement is superseded
  for reactions by [B8049/B8576](../../src/faces/silent-reaction.ts).
  [D2.r04](../../script/moments.json#L8840-L8844) is a once-only cue,
  not permission to reuse a recording. No approval of the archived fourth
  cut was found.
- .21, .28 and .30 have zero ledger calls and no own takes. The same
  missing-takes record cites no configured intake syllable, an unlisted
  object click, and a held sip/swallow request. A new action clock alone
  does not lift these restrictions. [Kit 12 §3](../../kit/12-SOUND.md#L29-L33)
  disallows substitutions and makes unlisted effects wait for a manager
  row. None of the five is recoverable for shipment under current decisions.

## Reproduction

1. Setup 180s estimate / 360s cap. Detached manifest 15/15, approved
   tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Git blob identities
   checked for the text records and five face descriptions.
2. Sample 225s estimate / 450s cap. NO_COLOR=1 with
   `node_modules/.bin/vitest run --config tests/B17000/night.config.mjs`.
   3/3 in 48.94s. The opt-in probe reads shipped descriptions; it does
   not alter the source, play a timeline or require an audio device.
3. Controls 45s estimate / 90s cap. NO_COLOR=1 with
   `node_modules/.bin/vitest run --no-file-parallelism tests/B17000/clocks.test.ts tests/faces.laugh-sound.test.ts -t 'B17000|B8049:' --reporter verbose`.
   [check.log](check.log): 9 selected passed in 5.70s. Six unrelated
   stock cases outside the filter. No full suite, render or typecheck.
