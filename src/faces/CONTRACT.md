# The contract of `src/faces/`

Written by `face_player_builder`, Dec 2, 2026 MT. The types are in `src/faces/types.ts`; this file says what they mean. If the two disagree, the types win and this file is the fault. The law of this folder is `kit/14-FACES.md`; the engine's rules are `src/core/CONTRACT.md`.

One rule over all of it: **a face is a function of the world, the tick and the committed files, and of nothing else.** Every function here is plain: the same arguments give the same answer, in any order, on any machine. A frame can be drawn alone. Nothing here reads a wall clock, `Math.random`, storage or the network (the two loaders fetch the site's own files, once, in `build`). Nothing here reads a letter time or a word time: the player plays the performance file and the tick (`kit/addenda/009`, section 4).

Labels: MEASURED (run here and read), STATED (a page or a person says so), UNKNOWN.

## 1. What this folder gives

| Function | File | Runs in | What it does |
| --- | --- | --- | --- |
| `faceAt(input)` | `face.ts` | Node and browser | The whole face of one man at one tick: every shape's value, the two eye turns, the numbers for head, shoulders and chest. Plain data out |
| `blinkFace(input)` | `face.ts` | Node and browser | The rest face with the player's own blink fully on. For the lid check on the head |
| `lineAt(performance, frame)` | `line.ts` | Node and browser | A line's values at one frame of its file |
| `pickSteps`, `shownFrame`, `phaseOf`, `digitsOf`, `framesOfDigits`, `stepCount`, `stepSpan` | `step.ts` | Node and browser | The stepping of section 5: which frame each step shows, from the file's digits or from the rule |
| `readPerformance(json, note?)` | `performance.ts` | Node and browser | Checks one performance file and gives it as typed data, or null with a note when it is not format 1 |
| `valuesAt`, `curveAt`, `closedAt`, `moodAt`, `lookMarkedAt` | `performance.ts` | Node and browser | Reads of a `Performance` at a frame: all values, one curve, the closure, the mood, whether a look is marked |
| `liveOf(config)`, `LIVE_KEYS`, `HEAD_NUMBERS_STATED`, `manSeed`, `blinkStarts`, `blinkAt`, `lookBlinkStart`, `dartAt`, `lookAtTick`, `lookFromNow`, `turnTo`, `eyeShapes`, `listenAt`, `breathAt`, `accentAt` | `live.ts` | Node and browser | The live layer in parts (section 7), each a plain function of the seed and the tick |
| `MEN`, `PARTS`, `ownShapes`, `isMouthShape`, `isEyeLook`, `emptyShapes` | `names.ts` | Node and browser | The names this folder depends on: the men, the head's parts, which shapes are the mouth's |
| `restOf(man, config)` | `rest.ts` | Node and browser | The man's face between lines. Sal: `presets.neutral` of `pipeline/blender/sal/sal.json`. Vince, Donnie: all 0 until their sheets exist (STATED) |
| `readGlb(bytes)`, `posed(primitive, shapes)`, `eyeShowing(skin, indices, eye)` | `glb.ts` | Node and browser | Reads a head file with no three.js, by names: parts, points, shapes. For tests and measures |
| `loadHead({ man, tier, url })`, `headOf(man, set, root)` | `head.ts` | browser | Loads a man's head (`<url>.film.glb` or `<url>.rough.glb` by the tier), finds every shape by name and every part by name |
| `applyFace(head, face)` | `head.ts` | browser | Sets the head's shapes and turns its eyeballs from a `Face`. Changes nothing else |
| `loadPerformances({ url, ids })`, `loadPerformance(url, id)`, `loadFaceIndex(url)` | `store.ts` | browser | Fetches the performance files a scene asks for and keeps them by row id; a row with no file gives null |
| `bodyOf`, `mountHead`, `applyBody`, `moveOwnThing` | `body.ts` | Node and browser (three.js, no drawing) | The head on a man's built body: the neck and head bones, the mount, the cigar in a hand (section 11) |
| `shapesView(face)`, `gazeView(face, seat)` | `views.ts` | Node and browser | The data of the two diagnostic views (section 9) |
| `mountFaceViewer(options)` | `viewer.ts` | browser | The inside of `?mode=face` (section 9) |

`index.ts` gives out everything that runs in Node. `glb.ts`, `head.ts`, `store.ts`, `views.ts` and `viewer.ts` are imported by their own paths. `viewer.html` and `viewer.page.ts` are a bench page of this folder for the dev server; the game's page does not use them.

## 2. What `faceAt` reads, and what it never reads

```ts
faceAt({
  man,                      // "Sal" | "Vince" | "Donnie"
  world,                    // read only
  tick,                     // frameInfo.tick
  config,                   // ctx.config
  performance,              // the performance of world.men[man].lineId, or null
  seat,                     // from the man's scene: where his eyes are and which way his trunk faces (below)
  body,                     // from the man's scene, optional: the face numbers of a body action (a puff, a grin of an action) and `thingOut`, 0 to 1: how far his own thing is out of his mouth
  stepped,                  // true: steps of faces.stepHz. false: smooth. Left out: true
  lastPerformance,          // optional: the performance of the line he said last: the ease out of a cut or ended line, the breath after a laugh
  head,                     // optional: the head's own numbers (head.numbers of loadHead). Left out: HEAD_NUMBERS_STATED
}): Face
```

Read from the world:

- `world.seed`, and `tick` as given.
- `world.men[man]`: `lookAt`, `lookPoint`, `lookFromPoint`, `lookSince`, `lineId`, `lineSince`, `lineUntil`, `temper`, `tells`.
- `world.men[man]`, when the engine writes them: `lookFromEyes` and `lookFromShoulders` (`Vec3 | null`, null or left out on a slice of the old kind). With them `lookFromPoint` is where his HEAD aimed when the look began, and these two are where his eyes and his shoulders aimed. The engine gets the three from `lookFromNow(world, man, tick, config)` at the tick a new look begins, before it writes the new look (below, section 7).
- `world.men[other]`: `lookSince`, `lookPoint`, `lookFromPoint` (so that two men never blink in step), nothing else.
- `world.talk.speaking`: who is talking now and since when (listening).

Read from the config: `faces.shapes`, `faces.stepHz`, `faces.bakeHz`, `faces.checks.maxShapeValue`, `faces.live`, `clock.tickHz`, `talk.lookWithinSeconds`, `shop.tempers.steps`.

Never read: the wall clock, `Math.random`, storage, the network, `world.sound` (the engine's contract, E: no system reads the sound log to decide anything), letter or word times, anything of another man's face.

The seed: every chance of the live layer comes from the stream `faces.<man>` of `createRandom(world.seed)`, taken fresh, and from `valueAt` on a number drawn from that stream. It is never the engine's own `ctx.random` stream object, because that one carries on where it was and a frame drawn alone would get other numbers. Adding a call here shifts no other system.

Caches: `live.ts` keeps the list of a man's blink and dart instants for a seed, so it need not count from tick 0 each frame. The list is made again from the seed alone and holds nothing else.

## 3. What `faceAt` gives back

```ts
interface Face {
  man: ManName;
  tick: number;
  step: number;                         // the face step the tick lies in (faceStep of src/core/tick.ts)
  shapes: Record<string, number>;       // every name of shapeNames(config, man), 0 up to faces.checks.maxShapeValue
  eyes: { left: Turn; right: Turn };    // radians in the head's own space: yaw to his left is positive, pitch down is positive
  head: { yaw: number; pitch: number; roll: number };   // radians from the trunk's own facing: what the scene turns the head by
  shoulders: { yaw: number };           // radians: the share of a big look that the shoulders take, last
  breath: { chest: number; depth: number; beat: number };   // chest -1 (out) to 1 (in); depth 1 is plain, more after a laugh; beat 0 to 1, a pulse of a laugh now
  blink: number;                        // 0 open to 1 shut, both lids
  gaze: { point: Vec3; held: boolean; away: boolean };   // room space: where the eyes aim this tick
  line: { id: string | null; state: "none" | "playing" | "no-file" | "over" | "cut"; frame: number; closed: boolean; silent: boolean; mood: string | null };   // frame: the frame of the file on the face, or -1
  layers: { mouth: "line" | "live"; lids: "live" | "line-look"; ease: number };   // who has the mouth and the lids; ease 1 to 0 on the way out of a line
}
```

The scene keeps the chest and the shoulders: this folder gives the numbers. It turns two bones only, `neck` and `head`, and only when the scene calls `applyBody` (section 11). The eyes lead, the head follows, the shoulders last, in ticks counted from `lookSince`; the times are in `faces.live` of the config, starting numbers.

## 4. How a man's scene calls it

In `build` (browser):

```ts
import { loadHead, applyFace } from "../../faces/head";
import { loadPerformances } from "../../faces/store";
const head = await loadHead({ man: "Sal", tier: stage.tier, url: `${base}assets/men/sal-head` });   // adds ".film.glb" or ".rough.glb"
neck.add(head.root);                                 // a stand-in body: the scene places and sizes head.root. A built body: mountHead(body, head), section 11
const lines = await loadPerformances({ url: `${base}faces`, ids });   // ids: the rows this night or take may say
```

The shipped head files live at `public/assets/men/<man>-head.film.glb` and `public/assets/men/<man>-head.rough.glb` (sal, vince, donnie), written by the head's one command at the Look lock and not before (kit/14, section 3; ruling B91, the lead, Dec 2, 6:50 AM MT, which withdraws the answer of 5:13 AM, `public/models/sal/`). The path above is the viewer's default (`shippedHeadUrl` in `viewer.ts`) and stays one argument, `headUrl`. `public/models/test/` holds the Phase 0 test heads and is no man's head.

In `draw(world, frame)`:

```ts
import { faceAt } from "../../faces";
const face = faceAt({ man: "Sal", world, tick: frame.tick, config: ctx.config,
  performance: lines.get(world.men.Sal.lineId), lastPerformance: lines.get(lastLineId),
  seat: seatOf(pose), body: { puff: pose.puff }, head: head.numbers });
applyFace(head, face);                               // shapes and eyeballs
// then, with a built body: applyBody(body, face) turns `neck` and `head` on top of the action (section 11);
// the scene turns its shoulders by face.shoulders and its chest by face.breath
```

`lines.get(id)` gives the `Performance`, or null for a row with no file and for a null id. `lastPerformance` is the file of the line he said last: with it a cut or ended line shows its last frame and eases out; without it the mouth goes to rest at once (both stop within one step). `lastLineId` is the scene's to keep (request 6).

`seat` is `{ eyes: Vec3, forward: Vec3, up: Vec3 }` in room space: the point between his eyes, the way his trunk faces and its up, at this tick, before any look is added. The scene knows them; this folder does not guess a body.

`step` and `init` of the scene need nothing from this folder. The scene's own system keeps writing `world.men.<man>`.

## 5. A line

The file of a row is `public/faces/<row id>.json`, as `pipeline/faces/FORMAT.md` (format `v: 1`) has it. `readPerformance(json)` turns it into a `Performance`; it refuses another `v` with a console note and the row then plays as a row with no file.

- The line that plays is `world.men[man].lineId`. Its frame 0 is the tick `lineSince`. The frame of the line at a tick is `(tick - lineSince) * hz / clock.tickHz`.
- Smooth: every curve is read at that frame, as a straight blend of the two frames around it.
- Stepped: the face changes only on a face step. The steps sit on the night's own tick grid (`faceStep` of `src/core/tick.ts`), not on the line's start, so that every change lands on a whole drawn frame (`clock.note`). A line may begin part way through a step: `phase` is the count of frames from the last grid line to the line's frame 0, 0 to 3. Inside a step everything the face shows is read at the step's first tick, so nothing changes between grid lines; a blink is the one thing looked for over the whole step (the most shut tick wins), so a blink is never stepped over. A stepped line is first on the face at the first grid line at or after `lineSince`: the part-step before it is never shown (request 7, last point).
- Which frame a step shows is the file's to say: `steps.picks[phase]`, one digit a step, and the WHOLE face comes from that one frame, every curve alike. The player reads the digit. It never takes the step's first instant as a rule.
- The player also holds the same rule in code (`pickSteps` in `step.ts`): closures first, each a step of its own, then lip-to-teeth, then the widest moment, then a rest; a free step shows its middle; the last step shows the last frame. It is used when the file's `steps.hz` is not `faces.stepHz` (with a console note that the files are stale), and the tests hold it against the digits of every file there is, both ways.
- Cut off: when `lineId` is null, the next step shows the LAST frame of the file (a resting mouth, FORMAT section 5), holds it until `lineUntil` if that is still ahead, and from there the face eases to the live layer over `faces.live.lineEaseSeconds`. That is one step at most to a resting mouth, never frozen open. MEASURED in `src/scenes/sal/puppet/system.ts`: the scene clears `lineId` on its next puppet step after a cut and leaves `lineSince` and `lineUntil` as they were. To ease out, the scene hands the line's performance as `lastPerformance`; with none in hand the mouth is the resting mouth at once. `face.line.state` is `"cut"` or `"over"` while the last frame shows.
- Over: past the file's last frame the same thing happens: the last frame, then the ease.
- A row with no performance file, or with a file this player cannot read: nothing is made up at run time. The live layer plays in full (eyes, lids, blinks, the look, the temper, the tell), the mouth rests (with the man's own shape at its hold: Sal's clench), and `face.line.state` is `"no-file"` so that the view `shapes`, the viewer and the gate can count such rows. The silent mouth made from the letters is a file the pipeline makes (`silent: true`); it plays like any other.
- Nothing in this folder reads a letter time or a word time. `words` of the file is passed through for a caption and for the viewer, and is not used to move anything.

## 6. Adding up

The file's values are final and absolute (FORMAT section 3): mouth, jaw, laugh, accents, mood and the man's own shape are already added and kept in range by the bake. So, for every shape:

The man's own shape through a laugh (the lead's ruling of 4:50 PM MT and the manager's word M89, Dec 2, 2026): the bake holds Sal's `sal_cigarClench` at 1 from the row's first frame to its last, at a laugh's pulse too. The head's sheet face "open laugh" in `pipeline/blender/sal/sal.json` carries `sal_cigarClench` 0.7 (MEASURED on main 7c7f3f10), and the bake does NOT take that number (`pipeline/faces/lib/perform.mjs`, step 5, `RULES` 3; held by `tests/pipeline-faces.clench.test.ts`). Why: while the bake took the sheet's number at a pulse, the cigar stood deeper under the skin at the pulses of D1.14 (MEASURED on main's head, sha256 2a7f5f47...: deepest 6.13 mm against 4.52 mm at 1; 17 of the cigar's 260 points under the skin against 14, at the pulse 0.533 s). So the 0.7 in the head's file and the 1 in the baked files are both as ruled. Do not mend the bake back to the sheet's number, and do not change the sheet's number to match the bake: it is the head's sheet number (ruled).

1. A shape the file lists takes the file's value at the shown frame. A shape the file does not list is the live layer's.
2. Mouth and jaw shapes (`viseme_*`, `jaw*`, `mouth*`, `tongueOut`, `cheekPuff`, the man's own shape): while a line plays the live layer adds nothing to them. A spoken line owns the mouth.
3. Eyes: `eyeLook*` are always the live layer's (the bake never writes them). `eyeBlink*`: the larger of the file and the live lids, so a blink always goes through. At a blink a wide-eyed shape is scaled down by the blink. On a frame inside a span of `looks` the file's `eyeBlink*`, `eyeSquint*` and `eyeWide*` win over the live lids (`layers.lids` is `"line-look"`); a blink of the live layer still closes the lids over them.
4. Brows, cheeks, nose, squint: the file's value, and on top what only the night knows and the bake cannot: the temper step and the tell (`kit/14`, section 6). The mood is not added again.
5. Kept inside what the face can do. On a frame inside a `closed` mark, every shape that parts the lips is held to the file's own value, whatever the scene's `body` numbers say: nothing added may open a closure. Pairs of one muscle that pull against each other (in and out, up and down of an eye) are netted. Then every value is cut to 0 up to `faces.checks.maxShapeValue`.
6. Accents (FORMAT section 6): `nod` and `lift` are added to the head's pitch, with a quick change and a small settle; `beat` deepens the breath; `brow` is only known, not added.

## 7. The live layer

Every man, every tick, with or without a line. Every number is from `faces.live` of the config: `liveOf(config)` in `live.ts` reads them and holds none itself. A config that lacks one is refused at the first face with the key's name.

- Blinks: gaps drawn evenly from inside `faces.live.blinkEverySeconds`, a blink lasts `faces.live.blinkSeconds`. Never in step with another man: a blink that would begin within one blink's length of an earlier-named man's blink is moved later by that length (order Sal, Vince, Donnie; the gap range is narrowed by the same length so a moved blink stays inside the range). One more blink at a big change of look. In stepped play the lids are shut for every step that holds an instant of full closure.
- Darts: every `faces.live.eyeDartEverySeconds`, a small turn of the eyes only.
- The look: toward `lookPoint`, from `lookFromPoint`, since `lookSince`. The eyes go at once, as far as an eye turns; the head takes what is left after a short wait; the shoulders take a share of a big turn, last. The lids follow the eye up and down. A look at the player that has been held long is broken by a glance away of the eyes, then comes back ("Nobody stares at the player all night"). Who he looks at is the scene's to decide (`lookAt`).
- A LOOK THAT BEGINS INSIDE THE LOOK BEFORE. The eyes take `eyeSeconds`, the head `headDelaySeconds` + `headSeconds`, the shoulders `shoulderDelaySeconds` + `shoulderSeconds`. A face keeps no memory, so where each part was when a new look began must be on the slice. `lookFromNow(world, man, tick, config)` gives `{ eyes, head, shoulders }`: the point of the room each part aims at, on the straight line from its own from-point to `lookPoint`, as far along as its seconds have brought it. The engine writes them as the new look's `lookFromEyes`, `lookFromPoint` and `lookFromShoulders`. It writes them WHOLE, as `lookFromNow` gives them, not rounded (`lookFromNow` uses only plus, minus and times, so its numbers are the same on every machine). A from-point rounded to a tenth of a millimetre moves the part by up to 0.087 mm in the tick the look begins, on top of the look's own step: MEASURED Dec 2, 2026, on `agent/scene-sal` 8dfbd86d, seed 1987, Sal, tick 53292, the head's aim point 3.74459 mm in one tick where its seconds allow 3.73696 mm (the look's own step 3.69821 mm, the rounding 0.04854 mm); with the three points written whole the night test passes on seeds 2, 1987 and 3. The rule's own test: `tests/faces.look.whole.test.ts`. Then `lookAtTick` turns each part to its own point (`turnTo`), and no tick turns a part further than its seconds allow. On a slice with one from-point (the two fields null or left out) the three parts all start from `lookFromPoint`, as before: if that point was written from anything but the drawn head, a look begun inside the look before throws the head in one tick (MEASURED Dec 2, 2026, whole nights of seeds 2, 1987 and 3: up to 0.86 rad in a tick with the stand-in's point; 0.061 rad with the three points; the test `tests/faces.look.night.test.ts`).
- THE ENGINE'S FOURTH FROM-POINT IS NOT THE FACES'. The engine also writes `world.men[man].lookFromStand` (`Vec3 | null`; `src/core/world.ts`, the engine's commit 153d2aa8; `src/core/CONTRACT.md`, section L) for the stand-in's own head (`puppet/pose.ts`). The faces never read it: `faceAt` and `live.ts` read `lookFromPoint`, `lookFromEyes` and `lookFromShoulders` and no other from-point, so no face changes with it.
- Listening: while another man talks and this one does not, one small seeded answer for that line: a smirk, a brow, a narrowed eye, a small shake or nod (as head numbers).
- Breathing: `faces.live.breathsPerMinute`, each man's own phase, deeper for a few breaths after a laugh the file marks.
- The tell (`world.men[man].tells`): `sal_puffs_faster` shortens the time between the face's puff beats; `vince_toothpick_stops` holds the toothpick still; `donnie_grins` is a grin that stays; `donnie_goes_quiet` takes his smile and his brow accents down.
- The temper (`world.men[man].temper`, 0 up to `shop.tempers.steps`): a share of each man's scowl mix between lines.

### The 37 live numbers that came from this folder

Until Dec 2, 2026 they stood in `LIVE` in `live.ts`. They are now in `faces.live` of `config/showcase.json` under the same names (Decision B76; main 81120be), and `LIVE` is gone. The table below is the list as it was moved; the config is the one place a value is read from, and its `faces.live.notes` holds each unit and reason. All are starting numbers: STATED by this folder's first builder, none judged by a reviewer.

MEASURED Dec 2, 2026, 6:42 AM MT (`tests/faces.config.test.ts`): a broad run of the player (3 men, 2 seeds, stepped and smooth, 32,400 faces, 61,807,703 bytes of JSON) gives the same bytes before the move (main fc1750a) and after it, sha256 1543c946a9efbe2a...; the config of that hour equals the old table value for value (41 keys, 0 differ); changing any one of the 37 in the config changes a face (37 of 37).

| Key | Value | Unit | Reason |
| --- | --- | --- | --- |
| `faces.live.blinkCloseShare` | 1/3 | share of a blink | The lids close faster than they open; the rest of the blink opens |
| `faces.live.blinkShutTicks` | 2 | ticks | The lids stay fully shut this long, so one face step always holds a full closure |
| `faces.live.bigLookDegrees` | 35 | degrees | A look that turns further than this brings a blink with it (kit/14, section 6: "one more at a big change of look") |
| `faces.live.lookBlinkDelaySeconds` | 0.05 | seconds | The blink of a big look starts just after the eyes leave |
| `faces.live.eyeSeconds` | 0.13 | seconds | How long the eyes take to a new look: they lead |
| `faces.live.headDelaySeconds` | 0.1 | seconds | The head starts after the eyes |
| `faces.live.headSeconds` | 0.5 | seconds | How long the head takes |
| `faces.live.shoulderDelaySeconds` | 0.25 | seconds | The shoulders start last |
| `faces.live.shoulderSeconds` | 0.9 | seconds | How long the shoulders take |
| `faces.live.headShare` | 0.6 | share | The share of a look the head takes; the eyes keep the rest |
| `faces.live.eyeComfortDegrees` | yaw 22, up 14, down 18 | degrees | The most the eyes keep of a look once the head has come round |
| `faces.live.headMaxDegrees` | yaw 60, up 20, down 28 | degrees | The most the head turns from the trunk |
| `faces.live.shoulderFromDegrees` | 30 | degrees | Past this yaw the shoulders join in |
| `faces.live.shoulderShare` | 0.35 | share | The share of the rest of the turn the shoulders take |
| `faces.live.shoulderMaxDegrees` | 20 | degrees | The most the shoulders turn |
| `faces.live.eyeUse` | 0.9 | share of an `eyeLook*` shape | The most of an eye shape a look may use, so the iris stays inside the lids |
| `faces.live.dartDegrees` | yaw 4, pitch 2.5 | degrees | The size of a small dart of the eyes; every second dart comes back |
| `faces.live.glanceHoldSeconds` | 3.5 to 7 | seconds | How long he holds the player's eye before he looks off (kit/14: "Nobody stares at the player all night") |
| `faces.live.glanceAwaySeconds` | 0.4 to 1 | seconds | How long he looks off |
| `faces.live.glanceDegrees` | yaw 11, pitch 5 | degrees | How far off he looks |
| `faces.live.listenDelaySeconds` | 0.4 to 1.5 | seconds | When a listener answers a line of another man |
| `faces.live.listenRiseSeconds` | 0.3 | seconds | The answer comes on |
| `faces.live.listenHoldSeconds` | 1.0 | seconds | The answer stays |
| `faces.live.listenFallSeconds` | 0.5 | seconds | The answer goes |
| `faces.live.listenShakeDegrees` | 4 | degrees | The small shake or nod of a listener |
| `faces.live.laughBreath` | 0.6 | added to depth 1 | How much deeper he breathes after a laugh |
| `faces.live.laughBreathSeconds` | 4 | seconds | For how long |
| `faces.live.lineEaseSeconds` | 0.2 | seconds | The way from the last frame of a line to the face between lines |
| `faces.live.accentSettle` | 0.15 | share of the nod | The small settle after a nod or lift |
| `faces.live.listenMixes` | 5 mixes (none; smirk; brow; narrowed eye; frown), largest value 0.3 | shape values | The small faces of a man who listens, one picked by seed for each line |
| `faces.live.temperMix` | brows down 0.6, squint 0.3, sneer 0.25, frown 0.3, press 0.25 | shape values at the top temper step | The scowl between lines; a lower step shows its share |
| `faces.live.tellMixes` | one mix a tell of `game.men`, largest value 0.35 | shape values | What each tell puts in the face |
| `faces.live.stillTells` | `vince_toothpick_stops`, `donnie_goes_quiet` | names | Tells under which the eyes stop darting |
| `faces.live.puffMix`, `smileMix`, `browUpMix`, `browDownMix` | largest value 0.7 | shape values at a body number of 1 | What the scene's `body` numbers put in the face |
| `faces.live.smileTakesAway` (ASKED of the lead Dec 2, 2026; not a required key: a config without it takes nothing away) | 1, 1, 1 asked | the share of a rest-face shape that `body.smile` 1 takes away (`mouthFrownLeft`, `mouthFrownRight`, `mouthShrugLower`) | A body smile takes the rest face's frown and shrug away as it comes in, straight with the smile; nothing else of the rest face moves; a spoken line still owns the mouth (`restUnderSmile`, `tests/faces.smile.test.ts`) |

Two more are not live numbers but the head's own, held as `HEAD_NUMBERS_STATED` until the head file carries them (requests 1 and 2): `eyeTurnDegrees` in 30, out 32, up 22, down 26; `blinkShutAt` 1 and 1.

The own thing (Sal's cigar): when its node carries `extras.rideM` (one [x, y, z] in metres a shape name, STATED by the head's builder as planned, not in the file on Dec 2, 5:00 AM MT), `applyFace` puts it at its rest place plus the sum of value times move (`rideOf` in `names.ts`). With none it keeps its place.

## 8. What the head file must carry, and what it carries today

Read from the head as built by `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` at `origin/agent/blender-look` 2aa71f1 on Dec 2, 2026, 5:39 AM MT (MEASURED with `readGlb` and `tests/faces.head.test.ts`). The player depends on the names below and on nothing else of the file.

| Needed | Today | State |
| --- | --- | --- |
| One node named `head` with one mesh; its shape names in the mesh's `extras.targetNames` | `head`, one piece; film 68 names and 17,777 points; rough 53 names and 7,900 points | there |
| Two nodes `eyeball_L`, `eyeball_R`, children of `head`, each placed at its eye's centre, looking down the head's +z | there; centres (0.0394, -0.0002, -0.0082) and mirrored, metres; the ball is 21.9 mm in radius | there |
| A node for the man's own thing (`cigar`; later `toothpick`) | `cigar`, child of `head` | there |
| Upper teeth, lower teeth, tongue | inside the one mesh `head`, moved by the shapes; told apart by the point attribute `_PART` (0 skin, 1 teeth_upper, 2 teeth_lower, 3 tongue, 4 gums, 5 mouth_interior; the names in `extras.partNumbers` of `head`), on every point of both heads | there |
| Lids | part of `head`, moved by `eyeBlink*`, `eyeSquint*`, `eyeWide*`, `eyeLook*` | there |
| How far an eyeball turns at `eyeLook*` = 1 | `extras.eyeTurnDegrees` of `head`: in 30, out 32, up 22, down 26, on both heads. Read by `headNumbersOf` | there |
| The value of `eyeBlink*` at which the lids meet | `extras.blinkShutAt` of `head`: left 1, right 1, on both heads. Read by `headNumbersOf`. At that value 0 of 240 front points of either eyeball show, on both heads | there |
| How the own thing rides the lip (the cigar follows the mean move of a ring of lip points in the head's stills) | `extras.ridesOn` "head" and `extras.rideM` of `cigar`: 47 shapes (film), 34 (rough), metres. Read by `rideMOf`. At `jawOpen` 1 the cigar ends 3.8 mm (film) and 6.2 mm (rough) from the skin that was beside it | there |
| On the rough head: the eight `eyeLook*` shapes | all eight, and both `eyeBlink*` | there |

The two heads after that one, built and read on Dec 2, 2026, between 6:38 and 7:00 AM MT (MEASURED; the whole table is `HANDOVER.md`, section 3): `origin/agent/blender-look` ad65ac4 and f18dc06 carry every name of the table above; `tests/faces.head.test.ts` passes 8 of 8 on both, nothing loosened; in a blink 0 of 240 front points of either eyeball show on film and rough. On f18dc06: film 68 names and 17,777 points, the cigar rides 49 shapes and ends 2.2 mm from the skin beside it at `jawOpen` 1; rough 7,897 points, 35 shapes, 1.8 mm. The cigar's node stands (21.2, -66.1, 46.3) mm from the head's origin with no turn. The player reads all of it by name with no change. The bake's own check of the jaw fails on both of those heads (29 of 30 lines; the lead ruled the check stays): that is the head's to mend, not this folder's.

The two heads after those, built and read the same morning (7:20 and 7:30 AM MT, MEASURED): 2490b8d and 1db259f. Both carry every name of the table; the head test passes 8 of 8 on both; the bake's check has no FAIL on either (the jaw 30 of 30). On 1db259f the cigar's node stands (24.0, -63.8, 44.2) mm from the head's origin, its middle line on the line where the lips meet (STATED by the head's builder). On that film head, at `jawOpen` 1, the file's ride moves the cigar 11.2 mm down while the 24 skin points nearest it move 20.8 mm down: they end 10.5 mm apart (2490b8d: 2.3 mm; the rough head of 1db259f: 1.7 mm). The head test's rule is "less than half of the skin's move" and still holds; the number is named to the lead as worse.

A shape named in a `Face` that the loaded head does not carry is left out and listed in `head.missing`; nothing fails at run time. The gate's check "every file's shapes exist on its man's head" is for the film head.

## 9. The viewer and the two views

```ts
import { mountFaceViewer } from "./faces/viewer";
const viewer = mountFaceViewer({ container, renderer?, config, man, lineId, stepped, url });
```

- `container`: the element the viewer fills. `renderer`: the engine's, if it has one; left out, the viewer makes its own on a canvas inside the container and draws on its own loop. With the engine's renderer the engine calls `viewer.draw()` once a drawn frame and keeps the size of its canvas itself.
- `url`: the base of the site, ending in `/`. Files read: `<url>faces/index.json`, `<url>faces/<row>.json`, `<url>audio/manifest.json` and the row's sound, `<url>assets/men/<man>-head.film.glb` (the rough tier: `.rough.glb`).
- Four more, all optional: `headUrl(man)` (where a head file is, without `.film.glb`), `facesUrl` (the folder of the files), `seed` (the night's seed of the live layer; left out, 1), `tier` (`"rough"` shows the rough head file; left out, the film one).
- It gives back `{ ready, setMan, setLine, setStepped, setShape, at, play, stop, face, draw, dispose }`.
- What it shows: the head of the man; any row by its id (a list from the index); stepped or smooth; every shape of the man on a slider, where moving a slider holds that shape by hand until "let go"; a scrub over the row's length; the row's state in words (playing, cut, no file; silent; which timing; the mood; LIPS CLOSED on a closure frame; who has the mouth and the lids; which shapes the loaded head lacks; whether the eye numbers come from the head file; how far the man's own thing has ridden from its place).
- The sound is started by the page: the Play button (a press) starts the row's sound file and the row together, and the row then follows the sound's own clock. A silent row plays on the page's clock. The viewer makes no sound of its own and reads no letter or word time.
- The viewer turns the head root by `face.head` and `face.shoulders`, so nods and looks show; in the game the man's scene does that.

For the diagnostic views of `kit/04-LOOK.md`, section 9: `shapesView(face)` gives rows of name and value, largest first; `gazeView(face, seat)` gives the two lines to draw (eyes and head), room space. Drawing them over the picture is the engine's.

MEASURED Dec 2, 2026, about 4:57 AM MT, on the bench page in the build's own software browser (`tools/lib/browser.mjs`): the film head loads; 68 shapes found by name; a test row held on its closure shows `viseme_PP` 1 and `jawOpen` 0, held on its widest moment `jawOpen` 0.59; 31 pictures a second at 1568 by 900. UNKNOWN: the sound, which a headless browser does not play; the picture with the engine's renderer.

## 10. Requests to other owners

State on Dec 2, 2026, 5:41 AM MT. Requests go through the lead; he keeps `kit/REQUESTS.md`.

1. Head builder: write into the head file how far each eyeball turns at `eyeLook*` = 1 (four numbers, degrees), as `extras` on the node `head` (`eyeTurnDegrees: { in, out, up, down }`). Why: the eyeballs are turned by code, and the lids' shapes must agree with them. BUILT at blender-look 8a77c1c and read here (MEASURED: found on both heads). `HEAD_NUMBERS_STATED` in `live.ts` is now only the fall-back for a head file with no such numbers.
2. Head builder: write the value of `eyeBlinkLeft` and `eyeBlinkRight` at which the lids meet (`extras.blinkShutAt: { left, right }`), or make it 1. BUILT at 8a77c1c: the file says left 1, right 1, and the player reads it. MEASURED at 8a77c1c: one point of the right eyeball (number 46 of `eyeball_R`, the inner lower corner) still showed on both heads. MENDED by the head's builder as a shape; MEASURED at 2aa71f1: 0 of 240 front points of either eyeball show in a blink, on both heads. `tests/faces.head.test.ts` passes on it, as strict as before.
3. Head builder: name what the own thing rides on, and keep `teeth_upper`, `teeth_lower`, `tongue` findable. BUILT at 8a77c1c and read here (MEASURED: `ridesOn`, `rideM` and `_PART` found on both heads). With a head file that has no `rideM` the cigar keeps its place in the head. MEASURED at 8a77c1c: the rough head's ride was a tenth of its lip's move (24.5 mm apart at `jawOpen` 1). MENDED by the head's builder; MEASURED at 2aa71f1: 6.2 mm apart (rough), 3.8 mm (film). The test for it allows half of the lip's move; that half is the test's own starting number, STATED there and logged by the lead.
4. Lead (config): the numbers of `LIVE` in `live.ts` belong in `faces.live`. DONE: the lead put them in the config (main 81120be, Decision B76); the player reads them from there since Dec 2, 2026, 6:45 AM MT, and `LIVE` is gone (section 7).
5. Lead (kit, `faces.budgets.rough.shapes`): the rough head needs the eight `eyeLook*` shapes too, or its lids cannot follow the eye. BUILT at 8a77c1c (MEASURED: the rough head carries all eight).
6. Men's scenes: two fields in their own slice, both optional here: `startledAt` (the tick of a loud noise near him: a blink follows) and `lastLineId` (the line he said last: the ease out of a cut line, deeper breaths after a laugh). GOES TO the engine's owner. The player plays without them. One more, small: on a cut the scene may set `lineUntil` to the cut tick; today it leaves it, and the player then holds the last frame (a resting mouth) until the old `lineUntil` before it eases.
7. Pipeline of faces, settled with its owner by message (4:46 AM) and written in both files:
   - A look: the key `looks`, `[[first frame, last frame], ...]`. On those frames the file's `eyeBlink*`, `eyeSquint*`, `eyeWide*` win over the live lids (a blink still goes through, section 6). Not a mark, never in a step's pick.
   - Rule 4 stays: the last step shows the last frame; the bake keeps every `closed` mark a whole step clear of it.
   - Rule 3 stays: a free step shows its middle frame.
   - Asked 4:52 AM, no answer needed for today's files: keep every `closed` mark's first frame at or past `per`. Why: a line that starts part way through a step is first shown at the next grid line, so its part-step 0 is never on the face. MEASURED on the bake of `origin/agent/pipeline-faces` 31aface: 2 closures of 653 start before frame 4, and all 653 still get a whole step at all four starts through `faceAt`, because their span reaches into step 1.
8. Where the shipped head file lives: ANSWERED by the lead, ruling B91 (Dec 2, 6:50 AM MT): the kit's place holds, `public/assets/men/<man>-head.film.glb` and `.rough.glb`, written at the Look lock and not before. (The answer of 5:13 AM, `public/models/sal/`, went against kit/14, section 3, and is withdrawn.) That is the viewer's default (`<url>assets/men/<man>-head.{film|rough}.glb`); until then `headUrl` names the bench's file.
9. Lead (config), asked Dec 2, 2026, 7:07 AM MT: one key, `faces.live.neckShare` (0 to 1): how much of the head's turn the bone `neck` takes; the bone `head` takes what is left. Why: the body's builder named two bones for the player to turn, and neither the kit nor the config says how the turn is shared. ANSWERED: Decision B96 (the lead, 7:28 AM MT), first value 0.4, a look value, on `main` since join 27. It is one of `LIVE_KEYS`; `bodyOf(man, root, { config })` reads it through `liveOf(config)`; a config without it is refused by name. The tests read the config's number.
10. Body's builder (through the lead), asked the same hour: (a) `<man>_head_mount` hangs under the bone `head` and stands where the head file's own origin goes, with the head file's axes: +z the way he faces, +y up, +x his left (so `mountHead` adds nothing of its own). (b) `<man>_hold_L` and `_R` hang under the hands. With `atTheHold` a thing sits at the hold node's own place and turn: say which point of the thing that is (the cigar's node stands at its mouth end in the head file: 24.0 mm to his left, 63.8 mm under and 44.2 mm in front of the head's origin, MEASURED on the head of 1db259f; on f18dc06 it was 21.2, 66.1, 46.3: the place moves with the head, so read it from the file and keep no number). (c) An action writes `neck` and `head` every drawn frame, also when it does not move them; if it cannot, say so and `applyBody` will keep the pose it was given.
11. Men's scenes: while the cigar is out of the mouth the lips still hold the clench the rest face carries (`sal_cigarClench`): this folder has no input for "the thing is out" yet. UNKNOWN whether the rest face without the clench exists on the head's side. Until it is settled the scene may pass `rest` (section 2) without that shape while the cigar is in a hand. ANSWERED on the face's side by the lead's ruling of Dec 2, 2026 (about 3:00 PM MT): `body.thingOut` (optional, 0 to 1, left out: 0) in the `body` numbers the scene already passes. 0: the thing is in his mouth. 1: it is in his hand. The face player scales the man's own shapes (`faces.shapes.extras`: Sal's `sal_cigarClench`) by 1 minus it, last of all, so it holds at rest, under a puff and over a line. Nothing changes until the scene sets it (`tests/faces.thingout.test.ts`: 0, 0.5, 1, at rest and in a baked line). The scene's owner sets it; whether the lips without the clench stand as the head's builder means them is UNKNOWN here.

## 11. The head on a man's body

For the day Sal's body is joined. Code: `body.ts` (browser and Node; three.js, no drawing). Test: `tests/faces.body.test.ts`, with a made-up body whose bones lie at odd turns on purpose: 13 of 13 pass (MEASURED Dec 2, 2026). On Sal's real body: `tests/faces.body.sal.test.ts`, 8 of 8 on the film and the rough body file (MEASURED Dec 2, 2026, 8:46 AM MT, on `main` with join 27, c9eda71; body built by `bash pipeline/blender/sal/make_body.sh quick`): the five names are found, `head` hangs under `neck`, the mount under `head`, the holds under `hand_L` and `hand_R`; the mount at rest is at 0, 1.302, 0.125 m (y up, z his forward) and leans 0 degrees from the man's axes; 0 of the 3,239 channels of the 79 performances in the file move `neck`, `head` or the mount. With no body file those 8 tests are skipped and say so: a skip is not a pass.

The names this folder looks for (STATED by the lead, Dec 2, 6:34 AM MT; `BODY_PARTS`):

| What | Name | What this folder does with it |
| --- | --- | --- |
| The neck's bone | `neck` | turned by `applyBody` |
| The head's bone, under `neck` | `head` | turned by `applyBody` |
| The node the head file hangs from, under the bone `head` | `sal_head_mount` (`<man>_head_mount`) | `mountHead` adds the head file's root to it, at its own place |
| The nodes a held thing hangs from | `sal_hold_L`, `sal_hold_R` | `moveOwnThing` moves the cigar to one of them and back |

A missing name fails at `bodyOf` with the name. So does a `head` that does not hang under `neck`, and a mount that does not hang under `head`. The body's bone `head` and the head file's node `head` share a name: `bodyOf` searches the body before the head is hung on it, so call `bodyOf` first, then `mountHead`.

In `build`:

```ts
import { bodyOf, mountHead, applyBody, moveOwnThing } from "../../faces/body";
const body = bodyOf("Sal", bodyRoot, { config });      // reads faces.live.neckShare (request 9); { neckShare } gives another number
mountHead(body, head);                                  // head from loadHead (section 4)
```

In `draw`, in this order, once a drawn frame:

```ts
action.write(pose);              // the body's action writes every bone, `neck` and `head` too
const face = faceAt({ ... });    // section 4
applyFace(head, face);           // shapes, eyeballs, the cigar's ride
applyBody(body, face);           // lays face.head on top of the action's `neck` and `head`
// the scene: shoulders by face.shoulders.yaw, chest by face.breath
```

What `applyBody` holds to (each line is a test):

- The turn is `face.head` (yaw, pitch, roll, radians, in that order) in the man's own axes, which are those of the body's root: he faces +z, +y is up, +x is his left. Yaw to his left, pitch down. The bones' own axes may lie any way.
- After it the bone `head` stands, in the room, at that turn laid on the pose the action gave it, whatever the share. The bone `neck` takes `neckShare` of the turn along the shortest way.
- A face that looks straight leaves both bones as the action left them.
- It lays the turn on the pose it finds. Called once a frame after the action, nothing builds up (five frames, the same result). Called twice on one pose, the turn is laid on twice: so the action writes first, every frame (request 10c).
- No other bone, the mount or a hold node is touched.

"Takes the cigar out" (the body's action brings the hand to the mouth; this folder moves the thing):

```ts
moveOwnThing(body, head, "R");      // at the frame the fingers close: the cigar leaves the head for sal_hold_R
moveOwnThing(body, head, "head");   // at the frame the fingers open at the mouth: back in the mouth
```

- Into a hand the cigar keeps the place and the turn it has in the room at that frame, then rides the hold node: nothing jumps (MEASURED in the test: under a billionth of a metre). With `{ atTheHold: true }` it sits at the hold node's own place and turn instead (request 10b).
- While it is in a hand `applyFace` leaves it alone: the lip moves, the cigar does not (`head.own.heldBy` is "L" or "R").
- Back in the head it stands where the head file had it, with its turn and size, and rides the lip again from the next `applyFace`. If the hand is not at the mouth at that frame, the cigar jumps: bringing the hand there is the action's.
- The lips' clench while the cigar is out: `body.thingOut` (request 11, answered on the face's side; the scene sets it).
- Vince's toothpick and Donnie: no own thing is named for them in `OWN_THING` yet; `moveOwnThing` then says false and moves nothing.
