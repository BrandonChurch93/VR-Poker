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

- One table, `src/talk/triggers.ts`, maps every moment `id` in `moments.json` to the game event and the facts that set it off. The moment's `when` field is that trigger in plain words, and the script's "When" column is the same text. Numbers named there (how many sips, folds, wins, seconds) are in `game.triggers`, `game.stareSeconds`, `game.stareDuringHandSeconds`, `game.anteNudgeSeconds`, `game.turnNudgeSeconds` and `game.keysHoldSeconds`. A small pot is one under `game.smallPotUnder` dollars, and every other pot is a big one (blocks A10, B2 and B3). Where the "When" is only a title, the trigger is the moment's row in the starting rules of section 4.
- Each name in `moments.json`, `conditions`, is one small tested function of the game's state. A moment or entry whose `needs` are not all true is not played. This is how the talk tells the truth about the cards (script rule 12). The words strong, weak and bluffing in a condition mean what `kit/02-SUBJECT.md`, How the men play, says, for a man's hand and for the player's alike.
- `play` says how a moment's entries are used: `pick` (one entry is said), `who` (the man the event is about says one of his own), `sequence` (said in order, as a conversation). The exact meaning of each is in `moments.json`, `play`. Where a `who` event is about more than one man (the losers of a pot, for example), the line belongs to the one who put in most and lost; of two who put in the same, to the one who comes first in `game.order`.
- Entry fields: `repeat` (`once` a night, or `plain`: may come round again), `nth` (which time tonight the moment is happening, 1, 2 or 3: the entry is the line for that time), `after` (the entry it answers), `chance`, `then` (the id of the line the man says in its place once this `once` line has been said tonight: after A6.63, Donnie says A6.54), `act` and `detail` (what the man does with it), `lands` (the wait before it).
- In a `pick` moment that has entries with `nth`, the entry with the present count is the one said, and an entry with no `nth` is for the other counts, when its `needs` are true (an entry with `after` still only follows the entry it answers). In a `sequence`, an entry with `nth` is left out on every other count.
- Phase 1 builds this as a program with no picture and proves it there (`kit/08-BUILD-ORDER.md`, Phase 1). It also hands the manager the trigger table as a list a person can read (section 4, The trigger list).

## 4. The rules, as the engine keeps them

The fourteen rules are in the script under "How the talk is run". They are requirements. How each is kept:

| Rule | In the engine |
| --- | --- |
| 1 Four levels | `moment.level`, named in `talk.levels`. One queue. Level 1 always plays and is never cut off. A lower level waits and never talks over a higher one. A waiting level 3 or 4 moment that has gone stale is dropped, not played late. How a line that is being said is stopped: Interruption, below |
| 2 One man answers | A `pick` or `who` moment gives one line. A second man speaks only where an entry with `after` says so. All three speak only in the moments written that way |
| 3 First time, best line | Per night, per moment, a count. Entries with `nth` are used on that count. Past the last written one the men only look, sigh or move a glass: an `act` with no line |
| 4 Nothing back to back | Each set is shuffled and played through before a line returns. A line just said is locked out for `talk.lockoutSeconds` |
| 5 Jokes once a night | `repeat: once` is never said twice in a night. Where only such a line exists, the man does the `act` without a word afterwards |
| 6 Look, sound, line | The man looks within `talk.lookWithinSeconds`. Then any wordless sound, then the line after its wait: `lands`, in seconds in `talk.gapSeconds` (also on each row as `gap_seconds`). "starts it" waits for a calm table and then has no wait (A calm table, below). "cuts in" starts before the line before has ended; as the first entry of a moment it starts at the event that set it off (Interruption, below). "under the line" plays beneath another man's line and never stops it |
| 7 Causes apart | Lines from two different causes start at least `talk.betweenCausesSeconds` apart |
| 8 Not everything gets a line | `optional` moments and `chance` below 1 are how the script says this. Big things are not optional. A block note that says "sometimes", "often" or "about half" is kept the same way (The block notes, below) |
| 9 Stories | A `sequence` with a `teller` starts only when the table is calm, pauses only between entries, and never mid-line. After a break the teller says one of the resume lines (block D3, Keeping a story alive) and goes on, in this hand or the next; after that it is dropped for the night |
| 10 One story in a while | At most one longer story every `talk.storyEveryHands` hands, and at most one exchange or story a hand (One a hand, below). No story or exchange twice in a night. Ones heard on an earlier night go to the back of the line |
| 11 A life without you | With nothing to answer, the men look at each other, drink, smoke and laugh under each other's lines. Level 4 fills a quiet stretch only after `talk.fillerAfterSeconds`, and never twice running from the same man |
| 12 The truth about the cards | The conditions of section 3, and the two rules of choice in The tells in the talk, below |
| 13 Silence is allowed | The engine never fills a gap because it is a gap |
| 14 Nothing breaks the game | Any event at any time leaves the engine in a state it can go on from. A test fires every event in every game state |

The block notes of the script bind as the fourteen rules do. How the seven that need a rule are kept (the planner's calls, Dec 1, 2026; the chances are in `talk.chances`: `shuffleLine` is the script's own number and is not tuned, `vinceSilent` and `sometimes` are starting numbers):

- Block A2: the shuffle line is said on about half the hands, `talk.chances.shuffleLine` of them. On the other hands Sal deals in silence, or an exchange or a story starts.
- Block A4: a nudge between the men is said only when a man is slow (The starting rules, below).
- Block A6: Vince often says nothing. On `talk.chances.vinceSilent` of his checks, bets, calls and raises he only knocks or pushes the money, and the act and its sound are the call.
- Blocks A7 and A10: when Sal wins he says his A7 line or his A10 line, never both. The seeded generator picks which, evenly.
- "Sometimes" in a block note (blocks A10, A11 and D5) means not every time: the seeded generator decides each time, with `talk.chances.sometimes`. So the biggest loser's line, a man showing his bluff, and the short answer to a filler line come some times and not others. The data carries no `chance` for these; this rule is what the engine keeps.
- Block D1: an exchange never starts while the bet is on the player for the first time, and never during the showdown (A calm table, below).
- Block D5: a filler line never comes twice running from the same man.

The first night (the planner's call, Dec 1, 2026). A teaching line of block E1 or E2 is said in place of the Part A call it teaches, not after it. Block E2 is said on a first night only (section 5).

| Teaching line | Said in place of |
| --- | --- |
| E1.23, the last line of the house rules | The ante call of the first hand (moment A1.m01). E2.01 follows it |
| E2.02 | Sal's prompt when there is no bet (A3.m01), the first time |
| E2.03 | Sal's call of the amount (A3.m02), the first time it costs one stack to call before the draw |
| E2.04 | Sal's question to the player at the draw (A5.05), the first time |
| E2.05 | Sal's call that the second round begins (A5.m07), the first time the player is still in the hand |

One a hand (the planner's call, Dec 1, 2026). At most one exchange or story starts in a hand. A story that goes on from the hand before is that hand's one. An exchange here is a moment of block D1, a moment of block E4 or E8, or E5.m03: they start the same way (The starting rules, below). After a story has started, the next one may start only after a gap of hands drawn from `talk.storyEveryHands` by the seeded generator.

A calm table (the planner's call, Dec 1, 2026). The table is calm when no line is being said, no line of level 1 or 2 is waiting, the bet is not on the player for the first time, and it is not the showdown.

- The bet is on the player for the first time from the start of his first turn facing a bet in a betting round until he has moved.
- The showdown runs from Sal's call for the cards (block A7) until the pot has been pushed to the winner.
- "starts it": the line waits for a calm table, and then starts with no wait.
- A "starts it" line of level 1 or 2 belongs to the hand itself (the ante call, a nudge to the player in block B6, the answer to a stare). It waits only for lines of level 1 or 2 that are being said or are ahead of it. A line of level 3 or 4 is stopped for it (Interruption, below), and it does not wait for the player's bet or for the showdown to be over.

Interruption (the planner's call, Dec 1, 2026). A line of level 1 or 2 that comes due stops a line of level 3 or 4 that is being said, at the end of the word being said. The caption goes with it (section 6). A line that was stopped counts as said.

- An exchange that is cut is dropped for the night: it is not finished and not started again that night.
- A story is the one exception (rule 9, and the test in section 9 that no story is broken mid-line): the entry being said is finished, the story pauses, and the level 1 or 2 line starts then.
- A line of level 1 or 2 is never stopped. A line of level 1 that comes due while a level 2 line is being said waits for it to end.
- A line that "cuts in" as the first entry of a moment starts at the event that set it off, with no look and no sound before it. Where it stops a line as above, it starts as that line stops. Where a line of its own level or a higher one is being said, it starts as that line ends.

The tells in the talk (rule 12, and the note of script block E8). The conditions the engine reads: `donnie_not_bluffing` on Donnie's two stories (D2.m01, D2.m02); `donnie=bluffing` and `donnie=strong` on his two answers to a stare (C11.m04); `vince_saw=strong` and `vince_saw=weak` on what Vince does once he has seen the player's cards (B7.m04); `you_hold=less_than_pair` and `you_hold=one_pair` on what Vince says of them (B7.m01). Two more are kept by which entry the engine chooses, and carry no `needs` in the data (the planner's starting rules, Dec 1, 2026):

- Donnie, while he is bluffing, says only the one-word plain entry of his move in block A6 (A6.08, A6.23, A6.39, A6.54, A6.76) and none of his `once` lines there. For the raise at the limit he says A6.54.
- Sal says his big `once` lines for a bet or a raise (A6.15, A6.16, A6.48) only while he is bluffing. While his hand is strong he says the plain entry (A6.12, A6.45).

The starting rules (the planner's starting rules, Dec 1, 2026). They are for the moments whose "When" is only a title, or names something a program cannot test as it is written. They are open to tuning, each change logged. A moment that is not in the table is set off by its `when` as written. Where a moment is set off by where the player's head, hands or things are (blocks B8, C3, C9, C12 and C14, and C4.m02), the distance, the angle or the time is set by the build in `src/talk/triggers.ts` and logged.

| Moment | Starting rule |
| --- | --- |
| A2.m01 | Sal starts to shuffle, on `talk.chances.shuffleLine` of the hands |
| A4.m01 | It is Donnie's turn and he is saying a line of level 3 or 4. A man does not move while he is saying a line: his turn waits for the end of that entry. Sal's nudge is said by the rule of Interruption, and then Donnie moves |
| A4.m02, A4.m03 | It is Sal's turn and he is saying a line of level 3 or 4. Vince cuts in, and Sal answers once a night |
| A10.m04, A10.m05 | A pot ends with a man in it who lost. The line is the biggest loser's (section 3, `who`), on `talk.chances.sometimes` of the pots. Sal does not say it on a pot where he says A13.m01 |
| A11.m01 | Sal or Donnie wins without a call while he is bluffing. On `talk.chances.sometimes` of those wins he turns his cards up and says it |
| A11.m02 | Vince wins without a call, the first time tonight |
| A11.m03 | Sal or Donnie made the last bet or raise, is called, and shows less than a pair |
| A12.m01 | The man tops up (`kit/02-SUBJECT.md`, How the men play) |
| A13.m01, A13.m02 | Sal loses a pot he was in to the end. Said in place of his A10 line. A13.m02 is the answer |
| A13.m03 | Sal loses that way again after each of the three answers of A13.m02 has been said tonight. Said in place of A13.m01, once a night. After it the joke is closed for the night |
| B2.m02, B2.m03 | The player wins a pot under `game.smallPotUnder`, or one that is not. Not on his first win of the night, which is B2.m01 |
| B3.m01, B3.m02 | The player loses at the showdown a pot under `game.smallPotUnder`, or one that is not |
| B5.m02 | The player's raise is the last one the round allows (`game.maxRaisesPerRound`) |
| B5.m03 | A bet, a call or a raise of the player's leaves him all in (`kit/02-SUBJECT.md`, The game, All in) |
| B5.m04 | The player raises a bet or a raise that Sal made |
| B7.m01, B7.m02, B7.m03 | The faces of the player's cards are turned to the man's eyes for more than `game.cardsSeenSeconds`, with nothing between. Turned to two men or more, it is B7.m03 |
| B7.m04 | Vince's next turn in the same hand after B7.m01. Having seen a strong hand that beats his own, he folds. Having seen a weak hand, he raises where a raise is open to him |
| B8.m03 | Sal's line follows the neighbour's (B8.m01 or B8.m02) the first and the second time tonight that the player leans toward a neighbour's cards |
| B12.m06 | The player sits down on the night after a bust. Said in place of E3.m01 |
| B13.m01 | Everyone has folded to the player and he turns up less than a pair |
| B13.m02 | The player made the last bet or raise, is called, and shows less than a pair |
| C5.m01 to C5.m04 | A glass is knocked over. Whose glass it is picks the moment |
| C8.m01, C8.m02, C8.m03 | The first time tonight the lamp goes out; the light coming back after that; the second time it goes out |
| C10.m03 | Cards the player throws hit a man, and the throw is not a fold (`kit/02-SUBJECT.md`, How the player makes a move) |
| C10.m04 | A card of the player's lands on the floor |
| D1.m01 to D1.m15 | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |
| D2.m01 to D2.m06 | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed |
| D3.m01 | A paused story goes on at the next calm table, in the same hand or the next. The teller says his line the first time and goes on without it after that |
| D3.m02 | A story of Donnie's goes on after a pause. Said in place of D3.01, on `talk.chances.sometimes` of those times, once a night |
| D3.m03 | A story of Donnie's has been paused since the hand before. Said at the shuffle, before Donnie goes on |
| D3.m04 | A story is paused and the hand ends before it can go on. D3.14 is said only when the teller is Donnie |
| D3.m05 | During a story the teller has been out of the player's view for `game.stareSeconds`. Vince has no line for it |
| D3.m06 | The last entry of D2.m01 or D2.m02 has been said: at the next calm table |
| D4.m01 | A line that names Lou or the last guy has been said (D1.19 or D1.20, B9.05 or B9.06, C14.03 or C14.04, E1.20 or E1.21): at the next calm table, in the same hand or the next |
| D5.m01 | No line has been said for `talk.fillerAfterSeconds` and the table is calm. Not from the man who said the last filler line. The answers D5.05a and D5.08a follow on `talk.chances.sometimes` of the times |
| E2.m01 to E2.m05 | The first night only: The first night, above. E2.m03 only before the draw, when it costs one stack to call |
| E3.m01 | The player sits down on any night after his first, but not on the night after a bust. One or two of its three lines are said, in the order of the file, never all three: how many and which are drawn by the seeded generator. The data keeps `sequence` |
| E4.m01 | The first shuffle in the middle phase at which the table is calm and no exchange has started |
| E4.m02 | The same in the late phase. One entry a time: E4.07 on one hand, E4.08 with its answer E4.09 on a later one. At E4.08 Vince slides his bowl over (`kit/13-SHOP.md`, section 5, The peanut bowls) |
| E5.m01 | The player overfilled a glass or knocked one over earlier tonight (C2.m02 or a moment of block C5), and picks up the whiskey bottle again |
| E5.m02 | The player put the lamp out earlier tonight (C8.m01), and his hand comes near the chain again |
| E5.m03 | Vince laughed earlier tonight (line C6.21 was said): at a calm table in a later hand |
| E8.m01 | Late. Sal has bet or raised while bluffing: at the next calm table in that hand |
| E8.m02 | Late. Vince holds a strong hand and is still in: at the next calm table in that hand |
| E8.m03 | Late. Sal has just bet or raised while bluffing, in a hand where E8.m01 is not said |
| E8.m04 | Late. At the shuffle after a hand that Vince won without a call |
| E9.m01 | The player leaves with more money on the table than `game.startMoney`. E9.m02 follows it |

The trigger list. Phase 1 hands the manager the trigger table as a list a person can read (`kit/08-BUILD-ORDER.md`, Phase 1). It holds every moment in `moments.json`: its id and block, what sets it off in plain words (its `when`, or its starting rule above, marked as a starting rule), and its conditions (the `needs` of the moment and of its entries, each in the words of `conditions`).

The three moods of the night (early, middle, late) come from the hand number and `game.phases`. The nine pairs (who is talking to whom changes the voice) and the nine reply rules are already written into each row's `how` and `to`; the engine needs nothing more than the row.

## 5. What is remembered

- A night: counts per moment, what has been said, the lockouts, the story position. Cleared when a new night starts.
- Across nights, in the browser's own storage on that device: how many nights have been played (for block E3, Welcome back, and for skipping block E1, The first time you sit down, and block E2), whether the last night ended with the player out of money (for line B12.22), and which stories and exchanges have been heard. Missing or broken storage is treated as a first night and never stops a visitor.
- In `capture` mode storage is not read; the state comes from the preset named in the address.

## 6. Captions

- Every spoken line shows as a caption with a small round picture of the speaker's face beside the words. The face pictures are drawn from the built heads, one per man, kept in `public/`.
- A caption sits in the room, low in front of the man who is speaking and turned to the player, never fixed to the player's head. When the speaker is out of view it sits at the edge of view on his side, and the face picture is how the player knows who it is.
- Wordless sounds get no caption. A line that is cut off loses its caption with it.
- Before a line has a voice file, and for every line that will not be voiced inside the present credit cap, the line plays silent: the caption shows for the line's length in characters divided by `talk.silentCharactersPerSecond`, and never less than `talk.silentMinimumSeconds`; the man's mouth and face still play (`kit/14-FACES.md`, Lines with no voice yet).
- With a voice file the caption follows the file's own timing data.
- Captions are on for the player. In `capture` they can be switched off by the address (`captions=0`), so the trailer plan can film the room clean and lay its own captions over it.
- Text size, lines and length are in `captions` in the config and are checked for reading at Review stop 1 (`kit/07-QUALITY-BAR.md`, R8).

## 7. Voices

Voice calls follow `kit/12-SOUND.md`, section 5, which holds the order, the cap, the one rule for every paid call, the failed-call rule and the ledger for voices and sounds alike. What is particular to voices:

- Model: `elevenlabs.voiceModel`, and only that one. Voices: `elevenlabs.voices`, by id. The model and the voice id are written on every voice record. A response that names another model is thrown away by the failed-call rule of `kit/12-SOUND.md`, section 5.
- The text sent for a spoken line is the row's `v4` field, exactly. A wordless sound (kind `sound`) and a cue (kind `cue`, a reaction sound inside an exchange) are each sent as the row's `text` in square brackets, in the voice of the row's `speaker`.
- A cue is sent inside its scene, at its place among the rows, and its cut is saved under the cue's own id. A cue marked "under the line" is cut out of the scene into its own file and laid under the line before it when it is played.
- The sounds of part F are stock. They are voiced later, below the stop (`elevenlabs.order`), and no part F row is called above it. A cue's `sound_id` names the part F row that describes the same sound; the cue is still voiced in its own scene.
- A conversation is made as one scene, so the men answer each other in one performance: the Text to Dialogue call with timestamps, each request at or under `elevenlabs.dialogueMaxCharacters`, then cut into one file per row at the returned timings, each cut placed in silence (as `kit/12-SOUND.md`, section 6, measures silence). A conversation is a `sequence` moment or a reply chain. Single calls of the game (bets, the deal) are made one line at a time.
- Phase 0 proves the cut on the two early pieces (`faces.earlyPieces`) before anything else is voiced: every row, the cue among them, gets its own file, no word is clipped, no bracketed direction is spoken aloud, and the timing data covers the words that are said. If scenes cannot be cut cleanly, the fallback is one request per row with the rows before and after passed as context, and the manager is told.
- Takes: one. A voice line that fails a machine check (clipped word, wrong words by a speech-to-text check, a direction read aloud, silence) is remade by the rule of `kit/12-SOUND.md`, section 4: at once, once, logged with the reason. The numbers of the checks, and the tools they may use, are in section 6 of that file.
- What a voice remake buys (the manager's call, Dec 1, 2026). For a line voiced inside a scene, the remake is the scene's whole call again, so the men still answer each other in one performance. It costs the scene's characters, and the cap rule of `kit/12-SOUND.md`, section 5, holds for it as for any call. If the remake passes, every row is cut from it. If it fails too, the take with fewer failing rows is kept, each of its failing rows is cut from the other take where it passed there, the record says which, and a row that passed in neither is marked failed. A line voiced alone is remade alone.
- Files: `public/audio/voice/<row id>.<ext>` with the timing data beside it as JSON; the record of each request in `audio/records/`.
- A model cannot hear. What a line sounds like is UNKNOWN until Brandon has listened; a status never says a voice sounds good.

The fields a voice call reads, from the data as it is (counts MEASURED on the committed files, Dec 1, 2026). All are in `script/lines.json` but the last two, which are on moments in `script/moments.json`:

| Field | What it is |
| --- | --- |
| `spoken` | The words of a line and nothing else. Empty on a cue and on a wordless sound |
| `tag` | The direction for the voice, in square brackets, made from the row's `how`. It opens `v4` |
| `sound_lead` | A wordless sound made before the first word, such as "groans" (52 lines). In `v4` it stands in brackets after `tag` |
| `sound_mid` | A list of wordless sounds inside the line (7 lines). Each has `after_words`, the number of words before it, and `tag`, the sound. In `v4` each stands in brackets at that place |
| `v4` | `tag`, then `sound_lead`, then `spoken` with the `sound_mid` sounds in place. It is sent as it is; the build does not put it together again |
| `sound_id` | On the 10 cue rows only: the id of the part F row that describes the same sound |
| `added` | True on the 7 lines added in the trim to answer a line that hung in the air. It changes nothing in a voice call |
| `trailer` | True on the 84 lines picked for the trailer. It changes nothing in a voice call |
| `tone_shared` | True on the 25 plain game calls that share one direction with the other lines of their table cell. It changes nothing in a voice call |
| `reply_to` | On 4 moments: the id of the line the moment answers. That line and its answer are a reply chain |
| `teller` | On the 6 stories of block D2: the man who tells the story |

## 8. The review talking

`script/review_set.json` names eight pieces. They are delivered as nine files. The eight pieces, each dry, on a plain card that shows the captions, named by `export.files.reviewTalk`: the rows in order with the waits the game would use, and `talk.reviewBetweenCallsSeconds` of silence wherever the game would wait for an action between two lines (a deal, a bet). And "One hand at the table" a second time as it sounds in the room, with the beds and the table's sounds under it, made from a scripted take with its seed recorded and mixed from that take's event log (`kit/12-SOUND.md`, section 8), named by `export.files.reviewTalkInRoom`. They go to Brandon at Review stop 2 (`kit/08-BUILD-ORDER.md`). After them no voice call is made until his answer has been passed on.

## 9. Tests

- Every row of `lines.json` outside part F belongs to a moment, and every moment has a trigger: none is unreachable. The rows of part F are stock sounds and have no moment.
- A simulated night (`npm run night -- --seed <n>`) prints who said what and why, with times. Three seeds are kept in `out/night/` and re-made when the engine changes.
- Over 200 simulated hands: no line twice back to back, no `once` line twice in a night, no level 1 line cut off, no two lines overlapping except "cuts in" and "under the line", no story broken mid-line, causes never closer than `talk.betweenCausesSeconds`.
- Every choice comes from the seeded generator's `talk` stream: the same seed and the same input give the same night, word for word.
- The rules written under the table of section 4 hold over the same 200 hands: no two exchanges or stories start in one hand, no exchange that was cut is heard again that night, no "starts it" line of level 3 or 4 starts on a table that is not calm, no filler line comes twice running from one man, and Sal never says both his A7 line and his A10 line for one win.
