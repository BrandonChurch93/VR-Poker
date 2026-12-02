# 013 · The remade pieces are cut from their takes, and the laugh loses its word

Project: VR Poker. Addendum 013, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's calls M61 to M65 (Dec 2, 2026; sent to the build chat when this file was on `main`; the build's log gives the time it read them). It follows `kit/addenda/012-his-answer-at-review-stop-2.md`: the eleven calls of M56 gave no take that passed every mark, so nothing of them is in the game. For the three rows of sound it buys nothing more: their pieces are cut at no cost from the takes already bought. It cuts the loop of `tape.hiss` again from its own take, at no cost. It changes the direction of one row of the script, C6.21, in `script/lines.json` once more, to a laugh with no word in it, and opens one call for it inside addendum 012's ceiling of 275 credits. The word he read, "Heh.", stays as the row's text and its caption. Everything else in the kit and in addendum 012 stands.

In this file "I" and "mine" are the manager, and "you" is the build: sections 3.1 to 3.6 hold the points of the mail as it was sent, under headings of this file. "Your item" is a numbered point of the lead's mails to the manager of Dec 2, 2026, 1:35 to 2:10 PM MT.

## 1. What Brandon said

Dec 2, 2026, about 12:30 PM MT, in the manager's chat (https://www.perplexity.ai/computer/tasks/d2f81d33-51c8-433e-9666-db05d813e308). His whole message is in addendum 012, section 1. The words this file leans on, unchanged (dictated; the spelling is his):

- "Here's my feedback on all the audio if I don't mention it it sounds good"
- "Peanut ashtray one does not sound like a peanut hitting a glass ashtray"
- "Watch buttons don't really sound like watch buttons they sound like you're pressing like a big button hard with your finger not a tiny little watch button. I'm not sure if those actually make sounds"
- "everything sounds great except for Vince's laugh. It literally sounds like this heh (pause) heh (pause) heh (pause) it doesn't actually sound like laughing"
- "The cigar ash does not sound like actual Ashing and an ashtray. I feel like that would be more of like an SSSSS sound."
- "Ashing an ashtray shouldn't sound like me like hitting the table with my hand."
- "having something so repetitive constantly happening might not be the best approach"

Earlier words of his that this file leans on:

- Dec 1, 2026, about 5:01 PM MT: "I'll leave it to you to specify what the sound should sound like".
- `kit/shared/HOUSE-RULES.md`, rule 17: "Stay inside the budget, do not regenerate the same audio over and over, and report credits used."

What he has not said, as this file is written: anything since that message; whether the watch should tick at all; to buy the rest of the script; to buy `tape.load` and `rocket.launch` again; which of the lamp's sounds "came off meh". He has been asked the last four. He has heard none of the takes of M56, and none of the cuts below.

## 2. What was measured

MEASURED by the manager, Dec 2, 2026, between 1:42 and 2:27 PM MT, on the files of `agent/pipeline-sound` at f2bd22b1 (the takes under `audio/sfx/source/` and `audio/voice/source/`, the cuts under `audio/sfx/cuts/` and `audio/voice/cuts/`), on the mean of the two channels. The numbers stand beside each call in section 3; these go with them:

- Energy shares are read from a plain transform of the stretch. "Over the mean" is the stretch's loudest sample over its mean level. A tick's width is the count of 1 ms slices whose loudest sample lies within 20 dB of the peak. Runs of sound are counted in slices of 10 ms within 25 dB of the loudest slice of the file measured (a take, or a cut alone), with dips under 0.15 s joined, as in addendum 012.
- The build's own numbers win where they differ.
- The takes that section 3 cuts from, by the first 16 characters of their sha256: `cigar.ash.piece1.note.wav` b549c3942031707f; `cigar.ash.piece2.note.remake.wav` 5200eb3d74cc1b47; `cigar.ash.piece3.note.wav` b2f09a6f1ee854b3; `watch.button.piece1.note.wav` c51d899bb72708f4; `watch.button.piece1.note.remake.wav` a04ed87cf82d8b4c; `peanut.ashtray.piece1.note.remake.wav` 0f7b511a542f54d2; `tape.hiss.take1.wav` 23eec8cc098748b6, the same bytes as `audio/sfx/cuts/tape.hiss.piece1.wav`.
- `audio/LEDGER.csv` on `agent/pipeline-sound` at 0d1b04ce, read at 2:27 PM MT: 376 rows; 10,895 credits charged of the 25,000 (11,515 planned); 37 voice rows, all `eleven_v4`; 339 sound rows, all `eleven_text_to_sound_v3`; no row charged above its plan; the last paid call at 1:46:56 PM MT. Addendum 012 so far, STATED by the build: 207 of 275 charged in 11 calls (`cigar.ash` 55, `watch.button` 12, `peanut.ashtray` 22, the laugh 118), every take not kept.
- Nobody in the build and not the manager can hear. Every number here is a tell-tale, not a judgement of the sound.

## 3. The calls

### 3.1 `cigar.ash`: three pieces cut from the takes already bought (M61)

Three pieces are cut from the takes already bought, at no cost. Nothing more is bought for the row.

- Piece 3's one remake is not bought and no new words are written now; B241's hold ends that way. Five takes on one set of words gave five hisses with a low bump in them, and a sixth would most likely give the same (house rule 17: "do not regenerate the same audio over and over"). New words wait until Brandon has heard these three.
- Your reading in item 71, measured: over the sounding part alone (10 ms slices within 25 dB of the loudest) all five takes still miss the 18 dB, at 26.3, 22.5, 21.9, 19.7 and 27.3 dB, because the bump is in the sounding part. The hiss beside the bump passes.
- The cut, the same for all three: first one high-pass over the whole take (second order, 12 dB an octave, 300 Hz, Q 0.707), then a trim at head and tail only, then fades of about 0.03 s in and 0.08 s out. No cut inside a take.
- Piece 1: cigar.ash.piece1.note.wav, 0.11 to 0.44 s (0.33 s). The loudest sample stands 14.9 dB over the mean; 16% of the energy lies under 500 Hz.
- Piece 2: cigar.ash.piece2.note.remake.wav, 0.23 to 0.61 s (0.38 s): 17.9 dB, 14%. It stands close to the 18 dB mark.
- Piece 3: cigar.ash.piece3.note.wav, 0.63 to 0.91 s (0.28 s): 14.8 dB, 1% (without the filter 15.6 dB, 2%).
- All three are measured before the fades. Their 10 ms slices spread by 3.3, 3.7 and 4.5 dB (standard deviation) where the three shipped pieces spread by 15.9, 12.6 and 14.2 dB: an even hiss against knocks.
- Not used: cigar.ash.piece1.note.remake.wav and cigar.ash.piece2.note.wav. I find no stretch of 0.25 s or more in either that passes both marks, with or without the filter. The buyer's stretch of piece 2 (0.16 to 0.44 s) reads 20.1 dB by my measure and 20.6 dB with the filter; a bump stands at 0.42 to 0.45 s.
- The buyer may move an edge by up to 0.03 s where its own measure asks for it. If a stretch does not pass both marks of addendum 012 by the buyer's measure, its numbers come to me and that piece keeps its old file.
- Level, a starting number, by one measure that needs no ears, the K-weighted mean level over the whole cut with no gate (the formula of B46): 6 dB under the mean of the three old pieces. By my numbers the old three read -29.2, -28.3 and -29.0 (mean -28.8), so about -34.8. The three stretches read -46.9, -45.3 and -49.1 as cut (peaks -34.6, -30.1 and -37.4 dBFS), so they are turned up by about 12.1, 10.5 and 14.3 dB. Ash falling is a small sound, and an even hiss as loud by that measure as a knock would stand out.
- They ship in place of the old three; the row keeps three pieces. The blind tool's words on each cut go on the record and on the card at no cost and fail nothing by themselves. On the whole takes it said "A person shushing", "A zipper zipping." and "Wind blowing." of these three (your item 71).
- The filter is a new no-cost road, for this row only, and mine. The low bump is the part his note is against: "Ashing an ashtray shouldn't sound like me like hitting the table with my hand".

### 3.2 `watch.button`: the tick alone is the row's cut (M62)

Yes, the tick alone is the row's cut. Nothing more is bought for the row.

- A tick is cut with 10 ms before it and 30 ms after it and the piece's own fades, as the buyer measured it (item 69). For this row the kit's floor of 0.05 s over the silence line reads 0.02 s (the last point of your item 63). That is my word for this row, as M29 was for table.knock.
- B246's hold ends: pieces 2 and 3 are not bought. The three pieces come from the two takes already bought.
- Piece 1: watch.button.piece1.note.wav, 0.361 to 0.446 s: 7 ms within 20 dB of the peak, 0.085 s long, 0.5% under 500 Hz, peak -7.5 dBFS.
- Piece 2: watch.button.piece1.note.remake.wav, 0.210 to 0.278 s: 8 ms, 0.068 s, 0.9%, peak -5.2 dBFS.
- Piece 3: watch.button.piece1.note.wav, the main part of its first tick, 0.146 to 0.197 s: 11 ms, 0.051 s, 1.3%, peak -18.7 dBFS. A smaller click stands 40 ms before it and is left out (with it, 0.109 to 0.197 s, the cut reads 14 ms and 1.7%).
- Not used: the remake's first tick (15.5% under 500 Hz).
- Level: all three at one shipped peak of about -20 dBFS, as addendum 012 has it.
- Your item 90: I wrote the 14 dB for the remade pieces. No objection to the old three turned down meanwhile; it goes the way of his note at no cost. Once the three cuts above are in (join 32 if they make it), they take the old three's place and nothing is turned down twice.
- Whether the watch ticks at all is still Brandon's ("I'm not sure if those actually make sounds"). He was asked at about 1:00 PM MT and has not answered. Until he does the row stays.

### 3.3 `peanut.ashtray`, piece 1: the first hit alone (M63)

Yes, the first hit alone. Nothing more is bought for it.

- From peanut.ashtray.piece1.note.remake.wav, about 0.02 to 0.29 s, the last 0.03 s faded out. The second sound (0.365 to 0.427 s; 16.5 dB under the first by the buyer's number) is left out. No filter.
- The row's event is one hit (its prompt: "dropped once"), so the tail is cut off though the kit would keep both sounds as one piece. That is my word for this row.
- Why the remake's hit and not the first take's, held against piece 2, which he did not fault. Piece 2's hit has its strongest partial at 894 Hz, 5% of its energy under 500 Hz, and rings 61 ms from its peak to its last 1 ms slice within 20 dB. The remake's first hit: 855 Hz, 23%, 32 ms. The first take's first hit: 147 Hz, 20%, 20 ms; by the numbers a thud.
- Level, a starting number: as loud as piece 2 by the measure of M61. Piece 2 reads -24.3 and the cut -20.9, so the cut goes down by about 3.4 dB.
- Piece 2 stays byte for byte.

### 3.4 `tape.hiss`: the loop is cut again from its own take (M64)

The loop is cut again from its own take, at no cost, before the tape is first heard.

- Your item 60 (c) found one event that comes every 10 s. MEASURED by me on audio/sfx/cuts/tape.hiss.piece1.wav (10.000 s): the median 10 ms slice stands at -50.4 dB. Slices more than 6 dB over it lie at 2.90 to 2.93 s (up to 19.6 dB over), 3.23 to 3.27 s (12.0), 4.83 to 5.06 s (34.9; the file's peak of -2.7 dBFS is at 4.990 s) and 5.35 to 5.41 s (17.6). A click that comes round every 10 s is the thing he named in the room tone ("so repetitive"), and he has not heard the tape yet.
- The new loop: the stretch from 5.45 s on through the loop's own join (10.000 s is 0.000 s; the take was made as a loop and that join passes) to 2.85 s, 7.40 s in all. In it the 0.1 s windows lie between 1.04 dB over and 1.76 dB under their median (-50.1 dB), the loudest 10 ms slice stands 4.8 dB over the median slice, and the 1 s windows spread by 1.92 dB.
- Its two new ends are joined as addendum 008, section 3.3, has it: a crossfade of at most 0.25 s (equal power suits noise), both loop checks on the result and on both files that ship, and the level across the crossfade inside the range of stretches of the same length elsewhere. That road was written for a loop whose two ends differ; by this call it is used for a fault inside the loop.
- Pass marks on the new loop, starting numbers: no 10 ms slice more than 6 dB over the median slice; no 0.1 s window more than 2 dB over the median window; the 1 s windows within 2.5 dB of each other.
- The row's length and whatever reads it follow the new loop. Name me the files touched. Then measure (c) of item 60 again and send it. Nothing is bought.

### 3.5 Vince's laugh, row C6.21: one more call, with no word in it (M65)

This is the "I write new words" of addendum 012, section 3.2 (4). It is the one paid call this file opens: about 59 credits, so addendum 012 stands at about 266 of its 275 after it.

- The two takes of 1:43:36 and 1:46:56 PM MT are not kept, as you ruled. MEASURED by me on each take after C6.20's last word (runs of 10 ms slices within 25 dB of the take's loudest slice, dips under 0.15 s joined): take 1 holds five short sounds of 0.07 to 0.37 s with silences of 0.35, 0.46, 0.15 and 0.35 s between them; the remake holds six of 0.05 to 0.39 s with silences of 0.39, 0.47, 0.61, 0.41 and 0.23 s. Your speech-to-text tool heard "Heh, heh, heh, heh, heh." in take 1 and "Heh. Heh. Heh." in the remake (the two records). That is his note again: "heh (pause) heh (pause) heh (pause)".
- Three takes on two sets of words gave the same thing: "[one short laugh, it escapes him] [chuckles] Heh." once, "[laughing, caught off guard, quick] [laughs] Heh." twice. What they share is the word. My reading, not a hearing: the model reads "Heh." aloud as a word and says it over. The words of addendum 012 were mine, and they kept the word.
- The evidence for a laugh with no word: Sal's cue D1.r03, sent as "[a real laugh, three or four beats] ...", is in the piece "The mustache", of which Brandon said nothing ("if I don't mention it it sounds good"). MEASURED the same way on each cut alone, against the cut's own loudest slice. audio/voice/cuts/D1.r03.wav (2.28 s): one unbroken run of 1.11 s (0.05 to 1.16 s), then four small sounds with silences of 0.17 to 0.25 s between them. The laughs of the pieces he praised or passed: D2.10, 3.54 s, runs at 0.05 to 1.81 s and 1.99 to 3.43 s; D1.14, 3.27 s, runs at 0.10 to 0.93 s and 1.19 to 3.01 s; D2.78, one run, 0.04 to 1.80 s. The C6.21 that ships: four sounds of 0.06 to 0.19 s with silences of 0.54, 0.56 and 0.66 s.
- The row now, in script/lines.json by the commit that adds addendum 013: how "a real laugh, caught off guard, three beats"; tag "[a real laugh, caught off guard, three beats]"; v4 "[a real laugh, caught off guard, three beats] ..." (49 characters as before, so the piece still counts 318 and the set 4,136). text and spoken stay "Heh.", so the caption does not change. sound_lead stays "laughs" and kind stays "line". The v4 departs on purpose from the composition of kit/11-TALK.md, section 7 (tag, sound_lead, spoken): it is the form your code sends for a wordless sound (textSent in pipeline/sound/lib/scene.mjs: the bracket, then wordlessFiller). python3 script/make_moments.py --check passes.
- How it is bought: one call of two rows in the scene's order, C6.20 as it stands and C6.21 with the new v4, 135 characters, about 59 credits, on eleven_v4. Only C6.21's cut is kept; C6.20 and the other four cuts of the piece stay byte for byte. One call. No remake on the same string, whatever the checks say. The kit's one retry after a failed call stands, inside the ceiling.
- Pass marks, measured on C6.21's cut alone as those cuts were: one unbroken run of at least 0.3 s; no silence of 0.3 s or more between the cut's first and its last sound; the cut no longer than 4 s. The 3 s of addendum 012 was wrong: D2.10, in the piece he called perfect ("No feedback it's perfect"), is 3.54 s, as your buyer wrote in item 63. Words heard: laugh syllables pass, and nothing heard passes; a word of the direction or a word of C6.20 heard in the cut fails it.
- What has to hold in your tooling is yours to carry; tell me in two lines how you did each. (1) The cut is everything that sounds after the first measured silence after C6.20's last word. (2) The timing record of C6.21 carries no word, so no mouth shape and no caption part is hung on a letter time. (3) The face wears the laugh over the whole cut.
- What I read on main bf4e5d24 for those three, by reading and not by running: characterKinds in pipeline/sound/lib/scene.mjs counts what stands outside a line's brackets as words, so the three dots would count as letters; twoHearings in pipeline/sound/lib/words.mjs faults "a word missing" where both hearings hear nothing; pipeline/faces/lib/perform.mjs (lines 90, 220 and 221) treats a row with no timed word as wordless and reads row.text before row.tag, which is "Heh." here where sound_lead says "laughs"; tests/sound.hold.test.ts (line 72) and tests/talk.wordtimes.test.ts (line 39) hold today's C6.21 by name.
- If it passes: it ships, and Test Talk 11 is made with it. If it misses a mark: it is not kept, its numbers come to me, nothing more is bought, and I ask Brandon what he wants in that place.
- Not chosen: the remake's third sound alone (1.54 to 2.13 s of its cut), which passes the marks as a cut by the buyer's numbers. It is one "Heh", and his note is against "Heh".
- The nine rows of the rest that lead with [chuckles] (A10.13, B12.09, C15.03, D2.30, D2.113, E1.10, E3.02, E5.04, H2.03) wait for this take and are not bought. Row 10 is not open.
- How it sounds: UNKNOWN until he has heard it.

### 3.6 What he hears again (M59, after this)

- "Sound Sampler 11 - Remade Pieces" is made from the seven cut pieces of M61 to M63 (cigar.ash 1 to 3, watch.button 1 to 3, peanut.ashtray.1), each once, cards as before. Each card says the piece is cut from a longer take, and the ash's cards name the filter.
- One status when the films are ready and the laugh's result is known either way. If the laugh misses, Test Talk 11 is not made and the status says so in one line.

## 4. Why

- Nothing more is bought for the three rows of sound. The takes already bought hold what his notes ask for beside what his notes are against, a trim costs nothing, and house rule 17 stands against making the same audio over again.
- The ash: the hiss he asked for ("more of like an SSSSS sound") is in three of the five takes, beside a low bump. The filter and the trim leave the hiss.
- The watch: he heard "a big button"; the ticks cut here are 7 to 11 ms wide and play about 14 dB lower. Whether a watch button should sound at all is his, and he has been asked.
- The peanut: the kept hit is the one whose ring stands nearest to piece 2, which he did not fault.
- The tape's hiss: a fault found by measure before he has heard the tape. A click that comes round every 10 s is the kind of thing he named in the room tone.
- The laugh: three takes with the word in them gave the word said over, as he heard it. The one laugh among the pieces he heard that was sent with no word holds an unbroken run. One row is thin evidence, so it is one call, the marks are written down, and nothing follows it on the same string.
- What any of this sounds like afterwards: UNKNOWN until Brandon has heard it.

## 5. What the build does with it

- Cuts the seven pieces of 3.1 to 3.3 from the named takes by the named cuts, at no cost, and ships them in place of `cigar.ash` 1 to 3, `watch.button` 1 to 3 and `peanut.ashtray.1`. Each record says from which take and how the piece was cut, with the marks of addendum 012 as measured on the cut and the blind tool's words.
- Cuts the loop of `tape.hiss` again as 3.4 has it, names the files touched to the manager, and sends measure (c) again.
- Buys the one call of 3.5 by the buying command, inside addendum 012's ceiling, its ledger row with the reason "Brandon's note, Dec 2, 2026, about 12:30 PM MT". The pass marks of 3.5 are reported with the take. The three points of tooling in 3.5 are carried, and the manager is told how.
- Makes "Sound Sampler 11 - Remade Pieces" and, if the laugh passes, Test Talk 11, and sends one status as 3.6 has it.
- `kit/PROGRESS.md` logs how each point was applied.
- No ElevenLabs call is made for anything in this file but the one call of 3.5 and its one retry after a failed call.
