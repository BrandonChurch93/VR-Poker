# The performance file of a row: format 1

Written Dec 2, 2026, 4:36 AM MT, by the owner of `pipeline/faces/`. For the builder of the face player (`src/faces/`). It is the contract between `npm run faces`, which writes the files, and the player, which plays them. A change to it is asked through the lead, and raises `v`.

Law: `kit/14-FACES.md`, section 5 and section 9; `kit/addenda/009`, section 4. Numbers: `faces`, `clock`, `talk` in `config/showcase.json`. Nothing in a file is worked out while the game runs.

## 1. Where it lives

- One file a row of `script/lines.json`: `public/faces/<row id>.json`, for example `public/faces/D1.79.json`, `public/faces/D1.r03.json`. The row id is used as it is written in the script. All 657 rows get one: lines, cues and wordless sounds alike.
- One index: `public/faces/index.json`: `{ "v": 1, "hz": 60, "stepHz": 15, "rows": { "<id>": { "man": "Sal", "silent": false, "seconds": 3.46, "bytes": 5321, "checked": false } } }`. The player may load it once and fetch a row's file when the row is about to play.
- The record of how each file was made is not shipped: `pipeline/faces/records/rows/<row id>.json` (the sounds of every word with their times, every marked moment, the input hashes, the numbers of the layers). The file itself carries a short `made` block (section 2).
- Plain JSON, UTF-8, one line, no spaces, keys in the order of section 2. The same input gives the same bytes.

## 2. Every field

```
{
  "v": 1,
  "id": "D1.79",
  "man": "Sal",
  "kind": "line",
  "silent": false,
  "seconds": 3.46,
  "hz": 60,
  "frames": 209,
  "timing": { "from": "service", "checked": false, "field": null, "file": "public/audio/opus/voice/D1.79.json", "sha": "0123456789abcdef" },
  "made": { "route": "letters", "rules": 1, "sound": "89abcdef01234567", "words": "fedcba9876543210" },
  "curves": { "jawOpen": "AAEC...", "viseme_PP": "AAAA...", "sal_cigarClench": 255 },
  "words": [[7, 26, "This"], [31, 41, "is"]],
  "marks": [["closed", 79, 84, 81], ["teeth", 146, 150, 148], ["open", 60, 71, 66], ["rest", 104, 127, 115]],
  "steps": { "hz": 15, "per": 4, "picks": ["2110...", "1032...", "0321...", "3210..."] },
  "accents": [["nod", 66, 2.5, 5, 9], ["beat", 30, 0.6, 2, 6]],
  "mood": [[0, "warm", 0.6], [128, "sly", 0.5]],
  "looks": []
}
```

| Field | What it is |
| --- | --- |
| `v` | The version of this format. `1`. A player that meets another number refuses the file with a console note and plays the row with a resting mouth |
| `id`, `man`, `kind` | The row's `id`, `speaker` and `kind` (`line`, `cue`, `sound`) as in `script/lines.json` |
| `silent` | `true` when the row had no voice file when the file was made. Its mouth is then made from the letters alone over the line's silent length (`talk.silentCharactersPerSecond`, never under `talk.silentMinimumSeconds`). It is made again when the row gets a voice. `false`: made from the row's own sound |
| `seconds` | The length of the performance. Voiced: the length of the shipped sound file, as `public/audio/manifest.json` gives it. Silent: the silent length |
| `hz` | The rate of the curves: `faces.bakeHz` |
| `frames` | How many samples every curve has: `round(seconds * hz) + 1`. Frame `i` is the face at `i / hz` seconds after the start of the sound file (voiced) or of the line (silent). The last frame is always a resting mouth (section 5) |
| `timing.from` | Which timing the mouth was made from: `service` (the voice service's letter times as they came), `checked` (the timing that passed the check of addendum 009, section 4), `silent` (letters spread over the silent length), `pulses` (a wordless sound: the pulses of the sound itself, no letters) |
| `timing.checked` | `true` only when the manifest says, for this row, that its timing passed the check. `false` on `service`. On `silent` and `pulses` it is `false` and means nothing: there is no letter timing to check |
| `timing.field` | The name of the manifest's field that said so, or `null` |
| `timing.file`, `timing.sha` | The timing file read, and the first 16 hex digits of its sha256. `null` when none was read |
| `made.route` | Which way the mouth was made: `letters`, `model`, `hybrid` (kit/14, section 7), `pulses` for a wordless sound |
| `made.rules` | The version of the bake's own rules. It goes up when the bake changes what it writes for the same input |
| `made.sound`, `made.words` | First 16 hex digits of the sha256 of the sound read (the WAV the shipped file was made from) and of the row's `spoken` text. `null` when there is none |
| `curves` | Section 3 |
| `words` | For a caption or a review sheet: `[first frame, last frame, word]` for every word, in order. Empty on a wordless row |
| `marks` | Section 4 |
| `steps` | Section 4 |
| `accents` | Section 6 |
| `mood` | Section 7 |
| `looks` | Section 3, "Eyes": `[[first frame, last frame], ...]`, inclusive, sorted, never overlapping. Always there, often empty |

## 3. The curves

- `curves` is an object. Each key is a shape NAME from `faces.shapes` for that man: one of the 52 of `faces.shapes.arkit`, one of the 15 of `faces.shapes.visemes`, or one of `faces.shapes.extras[man]`. Never a number of a point, never a position in a list. Keys stand in the order of the config: arkit, visemes, extras.
- Only shapes that the line moves or holds are listed. A shape that is not listed is not touched by the line: the player leaves it to the live layer.
- A value is one of two things:
  - a string: base64 (standard alphabet, with padding) of exactly `frames` bytes, one byte a frame;
  - a whole number 0 to 255: the shape holds that value on every frame.
- A byte `b` stands for the shape value `b / 255`. So values run from 0 to 1, and 255 is `faces.checks.maxShapeValue` (1). Nothing is negative and nothing is past the top.
- The values are final. Mouth, jaw, laugh pulses, brow and lid accents, the mood and the man's own shape are already added together and kept inside the face's range (kit/14, section 5). The player sets them; it does not add the mood again.
- The values are absolute, not offsets. Frame 0 and the last frame stand on the man's rest pose for a line: his `neutral` preset (`pipeline/blender/<man>/<man>.json`, `presets.neutral`) with the row's first or last mood on top and a resting mouth.
- Eyes. The bake never writes `eyeLook*`: where he looks is the live layer's (kit/14, section 6). It may write `eyeBlinkLeft`, `eyeBlinkRight` (a lid that drops in a sigh), `eyeSquint*` and `eyeWide*`. Outside a look, the player shows for `eyeBlink*` the larger of the file's value and the live blink, so a blink always goes through, and for squint and wide the file's value when the file lists the shape.
- A look (kit/14, section 6: the live layer owns the eyes and lids "unless a line marks a look"): on the frames of a span of `looks` the file's `eyeBlink*`, `eyeSquint*` and `eyeWide*` win over the live lids. `looks` is its own key and not a mark, so it takes no part in the step picks. The bake writes a look only on a wordless sigh, groan or gasp for now. (Asked for by the player's builder, CONTRACT.md section 10 point 7; decided Dec 2, 2026, 4:46 AM MT.)
- Smooth play (the film's smooth clip, the viewer's smooth switch): frame `floor(t * hz)`, or a straight blend of the two frames around `t`.
- Stepped play: section 4.

## 4. The marked moments and the steps

kit/14, section 5: "each step shows the most important moment inside it, and a closure always gets a whole step of its own. Stepping by taking whatever falls on the step's first instant is a fault".

### The marks

`marks` is a list of `[kind, first frame, last frame, best frame]`, sorted by first frame. Frames are inclusive.

| Kind | What it marks | Rank |
| --- | --- | --- |
| `closed` | A lip closure: a sound of `faces.checks.lipsClosedOn` (M, B, P). On every frame from first to last the mouth of the curves is closed | 4 |
| `teeth` | A lip-to-teeth sound of `faces.checks.lipToTeethOn` (F, V). On every frame from first to last the lower lip is at the teeth | 3 |
| `open` | The widest moment of a vowel, or the peak of a laugh pulse | 2 |
| `rest` | A pause, or the end of the line: the mouth rests | 1 |

- A `closed` span is never shorter than one step (`hz / stepHz` frames). The bake holds a closure that long, so a step can show it whole.
- `best` is the frame the bake would show if it could show only one.

### The steps

The face changes `faces.stepHz` times a second. One step is `per = hz / stepHz` frames (4 at 60 and 15). The bake fails if that is not a whole number.

The game's step grid is the game's own; a line may start anywhere on it. Call `phase` the number of frames from the last grid line to the line's frame 0: `0` to `per - 1`. Step `s` (from 0) then covers frames `s * per - phase` to `s * per - phase + per - 1`, cut to `0 .. frames - 1`. There are `ceil((frames + phase) / per)` steps.

`steps.picks` holds one string for each phase, `picks[phase]`. Character `s` of it is a digit `d`: step `s` shows frame `clamp(s * per - phase + d, 0, frames - 1)`, the WHOLE face from that one frame, every curve alike. The player needs no rule of its own: it reads the digit.

`steps.hz` is the step rate the picks were made for. If it is not `faces.stepHz`, the files are stale: run `npm run faces` again. The player says so in the console and uses the rule below itself.

The rule the bake used (so the player's builder can test against it; every file is test data: a player that works the rule out itself must get the same digits):

1. Every `closed` mark, in order of time, takes the first step that holds one of its frames and is not yet taken by another `closed` mark. The step shows the mark's frame nearest to `best` inside the step.
2. Then every `teeth` mark, in order, the same way, among the steps still free. Then `open`, then `rest`.
3. A step that no mark took shows its middle frame: digit `floor(per / 2)`, cut to the file. (The kit is silent on a free step; this is the bake's own rule and the player follows it.)
4. The last step always shows the last frame (the resting mouth). Rule 4 wins over rule 1, and the two never meet: the bake keeps every `closed` mark a whole step clear of the last frame (`last frame of the mark <= frames - 1 - per`), and the last step starts at frame `frames - per` or later for every phase, so the last step never holds a frame of a closure. The same at the start: every `closed` mark begins at frame `per` or later (`first >= per`), because a line that starts part way through a step never shows its part-step 0 (asked for by the player's builder, Dec 2, 2026, 4:52 AM MT). A row where that cannot be done stops the bake.

What the bake checks before it writes a file, for every phase: every `closed` mark has a step of its own whose shown frame lies inside the mark (section 9 of kit/14: "After stepping, every closure still has its step"). A file that fails is not written; the bake stops with the row's id. The same check is a test (`tests/pipeline-faces.test.ts`) and part of `npm run faces -- check`.

## 5. A line that is cut off

kit/14, section 5: "A line that is cut off in the game stops on a closed or resting mouth within one step, never frozen open."

- The last frame of every file is a resting mouth: every `viseme_*`, `jaw*`, `mouth*` and `tongueOut` curve of the file is at its rest value there, the man's own shape is at its hold, and the mood of the last span is still on.
- To cut a line: at the next step, show the last frame of the file (`frames - 1`), and from there ease to the live layer as at the normal end of a line. That is one step at most.
- A wordless sound that is cut off does the same.

## 6. Head and brow accents

`accents` is a list of `[kind, frame, amount, rise, fall]`, sorted by frame. `frame` is the peak. `rise` and `fall` are frames before and after the peak. The shape of the bump is the player's (a quick change and a small settle, as the men move). They are stepped with the body, at `clock.puppetStepHz`.

| Kind | Amount | Who applies it |
| --- | --- | --- |
| `nod` | Degrees the head dips (chin down) | The player, added to where the live layer aims the head |
| `lift` | Degrees the chin lifts | The player, the same way |
| `beat` | 0 to 1: one pulse of a laugh in the shoulders and chest; 1 is the biggest pulse of this row | The body, if it wants it |
| `brow` | 0 to 1: a brow accent. It is ALREADY in the brow curves. Listed so the live layer can time a look or a blink off it | Nobody: for knowing only |

A file with no accent has `"accents": []`.

## 7. The mood

`mood` is a list of `[first frame, name, strength]`, sorted by frame; the first starts at frame 0. Each holds until the next. `name` is a key of `pipeline/faces/moods.json` (the table of moods, each a mix of shapes built from the four sheet faces and the 52). `strength` is 0 to 1.

- The mood is ALREADY in the curves. The list is for the live layer: it may carry the last mood on between lines, and the viewer shows it.
- The mood of every row is committed data: `pipeline/faces/row_moods.json`, made once from the row's `how` and `to`, read through by the bake, never guessed at run time.

## 8. Silent, and the timing

- `silent: true` marks a row made with no voice file. Nothing else differs: same fields, same marks, same steps.
- `timing.from` and `timing.checked` say which timing the mouth stands on. A voiced file whose row did not pass the sound's check says `"from": "service", "checked": false`; a score made on such a file is not final (addendum 009, section 4). MEASURED on main at 1a000cd, Dec 2, 2026, 5:17 AM MT: 69 voiced lines stand on checked timing, 3 on the service's (A5.07, C6.21, D1.13), 4 are wordless sounds.
- The index repeats `silent` and `checked` for every row, so a gate can count them without opening 657 files.

## 9. Size

- MEASURED on the bake of Dec 2, 2026, 5:17 AM MT (`npm run faces -- --all`, 2 seconds on 4 cores; `pipeline/faces/records/bake.json` holds the bytes of every row): 657 files, 2,772,287 bytes in all (2.77 MB), 4,220 bytes a row on average, the largest `E2.04.json` at 19,599 bytes; `index.json` 53,499 bytes. 76 rows voiced, 581 silent. Before the host's compression.
- Against `budgets.site` (400 MB in all, 10 MB the largest file, 25 MB the first load): the files are 0.7% of the site's total; the largest is 0.2% of the largest-file cap. The rows are fetched one at a time and are not part of the first load; only `index.json` is.

## 10. What the player's builder can test against

- Every file under `public/faces/` after the first bake is pushed (branch `agent/pipeline-faces`, then `main` when the lead merges).
- `tests/pipeline-faces.test.ts` reads the same files with a small decoder written from this page alone (`decodeCurve`, `shownFrame`), so the page and the files cannot drift apart unseen.
- Three files worth opening first: `D1.79.json` (voiced, three closures and two lip-to-teeth sounds), `D1.14.json` (voiced, a laugh before the words), and any row with `"silent": true`.
