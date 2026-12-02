# 007 · Quiet takes, and rows of several pieces

Project: VR Poker. Addendum 007, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's calls M13 and M14 (Dec 2, 2026, sent to the build chat at about 1:17 AM MT; the build's log gives the time it read them). It changes how two checks of `kit/12-SOUND.md`, section 6, are run (`not silent` and `separate pieces`), adds one road for buying a `perf` row, and gives the answer section 4 asks of the manager for six rows. It goes with the Builder's Decision B17, which stands. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 4:58 PM MT: "It should just do all of the gameplay sounds that aren't talking and then generate some talking for me to review."
- Dec 1, 2026, about 5:08 PM MT: "don't sacrifice the sound quality to make it work. Just let me know" and "so we don't burn all of our tokens randomly".
- `kit/shared/HOUSE-RULES.md`, rule 17: "Stay inside the budget, do not regenerate the same audio over and over, and report credits used."
- Nothing about these two checks. The calls are the manager's, and he can reverse them.

## 2. What was measured

MEASURED by the manager, Dec 2, 2026, 1:10 to 1:15 AM MT, on the buyer's branch `agent/pipeline-sound` (ledger of 28 rows, 2,743 credits; the records and the kept source files), roughly, in slices of 10 ms with silence 40 dB under the file's own peak. The buyer's own numbers win where they differ.

- `bed.neon`, take 1, failed `not silent` with a loudest peak of -30.5 dB against -30; its remake reads -29.2 dB. `bed.radio_static`, take 1, -30.6 dB; its remake -27.7 dB. Two remakes, 330 credits, for about a decibel. Neither first take was silent. The number -30 was the planner's and was wrong for quiet sounds.
- `cards.slide`, the remake, passed `separate pieces` with four pieces of 0.01 s, 0.16 s, 0.32 s and 0.15 s (the buyer's record). A stretch of 0.01 s is a click, not a card pushed across felt.
- Of the eight `perf` rows bought, seven failed `separate pieces` on the first take and five again on the remake. Two causes. Some takes hold separate events closer together than 0.3 s (`cards.deal`, the remake: about ten stretches of 0.2 to 0.35 s with silences of 0.17 to 0.29 s between them). Others hold no separate events at all (`cards.toss` take 1, `money.push` both takes, `cards.slide` take 1: one unbroken stretch at any silence down to 0.05 s). One silence number does not mend both.
- A little over 1,000 of the 2,743 credits went to takes that were not kept.

## 3. The rules

### 3.1 A quiet take is turned up, not remade (M13)

- `not silent` is failed only by a take whose loudest peak is under -45 dB. That number replaces `elevenlabs.checks.peakMinDb` for this check. The Builder may tune it, logged with the reason, as the kit says of every number in `elevenlabs.checks`.
- A take that peaks at or above -45 dB and under the level its row needs is kept and turned up at no cost when it is kept, as `kit/12-SOUND.md`, section 6, already turns a loud take down. That is not a failed take and buys no remake.

### 3.2 A blip is not a piece (M14)

- A stretch of sound shorter than 0.05 s is not a piece. It is not kept and does not count toward `keep`. A starting number; the Builder may tune it, logged with the reason.
- The record of a `perf` row gives each piece's start and length.

### 3.3 Rows of several pieces: three roads, in this order (M14)

- Cut again first, at no cost. Where a take holds whole events at a shorter silence, the silence number may be made shorter for that row. It is allowed only if each piece is a whole event and not a part of one: the cut falls inside silence, the piece is at least the shortest length of 3.2, and each piece is described blind by itself (`kit/addenda/006-a-description-is-asked-again.md`) and its description does not miss the thing in `sounds_like`. One event is what `sounds_like` names: for `cards.pickup` the whole gather, tap and fan, not one of the three. Where no tool is callable, a row passed by a shorter silence is named among those to listen to first at Review stop 2.
- One event a call. A `perf` row may be bought as several calls of one event each in place of one call of several events. The words sent are the row's own, made to ask for one event; the model and `prompt_influence` are the row's. Each call is checked as a `one` take, trimmed to its sound at no cost and kept as one piece, `<id>.<n>`. The first calls of a row together cost no more than the row's planned take (its `seconds` at the measured price). A call that fails a check is remade once, as any take is.
- New words. As `kit/12-SOUND.md`, section 3, already says of a remake: the words sent are written in the row's record, beside the row's own.
- `sound/sounds.json` is still not edited by the build. `sounds_like` and `must_not` are the spec for every road.
- The Builder chooses each row's road by what the measurements show, for the rows not yet bought as well, and writes the road and the reason in the row's record. Decision B17 holds until the cause is in the record: no first take and no remake of a row of several pieces is bought before that.

### 3.4 The rows that failed twice (M14)

This is the manager's answer of `kit/12-SOUND.md`, section 4 ("stays silent in the game until the manager answers"), for `cards.deal`, `cards.toss`, `cards.flip`, `cards.pickup`, `money.push` and `cards.slide` (whose remake has three pieces of its four under 3.2).

- Each may be bought once more, by one event a call or with new words, only after cutting again was tried and the cause is written in its record, and at no more than the row's planned price.
- All such third buys together stay at or under 500 credits.
- A row that fails its third buy, or the sum reaching 500, comes back to the manager. Nothing more is bought for that row until the manager answers.
- A row of several pieces that fails twice later in the order is not covered by this section. It is marked failed and brought to the manager, as the kit says.

### 3.5 One number more in the credits line

- Every status and every mail that gives the credits spent gives beside it the credits that went to takes not kept (failed takes and the takes a remake replaced).

### 3.6 Pieces bought by separate calls (added Dec 2, 2026, after the Builder's Decision B19; the manager's call M15)

The Builder's Decision B19 stands: every `perf` row not yet bought, and each third buy of 3.4, goes by one event a call; a call that holds more than one stretch keeps its loudest whole stretch, and the record says how many it held. Five things go with it.

- The same words are sent for every piece of a row. Where `sounds_like` names two different events (`peanut.land`, `coins.single`, `beer.down`), each event named has its own words and at least one piece.
- Keeping the loudest whole stretch holds for a row whose `sounds_like` names one sound. Where it names an event of more than one sound (`lamp.chain`: the chain rattling, then one firm click; `card.ranking`: lifted off felt and laid back; `cards.pickup`), nothing is cut at a silence inside the call. The call is checked as a `one` take as `kit/12-SOUND.md`, section 6, has it, and only its head and tail are trimmed. The Builder may give such a row a longer `oneSilenceMaxSeconds`, logged with the reason. The Builder reads `sounds_like` row by row, and each row's record says which kind it is.
- The pieces of a row are brought to one loudness at no cost before they are kept. `kit/12-SOUND.md`, section 8, has the game set a piece's level by speed and force, and that holds only if the pieces start level. Two takes of one row came back 14 dB apart (MEASURED by the manager: `cards.slide`, -16.2 dB and -2.0 dB at the peak). The measure is the Builder's, one that holds for a sound this short, logged; a starting number: within 1 dB of each other.
- The record gives each piece's length and one measure of how bright it is (the Builder's choice). A piece that stands far from the others of its row is named among those to listen to first at Review stop 2. That buys no remake by itself.
- Where the service's shortest call makes the first calls of a row cost more than the row's planned take, the row may go over by the least it must. The record says by how much. No row is bought with fewer pieces than `keep` to save credits.

## 4. Why

- A remake of a take that was only quiet buys nothing: turning a file up costs no credits and loses nothing a listener hears.
- A remake cannot mend a request that the service does not follow, and a third take with the same words would be the same audio made over again. Each further buy here follows a cause found at no cost and is made another way.
- Nothing is given up in what the game sounds like. A piece must still be a whole event, the spec is untouched, and Brandon hears every sound at Review stop 2.

## 5. What the build does with it

- The buying command holds 3.1, 3.2 and the limits of 3.4 in code, with one test each: a take at -31 dB starts no remake; a stretch of 0.01 s is not counted; a fourth buy of a row of 3.4 is refused; the third buys stop at 500 credits.
- `kit/PROGRESS.md` logs each row's road and what it cost.
