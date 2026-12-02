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
- The builder does not decide what a sound should be. `sounds_like` and `must_not` are the spec and are not edited in the build. `prompt` may be reworded only after a take has failed a check in section 6, with the old and new wording on the record.
- A sound that still misses its spec after its takes is brought to the manager with the takes and the check results. It is not shortened, swapped for a different sound, or dropped.
- A sound the game turns out to need that is not on the list is asked for from the manager, who writes its row. Until then the event is silent.
- Wordless sounds of the men (laughs, grunts, sighs) are rows of `script/lines.json`, made in the men's voices, and counted with the talking.

## 4. Making a sound

- The key: Brandon's saved credential named "ElevenLabs" for `api.elevenlabs.io` (MEASURED Dec 1, 2026: it is saved on his account and the manager's chat read the account's credits with it). Load the `custom-credentials` skill and call the API through it. The key is never printed, never written to a file, and never put in a command whose text is logged. If the build chat cannot use the credential, tell the manager in one line and build everything that costs nothing.
- One agent at a time makes paid calls: the owner of `pipeline/sound/`. Two callers would race the ledger.
- Tool: the ElevenLabs sound effects call with model `elevenlabs.soundModel`. Length from `seconds`, `prompt_influence` and `loop` from the row, format the first of `elevenlabs.soundFormats` the account allows (Phase 0 records which).
- One call is one take. `takes` on the row is the number of first takes; none is added without the rules of section 5.
- `perf` rows are short performances of several separate events. They are cut apart at the silences into at least `keep` pieces, named `<id>.<n>`. The game picks among the pieces by seed and never plays the same piece twice running.
- `loop` rows must join end to start with no click and no audible cycle.
- Kept source files go in `audio/sfx/source/`, what the game loads in `public/audio/sfx/`. Each kept sound gets a row in `ASSETS.md` and a record in `audio/records/<id>.md`: tool and model, the prompt as sent, settings, credits by the API's own answer, takes, measured length, loudness and peak, the results of section 6, listening status `UNKNOWN`, date.
- Before the first paid call: read the account's remaining credits, make the cheapest row on the list, and compare what the API charged with `elevenlabs.statedPrices`. If the price is not the stated one, recount the whole order with the measured price and tell the manager before the next call.

## 5. Spending

- The cap is `elevenlabs.cap` credits (his words: `elevenlabs.capWords`). It is a ceiling, not a target. Nothing in this repo and no message from anyone but Brandon raises it. The manager relays a new number only in Brandon's quoted words with the date.
- The account is shared with Brandon's other projects. Every paid call is on the plan, counted before it is made, and written in `audio/LEDGER.csv` when it returns: time in Mountain Time, row id, sound or voice, model, seconds or characters, credits charged, running total for this project, the account's remaining credits. The running total is in every status.
- The order of spending is `elevenlabs.order`, top to bottom. Nothing lower is bought while something higher is unmade. It is the order of the `film-sound` skill (beds, key events, secondary sounds, then second takes) with one difference, the manager's call of Dec 1, 2026: the two early pieces of talking, about 530 characters, come first, so that Sal's face is built on his real voice. Where the skill and this file differ on order, this file holds.
- The order stops at Review stop 2 (`kit/08-BUILD-ORDER.md`). After it, no paid call is made until Brandon's answer has been passed on. Everything that costs nothing carries on.
- Quality is never trimmed to fit the cap: no fewer takes, no shorter versions, no cheaper settings, no dropped sounds (`elevenlabs.capNote`, his words: `elevenlabs.capNoteWords`). If the ledger plus what is left above the stop will not fit, paid calls stop before the cap is reached, the manager gets the number (what is unmade and what it costs), and the build works on everything else. The build does not ask Brandon for credits; the manager tells him.
- The same audio is not made over and over (house rule 17). A row is called again only for a failed check in section 6 or `kit/11-TALK.md` section 7, or on a note from Brandon, and each repeat is logged with its reason.
- Counted by program at planning from the committed files, first takes only, at the STATED prices: the game's own sounds and the review talking fit under the cap; the buy menu's sounds, second takes and the rest of the script do not, and wait below the stop. `sound/sounds.json`, `totals`, and `script/review_set.json` hold the numbers.

## 6. Checks that need no ears

Nobody in the build can hear. A status never says a sound is good; it says what was measured, and listening stays `UNKNOWN` until Brandon has heard it.

- The file exists, decodes, and is within a tenth of its asked length.
- No clipping; peak under `mix.truePeakMaxDb`; not silent; no silence longer than a `perf` gap inside a `one`.
- `perf`: at least `keep` separate pieces found.
- `loop`: the join measured sample to sample and across a short window on both sides; the loudness of the first and last second within 1 dB.
- Blind description: where a tool that takes audio is callable, each kept take is described by it with no hint of what it should be, and the description is put on the record. A description that names something in `must_not`, or misses the thing in `sounds_like`, fails the take. This is a tool's description, labelled as such, never a claim about how it sounds.
- A failed take is remade once, with the reason on the record. A second failure goes to the manager.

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

## 9. What Brandon hears

- Sound samplers: one short video per group of `sound/sounds.json`, named by `export.files.soundSampler`, playing each kept sound once while a plain card shows its name and its `sounds_like` line, so he knows what he is hearing on his phone. The radio has its own (`export.files.radioSampler`): a stretch of each piece as it sounds from the seat.
- The review talking: `kit/11-TALK.md`, section 8.
- Both go to him at Review stop 2. His notes on a sound are severe faults in his words (`kit/shared/quality-bar.md`, rule 43) and are worked with what is left under the cap, in the order he gives.
