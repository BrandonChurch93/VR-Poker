# 07 · The quality bar

Project: VR Poker

## The standard

Brandon's words:

- Nov 30, 2026, 12:12 PM MT: "The people are done super well. They have good natural movements, a poll to choose from animations for throwing money down for looking at their cards, everyone feels alive."
- Nov 30, 2026, 2:32 PM MT: "I just wanna make sure what we make is a really awesome Product that will make an extremely awesome cinematic showcase video too demonstrating how alive these people are."
- Dec 1, 2026, about 6:10 PM MT: "their facial expressions have to be really good"

A strong finished result, in the planner's words:

1. A still from the seat can be laid beside V1, V2 or V3 and read as a frame of the same film.
2. Each man is the man on his sheet, and he is alive. With the sound off, a person watching ten seconds can say what he feels and whom he is looking at. With the sound on, his mouth says the words.
3. A close-up of a face or a hand at the film tier holds up, because the trailer will go there.
4. The poker is right, the talk answers what happened, and nothing breaks when the player does something foolish.

The approved pictures are the fourteen in `keys` in the config, in `references/approved/`.

See `kit/shared/quality-bar.md` for the quality method. In this project a "scene" is a unit (`units`), and "the whole film" is one whole hand played in `capture` from the seat: the preview of Phase 7 (`kit/08-BUILD-ORDER.md`).

## Three kinds of automated check

### Machine checks

Test the current build before asking anyone to judge it. Verify that it builds, tests pass and required files exist. Fix failed checks before judging the affected work; if no fix is available, record the failure and what is blocked. Don't relabel a placeholder as finished.

| Check | From | Pass evidence |
| --- | --- | --- |
| The approved pictures match `references/approved/MANIFEST.sha256` | Every task | Every hash equal (`AGENTS.md`, stop condition 1) |
| `npm run build` and the tests of `kit/05-ARCHITECTURE.md`, Tests | Phase 0 | Exit 0; the test report kept |
| `python3 script/make_moments.py --check` | Phase 0 | Green; the counts equal those in `kit/11-TALK.md`, section 2 |
| `npm run caps`, `npm run budget` | Phase 0, and whenever the heaviest scene changes | The record under "Workspace record" |
| `npm run night` and the rule and talk tests | Phase 1 | `kit/08-BUILD-ORDER.md`, Phase 1 gate; `kit/11-TALK.md`, section 9 |
| `npm run determinism` | Phase 2 | A take made twice is the same file; a frame drawn alone equals the same frame drawn in a run |
| `npm run parts` | Phase 2 | For a unit: no part in state `stand-in`, no flagged pixel in the `standins` view |
| `npm run hostcheck` | Phase 2 | The clean build fits `budgets.site`; the headset permission result is recorded |
| The face checks of `kit/14-FACES.md`, section 9 | Phase 3 | Each line of that section, per man |
| `npm run hands` | Phase 4 | Every grip in `hands.coreGrips` passes `hands.checks` at every tick |
| The loose-things test of `kit/03-METHOD.md` | Phase 4 | Nothing through the table, a wall, a man or the floor; the same end state twice |
| The sound checks of `kit/12-SOUND.md`, section 6 | Phase 5 | One record per kept file in `audio/records/` |
| The come-back test of `kit/13-SHOP.md`, section 7 | Phase 6 | Every thing fired at every man in every state of a hand, and the hand still plays to its end |
| `npm run gate -- --phase N` | Every gate | Every gate line printed as met, with its evidence |

### Measures

Run the measures for the unit being judged. Record measured results separately from reviewer opinions. When a measure fails, log what it found and investigate the cause; don't change the work just to improve a number.

| Measure | Pass line | What it catches |
| --- | --- | --- |
| Patches of each seat still against the same patches of V1, V2 and V3 (`quality.measures.patchesPerView` each) | No pass line. It falls or holds from round to round; a rise is explained in the log | Light that drifts bright or even; colour that drifts |
| Where things are against picture T; the men's heights against picture L | `seat.layoutToleranceM`, `seat.heightTolerance` | A table laid out wrong; men of the wrong size |
| Texture detail in the `texels` view, from the seat and at a face-filling distance | `quality.measures.texelsPerPixelMin` texture points per pixel, or more, on everything in a judged view | Blurry where it should be sharp |
| The mouth and jaw on the mesh | `faces.checks` | A mouth that does not close; a jaw that ignores the voice |
| The hands at every tick | `hands.checks` | Fingers inside a thing; a thumb off its seat; a thing that jumps when put down |
| Scripted reaches | `hands.motion`; no two reaches of a take the same; no straight path | Hands that move like a machine |
| Stepping | Every pose change of a man lands on a whole drawn frame (`clock.note`) | Men that slide between steps or stutter against the camera |
| Captions over a scripted night | Inside the view, off faces and off the player's cards; `captions` | Words nobody can read; words over a face |
| Liquid | The level in every glass equals the state at every tick | Drinks that refill or drain on their own |
| Cards | Exactly 52 in the game after 1,000 scripted hands; a fan shows backs to everyone but its holder | A lost or doubled card; a hand the men can see |
| Frame time per tier, and the rough tier against `budgets.rough` | Recorded. `budgets.rough` is STATED, not a gate here | A game too heavy to play live |
| The shipped site | `budgets.site`, `repo.hostedFileMaxMb` | A site that will not deploy or load |
| Sound | `mix`; `kit/12-SOUND.md`, section 6 | Clipping, a voice under the room, a sound of the wrong length |

### Deliverable checks

At the phases named in the build order, verify that the expected files or live versions exist and match the current build. Record the evidence or the missing item.

- At every gate: what the phase's "Brandon receives" line names exists, is named by `export.files`, was made from the commit in its record, and was attached to a delivered message. A video has frames equal to its length times its rate, opens on a phone (H.264, AAC), and carries sound when its take has sound.
- From Phase 2 on, after every publish: the live address opens signed out in a fresh browser and a still is kept (`kit/05-ARCHITECTURE.md`, Hosting and the live address).
- Phase 5: `CREDITS.md` and the Credits page carry the five music lines of `ASSETS.md`; `audio/LEDGER.csv` equals the account.
- Phase 7: `FILMING.md` exists and every event it names plays from an address. `README.md` lists every review parameter with one example.
- Phase 8: `kit/09-QA-GAUNTLET.md`.

### Sound checks

Nobody in the build can hear (`mix.note`). Direct listening is Brandon's, at Review stop 2. What the build can prove:

- Every kept file passes `kit/12-SOUND.md`, section 6, and has its record.
- Every voice record names `elevenlabs.voiceModel` and the voice id of its man (`kit/11-TALK.md`, section 7).
- In a clip, every sound event of the take starts within one frame of its cause, and a line's caption and mouth start with its voice.
- The ledger matches the account and the cap is not passed (`kit/12-SOUND.md`, section 5; house rule 17).

## Freshness

Keep the source revision with each still, clip and measure. When a shared change can affect a previously judged unit, compare fresh evidence with the kept evidence. Record any regression on the carried fault list; no fixed number of fixes applies. A change to `config/look.json`, `src/world/` or `src/faces/` can affect every unit.

## Judged views

Each unit has four fixed stills and one fixed clip [quality-bar.md, rule 29]. `still(view)` in the frame interface takes these names. Stills are at the film tier, at the size of the approved picture they sit beside (`formats`). Clips are at the film tier, at `formats.preview`, `quality.clipSeconds` long. A clip with talking uses a line from `script/review_set.json`: silent with its caption until that line is voiced, then with the voice.

| Unit | Still 1 | Still 2 | Still 3 | Still 4 | Clip |
| --- | --- | --- | --- | --- | --- |
| `sal` | `sal.seat`: Sal and his side of the table from the seat, lamp on; beside V1 | `sal.sheet`: front, side and back on plain grey, laid out as P1; beside P1 | `sal.faces`: the four faces in `faces.expressions.order`, laid out as F1; beside F1 | `sal.close`: his head, shoulders and hands at the table, filling the frame, in the middle of a line | `sal.clip`: he says a line to the player, laughs, looks down at his cards and back up |
| `vince` | `vince.seat`: from the seat, looking left; beside V3 | `vince.sheet`; beside P2 | `vince.faces`; beside F2 | `vince.close` | `vince.clip`: he says a line to Donnie, works the toothpick, turns his eyes to the player |
| `donnie` | `donnie.seat`: from the seat, looking right; beside V2 | `donnie.sheet`; beside P3 | `donnie.faces`; beside F3 | `donnie.close` | `donnie.clip`: he laughs, says a line, cannot hide a grin at his cards |
| `room` | `room.v1`; beside V1 | `room.v2`; beside V2 | `room.v3`; beside V3 | `room.lampoff`: straight ahead with the lamp off (`kit/04-LOOK.md`, section 3) | `room.clip`: a slow look from the left wall to the right, the smoke moving, the fan turning, the men at rest |
| `table` | `table.top`: from above, framed as T, every thing on its number; beside T | `table.player`: looking down from the seat at the player's cards, money and glass | `table.side`: the side table, close; beside its part of V2 | `table.crate`: the crate, close; beside its part of V3 | `table.clip`: Sal deals a hand, a stack is pushed over the line, the bottle pours, the dice are thrown |
| `hands` | `hands.h3`: the five poses of H3, laid out as H3; beside H3 | `hands.h4`: the five poses of H4; beside H4 | `hands.seat`: both hands at the table from the seat; beside H5 | `hands.fan`: the fan held up, close, faces to the holder | `hands.clip`: scripted hands pick up the fan, look, lay it down, push a stack, knock, and sip |
| `shop` | `shop.card`: the house card in the hand, a category open | `shop.big`: the big view of one thing | `shop.things`: all eighteen things in rows on the felt | `shop.hair`: Sal with his full head of hair after the tonic | `shop.clip`: a tile is tapped, Sal takes the stacks and slides the hairspray over, it is sprayed through the lighter's flame, the men answer |

- The whole product: `whole.hand`, the preview of one whole hand (`export.files.previewWholeHand`), from Phase 7 on.
- A measure, not one of the four: `men.lineup`, the three men standing side by side as in L, for their heights.
- Where a still has no approved picture beside it (`*.close`, `room.lampoff`, `table.player`, `hands.fan`, all of `shop`), it is judged for its make against the approved pictures of the same unit, and `shop` against T and V1 to V3.
- While the build team is still changing things [quality-bar.md, rule 51], the fixed test views are `sal.seat`, `room.v1`, `table.top`, `hands.seat`, `vince.seat`, `donnie.seat` and `shop.things`.

See `kit/shared/quality-bar.md`, rules 28–37 and 51–53.

## Packs

Use neutral file names, consistent formatting and full-detail crops where they show a fault. Send files, not repo access. Keep the key to the names private until the reviews are in. No picture in a pack is larger than the largest a reviewer sees unscaled (measured in Phase 0); a larger still goes as crops.

## The critics

See `kit/shared/quality-bar.md`, rules 28–37. Use the prompts below to find faults, not to create extra pass scores.

MEASURED at planning (Dec 1, 2026): `studio-workflow` at commit f3d58b2 has no `anchors/` folder. The Delivered and Sent back pictures of rule 28, the held-out pictures of rule 37 and `anchors/SENT-BACK.md` of rule 44 do not exist. The manager has told Partner.

Phase 0 looks again at the newest commit.

- If the folder is there: copy it to `kit/anchors/`, ask the manager in one line which four and four this project uses, run the test of rule 37, and score by rules 28 to 36 as written.
- If it is not there, which is expected: rule 37 says what to do. Say so in the first status, and until the sets exist use rule 35 and Brandon's eye. The rest of this section is how this project does that. It is the planner's reading of rule 37, and it changes nothing about how a score is made.

Until the sets exist:

- The number a unit carries is the ceiling rule 35 gives it: 4 with a stand-in anywhere in it, 6 with an open severe fault.
- A unit with neither carries 6 and the word `clear`. Clear means the scale has nothing against it and it is waiting for Brandon's eye. It does not mean the unit is weaker than his finished work; nobody has been able to measure that. Every status that gives a number says this in one line.
- A unit Brandon has said looks good, in his own words, is final [HOUSE-RULES.md, 3c]. Write `Accepted by Brandon` and the date beside it, with his words. His eye is given its chance at the three review stops.
- The project's score is the lowest unit's number, as always [quality-bar.md, rule 3].
- Which unit is worked on first: one with a stand-in; then the most open severe faults; then the most open major faults; then the one furthest from its approved picture by R1.
- A gain, for rules 16 and 17: fewer open severe faults; with none open, fewer open major faults; with none of those either, the middle of three fresh reviewers picks this round's still over last round's as closer to the approved picture (R1, second question).
- A unit that is clear, has no open major fault, and shows no gain for two rounds is parked. Quality work moves to the next unit and comes back when a shared change or a note from Brandon touches it. When every unit is parked, the quality team stops, the clock stops with it, and the first line of the next status says so. The hours left stay on the clock for Brandon's notes.
- When the quality hours are used up and a unit is neither accepted by Brandon nor above 6, rule 15 applies as written: run the quality check. Its first and last lines are fixed. Its second line says that the number is a ceiling and why.

### The severity scale

See `kit/shared/quality-bar.md`, rules 38–45. Kinds added for this project [rule 40]:

- A man who is still when he should be alive: no blink, no breath, no look.
- A mouth that does not say the words.
- Eyes that look past the one he is talking to.
- A hand that moves like a machine: a straight path, a constant speed, two reaches alike.
- A thing that floats, slides on its own, or rests in the air.
- Light that is too even or too bright; a far wall as bright as the table.
- Clay that reads as plastic or as skin.
- A caption over a face or over the player's cards, or one that cannot be read.
- A line that answers nothing that happened; two men talking over each other where the script does not ask for it.
- A real brand, a real bill, or a real person's face.

There is no list of faults from earlier projects to check by name [rule 44]: the file does not exist. Check instead for each fault named in the "Never" list and the "gives it away" lines of `kit/04-LOOK.md`.

### R1 · Match

Compare the same views against their approved pictures. Look for meaningful differences in design, light and composition.

- First question, each round, to two fresh reviewers: here is a target picture and an attempt at the same view; list what differs that a viewer would notice, largest first, under shape, colour, material, light, scale and mood. A settled difference (`settled`) is given to the reviewer as agreed and is not a fault.
- Second question, to three fresh reviewers: here is a target and two attempts, unlabelled and in random order; which is closer, for detail up close, for materials, for light, and as a whole picture. This gives the gain of a round. It is never turned into a score.

### R2 · Jury (retired)

Do not run the old blind photo test. Use the shared comparison method above.

### R3 · Surface and detail

Check detail at delivery size. Look for unwanted softness, stretching, seams or inconsistent material. Use the `*.close` stills and full-size crops of the seat stills: the clay, the cloth, the eyes, the hair, the felt, the money, the glass.

### R4 · Motion

Check clarity, continuity and timing in motion or during use. From the clips, by a reviewer that can watch video; if none can, from sheets of frames in a row, and the status says the motion was not watched [quality-bar.md, rule 32]. For this project also: stepping that stutters or slides; smoke that pops, bands or slides with the camera; things that pass through each other; cards and money that do not land where they should.

### R4 blockout · Early layout only

Check framing, movement, pacing and use before judging finish. At Phase 2: the layout against T, the seat and the reach, a whole hand played on stand-ins, and whether the talk leaves room for the game.

### R5 · The whole

Check that the parts feel like one product and that nothing important is lost between them. On `whole.hand`: do the three men, the room, the table, the hands and the bought things look made by the same hands, under the same light; does the hand read as poker; can a viewer follow who said what.

### R6 · Scroll stop (films only)

Not used. This plan makes no film.

### R7 · Compression (encoded video only)

Run once, on `whole.hand`, for banding in the dark walls and blocks in the smoke. These are faults the trailer would inherit, so they are fixed in the picture, not in the encode.

### R8 · Interface

Check legibility, focus, layout, feedback and whether someone can use it without help.

- Reading, at each of the three review stops: a fresh reviewer gets stills from the seat with a caption, the watch's help card and the house card, at the rough tier and at the size a headset shows, and writes down what each says. A wrong or missing word is a severe fault.
- Use, at Phase 7: a fresh agent that has only the live address plays one hand with mouse hands, with no help beyond what the page and the men give. Where it gets stuck is a severe fault.
- The page around the game: `kit/02-SUBJECT.md`, The app.

### R9 · Alive (the three men)

The heart of the project (`kit/01-BRIEF.md`, The idea). A fresh reviewer that can watch video gets one man's clip with no sound and no caption, and is asked: what is he feeling; whom or what is he looking at, and when; does anything make him look like a doll or a machine, and at what second. Then the same clip with sound and captions: does his mouth say these words. An answer that does not fit what the take says he is doing is a fault at the place named. If no reviewer can watch video, use sheets of frames in a row with the take's notes hidden, and say so in the status.

### The pick · Not part of any round

None. The portfolio card belongs to the trailer's plan.

## The pass bar

See `kit/shared/quality-bar.md`, rules 1–5 and 11–15, and `kit/shared/HOUSE-RULES.md`, Seeing the work. Use the exact QUALITY CHECK in shared rules 18–27, subject to house rules.

`quality.hours` is 36: recommendation 16, liked by Brandon Nov 30, 2026, 2:32 PM MT ("I like all your recommendations"), and kept when he gave the go on Dec 1, 2026, about 4:44 PM MT (`quality.pickedOn`).

## What to do with a critic's issues

Fix the cause, not the symptom. See `kit/shared/quality-bar.md`, rules 38–45, for adding, closing or declining faults. Record work outside the current phase for the phase that owns it.

Approved departures from the pictures: the ten lines of `settled` in the config, S1 to S10, each with where it came from. Nothing else. A fault that asks for one of them to be undone is declined with the line's id [quality-bar.md, rule 45].

## Rounds and their limits

Log the judged revision, checks, evidence, findings and next action in `kit/PROGRESS.md`. Resume an interrupted round from its saved evidence rather than restarting it. Do not add per-unit critic quotas or a fix-once rule. See `kit/shared/quality-bar.md`, rules 6–10 and 46–54, and `kit/shared/HOUSE-RULES.md`, Seeing the work. For phase-end status format see `kit/shared/status.md`; use the house rule for any difference in preview format.

The review stops: three, in `review.stops`, from recommendation 17 (liked by Brandon Nov 30, 2026, 2:32 PM MT): three stops, "with other work continuing while each one waits". Each holds only the one thing it names; everything else is built while it waits (`kit/08-BUILD-ORDER.md`, The three review stops).

Other limits Brandon gave:

- The ElevenLabs cap, `elevenlabs.cap` (his words: `elevenlabs.capWords`, `elevenlabs.capNoteWords`). It limits paid calls and nothing else. When it would be passed, paid calls stop, the manager gets the number, and all other work goes on (`kit/12-SOUND.md`, section 5).
- None on hours of build work, on rounds, or on any phase.

## The plateau rule

See `kit/shared/quality-bar.md`, rules 16–17, with "a gain" read as in The critics above while the comparison sets do not exist.

## The record round

See `kit/shared/quality-bar.md`, rules 52–54, and `kit/shared/HOUSE-RULES.md`, Seeing the work, for Brandon's acceptance. If a later fix affects what was judged, refresh affected evidence subject to those rules.
