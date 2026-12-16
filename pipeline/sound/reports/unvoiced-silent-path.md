# The 22 voice rows with no file: why each is silent, by the kit and by the code

Written Dec 16, 2026, 12:42 AM MT by the sound's builder on the lead's B8267. No call was made, no file was added, nothing was borrowed. How anything sounds, and a real headset: UNKNOWN.

## What the kit says (STATED, by line)

- kit/11-TALK.md:181: "The sounds of part F are stock. They are voiced later, below the stop (`elevenlabs.order`), and no part F row is called above it. A cue's `sound_id` names the part F row that describes the same sound; the cue is still voiced in its own scene."
- kit/11-TALK.md:58, rule 13: "Silence is allowed | The engine never fills a gap because it is a gap".
- kit/11-TALK.md:168: "Wordless sounds get no caption."
- kit/12-SOUND.md:44: "A row left with no take that passed is marked failed and stays silent in the game until the manager answers." (F1.15 and F1.17: every take failed or was ruled out.)
- kit/12-SOUND.md:32: "Until then the event is silent." kit/12-SOUND.md:33: the men's wordless sounds are rows of `script/lines.json`, counted with the talking.
- kit/11-TALK.md:169 and kit/14-FACES.md:73 to 75 (a row with no file "still plays", mouth from the letters) are written for a spoken line with a caption. A wordless row has no letters and no caption, so the lead's B679 (2) holds it instead: it "emits nothing so no mouth or laugh moves in silence".

## The code path (MEASURED by reading the lines named; each test named was run on this tree, Dec 16, 2026, 12:27 AM MT)

1. Nothing asks for them. None of the 22 ids is in `script/moments.json` (0 F1 ids there), in `ROWS` of src/faces/wordless.ts:115 (14 rows, all with files), or, but for F1.17, in `REACTIVE_LAUGH_ROWS` of src/scenes/sal/puppet/system.ts:37.
2. If the talk answered with one: src/talk/system.ts:242 to 254. A row of kind `sound` or `cue` whose id has no file, and whose `sound_id` has none, meets `continue` at line 251: no line starts, so no mouth, no face, no sound row. Test: tests/faces.laugh-sound.test.ts:235 (passes). tests/engine.test.ts:174 holds the same and sits in "plays the night on paper", which FAILS on this tree and on the lead's 0fb961bf5483 with its own src/sound (the night's happenings differ; not this gate).
3. If the faces keyed one: src/faces/wordless.ts:324, `hasLineFile(world, row.id)`: a row with no file is never begun. Test: tests/faces.wordless.test.ts ("a row with no file"; passes).
4. A man's laugh pool: src/scenes/sal/puppet/system.ts:75 to 81, `laughRowsFor`: a row with no file is `plannedOnly` and never chosen. Test: tests/sound.laughpool.test.ts (passes).
5. The sound itself starts a voice only from `world.talk.started` (src/sound/system.ts:192) or from a row the faces write; with 1 to 4 nothing reaches it.

MEASURED in 16 whole nights (night.first, seeds 1 to 15 and 1987, to game over, tree b8c8f6912): 0 play rows of any of the 22 ids.

## Row by row

| row | man | the script | which gate holds it | heard in its place today, and why that is no false match |
|---|---|---|---|---|
| F1.07 | Sal | a loud "bah" | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.09 | Sal | "ohh", watching someone else lose | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.10 | Sal | clearing his throat before a big statement | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.11 | Sal | a short smoker's cough | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.12 | Sal | one slow puff and a long breath out | 1 (no caller); 2 and 3 if one is ever added | cigar.draw on his puff (src/sound/system.ts:329): the puff is heard, the breath is not |
| F1.13 | Sal | three quick puffs | 1 (no caller); 2 and 3 if one is ever added | cigar.draw on his puff (src/sound/system.ts:329): each draw heard, no voice |
| F1.14 | Sal | a happy "ahh" after a drink | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.15 | Sal | humming a few notes, badly, while he shuffles | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.17 | Vince | one breath out through the nose | 4: in Vince's pool; its own id has no file, so the pool takes its cue | D2.r04, the cue the script links to it by sound_id, in its own bought file (src/scenes/sal/puppet/system.ts:46): F1.17's own id is never played |
| F1.21 | Vince | a slow breath in through the teeth | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.28 | Vince | the toothpick clicking against his teeth | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.30 | Vince | a sip and a quiet swallow | 1 (no caller); 2 and 3 if one is ever added | glass.down_felt as his glass comes back (src/sound/system.ts:347): the glass is heard, the swallow is not |
| F1.36 | Donnie | a long "ohhh", watching a big pot go | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.37 | Donnie | "ooh", wincing | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.38 | Donnie | a low whistle, impressed | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.39 | Donnie | whistling a tune, off key | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.40 | Donnie | humming along with the radio | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.41 | Donnie | a groan with his head on the table | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.42 | Donnie | a gasp | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.43 | Donnie | "pff" | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |
| F1.44 | Donnie | drumming on the table with two fingers | 1 (no caller); 2 and 3 if one is ever added | table.fingertap, each knock of "drum the rail" (src/sound/system.ts:309): the action is performed and heard; it is no voice |
| F1.46 | Donnie | a yawn he tries to hide | 1 (no caller); 2 and 3 if one is ever added | nothing: silent, no mouth moved |

Nothing above is a bought file under another name: cigar.draw, glass.down_felt and table.fingertap are the sounds of the things the men do, each on its own list row, and D2.r04 is the cue the script itself ties to F1.17. What each row would cost if bought is in pipeline/sound/reports/no-asset-rows.md; none is asked for.
