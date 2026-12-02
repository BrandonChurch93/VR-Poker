# 11 · The talk

Project: VR Poker.

How the three men's lines are chosen, timed, shown and voiced. The words are finished and are data. This file says how the game plays them.

## 1. What Brandon said

- Nov 30, 2026, 12:12 PM MT: "Most of the work is just in the NCP's and how they react to the player."
- Nov 30, 2026, 12:24 PM MT: "I wanna keep super raunchy stuff and really bad language out of it but the occasional damn when someone has to fold or lose his money is totally fine."
- Nov 30, 2026, 2:27 PM MT: "I also want the characters be able to talk amongst themselves so you're feeling like you're actually hanging out with a group of friends"
- Nov 30, 2026, 2:27 PM MT, on captions: "probably an indication of who's actually talking maybe a little picture of their face". He said it of the films. Recommendations 12 and 14 (liked by Brandon Nov 30, 2026, 2:32 PM MT) put the same captions in the game, so the game can be judged before voices exist.
- Dec 1, 2026, about 4:49 PM MT: "Make sure they're using V4 on the voice model"

## 2. The files

| File | What it is | Who changes it |
| --- | --- | --- |
| `script/VR Poker - Script.md` | The script as Brandon read it: every line, how it is said, when it lands, and the rules under "How the talk is run" and "How it should sound" | Nobody in the build |
| `script/lines.json` | The same rows as data. One row per spoken line, wordless sound or cue. The text sent to the voice model is the field `v4` | Nobody in the build |
| `script/moments.json` | The rows grouped into moments: what sets each off, its level, how its entries are played | Only `script/make_moments.py` |
| `script/make_moments.py` | Makes and checks `moments.json` (`python3 script/make_moments.py --check`) | An addendum, with its rows |
| `script/review_set.json` | The eight pieces of talking made first for Brandon to hear | Nobody in the build |

The build never writes, cuts, rewords or reorders a line, and no line's text appears in code. A line that seems wrong, a moment with no line, or a wish for a new line goes to the manager (see `AGENTS.md`, The manager); the words of the script are Brandon's to change. New lines arrive only as an addendum that adds rows to `lines.json` and to the tables in `make_moments.py` in the same commit.

MEASURED on the committed files: 555 rows (498 spoken lines, 47 wordless sounds, 10 cues); 199 moments; 27 named conditions. The files are the truth; these counts are here so a broken copy is noticed.

## 3. From something happening to a line

The game raises plain events (a new hand, a bet, a fold, a glass knocked over, a stare). The talk engine turns events into moments and moments into lines.

- One table, `src/talk/triggers.ts`, maps every moment `id` in `moments.json` to the game event and the facts that set it off. The moment's `when` field is that trigger in plain words, and the script's "When" column is the same text. Numbers named there (how many sips, folds, wins, seconds) are in `game.triggers`, `game.stareSeconds`, `game.stareDuringHandSeconds`, `game.anteNudgeSeconds`, `game.turnNudgeSeconds` and `game.keysHoldSeconds`.
- Each name in `moments.json`, `conditions`, is one small tested function of the game's state. A moment or entry whose `needs` are not all true is not played. This is how the talk tells the truth about the cards (script rule 12).
- `play` says how a moment's entries are used: `pick` (one entry is said), `who` (the man the event is about says one of his own), `sequence` (said in order, as a conversation). The exact meaning of each is in `moments.json`, `play`.
- Entry fields: `repeat` (`once` a night, or `plain`: may come round again), `nth` (the line for a second or third time), `after` (the entry it answers), `chance`, `then` (what follows), `act` and `detail` (what the man does with it), `lands` (the wait before it).
- Phase 1 builds this as a program with no picture and proves it there (`kit/08-BUILD-ORDER.md`, Phase 1).

## 4. The rules, as the engine keeps them

The fourteen rules are in the script under "How the talk is run". They are requirements. How each is kept:

| Rule | In the engine |
| --- | --- |
| 1 Four levels | `moment.level`, named in `talk.levels`. One queue. Level 1 always plays and is never cut off. A lower level waits and never talks over a higher one. A waiting level 3 or 4 moment that has gone stale is dropped, not played late |
| 2 One man answers | A `pick` or `who` moment gives one line. A second man speaks only where an entry with `after` says so. All three speak only in the moments written that way |
| 3 First time, best line | Per night, per moment, a count. Entries with `nth` are used on that count. Past the last written one the men only look, sigh or move a glass: an `act` with no line |
| 4 Nothing back to back | Each set is shuffled and played through before a line returns. A line just said is locked out for `talk.lockoutSeconds` |
| 5 Jokes once a night | `repeat: once` is never said twice in a night. Where only such a line exists, the man does the `act` without a word afterwards |
| 6 Look, sound, line | The man looks within `talk.lookWithinSeconds`. Then any wordless sound, then the line after its wait: `lands`, in seconds in `talk.gapSeconds` (also on each row as `gap_seconds`). "starts it" has no wait. "cuts in" starts before the line before has ended. "under the line" plays beneath another man's line and never stops it |
| 7 Causes apart | Lines from two different causes start at least `talk.betweenCausesSeconds` apart |
| 8 Not everything gets a line | `optional` moments and `chance` below 1 are how the script says this. Big things are not optional |
| 9 Stories | A `sequence` with a `teller` starts only when the table is calm, pauses only between entries, and never mid-line. After a break the teller says one of the resume lines (block D3, Keeping a story alive) and goes on, in this hand or the next; after that it is dropped for the night |
| 10 One story in a while | At most one longer story every `talk.storyEveryHands` hands. No story or exchange twice in a night. Ones heard on an earlier night go to the back of the line |
| 11 A life without you | With nothing to answer, the men look at each other, drink, smoke and laugh under each other's lines. Level 4 fills a quiet stretch only after `talk.fillerAfterSeconds` |
| 12 The truth about the cards | The conditions of section 3 |
| 13 Silence is allowed | The engine never fills a gap because it is a gap |
| 14 Nothing breaks the game | Any event at any time leaves the engine in a state it can go on from. A test fires every event in every game state |

The three moods of the night (early, middle, late) come from the hand number and `game.phases`. The nine pairs (who is talking to whom changes the voice) and the nine reply rules are already written into each row's `how` and `to`; the engine needs nothing more than the row.

## 5. What is remembered

- A night: counts per moment, what has been said, the lockouts, the story position. Cleared when a new night starts.
- Across nights, in the browser's own storage on that device: how many nights have been played (for block E3, Welcome back, and for skipping block E1, The first time you sit down) and which stories and exchanges have been heard. Missing or broken storage is treated as a first night and never stops a visitor.
- In `capture` mode storage is not read; the state comes from the preset named in the address.

## 6. Captions

- Every spoken line shows as a caption with a small round picture of the speaker's face beside the words. The face pictures are drawn from the built heads, one per man, kept in `public/`.
- A caption sits in the room, low in front of the man who is speaking and turned to the player, never fixed to the player's head. When the speaker is out of view it sits at the edge of view on his side, and the face picture is how the player knows who it is.
- Wordless sounds get no caption. A line that is cut off loses its caption with it.
- Before a line has a voice file, and for every line that will not be voiced inside the present credit cap, the line plays silent: the caption shows for the line's length in characters divided by `talk.silentCharactersPerSecond`, and never less than `talk.silentMinimumSeconds`; the man's mouth and face still play (`kit/14-FACES.md`, Lines with no voice yet).
- With a voice file the caption follows the file's own timing data.
- Captions are on for the player. In `capture` they can be switched off by the address (`captions=0`), so the trailer plan can film the room clean and lay its own captions over it.
- Text size, lines and length are in `captions` in the config and are checked for reading at the three review stops (`kit/07-QUALITY-BAR.md`, R8).

## 7. Voices

Paid calls follow `kit/12-SOUND.md`, Spending, which holds the order, the cap and the ledger for voices and sounds alike. What is particular to voices:

- Model: `elevenlabs.voiceModel`, and only that one. Voices: `elevenlabs.voices`, by id. The model and the voice id are written on every voice record. A response that names another model is thrown away and reported to the manager.
- The text sent is the row's `v4` field, exactly. A wordless sound is its `text` in square brackets, in the voice of the row's `speaker`.
- A conversation is made as one scene, so the men answer each other in one performance: the Text to Dialogue call with timestamps, each request at or under `elevenlabs.dialogueMaxCharacters`, then cut into one file per row at the returned timings, each cut placed in silence. A conversation is a `sequence` moment or a reply chain. Single calls of the game (bets, the deal) are made one line at a time.
- Phase 0 proves the cut on the two early pieces (`faces.earlyPieces`) before anything else is voiced: every row gets its own file, no word is clipped, no bracketed direction is spoken aloud, and the timing data covers the words that are said. If scenes cannot be cut cleanly, the fallback is one request per row with the rows before and after passed as context, and the manager is told.
- Takes: one. A second take of a voice line is asked for only where a machine check fails (clipped word, wrong words by a speech-to-text check, a direction read aloud, silence) and is logged with the reason.
- Files: `public/audio/voice/<row id>.<ext>` with the timing data beside it as JSON; the record of each request in `audio/records/`.
- A model cannot hear. What a line sounds like is UNKNOWN until Brandon has listened; a status never says a voice sounds good.

## 8. The review talking

`script/review_set.json` names eight pieces. Each is delivered as its own file, named by `export.files.reviewTalk`, the rows in order with the waits the game would use. "One hand at the table" is also delivered a second time as it sounds in the room, with the beds and the table's sounds under it. They go to Brandon at Review stop 2 (`kit/08-BUILD-ORDER.md`). After them no voice call is made until his answer has been passed on.

## 9. Tests

- Every row of `lines.json` belongs to a moment, and every moment has a trigger: none is unreachable.
- A simulated night (`npm run night -- --seed <n>`) prints who said what and why, with times. Three seeds are kept in `out/night/` and re-made when the engine changes.
- Over 200 simulated hands: no line twice back to back, no `once` line twice in a night, no level 1 line cut off, no two lines overlapping except "cuts in" and "under the line", no story broken mid-line, causes never closer than `talk.betweenCausesSeconds`.
- Every choice comes from the seeded generator's `talk` stream: the same seed and the same input give the same night, word for word.
