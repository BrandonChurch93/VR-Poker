# 011 · Levelled as heard

Project: VR Poker. Addendum 011, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M39 (Dec 2, 2026, sent to the build chat at 6:44 AM MT; the build's log gives the time it read it). It says from which loudness the level of a piece is set when that piece plays through a speaker's band. It corrects how one sentence of `kit/12-SOUND.md`, section 7, is read, and it changes the Builder's Decisions B56 (its first point) and B64 for such pieces only. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 5:48 PM MT, of the radio: he would "much rather find royalty free music to play on the radio instead".
- Nothing about how loud one song is against another, or about the radio's speaker. Every number below is the manager's or the build's, and he can reverse it. His ear settles the radio at Review stop 2.

## 2. What was measured

STATED by the tools' owner to the lead, and by the lead to the manager at 6:43 AM MT on Dec 2, 2026. The manager did not measure these. The build's own numbers win where they differ.

- The radio's band, `TUNING.radioBandHz` ([300, 3400] Hz), moves the loudness of the whole piece by: `last_kiss_goodnight` -2.64 dB, `in_your_arms` +1.20 dB, `apero_hour` -5.62 dB, `niles_blues` -5.24 dB. Through the same band `tape.donnie` would move -5.28 dB.
- The tape's band, `TUNING.tapeBandHz` ([90, 9000] Hz), moves `tape.donnie` +0.59 dB.
- So with every song set from its loudness before the band (B56, B64), the four songs are heard 6.82 dB apart at the widest (`in_your_arms` against `apero_hour`), and three of them are heard 2.64 to 5.62 dB under the place the mix gives the radio.
- B85 had already found that the band adds 0.888 dB at 1000 Hz in both players alike, and set 0.5 dB as the difference that comes up for a ruling.
- Added Dec 2, 2026, 9:13 AM MT, by the manager; no rule of this file changes. The figures above were read on the source files (STATED by the tools' owner, `tools/HANDOVER.md`). On the shipped files the build's own record, `audio/records/AFTER-BAND.md` (read by the manager on `main` at a3c3adc6), gives the band's move as: `apero_hour` -5.61 dB on the first set (opus) and -5.62 on the second (mp3); `niles_blues` -5.23 and -5.24; `last_kiss_goodnight` -2.64 on both; `in_your_arms` +1.20 on both; `tape.donnie` through the tape's band +0.59 on both. The shipped files' numbers are the ones that count, and the list carries the first set's.

MEASURED by the manager on `main` at 73aabd24, Dec 2, 2026, 6:48 AM MT, by reading the code:

- `bed.radio_static` runs through the radio's band in both players, and every `tape.` row through the tape's (`speakerBand` in `tools/mix.mjs`; `busOf` and the two filters behind the radio's bus in `src/sound/player.ts`).
- `config/showcase.json` has `mix.voiceLufs` -19, `mix.radioBelowVoiceDb` 18 and `mix.bedsBelowVoiceDb` 24.
- Corrected Dec 2, 2026, 11:10 AM MT, by the manager; no rule of this file changes. The first line of this list is too wide where it says every `tape.` row "in both players": that was true of the mixer and not of the game, and the slip is the manager's. Found by the tools' fifth owner (the lead's mail of 11:06 AM MT to the manager; the Builder's Decisions B173 and B183). Read again by the manager on `main` at 3e858126, `src/sound/player.ts`, lines 126 to 141: in the game a row runs through a band only if it is on the radio's bus (`busOf`: the music, `bed.radio_static` and `tape.hiss`), and of those the tape's band goes to `tape.hiss` and to music played from a thing (`isTape`, `bandOf`). `tape.buttons` and every other `tape.` row are plain sounds in the room and run through no band. On `main` at 73aabd24 the game's `busOf` read the same, and the mixer's `speakerBand` gave the tape's band to every id that starts with `tape.`. The mixer is made to follow the game (B173, B183). Section 3.2, which names `tape.hiss` alone, is right as it stands.

## 3. The rule

### 3.1 A second number in the list

- Every piece of music in the shipped list keeps its `lufs` (B64: the mixer's `levelLufs` of the shipped file as the mixer decodes it).
- Beside it the sound's owner writes the loudness of the same decoded file after the band that piece plays through, by the same `levelLufs`, with the band as the mixer runs it: `TUNING.radioBandHz` for the pieces of `music.radio`, `TUNING.tapeBandHz` for `music.tape`. The field's name is the build's.
- It is measured once, at ship time, offline. Nothing is measured while the game runs, and both players read the one stored number.

### 3.2 The level

- The one function of B58 (`gainDbOf` in `src/sound/levels.ts`) takes the number of 3.1, not `lufs`, for a piece that plays through a band. Nothing else in the function changes.
- A piece that plays through no band is set from `lufs`, as today.
- The same holds for anything else whose level is set from a listed loudness and which the players run through a band. `bed.radio_static` is such a piece (section 2), so it gets the number of 3.1 too, and the 6 dB between the static and the songs (B58, the manager's M35) is 6 dB as heard.
- `tape.hiss` is a plain sound at its file's own level (B60). No loudness sets it, so nothing changes for it.

### 3.3 The check

- By `levelLufs`, after the band and the gain, the four pieces of `music.radio` lie within 0.5 dB of one another.
- The two-players test takes one song through the band in.

### 3.4 What stays

- The two bands. Whether the radio's is too thin is Brandon's ear at Review stop 2, on the radio sampler.
- `music.matchLufs` and the ten music files: no file is encoded again, and the gain carries the change, as in B64.
- `mix.radioBelowVoiceDb`, and the place, the distance and the room of the radio, as they are.

### 3.5 How the kit reads now

- `kit/12-SOUND.md`, section 7: "Each is brought to `music.matchLufs` before any treatment" stays true of the files. It no longer sets how loud a song is heard.
- Section 8 of the same file: "the radio `mix.radioBelowVoiceDb` under them" is read of the radio as it is heard, after its speaker's band.

## 4. Why

- The fault is the planner's, the manager. Section 7 was written taking the band to move every song alike. It does not, by 6.82 dB.
- Section 8 gives the radio one place under the voices and says "Brandon's ear at Review stop 2 settles them." One number can only be settled by ear if it means the same for every song. By the letter of section 7 it would have meant four different levels.
- A radio that plays one song 6.82 dB over the next is heard as a fault of the radio, not as a choice of the mix.
- B56 and B64 followed the letter and were right to. Where the letter and what the two sentences are for part, what they are for holds.
- What the radio sounds like after this: UNKNOWN. Nobody in the build can hear.

## 5. What the build does with it

- The list carries the number of 3.1 for the five pieces of music, and `gainDbOf` reads it; `tests/livesound.levels.test.ts` and the mixer's side hold 3.2.
- The check of 3.3 is a test.
- It reaches `main` in a join the lead names to the manager. The radio sampler is made again after it; its card gives the rule in one sentence and the five numbers of section 2.
- `kit/PROGRESS.md` gives the numbers of 3.1 as written into the list. The lead's own ruling on the measurement (B89) was announced and not yet written when this was sent; how it is done is the build's.
- No ElevenLabs call is made for any of this.
