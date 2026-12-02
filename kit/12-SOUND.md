# 12 · The sound

Project: VR Poker.

What the room sounds like, how each sound is made, and how credits are spent. The men's voices are in `kit/11-TALK.md`; the spending rules here cover voices too.

## 1. What Brandon said

- Dec 1, 2026, about 4:44 PM MT: "that limit should focus on mainly the game world getting all of those sounds put together and then the rest can be spent on some test dialogue I would love to hear how these conversations play with one another and make sure all that sounds good before I agree to spend an entire months worth of tokens on one application."
- Dec 1, 2026, about 4:58 PM MT: "I think V4 uses a a lot of tokens so I may need to up the tokens to 25K to start off with. Update the plan with that that doesn't mean it should burn through all of them. It should just do all of the gameplay sounds that aren't talking and then generate some talking for me to review."
- Dec 1, 2026, about 5:01 PM MT: "I'll leave it to you to specify what the sound should sound like we should definitely go in with something in mind"
- Dec 1, 2026, about 5:01 PM MT: "Remember, this is a very like mature game for older people so it should have like a field to it not like Arcadia, a retro, feel premium and realistic, not silly."
- Dec 1, 2026, about 5:08 PM MT: "It's 25K isn't enough to make all the sounds that don't include talking don't sacrifice the sound quality to make it work. Just let me know"
- Dec 1, 2026, about 5:48 PM MT: "If we make our own music, it's gonna burn a ton of tokens and it's probably not gonna sound good at least in my testing how much rather find royalty free music to play on the radio instead"

## 2. The direction

Written by the planner before anything is generated, as Brandon asked. It stands over every sound.

- A real back room of a bar in the 1980s, late at night, as a good microphone would have recorded it. Premium, close and physical, for grown-ups.
- Every sound is made by a thing in the room and comes from where that thing is. Glass is heavy glass. Money is paper with a paper band. The table is felt over wood with a padded rail. The men are heard as men in real clothes on real chairs, not as clay.
- Small and exact beats big and loud. A card landing on felt is nearly nothing. A bottle set down has weight. Nothing is sweetened to make it exciting.
- Never: arcade, game or cartoon effects; synthetic tones; chimes, dings, whooshes, risers or stingers; anything that tells the player he won, lost, bought or pressed something. There are no interface sounds. The menu board sounds like a stiff card, because it is one.
- Bad ideas sound real too. A firecracker in a small room is sharp and startling, not funny by itself. The comedy is the men.
- Quiet is part of it: the fan ticking, the neon buzzing, the street beyond the wall, the radio low.

## 3. The list

- `sound/sounds.json` is every sound that is not a man's voice; `sound/SOUNDS.md` is the same rows to read. Each row: `id`, `group`, `order`, `kind` (`loop`, `one`, `perf`), `seconds`, `takes`, `keep`, `source` (the thing that makes it), `when`, `sounds_like`, `must_not`, `prompt`, `prompt_influence`, `loop`, `credits`.
- The builder does not decide what a sound should be. `sounds_like` and `must_not` are the spec and are not edited in the build. `sound/sounds.json` is not edited by the build at all. If a remake needs other words (section 4), the new prompt is written in `audio/records/<id>.md` only, beside the row's own.
- A sound that still fails after its remake (section 4) is marked failed and brought to the manager with the takes and the check results. It is not shortened, swapped for a different sound, or dropped.
- A sound the game turns out to need that is not on the list is asked for from the manager, who writes its row. Until then the event is silent.
- Wordless sounds of the men (laughs, grunts, sighs) are rows of `script/lines.json`, made in the men's voices, and counted with the talking.

## 4. Making a sound

- The key: Brandon's saved credential named "ElevenLabs" for `api.elevenlabs.io` (MEASURED Dec 1, 2026: it is saved on his account and the manager's chat read the account's credits with it). Load the `custom-credentials` skill and call the API through it. The key is never printed, never written to a file, and never put in a command whose text is logged. If the build chat cannot use the credential, tell the manager in one line and build everything that costs nothing.
- One buyer at a time. Two would race the ledger. The lead makes the paid calls of Phase 0: the price test and the two early pieces of talking (section 5). From Phase 2 on the buyer is the owner of `pipeline/sound/`, who also owns `audio/` and `public/audio/`, and buys by the order without waiting for Phase 5. If Phase 0 found that a helper cannot use the credential, the lead stays the buyer (`kit/08-BUILD-ORDER.md`, Phase 0, step 7).
- Tool: the ElevenLabs sound effects call with model `elevenlabs.soundModel`. Length from `seconds`, `prompt_influence` and `loop` from the row. Sound calls and voice calls ask for the first of `elevenlabs.soundFormats` the account allows (Phase 0 records which).
- If the account refuses `elevenlabs.soundModel` or does not list it, no sound call is made. The manager gets the account's own list of sound models in one line, and everything that costs nothing carries on.
- If the account refuses `elevenlabs.voiceModel` or does not list it, no voice call is made, on that model or on any other. The manager gets the account's own list of voice models in one line, and the lines play silent with captions (`kit/11-TALK.md`, section 6).
- The format the game loads is chosen in Phase 0 by measurement and recorded: the browsers the game runs in decode it, a test loop made at no cost still joins after decoding (section 6), and the files fit `budgets.site`. A loop is proven on the file that ships, not on the source.
- One call is one take. Every take a row's `takes` names is a first take, bought at the row's turn, above the stop. No other take is bought except by the next two rules.
- A take that fails a machine check (section 6; for a voice, `kit/11-TALK.md`, section 7) is remade at once, once, and logged with the reason. If the remake fails too, the take is marked failed, the manager is told, and the order moves on. A row left with no take that passed is marked failed and stays silent in the game until the manager answers.
- Extra takes (row 8 of `elevenlabs.order`) are only the ones Brandon asks for at Review stop 2.
- `perf` rows are short performances of several separate events. They are cut apart at the silences (section 6) into at least `keep` pieces, named `<id>.<n>`. The game picks among the pieces by seed and never plays the same piece twice running.
- A `one` row with two takes keeps both takes that pass, as `<id>.1` and `<id>.2`. The game picks between them by seed, and both are in the sampler.
- `loop` rows must join end to start with no click and no audible cycle.
- Kept source files go in `audio/sfx/source/`, what the game loads in `public/audio/sfx/`. Each kept sound gets a row in `ASSETS.md` and a record in `audio/records/<id>.md`: tool and model, the prompt as sent, settings, credits charged as the ledger has them, takes, measured length, loudness and peak, the results of section 6, listening status `UNKNOWN`, date.

## 5. Spending

- The cap is `elevenlabs.cap` credits (his words: `elevenlabs.capWords`). It is a ceiling, not a target. Nothing in this repo and no message from anyone but Brandon raises it. The manager relays a new number only in Brandon's quoted words with the date.
- The order of spending is `elevenlabs.order`, ten rows, top to bottom. Nothing lower is bought while something higher is unmade; a row marked failed (section 4) does not hold the order. "Beds" in it means the sounds of order 1 in `sound/sounds.json`. It is the order of the `film-sound` skill (beds, key events, secondary sounds, then second takes) with these differences, the manager's calls of Dec 1, 2026: the price test comes first; the two early pieces of talking, about 530 characters, come next, so that Sal's face is built on his real voice; and a take that fails a check is remade at once (section 4), not after the first pass. Where the skill and this file differ on order, this file holds.
- The price test. Before the first paid call the account's remaining credits are read. The first paid call is the sound `fan.tick` (`elevenlabs.priceTest`). It is that sound's own take, so nothing is bought only to be measured. Then come the two early pieces of talking. After the price test, and again after the early pieces, what was charged is compared with `elevenlabs.statedPrices`: credits a second, credits a character. If either differs, the whole list is counted again at the measured price and the manager gets the numbers at once. Until both are measured, every count in the kit is STATED.
- The ledger is `audio/LEDGER.csv`, one row a call: time in Mountain Time, row id, sound or voice, model, seconds or characters, planned credits, credits charged, running total for this project, the account's remaining credits, and a note (which take; a remake or a retry and its reason; a failed call). The running total is in every status.
- One rule for every paid call. Before the call, its cost at the measured price (the stated price until it is measured) is worked out and written in the ledger as planned credits. The call is made only if the running total plus that cost is at or under `elevenlabs.cap`. After the call the row gets what was charged. Calls stop only when the next call in the order would pass the cap. Then the manager gets the number (what is unmade and what it costs), and the build works on everything else.
- The account's remaining credits are read just before and just after every paid call, with one buyer at a time. Credits charged are the cost the API reports for the call, where it reports one; otherwise the drop between the two reads. Beyond that the account's balance is a cross-check only, because Brandon's other projects spend from the same account.
- After each call the projection is run again: the running total plus every take still to buy above the stop, at the measured prices. The first time it goes over the cap, the manager gets the numbers at once (bought, left to buy, the shortfall) and buying carries on in order.
- A failed paid call. `work.retries` does not apply to a paid call. After an error or a timeout: read the account, write in the ledger what was charged, and try again once at most (`elevenlabs.paidRetries`). A voice response that names a model other than `elevenlabs.voiceModel` is thrown away, ledgered at what it cost, and nothing more is asked of that voice until the manager answers.
- The ledger row and the kept file are committed and pushed before the next call. Every task that will buy first reads the account and compares it with the last row. A row with planned credits and no credits charged is a call that was cut off. It is closed by the failed-call rule before anything else is bought; where the charge cannot be told, the planned credits are booked.
- A gate asks that the ledger adds up: every kept file has a row, the rows sum to the running total, and the total is at or under the cap. It does not ask that the ledger equals the account.
- The order stops at Review stop 2 (`kit/08-BUILD-ORDER.md`). After it, no paid call is made until Brandon's answer has been passed on. Everything that costs nothing carries on.
- Quality is never trimmed to fit the cap. Nothing is made cheaper to fit: no fewer takes, no shorter versions, no dropped sounds, no cheaper settings (`elevenlabs.capNote`, his words: `elevenlabs.capNoteWords`). The build does not ask Brandon for credits; the manager tells him.
- The same audio is not made over and over (house rule 17). A take is made again only as the one remake after a failed check (section 4), as the one retry after a failed call, or on a note from Brandon, and each is logged with its reason.
- Counted by program at planning from the committed files, every take a row names, at the STATED prices: the game's own sounds and the review talking fit under the cap; the buy menu's sounds, extra takes and the rest of the script do not, and wait below the stop. A remake is not in the count. `sound/sounds.json`, `totals`, and `script/review_set.json` hold the numbers; the counts printed in the script and in `sound/SOUNDS.md` are a record.

## 6. Checks that need no ears

Nobody in the build can hear. A status never says a sound is good; it says what was measured, and listening stays `UNKNOWN` until Brandon has heard it.

The numbers are in `elevenlabs.checks`, the planner's starting numbers (Dec 1, 2026). A level is measured over slices of `elevenlabs.checks.levelWindowSeconds`. A stretch is silence while its level stays more than `elevenlabs.checks.silenceBelowPeakDb` dB under the file's own loudest peak.

- The file exists and decodes. A sound's length differs from its row's `seconds` by no more than `elevenlabs.checks.lengthToleranceFraction` of it.
- No clipping: nowhere in the decoded take are there `elevenlabs.checks.clipRunSamples` samples in a row at or over full scale. Not silent: the loudest peak is above `elevenlabs.checks.peakMinDb`. A take that is not clipped and peaks over `mix.truePeakMaxDb` is turned down at no cost before it is kept. That is not a failed take and buys no remake (the manager's call, Dec 1, 2026).
- `one`: no silence longer than `elevenlabs.checks.oneSilenceMaxSeconds` between two sounding parts.
- `perf`: cut at every silence of `elevenlabs.checks.perfGapMinSeconds` or longer; at least `keep` separate pieces found.
- `loop`: the step from the last sample to the first is no bigger than `elevenlabs.checks.loopJoinStepMaxRatio` times the largest step between two neighbouring samples in the `elevenlabs.checks.loopJoinWindowSeconds` on each side of the join; the loudness of the first and last second within `elevenlabs.checks.loopEndsLoudnessMaxDb` dB. The take is checked as it comes back, and the loop is proven again on the file the game loads. A join that passes on the take and fails on the file that ships is a fault of the encoding, mended at no cost; it is not a failed take.
- Blind description: where a tool that takes audio is callable, each kept take is described by it with no hint of what it should be, and the description is put on the record. A description that names something in `must_not`, or misses the thing in `sounds_like`, fails the take. This is a tool's description, labelled as such, never a claim about how it sounds.
- The blind description, and the speech-to-text check of `kit/11-TALK.md`, section 7, run only with tools that cost no ElevenLabs credits. Phase 0 records which are callable. Where none is, the record says `not run`, and that is not a failure.
- A take that fails a check is remade once, at once, with the reason on the record (section 4).

## 7. Music

- No music is generated (`music.generated`; his words above). No ElevenLabs music call is made, not even a test.
- The radio plays the four finished recordings in `music.radio`, in a seeded order, one after another with a short gap of static. Donnie's tape is `music.tape` and plays only from the boombox (`kit/13-SHOP.md`).
- The files are in `music.sourceDir` with their hashes in the config. Each is brought to `music.matchLufs` before any treatment, then played as a small transistor radio would: one speaker, narrow band, from the radio's place on the shelf, low, with `bed.radio_static` under it. The tape plays wider and louder from the boombox, with `tape.hiss` under it.
- Licence: `music.licence`, which asks for credit. The credit lines, by `music.creditPattern`, are shown on a Credits page in the game's help and written in `CREDITS.md` at the repo root. A build without them is not shipped.
- Brandon may swap any piece (`music.swap`). A file he supplies is treated as cleared (house rule 16).

## 8. In the room

- Every sound plays from its source's place, heard from the player's head. The men's voices come from their mouths. Beds are placed too (the fan above, the neon behind the beads, the street at the outside wall, the radio on the shelf), except `bed.room_tone`, which is everywhere.
- One room: every dry sound goes through the same short room (`mix.roomReverbSeconds`), so the table, the men and the radio sit in one space.
- Levels, starting numbers in `mix`: a voice line at `mix.voiceLufs`; beds `mix.bedsBelowVoiceDb` under the voices; the radio `mix.radioBelowVoiceDb` under them; in any stretch with a voice, the voice at least `mix.voiceOverRestMinDb` above everything else together. Brandon's ear at Review stop 2 settles them.
- A thing's sound follows what it does: how hard a glass is set down, how fast a stack is pushed, how far a card is thrown. Speed and force choose the piece and its level; nothing plays at one fixed loudness every time.
- Sound never changes a pixel and never times the game. A line's length comes from the measured length stored with its file, not from the audio clock.
- In `capture` nothing plays live. The soundtrack of a video is mixed afterwards from the game's own event log (`npm run mix`): every event with its time, id and place, so the same night always gives the same soundtrack.
- The sound of a finished video (previews, samplers, test talking) is brought to `mix.programLufs`.

## 9. What Brandon hears

- Sound samplers: one short video for each group of `sound/sounds.json` that has kept sounds, named by `export.files.soundSampler`, playing each kept sound once (both takes of a two-take `one`) while a plain card shows its name and its `sounds_like` line, so he knows what he is hearing on his phone. At Review stop 2 that is every group but `shop`: every sound of the game's own. The radio has its own (`export.files.radioSampler`): a stretch of each piece as it sounds from the seat.
- The review talking: `kit/11-TALK.md`, section 8.
- Both go to him at Review stop 2. His notes on a sound are treated as severe faults in his words. `kit/shared/quality-bar.md`, rule 43, is about the picture; using it for his notes on a sound is the planner's extension (Dec 1, 2026). They are worked with what is left under the cap, in the order he gives.
