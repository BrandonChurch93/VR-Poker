# 010 · The room's kind

Project: VR Poker. Addendum 010, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M36 (Dec 2, 2026, sent to the build chat at 6:23 AM MT, with a correction to what is section 3.4 here at 6:25 AM MT; the build's log gives the times it read them). It says what kind of room the one short room of `kit/12-SOUND.md`, section 8, is, held by measures that need no ears. It keeps the Builder's Decision B73 for the one function and the level, and it reverses the Builder's Decision B81 inside a bound. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 5:01 PM MT: "I'll leave it to you to specify what the sound should sound like we should definitely go in with something in mind" and "feel premium and realistic, not silly".
- Nothing about a room's echo. Every number below is the manager's, and he can reverse it. His ear settles them at Review stop 2.

## 2. What was measured

MEASURED by the manager, Dec 2, 2026, between 6:16 and 6:27 AM MT, on `main` at 4c09c36, roughly: each room's answer to one sample at 48 kHz, for a room of 0.5 s (`mix.roomReverbSeconds`), by the measures of section 3. The build's own numbers win where they differ.

- The mixer's room (`reverbOf` in `tools/lib/mixer.mjs`, run as it is: four combs of 1,601 to 2,251 samples and two all-passes, one channel in and one out, the same tail added to both ears). Its first sound comes 33.4 ms after the dry one. Its density is 0.23 to 0.29 in every window (the median 0.27; 30 windows). Both ears get the same signal (correlation 1.000). Every octave band from 250 Hz to 8 kHz falls 60 dB in 0.99 to 1.03 of the room's seconds. The click measure reads -17.87 dB, the build's own number (B73).
- The live player's tail (`src/sound/player.ts`: two channels of plain noise, down 60 dB at the end of the room's seconds, the browser's normalizing on). It starts with the dry sample. Its density is 1.24 to 1.38. The ears are unlike (correlation 0.001). Every band falls in 0.97 to 1.07 of the room's seconds. Its level, worked out from the Web Audio standard's normalizing rule, is -28.97 dB by the click measure; the build MEASURED -28.64 dB in its headless browser (B73). That level comes from the browser's rule, not from a number of the kit or of the build.
- The feed. The mixer sends a sound to the room after its fall with distance and before it is placed. The live player sends it after it is placed: the sends hang on the buses, behind each sound's panner.
- A trial outside the build: noise in eight octave bands from 125 Hz to 16 kHz, each dying at its own speed (1.30, 1.20, 1.08, 1.0, 0.93, 0.86, 0.78 and 0.65 of the room's seconds), one seed an ear, 100 pairs of seeds. It met 3.1 to 3.4 in 100 of 100 pairs: it starts with the dry sample; the lowest window 0.83 to 0.95, the median 0.98 to 1.02; correlation -0.05 to 0.05; 250 Hz 1.07 to 1.36, 500 Hz 0.98 to 1.18, 1 kHz 0.93 to 1.07, 2 kHz 0.89 to 0.97, 4 kHz 0.83 to 0.89, 8 kHz 0.76 to 0.80. Before any gain was set the two ears' energies stood up to 0.46 dB apart, and the click measure moved by 3.43 dB from one pair of seeds to another.

STATED by published work, and heard by nobody in the build:

- A reverb of a few combs and all-passes gave "distinct patterns of echos rather than smooth reverberant sounds" on short sounds, and a metallic decay (James A. Moorer, About This Reverberation Business, 1979: http://articles.ircam.fr/textes/Moorer78b/).
- The density of 3.2 is the measure of Jonathan Abel and Patty Huang (A Simple, Robust Measure of Reverberation Echo Density, 2006: https://ccrma.stanford.edu/courses/318/mini-courses/rooms/mus318_Abel_Lecture/echo%20density.pdf). It counts the samples of a window that lie outside one standard deviation and divides by the share that noise gives. A fully mixed room reads about 1.
- Noise that is the same in both ears is heard as one small sound in the middle of the head (reported of Blauert and Lindemann, 1986, in https://psy.pku.edu.cn/static/main/uploads/faculty/li_liang/2009072200001.pdf). Echo that is the same in both ears does next to nothing to put a sound outside the head (reported of Leclère and others, 2019, in https://liu.diva-portal.org/smash/get/diva2:2002817/FULLTEXT01.pdf).
- Echo makes it easier to judge how far away a sound is (https://www.cmu.edu/dietrich/psychology/shinn/publications/pdfs/2003/2003aizu_shinn.pdf).
- Furnished rooms. Fifty living rooms fell from 0.69 s at 125 Hz to 0.51 s at 1 kHz and 0.40 s at 8 kHz (The acoustics of domestic rooms, 1972: https://www.sciencedirect.com/science/article/pii/0003682X72900308). Furnished rooms of 10 to 20 cubic metres read 0.49, 0.38, 0.33, 0.30, 0.28 and 0.26 s from 125 Hz to 4 kHz (The reverberation time and equivalent sound absorption area of rooms in dwellings: https://www.academia.edu/100195794/The_reverberation_time_and_equivalent_sound_absorption_area_of_rooms_in_dwellings). As shares of the 1 kHz time: 250 Hz 1.27, 500 Hz 1.10, 2 kHz 0.93, 4 kHz 0.87, 8 kHz 0.78.

## 3. The rule

Every measure is taken on the function's answer to one sample at 48 kHz. Every number is a starting number.

### 3.1 It starts at once

- The first sample within 30 dB of the answer's own peak lies within 12 ms of the dry sample.

### 3.2 It is dense

- For each ear: windows of 20 ms, one every 10 ms, from 20 ms after the start of 3.1 to the point where 40 dB of the energy still to come is gone (the later of the two ears). In each window: the share of its samples that lie beyond one standard deviation of that window, divided by 0.3173.
- At least 0.7 in every window. The median at least 0.9.

### 3.3 Two ears

- The function gives two channels, one for each ear. Their correlation over the whole answer lies between -0.2 and 0.2. Their energies lie within 0.5 dB of each other.

### 3.4 The highs die first

- For each ear and each octave band (from its centre over the square root of two to its centre times it): the fall of 60 dB is twice the time from -5 to -35 dB of the energy still to come.
- As a share of `mix.roomReverbSeconds`: 250 Hz 0.9 to 1.4; 500 Hz 0.9 to 1.25; 1 kHz 0.9 to 1.1; 4 kHz 0.75 to 0.95; 8 kHz 0.65 to 0.90.
- The manager's slip, corrected two minutes after it was sent. M36 as first sent gave 250 Hz 0.9 to 1.3, 500 Hz and 1 kHz 0.85 to 1.15, 4 kHz 0.65 to 0.85 and 8 kHz 0.45 to 0.70, set by a rule of thumb before the surveys of section 2 were read. Its ranges for the highs lay under what furnished rooms measure. The line above replaces them, and the trial's first speeds (ending 0.75, 0.55 and 0.40) are withdrawn.

### 3.5 Its level is a number of the mix

- By the mixer's click measure (`roomTailOverDryDb` in `tools/lib/mixer.mjs`: a tone of 1,000 Hz for 5 ms at -6 dB; the energy of the room's answer in both ears together against the energy of the click before it is placed), the room stands 18.0 dB under the dry click, 0.5 dB either way.
- The function sets its own gain by that measure. Nothing else sets the level, so the browser's normalizing is off.
- The number lives in the config under `mix`, named by the lead. `src/sound/tuning.ts` has it that its numbers move there when the manager says so; this one moves now.
- This is B73's level, and B73's reason holds: every file made for Review stop 2 so far carries it.

### 3.6 The feed (B81 reversed, inside a bound)

- In both players a sound is sent to the room before it is placed and before its fall with distance. The room gives back its two channels, one to each ear, the same wherever the sound is.
- So the tail is around the player. It is not at the sound, as in the live player today, and not in the middle of the head, as in the mixer today. Nothing in it has to turn when the head turns. A sound far from the player comes out roomier than a near one.
- M35's turn under a voice stays on what the plain sounds send to the room.
- The beds stay dry, as they are in both players today.
- The bound: if this costs the live player's owner more than an hour, or M35's turn cannot be kept on that send, the manager is told before more is spent. Then B81 holds for the place (the tail stays with its sound in both players). 3.1 to 3.5 hold either way.

### 3.7 What stands of B73

- One pure function, `src/sound/room.ts`, used by the live player and by the mixer.
- The two-players test takes the click's tail in.
- The change reaches `main` only in a join the lead names to the manager before its upload.
- Review stop 2's card says the room's level. The review files already made are mixed again after the change, at no credits.

## 4. Why

- `kit/12-SOUND.md`, section 2: "A real back room of a bar in the 1980s, late at night, as a good microphone would have recorded it." The room is on every line the men say and on every card, chip and glass. A ringing echo on those is a made sound where a room should be.
- Section 8 of the same file: "so the table, the men and the radio sit in one space." A tail that stays at each sound gives each sound its own echo. A tail that is the same in both ears puts the room inside the head.
- Neither room of today was chosen for its kind. The mixer's came with the tool, and the live player's level came from the browser. B73 was right to make them one. This file says which one.
- Nobody in the build can hear. So the room is held to measures taken from real rooms and published work, and Brandon's ear has the last word at Review stop 2. What the room sounds like: UNKNOWN.
- How the function is built is the build's. The trial of section 2 is one way that passes, not the way.

## 5. What the build does with it

- `src/sound/room.ts` has its own test of 3.1 to 3.5.
- The two-players test holds 3.6, or B81's left-right balance if the bound is used.
- `kit/PROGRESS.md` gives the measures of section 3 as read off the built function.
- The files of Review stop 2 made before the change are made again after it. No ElevenLabs call is made for any of this.
