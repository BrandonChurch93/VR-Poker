# 014 · The siren sets off its own exchange, and the men go quiet

Project: VR Poker. Addendum 014, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M69 (Dec 2, 2026; sent to the build chat at 2:56 PM MT, before this file was on `main`; the build's log gives the time it read it). It adds to the call M54, which gave the three street rows (`street.car_pass`, `street.horn_far`, `street.siren_pass`) to the room. It says how the siren outside and the men at the table go together: the exchange D1.m15 is said after a siren and is no longer drawn, what is held back while the men are quiet, and what ends the quiet. For D1.m15 alone it changes how one row of `kit/11-TALK.md`, section 4, reads. It changes no word and no wait of the script, and `script/` is not touched. It opens no paid call and buys nothing. Everything else in the kit stands.

In this file "I" and "mine" are the manager, and "you" is the build: sections 3.1 to 3.7 hold the points of the mail as it was sent, under headings of this file, and the paragraph above them is the mail's own opening with its last clause turned from "addendum 014 will carry it" to "this file carries it". "Item 101" is a numbered point of the lead's mail to the manager of Dec 2, 2026, 2:39 PM MT, which asked three things, (a) to (c), that decide what is built.

## 1. What it stands on

The call is the manager's, made in Brandon's place and listed for him among the calls he can reverse. It is not his word. He has not been asked how the men behave at a siren.

His words on the sound itself, Dec 2, 2026, about 12:30 PM MT, in the manager's chat (https://www.perplexity.ai/computer/tasks/d2f81d33-51c8-433e-9666-db05d813e308; his whole message is in addendum 012, section 1; dictated, the spelling is his):

- "Same thing with the other sounds that are pretty much persistent although some are really nice like the sirens passing by I think that would be cool on occasion"

The lines of the kit and of the script that settle that a siren passes and that the men go quiet:

- `sound/sounds.json`, row `street.siren_pass`, `when`: "once or twice a night; the men go quiet until it has passed".
- `script/moments.json`, moment D1.m15, `when`: "Sirens (middle of the night; a siren passes outside)"; its `needs`: `phase=middle` and `siren_passing`; level 3; three lines in sequence, D1.164 (Donnie, lands "a beat"), D1.165 (Sal, "long pause"), D1.166 (Vince, "right away").
- `kit/02-SUBJECT.md`, line 175: "A siren passes outside once in a while."
- `kit/11-TALK.md`, section 4, the rules "One a hand", "A calm table" and "Interruption". They stand as written. A calm table, in its words: "The table is calm when no line is being said, no line of level 1 or 2 is waiting, the bet is not on the player for the first time, and it is not the showdown."

What stood before this file. STATED by the build, read from its code: no code played the siren (the lead's item 61, 1:35 PM MT); there was no door from the room to the talk, "the men go quiet until it has passed" was in no code, and a siren only let D1.m15 into the draw for 12 s (item 101). MEASURED by the manager on `main` at fd119af6: `src/talk/tuning.ts`, line 18, `sirenSeconds: 12`, read once, in `src/talk/engine.ts`, line 989.

## 2. What was measured

MEASURED by the manager, Dec 2, 2026, at 2:49 PM MT and again at 2:57 PM MT with the same numbers, on `public/audio/opus/sfx/street.siren_pass.ogg` as it stands on `main` at fd119af6 (178,776 bytes), decoded to one channel at 48,000 Hz and read as the level of each slice of 0.05 s against the loudest slice:

- The file is 12.00 s long. Its loudest slice starts at 6.10 s.
- The first slice within 20 dB of the loudest starts at 4.00 s and the last ends at 6.45 s. Between 4.00 and 4.70 s some slices dip under that line; from 4.70 to 6.45 s it holds without a break.
- The slice from 6.40 s stands 5.3 dB under the loudest, the next 20.4 dB under, the next 28.2 dB under: the siren falls by 22.9 dB inside 0.1 s.
- From 6.55 s on every slice stands 30 dB or more under the loudest, about 40 dB under from 7.5 to 10 s, and 50 dB or more under from 10.9 s.
- `public/audio/manifest.json`, the row's record: sounding from 0.73 to 10.19 s of its 12 s (the build's own measure; STATED).

Nobody in the build and not the manager can hear. These numbers say where the sound is loud and where it breaks off, not how it sounds. The build's own numbers win where they differ.

## 3. The call (M69)

Mine by the kit's lines and the script's. sound/sounds.json, street.siren_pass: "once or twice a night; the men go quiet until it has passed". The moment's own when: "Sirens (middle of the night; a siren passes outside)". kit/02-SUBJECT.md, line 175: "A siren passes outside once in a while." They settle that it happens; how is this call. No word and no wait of the script changes, and `script/` is not touched. In kit/11-TALK.md the row "D1.m01 to D1.m15" changes for D1.m15 alone; this file carries it in these words.

### 3.1 Said, not drawn (the lead's question a)

- (a) Said, not drawn. D1.m15 leaves the D1 draw. In the middle of the night a siren sets it off, if it has not been said tonight. "One a hand" stands: it is that hand's one exchange. It is of level 3 and waits as any level 3 waits. If it has not started when the quiet ends it is stale and dropped, and it stays unsaid for the night's next siren.

### 3.2 When a siren starts

- So that it can start, a siren starts only at a calm table (the kit's own definition), in a hand where no exchange or story has started. The room's schedule says from when a siren is due; its start waits for the first such moment. Which side asks which is the two owners', logged.

### 3.3 Where the first line lands

- Where its first line lands. MEASURED by me on the shipped file (public/audio/opus/sfx/street.siren_pass.ogg on main fd119af6, one channel, slices of 0.05 s): it stands within 20 dB of its loudest slice from 4.00 s to 6.45 s (loudest at 6.10 s), falls by more than 20 dB inside the next 0.1 s, and runs on 30 dB and more under until about 10 s (the list's record has it sounding from 0.73 to 10.19 s). So the siren swells, breaks off, and the room is still. Donnie's "They're not... are they?" lands its own beat after that fall, Sal's "Where were we?" after his own long pause, Vince right away. The fall is a starting number in the talk's tuning (6.45 s into today's file), read from the file or written beside it with its measure; its owner's, logged.

### 3.4 What is held back while they are quiet (the lead's question b)

- (b) Held back while they are quiet: the start of every line of level 3 or 4 except D1.m15's own, a story's next entry among them. A line that is being said is finished, not cut. Lines of level 1 and 2, the men's turns and the hand itself run as always: the game never waits for a siren.

### 3.5 What ends the quiet (the lead's question c)

- (c) The quiet ends when the siren's sound ends, by the file's own numbers (10.19 s of its 12 s today), or when D1.m15 ends if that is later. `sirenSeconds`, 12 and written by hand, goes.

### 3.6 Outside the middle of the night, or said already

- Outside the middle of the night, or with D1.m15 said already: the same start and the same quiet, no exchange.

### 3.7 The tests

- Held by tests over the whole nights of seeds 2, 3 and 1987: no line of level 3 or 4 but D1.m15's starts inside a quiet; no line is cut by one; no hand has two exchanges; D1.m15 is said at most once a night and never without a siren. With the naming of its join: how many sirens each of the three nights has, and in how many D1.m15 was said.

## 4. How the kit reads now

- `kit/11-TALK.md`, section 4, the row "D1.m01 to D1.m15": it reads as written for D1.m01 to D1.m14. D1.m15 is not tried at the shuffle or at the start of the player's turn and is not drawn: section 3.1 says when it starts.
- The same file's rules "One a hand", "A calm table" and "Interruption" are not changed. D1.m15 is still an exchange of block D1 and counts as its hand's one.
- `sound/sounds.json`, row `street.siren_pass`: not changed. Its `when` is now built: sections 3.2, 3.4 and 3.5.
- `script/moments.json` and `script/lines.json`: not changed. How the build makes the need `siren_passing` true is the owners'; what it must mean is sections 3.1 and 3.5.
- M54 stands: the room plays the siren. How often it is due in a night stays the room's schedule, inside the row's own "once or twice a night".

## 5. What is not settled here

- How it sounds and plays in the headset. The fall at 6.45 s and the end of the quiet are starting numbers; Brandon hears them in the game and may move or reverse any of this.
- A new take of the siren would move both numbers. They are read from the file that ships, or written beside it with their measure (section 3.3), and are not fixed by this file.
