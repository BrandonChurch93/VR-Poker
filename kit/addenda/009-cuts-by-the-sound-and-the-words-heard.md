# 009 · A cut is placed by the sound and proven by the words heard

Project: VR Poker. Addendum 009, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's calls M22 to M27 (Dec 2, 2026, sent to the build chat with this file; the build's log gives the time). It corrects a rule of the manager's own: `kit/addenda/004-voice-cuts.md`, sections 2 and 4, placed and proved a cut by the service's timing data, and that data is not true to the sound. It changes how a scene is cut, what timing data ships with a voice file, how the speech-to-text check of `kit/11-TALK.md`, section 7, is run, and what a blind description (`kit/12-SOUND.md`, section 6; `kit/addenda/006-a-description-is-asked-again.md`) can do to a take. On those topics it beats the older files. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 5:08 PM MT: "don't sacrifice the sound quality to make it work. Just let me know" and "so we don't burn all of our tokens randomly".
- `kit/shared/HOUSE-RULES.md`, rule 17: "Stay inside the budget, do not regenerate the same audio over and over, and report credits used."
- Nothing about these checks. The calls are the manager's, and he can reverse them.

## 2. What was measured

MEASURED by the manager, Dec 2, 2026, 3:10 to 3:34 AM MT, on the buyer's branch `agent/pipeline-sound` at f3f0c06 and 1a223ad: the kept scenes and lines, their records and their timing data. Levels in slices of 10 ms, silence 40 dB under the take's own peak. Words by a free speech-to-text tool (section 5). All of it is rough, and the buyer's own numbers win where they differ. What a tool heard is a tool's word, never a claim about how a take sounds.

- The service's timing data is not true to the sound. Inside stretches of a scene that the words heard prove, the letters of a row lie up to 0.97 s from the sound of their own words. `pride`: the letters run early by 0.3 s at D2.76 and by 0.6 to 0.97 s on each of the last five rows (D2.84: the last letter ends at 43.60 s, the sound of its last word at 44.57 s). `debt` D1.02 ("Sixty."): timed 3.63 to 4.16 s, sounding 3.19 to 3.92 s. More than 0.15 s off at a row's start or end: 32 of 49 lines in the seven scenes, 10 of 23 lines voiced alone. (Corrected: see the last point of this section.)
- Every one of the 46 joins of the seven scenes has a measured silence between the words of its two rows, 0.13 to 0.55 s wide. The cuts that failed sat beside those silences, where the timing data pointed. `debt` was cut at 3.505 and 4.315 s, at 31.9 and 21.0 dB under the peak (the build's numbers); its silences are at 2.96 to 3.19 s and 3.92 to 4.08 s.
- Heard in the build's own cut files of `debt`: D1.02 as "6", D1.01 with a stray "Sick" at its end, D1.03 without its first word. Cut in the silences instead, every row of the five held scenes is heard with its own words whole and no word of a neighbour, by one hearing or the other, but for two rows of `weather`: D2.02 (both heard "Ah, here we go." for "Oh, here we go.") and D2.10 (a long laugh, then a word neither wrote as "Allergies").
- Wordless sounds were filed under the wrong man. `peanut`: most of Vince's laugh (7.38 to 8.98 s) lay in Sal's file C6.20; it belongs to C6.21. `head`: a sound of 0.5 s before Donnie's words (3.29 to 3.81 s), which by the lead sound of C14.02 is his sharp breath in, lay in Sal's file C14.01; it belongs to C14.02.
- One hearing is weak evidence. In one run the smaller model heard another word on nine rows ("Ante" as "Handy", "Cards" as "Guards", "Call" as "Cole", "Raise" as "Raze"); the larger model heard the row's own words on five of the nine. On two other rows the larger one heard another word where the smaller heard the row's. Both heard the same other words on two rows: A5.33 ("That's a twenty now" for "Bets are twenty now") and D2.02.
- A5.07 ("One."): both takes hold the word twice, with a silence of about 0.4 s and 0.5 s between. Each half of the first take is heard as the word once.
- Blind descriptions, STATED by the lead (Decision B34, 3:22 AM MT, a first count by the buyer): about a third of the first answers name the row's thing; 23 files that measure as sound got no description at all; a few name a `must_not`. The tool named a sound in a silent file before (Fault F2).
- Corrected Dec 2, 2026, 4:19 AM MT, by the manager; the slip was his own, found against the build's cut of `weather`. The first point of this section used to give `weather` D2.01 as the largest case ("the last letter ends at 3.20 s, the words end at 4.37 s") and said "up to 1.17 s" and "33 of 49". D2.01's words end at 3.26 s. The sound from 3.45 to 4.35 s is Sal's groan, the lead sound of D2.02 (both hearings write it "Ugh"); the manager's trial cut had left it in D2.01's file, against section 3. The build's cut is the right one: D2.01 ends at 3.34 s and D2.02 starts at 3.39 s, in the silence from 3.26 to 3.42 s. Measured again on the build's own cuts (`agent/pipeline-sound` at 1492072): the largest case is 0.97 s (`pride` D2.84) and 32 of 49 lines are off, not 33. No rule of this file changes.

## 3. The cut of a scene (M22)

This replaces "How a row is cut" in `kit/addenda/004-voice-cuts.md`, section 2, and the third point of its section 4.

- A boundary between two rows lies in a measured silence of the scene, as `kit/12-SOUND.md`, section 6, measures silence, and nowhere else.
- Which silence: the one between the last word of one row and the first word of the next. Where the words are is found on the sound, by speech-to-text run on the scene with word times. The service's timing data says which voice speaks and in what order, and is a hint for where to look. It no longer places a cut. Where it and the words heard disagree, the words heard and the silences decide.
- A row's wordless sounds stay in that row's file. Before a row that opens with a wordless sound (a `sound_lead`, or a cue row), the boundary is the first measured silence after the last word of the row before. Before any other row it is the last measured silence before that row's first word.
- Two wordless sounds of different rows with no word between them: the boundary is the measured silence nearest the service's own time for it, the record says the join was placed without proof by words, and both rows are named among those to listen to first.
- Proof. Each cut file is heard by itself (section 5). A line's cut passes when its `spoken` words are heard whole and in order and no word of the row before or after is heard in it. The cut of a cue or a wordless sound passes when no word of a neighbouring row is heard in it. Every cut starts and ends in measured silence. From now this is the check "no word is clipped". The service's letters no longer pass or fail a cut.
- "Each cut is placed in silence" stands as written.
- The measure "no bracketed direction is spoken aloud, as far as timing can tell" goes on the record as a flag. It fails nothing by itself: the words heard decide (section 5).
- A fault of the scene is still what `kit/addenda/004-voice-cuts.md`, section 2, lists, proven on the scene itself: no measured silence between the words of two rows; a row's words missing or said twice, or a direction read aloud, by two hearings (section 5); sound cut off at the scene's own start or end; silence; another voice on a row. "A row that still fails after the cut was placed by this rule is a fault of the scene" holds for this rule, not for the one it replaces.
- A scene bought before this file that failed its cuts under the old rule is not a failed take. It is cut again by this rule at no cost. No remake of it is bought, and the one-request-a-row fallback of `kit/11-TALK.md`, section 7, is not taken for it, unless it fails by this rule too.

## 4. The timing data that ships (M23)

- `kit/11-TALK.md`, section 6: "With a voice file the caption follows the file's own timing data". `kit/14-FACES.md`, section 5: the mouth may come from "The letters and their timings". Both need timing that is true to the file.
- The timing data that ships beside a voice file is checked against that file's own sound. Every word starts and ends inside the file's sounding stretch, and within a tolerance of where a free tool finds that word in the file: a forced aligner, or speech-to-text word times. The Builder picks the tool and pins it. The tolerance starts at 0.1 s and is the Builder's number to tune, with a measured reason.
- A row outside the tolerance is timed again with that tool at no cost and ships the new timing. The service's data stays as it came in the source record. The row's record says it was timed again and by how much.
- A row that no free tool can time within the tolerance is named for the manager with its numbers. Nothing else waits on it.
- The mouth route on Sal (`kit/14-FACES.md`, section 7) is scored on timing that passed this check. A score made on the service's timing as it came is not final.
- No ElevenLabs call is made for any of this.

## 5. The speech-to-text check (M24)

- A free tool is callable. MEASURED by the manager on a machine of the build's kind, with no account and no credits: faster-whisper 1.2.1 on CTranslate2 4.9.1 (both MIT), models `small.en` and `medium.en`, on the CPU with `int8`, the audio handed over as one channel at 16 kHz. `small.en` takes under 6 s a scene. `medium.en` heard all 25 takes and 49 rows in under 5 minutes. The Builder may pick another free tool. Whatever is used is pinned and recorded as a tool of the build, and nothing of it ships.
- It runs on every voice take as it comes back and on every cut file. The records no longer say `not run`.
- What is compared: the row's `spoken` words with the words heard, letters and digits only, case aside. A number may be heard as digits or as words. Spellings that are the same word said ("'em" and "them", "gimme" and "give me") are a short list in the config, each logged when it is added. Laugh and breath syllables heard where the row's `tag`, `sound_lead` or `sound_mid` asks for a wordless sound are not words.
- Two hearings. A row that the first model does not hear as its own words is heard again by a second, larger one. If either hears the row's words, the row passes, and the record keeps both.
- If neither does, what follows depends on what the two agree on, and the next three points say what.
- Both hear a word missing, a word said twice, or words of the bracketed direction or of another row: a fault of the take. It buys the one remake of `kit/11-TALK.md`, section 7. In a scene it is a fault of the scene, named by the lead as addendum 004 has it.
- Both hear the same other word in a word's place, on a line voiced alone: that line's one remake, alone, as `kit/11-TALK.md`, section 7, has it. If the remake is heard as the row's words, it ships. If not, the first take ships and is named among those to listen to first, with what was heard on both. It is not marked failed and is not silent.
- Anything else (another word in a word's place inside a scene; two hearings that differ from the row and from each other): not a failed take, and no remake is bought unattended. The row ships and is named among those to listen to first, with what was heard. A scene's remake is the whole scene again; the lead may ask the manager for one, with the two hearings.
- A voice take is never marked failed, and never left silent in the game, on one hearing alone.

## 6. A blind description is evidence, not a verdict (M25)

This changes one sentence of `kit/12-SOUND.md`, section 6 ("A description that names something in `must_not`, or misses the thing in `sounds_like`, fails the take"), the fourth point of `kit/addenda/006-a-description-is-asked-again.md`, section 3, and `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.1, where it names a blind description among the checks that buy a remake. The Builder's Decision B34 stands and is put here.

- A blind description fails no take and buys no remake by itself.
- It is still asked as addendum 006 has it: once, and twice more where the first answer fails. Every answer goes on the record, labelled a tool's description. An ask that comes back empty for a file that measures as sound is asked again and, still empty, is written `not run`.
- A take that fails two of three is written so in its record and in `audio/records/DESCRIBED.md`, with its three answers and which half it failed: it names a `must_not`, or it only misses `sounds_like`. If its measured checks pass it ships, named among those to listen to first, with the tool's words.
- The list of those to listen to first at Review stop 2 is ordered so that its head stays short: rows with a failed take; rows passed by a no-cost road; takes where two of three answers name a `must_not`; then the takes that only miss `sounds_like`, one line a row.
- No remake is bought on a description alone. The nine that M19 left are not bought. Where all three answers name the same `must_not` thing, the row is marked so in the table, and a remake of it is bought only on the manager's written answer, row by row.
- Where `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2, asks for a blind description of a take or a stretch, the road is taken on the measured checks, and the description goes on the record.

## 7. The rows on the table tonight

- The five scenes `debt`, `pride`, `weather`, `peanut` and `head` are not failed takes (section 3). They are cut again at no cost, proven by section 5, and ship if they pass. The 1,156 credits held for their remakes leave the projection.
- `bottle` and `mustache` keep their cuts, which hold every row's words. They are proven by section 5 as they are, and their timing data goes through section 4.
- `beer.cap` (M26). No further call. The first take of take 1 (`beer.cap.take1.wav`) passes its measured checks, so by section 6 it is not a failed take: it ships, first among those to listen to first, as one take of two, with its three answers, two of which name a can. Its remake is a take not kept. Take 2 ships nothing (M18). Another take is Brandon's to ask for at Review stop 2.
- A5.07 (M27). A line voiced alone whose take holds its words twice, with a measured silence between: no third call. The take is cut at that silence at no cost. The stretch kept is the one in which the service's letters lie, if it is heard as the row's words once; else the other, if that one is. It ships named among those to listen to first, and the whole takes and the other stretch are kept for Brandon. If neither stretch is heard as the row's words once, the row stays failed and with the manager. The same road holds for a like take of another line.

## 8. Why

- Addendum 004 trusted the service's timing data to say where a row's words are. That data is off by up to a second, so a cut placed by it clipped words that the scene held whole, and a check made with it failed rows that were whole. A remake would have been cut by the same data. The five scenes would have cost 1,156 credits again.
- The sound itself and the words heard in it are what the player gets. They are the measure.
- One hearing by a tool is weak evidence, as one description is (addendum 006). Two that agree are worth the remake of one line. They are not worth a whole scene's performance for one word.
- A tool that names the row's thing in about a third of its answers cannot tell a wrong sound from a right one. Its answers are worth reading, and Brandon hears every sound at Review stop 2.
- Nothing is given up in what the game sounds like. No spec moves, nothing is shortened but the one doubled word, and every row touched by this file is listened to first.

## 9. What the build does with it

- The cut command places boundaries by section 3. Tests: a scene whose timing data is shifted by 0.8 s is still cut in its silences and passes; a lead sound stays in its own row's file; a cut that holds a neighbour's word fails.
- The speech-to-text step is part of buying and of the no-cost recheck. Tests: a row heard as its own words only by the second hearing passes; a word said twice fails; another word in a word's place inside a scene starts no remake.
- The timing check is part of the ship step. Test: a row whose letters lie 0.3 s off its sound is timed again, and what ships passes.
- The description step. Test: a take that fails two of three starts no remake and is named in `listenFirst`.
- Each scene's record says how it was cut and proven, with the times before and after. The projection is printed again without the hold.
- The lead tells the engine's owner and the faces' builder of section 4.
