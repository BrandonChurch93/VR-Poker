# 001 · The buy menu's lines and hands on the men

Project: VR Poker. Addendum 001, Dec 1, 2026, by the manager, who planned this kit.

The 100 lines of script part G (buying things and using them) and part H (hands on the men) are now in the data, with the events that set them off and the rules that tie a man's temper to what he says. This is the file that `kit/13-SHOP.md`, section 8, announced. On its topic it beats that section, one sentence of section 6 of the same file (named in section 5 below), the counts in `kit/11-TALK.md`, sections 2 and 7, and the count in the checks table of `kit/07-QUALITY-BAR.md`. Everything else in the kit stands.

Three ways of writing used in this file:

- A backticked name that begins with `buy.`, `use.`, `hands.` or `temper.` is an event, not a config key.
- `<man>` in such a name stands for `sal`, `vince` or `donnie`: three events.
- "Talk rule 5" is rule 5 of the table in `kit/11-TALK.md`, section 4. "Temper rule 5" is item 5 of section 5 below.

## 1. What Brandon said

- Dec 1, 2026, about 5:01 PM MT: "we could also buy like some interesting stuff that we could have some dialogue with that would be hilarious but that would add more lines which I'm OK with"
- Dec 1, 2026, about 5:11 PM MT: "I'm not saying we should build a flamethrower but something like that like some crazy thing that the people could react to like whoa that's super dangerous. What are you doing man"
- Dec 1, 2026, about 5:19 PM MT: "We can already pour drinks in people's faces. We probably want a reaction to that too."
- Dec 1, 2026, about 5:19 PM MT: "We need to think about like all the possibilities that the user could like do stuff to people whether it's like hit them with their hands or whatever"
- Dec 1, 2026, about 5:19 PM MT: "I like the idea of everything else especially the hair tonic, which could repair what happens with the electric clippers or in sales case it will actually give him a full head of luxurious hair that would be pretty funny"

He asked for lines like these. He has not read these ones: the words of the 100 lines are the planner's, written to the rules of the script. They go to him as the file `script/VR Poker - Buy Menu Lines.md` with the manager's report on the morning of Dec 2, 2026. A line he changes arrives as a later addendum. Line G4.05 is made from his sentence of about 5:11 PM MT.

Every rule below is the planner's call of Dec 1, 2026, unless it names a kit file. The rules of sections 4 to 6 are starting rules, open to tuning as the starting rules of `kit/11-TALK.md`, section 4, are: each change logged, and no change to a man's words.

## 2. What is in this commit

| File | What changed |
| --- | --- |
| `script/lines.json` | 102 rows added after part F: 100 spoken lines and 2 cues, in blocks G1 to G5, H1 and H2. No older row is changed, moved or removed |
| `script/make_moments.py` | The tables for the new rows; two new conditions; a new table 7, the events. It now writes and checks two files |
| `script/moments.json` | Made again: 80 moments added, all of level 2 and none `optional`. One older moment changed: D1.m04 now needs `donnie_mustache=whole` |
| `script/shop_events.json` | New: the 125 events of the buy menu and of hands on the men |
| `script/VR Poker - Buy Menu Lines.md` | New: the lines as they go to Brandon. A record, like the script. Nothing in it is an instruction to you |

Not changed: `script/VR Poker - Script.md` (the script as Brandon read it holds parts A to F, and its own counts stay as they are), `script/review_set.json`, `sound/`, `config/`. None of the new lines is a trailer pick.

MEASURED on these files. They replace the counts of `kit/11-TALK.md`, section 2:

- 657 rows: 598 spoken lines, 47 wordless sounds, 12 cues. By speaker: Sal 294, Donnie 189, Vince 174.
- 279 moments, 29 named conditions. The row of `kit/07-QUALITY-BAR.md` that checks `python3 script/make_moments.py --check` now reads 279 moments.
- 125 events: 21 that begin `buy.`, 54 `use.`, 44 `hands.`, 6 `temper.`. 98 of them are answered by a moment, and 75 move a man's temper.
- In the fields table of `kit/11-TALK.md`, section 7: `sound_lead` is on 63 lines, and `sound_id` is on the 12 cue rows. The others stand: `sound_mid` 7, `added` 7, `trailer` 84, `tone_shared` 25, `reply_to` 4, `teller` 6.

| Block | Moments | Lines | Sal | Vince | Donnie |
| --- | --- | --- | --- | --- | --- |
| G1 The house card | 3 | 3 | 3 | 0 | 0 |
| G2 Buy it again | 6 | 8 | 6 | 0 | 2 |
| G3 Fun and games | 18 | 23 | 8 | 6 | 9 |
| G4 Bad ideas | 16 | 24 | 9 | 7 | 8 |
| G5 Hair | 14 | 17 and 2 cues | 8 | 3 | 6 |
| H1 What you do to them | 17 | 17 | 6 | 5 | 6 |
| H2 When a man has had enough | 6 | 8 | 3 | 2 | 3 |
| All seven | 80 | 100 and 2 cues | 43 | 23 | 34 |

MEASURED by the manager on the tree this file was pushed from, Dec 1, 2026, about 10:48 PM MT: `python3 script/make_moments.py --check` exits 0 and names 279 moments and 125 events; `npm test` passes, 68 tests.

## 3. What the build does with it

1. After the next fetch and merge, run `python3 script/make_moments.py --check` and `npm test`. Record the new counts where step 13 of Phase 0 recorded the old ones, and log in `kit/PROGRESS.md` how this addendum was applied.
2. Measure again whatever was measured on the old rows of `script/lines.json`. One such record is known: `pipeline/faces/records/dict_coverage.json`, made from 555 rows. Line G4.24 opens with a stutter spelled "W-w-what": the mouth makes the sound of w twice and then the word, not the name of the letter.
3. Add a row to the table "Words and lists written at planning" in `ASSETS.md`: the files `script/shop_events.json` and `script/VR Poker - Buy Menu Lines.md`; the 100 lines of parts G and H and their events; made by the planner, Dec 1, 2026, and not yet read by Brandon.
4. Phase 1, the talk engine. The new moments load like the others. In `src/talk/triggers.ts` the trigger of each moment of parts G and H is the event, or the events, that name it in `script/shop_events.json`. The game raises those events from Phase 6 on. Until then only the tests raise them, by name, the every-event test of talk rule 14 among them, and no line of parts G and H is heard in play. The trigger list for the manager holds these moments with their events.
5. The two new conditions are functions of the game's state like the others. Until Phase 6 builds hair that can be cut and grown, `sal=bald` and `donnie_mustache=whole` are true.
6. Phase 6 builds `kit/13-SHOP.md` and raises every event of the file under the file's name. Where the build has already named an event differently, the file's name wins (`kit/13-SHOP.md`, section 8).
7. Faces are baked for the new rows like any row (`kit/14-FACES.md`, section 5), and each act a row asks for is on the list of actions of section 4 there.
8. No voice call is made for these rows (section 7).

`make_moments.py --check` now reads `config/showcase.json` too. It fails when `shop.items` no longer holds the same ids in the same order, or when `shop.tempers.steps` is not 3: the lines of block H2 are written for three steps, so that number is no longer one the build may tune. Names and prices stay as free as they were.

## 4. The events

The list is `script/shop_events.json`, made by table 7 of `script/make_moments.py`. Do not edit it by hand. Each row has:

| Field | What it is |
| --- | --- |
| `event` | The name the game raises |
| `when` | What sets it off, in plain words. This is the trigger |
| `man` | The man it is done to, or null when it is done to no one man |
| `moment` | The id of the moment that answers it, or null: no line answers, only what the man does (`kit/13-SHOP.md`, section 8) |
| `temper` | How many steps it moves that man's temper: 0, 1 or 2 (section 5) |

The names follow `kit/13-SHOP.md`, section 8, with three things added: `buy.card`, `buy.short` and `buy.again` are not ids of `shop.items`; an event that begins `use.` and is done to a man ends in the man; and taking hold of a man's own thing is `hands.grab.<thing>.<man>`.

Raising an event:

- The game raises an event every time the thing in its `when` happens. Whether a line is said is the engine's business. Every line of parts G and H is said once a night; after that the man does the act without a word (talk rule 5).
- One act done to one man raises one event. An act is one of these: a touch, from the moment it lands until the player's hand leaves the man; a spray, a blast or a pour, from its start to its stop; each thrown thing that reaches the man. An act that reaches two men raises one event for each. Two acts of the same event that start less than `talk.betweenCausesSeconds` apart are one act.
- Where two names fit one act, the more particular one is raised. The `when` texts draw the borders: the ball off Sal's head is `use.ball.head.sal` and not `use.ball.hit.sal`; a drink thrown glass and all into a face is `hands.drink.<man>` and not `hands.throw.<man>`.
- An act that no name fits is raised under the nearest name and logged. `hands.throw.<man>` is the name for any thrown thing that has none of its own.
- How the game tells a slap from a fist from a pat, how near a flame or a spray has to come, and which man is nearest the middle of a picture are measures the build sets with the trigger table and logs, as `kit/11-TALK.md`, section 4, says of the other moments that are set off by where the player's hands are.

Buying:

- `buy.card` is raised the first time tonight the player picks up the house card or taps it where it lies. `buy.short` is raised by a tap on Buy with too little money (`kit/13-SHOP.md`, section 4).
- Every purchase raises exactly one event, when Sal has slid the thing across: `buy.<id>` the first time tonight that id is bought, `buy.again` every time after that.
- `buy.flare` has no moment: Sal sells the flare without a word. `buy.firecrackers` and `buy.bottle_rocket` share the moment G4.m09, so its line is said for whichever of the two is bought first.
- The six things of Buy it again are the room's own things. Using one, bought or not, is already in the script (blocks C1 to C7 and C9), and those moments keep their triggers.

Using a bought thing. The `when` of each event says what sets it off. What it does not say:

- Lighter. `use.lighter.flame.sal` and `use.lighter.flame.vince` are the older moments C9.m02 and C9.m03 under an event's name. Donnie has no line for it.
- Darts. `use.darts.bull` is for the player's own throw only: the dart Vince throws in the act of G3.05 does not raise it. Line G3.04 answers line G3.01 and is never said before it: where both wait, G3.01 goes first, and on a night when G3.01 has not been said a dart at Sal gets his catch and no line.
- Ball. Donnie and Vince catch a ball that comes within reach of a free hand (`use.ball.catch.donnie`, `use.ball.catch.vince`); otherwise it bounces off the man (`use.ball.hit.<man>`). Sal never catches it. What within reach means is the build's measure, logged.
- Camera. One event a picture, for the man nearest the middle of it, and none when no man is in it.
- Boombox. The tape running out raises nothing.
- Hairspray through the lighter's flame. `use.hairspray.fire` is raised first, then `use.hairspray.fire.<man>` for each man the ball of fire reaches.
- Flare, firecrackers, bottle rocket. `use.flare.strike`, `use.firecrackers.string`, `use.bottle_rocket.launch` and `use.bottle_rocket.spent` are done to the whole table and move no man's temper. One firecracker pulled off the string and thrown at a man is `use.firecrackers.single.<man>`.
- Clippers. A strip cut anywhere on Donnie's head raises `use.clippers.mullet.donnie`, and his hands go to the back of his head whichever part was cut. Where a man has no hair to cut, the clippers raise `use.clippers.skin.<man>`.
- Tonic. It grows back Donnie's mustache with his hair. From the moment it has grown Sal's hair until the night ends, `hands.head.sal`, `use.clippers.sides.sal` and `use.clippers.bald.sal` are not raised any more. A hand on his head is then `hands.hair.sal`. The clippers there are `use.clippers.newhair.sal` while there is hair under them, and `use.clippers.skin.sal` where it has been cut away.
- `use.tonic.shuffle` is raised when Sal starts his first shuffle after the tonic has grown his hair. Line G5.15 is said in place of the shuffle line of A2.m01, whatever `talk.chances.shuffleLine` draws, and that hand counts as a hand with a shuffle line: no exchange or story is tried at that shuffle.

Hands on the men. The rows of the table in `kit/13-SHOP.md`, section 6, and their events:

| Row of that table | Events |
| --- | --- |
| Slaps a cheek | `hands.slap.<man>`. The fast closed fist is `hands.fist.<man>`, and it never lands |
| Pokes or pats a shoulder, chest or arm | `hands.pat.<man>` |
| Pats or rubs Sal's bald head | `hands.head.sal` |
| Messes up Donnie's or Vince's hair | `hands.hair.donnie`, `hands.hair.vince`, and `hands.hair.sal` once the tonic has grown it |
| Pours or throws a drink in a man's face | `hands.drink.<man>` |
| Throws a thing that bounces off him | `hands.peanut.<man>`, `hands.cards.<man>`, `hands.cash.<man>`, `hands.throw.<man>`, and the events of a thrown bought thing |
| Takes hold of a man's own things | `hands.grab.cigar.sal`, `hands.grab.toothpick.vince`, `hands.grab.chain.donnie`, `hands.grab.glass.<man>`, `hands.grab.cards.<man>`, `hands.grab.money.<man>`, and `hands.jacket.vince` |
| Uses a bought thing on him | The events that begin `use.` and end in the man. The cigar cutter is `hands.cutter.<man>` |

The older moments. 15 moments that were in the script before this file are named by an event: B8.m01, B8.m02, B9.m02, B9.m03, B9.m04, C6.m02, C6.m03, C6.m04, C9.m02, C9.m03, C10.m01, C10.m02, C10.m03, C14.m01, C14.m02. Each keeps the trigger it has. The event is the game's name for the same thing, so that the temper can count it. Three things are new for them:

- Taking hold of Vince's or Donnie's cards (`hands.grab.cards.vince`, `hands.grab.cards.donnie`) counts as leaning toward them: it sets off B8.m01 or B8.m02, and Sal's B8.m03 follows by its starting rule.
- C14.m01 and C14.m02 are marked `optional` in the data because block C14 was not on the first list Brandon approved (`script/VR Poker - Script.md`, How to read it). Hands on the men are in the build by his words above, so both are built, and both are said like any other moment of level 2.
- C6.m04 has Donnie throw a peanut back the first time a peanut hits him. That is the moment's own act, at any step of his temper.

## 5. The temper

This fills in `kit/13-SHOP.md`, section 6, where it says that the moment gives the line and the temper gives the step and the act. It changes one sentence there, "Every row of the table above counts toward a man's temper": an event with `temper` 0 does not count (temper rule 3).

1. Each man has a temper: a whole number from 0 to `shop.tempers.steps`. It is 0 when a night starts.
2. An event done to a man moves his temper up by the event's `temper`, and never past `shop.tempers.steps`. A fist is the only 2.
3. An event with `temper` 0 does not bother him. It moves nothing, and a hand in which nothing else was done to him is a hand without being bothered, for the cooling off of `kit/13-SHOP.md`, section 6. The data is the list. In words, what does not count: money thrown to a man, a picture of Sal or of Donnie, a caught ball, quarters thrown to Donnie, hairspray on Donnie, the lighter held out to Sal's cigar or toward Vince, tonic that grows hair, and every event whose `man` is null.
4. The event's own moment is played first, as any moment is: the line for this time if one is left, otherwise the act without a word.
5. If he ends on step 1, nothing more happens.
6. If he ends on step 2, he warns. The warning is in how he does the act: a look that is held, a finger raised, the build's design for each man. His warning line is added only when the event's own moment gave no line this time, because it has none, its line has been said tonight, or its `needs` are false. Only then does the game raise `temper.<man>.2`.
7. If he ends on the last step, he answers back as `kit/13-SHOP.md`, section 6, says: after the line of the event's own moment has ended, or at once where there was none. When he has done it, the game raises `temper.<man>.3`, and that moment's line follows. The act and the answer are one cause: talk rule 7 puts no gap between the two lines.
8. `temper.<man>.3` is raised only when he has done what its `when` says. Vince with nothing to take dodges and blocks, and nothing is raised. Sal fines only money that lies in front of the player: with less than `shop.fineStacks` stack there, he looks at the bare felt and lets it go, and nothing is raised. Money taken by a fine counts as money spent (`kit/13-SHOP.md`, section 4).
9. A man on the last step stays there until he cools off. Every act that counts while he is there is answered back again. The lines of block H2 are written for a first and a second time (Vince's for one); after that he answers back without a word (talk rule 3).

## 6. The lines that need a fact to be true

- `sal=bald` is on G4.m03 and G5.m01: Sal says he is bald only while he is. With his new hair he is sprayed, or sells the clippers, without a word.
- `donnie_mustache=whole` is on the older moment D1.m04: the men do not talk about the mustache while it is cut.
- Line G4.09 calls back to line C9.04 and also stands without it. It carries no condition.
- Detail on a row is the act that goes with the line, as in the rest of the script, and it is carried to the game as `act`. Each act is built. Once the line has been said tonight the act is done without the word, every time the event comes again (talk rule 5). Where a Detail leaves something open (which hand, how far, what becomes of the print Vince holds his hand out for), the build settles it and logs it.

## 7. Voices

- None of these rows is voiced in the present plan. They belong to the last row of `elevenlabs.order`, below Review stop 2, and nothing there is bought until Brandon says what is next.
- Until then they play silent with captions (`kit/11-TALK.md`, section 6), and the men's mouths and faces still move.
- MEASURED on the data: the field `v4` of the 100 lines is 6,296 characters, and the 2 cues, sent as their `text` in square brackets, are 70: 6,366 characters for one take of each. At `elevenlabs.statedPrices.voiceCreditsPerCharacter` (STATED) that is 6,366 credits before any remake. It is a size, not a plan: no credit is set aside for it.
- When they are voiced, the 15 moments of parts G and H that are played as a `sequence` are scenes (`kit/11-TALK.md`, section 7), and the two cues are voiced inside theirs.

## 8. Tests

Added to the tests of `kit/11-TALK.md`, section 9, and `kit/13-SHOP.md`, section 7:

- The names the game raises that begin with `buy.`, `use.`, `hands.` or `temper.`, and the names in `script/shop_events.json`, are the same list. A test compares them from Phase 6 on.
- The every-event test of talk rule 14 raises all 125.
- For each man, a scripted player walks his temper from 0 to the last step and back down. The test checks the step after every act, which events were raised, which lines were said, that Sal took `shop.fineStacks` stack for each fine and none when there was no money, and that the temper falls as `shop.tempers.coolAfterHands` says.
- Over the simulated nights no line of parts G and H is said twice in a night, and G3.04 is never said before G3.01.

## 9. One thing to measure

A player can do things to the men faster than the men can answer. The engine drops only a waiting moment of level 3 or 4 that has gone stale (talk rule 1), so an answer of level 2 waits its turn, however long. In the Phase 6 test that fires every thing at every man, measure the time from each event to the start of its first line, and send the manager the longest waits with what was waiting ahead of them. Until the manager has seen that, no answer is dropped for being late.
