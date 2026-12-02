# The contract of `src/faces/`

Written by `face_player_builder`, Dec 2, 2026 MT. The types are in `src/faces/types.ts`; this file says what they mean. If the two disagree, the types win and this file is the fault. The law of this folder is `kit/14-FACES.md`; the engine's rules are `src/core/CONTRACT.md`.

One rule over all of it: **a face is a function of the world, the tick and the committed files, and of nothing else.** Every function here is plain: the same arguments give the same answer, in any order, on any machine. A frame can be drawn alone. Nothing here reads a wall clock, `Math.random`, storage or the network (the two loaders fetch the site's own files, once, in `build`). Nothing here reads a letter time or a word time: the player plays the performance file and the tick (`kit/addenda/009`, section 4).

Labels: MEASURED (run here and read), STATED (a page or a person says so), UNKNOWN.

## 1. What this folder gives

| Function | File | Runs in | What it does |
| --- | --- | --- | --- |
| `faceAt(input)` | `face.ts` | Node and browser | The whole face of one man at one tick: every shape's value, the two eye turns, the numbers for head, neck, shoulders and chest. Plain data out |
| `liveAt(input)` | `live.ts` | Node and browser | The live layer alone (section 6 of the kit): blinks, darts, the look, lids that follow the eye, listening, breathing, the tell, the temper |
| `lineAt(performance, lineTick, setting)` | `line.ts` | Node and browser | A line's performance at a tick of the line, stepped or smooth |
| `stepOf(...)`, `stepPlan(...)` | `step.ts` | Node and browser | The stepping rule of section 5: which instant each step shows |
| `mixFace(...)` | `mix.ts` | Node and browser | Adds the layers and keeps the sum inside what the face can do |
| `shapeNames(config, man)`, `partOf(name)` | `names.ts` | Node and browser | The man's shape names from `faces.shapes`, and which part of the face each belongs to (mouth, eyes, lids, brows) |
| `readPerformance(json)` | `performance.ts` | Node and browser | Checks one performance file and gives it as typed data. Fails loudly on a file that is not in the format |
| `readGlb(bytes)`, `headFacts(glb)` | `glb.ts` | Node and browser | Reads a head file with no three.js: the names, the points, the shapes, the parts. For tests and measures |
| `loadHead(options)` | `head.ts` | browser | Loads a man's head (film or rough by the tier), finds every shape by name and every part by name |
| `applyFace(head, face)` | `head.ts` | browser | Sets the head's shapes and turns its eyeballs from a `Face`. Changes nothing else |
| `loadPerformances(options)` | `store.ts` | browser | Fetches the performance files a scene asks for and keeps them by line id |
| `mountFaceViewer(options)` | `viewer.ts` | browser | The inside of `?mode=face` (section 9 below) |

`index.ts` gives out everything that runs in Node. `head.ts`, `store.ts` and `viewer.ts` are imported only from `build` and `draw` code paths, because they import three.js or fetch.

## 2. What `faceAt` reads, and what it never reads

```ts
faceAt({
  man,                      // "Sal" | "Vince" | "Donnie"
  world,                    // read only
  tick,                     // frameInfo.tick
  config,                   // ctx.config
  performance,              // the performance of world.men[man].lineId, or null
  seat,                     // from the man's scene: where his eyes are and which way his trunk faces (below)
  body,                     // from the man's scene, optional: the face numbers of a body action (a puff, a grin of an action)
  stepped,                  // true: steps of faces.stepHz. false: smooth. Left out: true
  lastPerformance,          // optional: the performance of the line he said last, for the breath after a laugh
}): Face
```

Read from the world:

- `world.seed`, and `tick` as given.
- `world.men[man]`: `lookAt`, `lookPoint`, `lookFromPoint`, `lookSince`, `lineId`, `lineSince`, `lineUntil`, `temper`, `tells`.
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
  breath: { chest: number; depth: number };   // chest -1 (out) to 1 (in); depth 1 is plain, more after a laugh
  blink: number;                        // 0 open to 1 shut, both lids
  gaze: { point: Vec3; held: boolean; away: boolean };   // room space: where the eyes aim this tick
  line: { id: string | null; state: "none" | "playing" | "no-file" | "over" | "cut"; second: number };
  layers: { mouth: "line" | "live"; lids: "live" | "line-look"; missing: string[] };   // for the views `shapes` and `gaze`
}
```

The scene keeps the head, the neck and the chest: this folder gives the numbers and never moves a bone. The eyes lead, the head follows, the shoulders last, in ticks counted from `lookSince`; the times are in `live.ts` (`LIVE`), starting numbers.

## 4. How a man's scene calls it

In `build` (browser):

```ts
import { loadHead, applyFace } from "../../faces/head";
import { loadPerformances } from "../../faces/store";
const head = await loadHead({ man: "Sal", tier: stage.tier, url: "assets/men/sal-head" });   // adds ".film.glb" or ".rough.glb"
neck.add(head.root);                                 // the scene places and sizes head.root
const lines = await loadPerformances({ man: "Sal", url: "faces", ids });   // ids: the rows this night or take may say
```

In `draw(world, frame)`:

```ts
import { faceAt } from "../../faces";
const face = faceAt({ man: "Sal", world, tick: frame.tick, config: ctx.config,
  performance: lines.get(world.men.Sal.lineId), seat: seatOf(pose), body: { puff: pose.puff } });
applyFace(head, face);                               // shapes and eyeballs
// then the scene turns its own head by face.head, its shoulders by face.shoulders, its chest by face.breath
```

`seat` is `{ eyes: Vec3, forward: Vec3, up: Vec3 }` in room space: the point between his eyes, the way his trunk faces and its up, at this tick, before any look is added. The scene knows them; this folder does not guess a body.

`step` and `init` of the scene need nothing from this folder. The scene's own system keeps writing `world.men.<man>`.

## 5. A line

The file of a row is `public/faces/<row id>.json`, as `pipeline/faces/FORMAT.md` (format `v: 1`) has it. `readPerformance(json)` turns it into a `Performance`; it refuses another `v` with a console note and the row then plays as a row with no file.

- The line that plays is `world.men[man].lineId`. Its frame 0 is the tick `lineSince`. The frame of the line at a tick is `(tick - lineSince) * hz / clock.tickHz`.
- Smooth: every curve is read at that frame, as a straight blend of the two frames around it.
- Stepped: the face changes only on a face step. The steps sit on the night's own tick grid (`faceStep` of `src/core/tick.ts`), not on the line's start, so that every change lands on a whole drawn frame (`clock.note`). A line may begin part way through a step: `phase` is the count of frames from the last grid line to the line's frame 0, 0 to 3.
- Which frame a step shows is the file's to say: `steps.picks[phase]`, one digit a step, and the WHOLE face comes from that one frame, every curve alike. The player reads the digit. It never takes the step's first instant as a rule.
- The player also holds the same rule in code (`pickSteps` in `step.ts`): closures first, each a step of its own, then lip-to-teeth, then the widest moment, then a rest; a free step shows its middle; the last step shows the last frame. It is used when the file's `steps.hz` is not `faces.stepHz` (with a console note that the files are stale), and the tests hold it against the digits of every file there is, both ways.
- Cut off: when `lineId` is null, or the tick is at or past `lineUntil`, the next step shows the LAST frame of the file (a resting mouth, FORMAT section 5) and from there the face eases to the live layer over `LIVE.lineEaseSeconds`. That is one step at most, never frozen open. MEASURED in `src/scenes/sal/puppet/system.ts`: the scene clears `lineId` on its next puppet step after `cutTick` is set. To ease out, the scene keeps handing the line's performance as `lastPerformance` (it costs it nothing: `performanceOf` holds it).
- Over: past the file's last frame the same thing happens: the last frame, then the ease.
- A row with no performance file, or with a file this player cannot read: nothing is made up at run time. The live layer plays in full (eyes, lids, blinks, the look, the temper, the tell), the mouth rests (with the man's own shape at its hold: Sal's clench), and `face.line.state` is `"no-file"` so that the view `shapes`, the viewer and the gate can count such rows. The silent mouth made from the letters is a file the pipeline makes (`silent: true`); it plays like any other.
- Nothing in this folder reads a letter time or a word time. `words` of the file is passed through for a caption and for the viewer, and is not used to move anything.

## 6. Adding up

The file's values are final and absolute (FORMAT section 3): mouth, jaw, laugh, accents, mood and the man's own shape are already added and kept in range by the bake. So, for every shape:

1. A shape the file lists takes the file's value at the shown frame. A shape the file does not list is the live layer's.
2. Mouth and jaw shapes (`viseme_*`, `jaw*`, `mouth*`, `tongueOut`, `cheekPuff`, the man's own shape): while a line plays the live layer adds nothing to them. A spoken line owns the mouth.
3. Eyes: `eyeLook*` are always the live layer's (the bake never writes them; no file marks a look in format 1, see the requests). `eyeBlink*`: the larger of the file and the live lids, so a blink always goes through. At a blink a wide-eyed shape is scaled down by the blink.
4. Brows, cheeks, nose, squint: the file's value, and on top what only the night knows and the bake cannot: the temper step and the tell (`kit/14`, section 6). The mood is not added again.
5. Kept inside what the face can do. On a frame inside a `closed` mark, every shape that parts the lips is held to the file's own value, whatever the scene's `body` numbers say: nothing added may open a closure. Pairs of one muscle that pull against each other (in and out, up and down of an eye) are netted. Then every value is cut to 0 up to `faces.checks.maxShapeValue`.
6. Accents (FORMAT section 6): `nod` and `lift` are added to the head's pitch, with a quick change and a small settle; `beat` deepens the breath; `brow` is only known, not added.

## 7. The live layer

Every man, every tick, with or without a line. Numbers from `faces.live`; the numbers the config does not hold are in `LIVE` in `live.ts`, each a starting number with its reason (request 4 below).

- Blinks: gaps drawn evenly from inside `faces.live.blinkEverySeconds`, a blink lasts `faces.live.blinkSeconds`. Never in step with another man: a blink that would begin within one blink's length of an earlier-named man's blink is moved later by that length (order Sal, Vince, Donnie; the gap range is narrowed by the same length so a moved blink stays inside the range). One more blink at a big change of look. In stepped play the lids are shut for every step that holds an instant of full closure.
- Darts: every `faces.live.eyeDartEverySeconds`, a small turn of the eyes only.
- The look: toward `lookPoint`, from `lookFromPoint`, since `lookSince`. The eyes go at once, as far as an eye turns; the head takes what is left after a short wait; the shoulders take a share of a big turn, last. The lids follow the eye up and down. A look at the player that has been held long is broken by a glance away of the eyes, then comes back ("Nobody stares at the player all night"). Who he looks at is the scene's to decide (`lookAt`).
- Listening: while another man talks and this one does not, one small seeded answer for that line: a smirk, a brow, a narrowed eye, a small shake or nod (as head numbers).
- Breathing: `faces.live.breathsPerMinute`, each man's own phase, deeper for a few breaths after a laugh the file marks.
- The tell (`world.men[man].tells`): `sal_puffs_faster` shortens the time between the face's puff beats; `vince_toothpick_stops` holds the toothpick still; `donnie_grins` is a grin that stays; `donnie_goes_quiet` takes his smile and his brow accents down.
- The temper (`world.men[man].temper`, 0 up to `shop.tempers.steps`): a share of each man's scowl mix between lines.

## 8. What the head file must carry, and what it carries today

Read from the head as built by `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` at commit `origin/agent/blender-look` on Dec 2, 2026 (MEASURED with `readGlb`). The player depends on the names below and on nothing else of the file.

| Needed | Today | State |
| --- | --- | --- |
| One node named `head` with one mesh; its shape names in the mesh's `extras.targetNames` | `head`, one piece, 68 names (film) and 47 (rough) | there |
| Two nodes `eyeball_L`, `eyeball_R`, children of `head`, each placed at its eye's centre, looking down the head's +z | there; centres (0.0414, -0.0002, -0.0082) and mirrored, metres | there |
| A node for the man's own thing (`cigar`; later `toothpick`) | `cigar`, child of `head` | there |
| Upper teeth, lower teeth, tongue | inside the one mesh `head`, moved by the shapes; no name of their own | enough for playing; see request 3 |
| Lids | part of `head`, moved by `eyeBlink*`, `eyeSquint*`, `eyeWide*`, `eyeLook*` | there |
| How far an eyeball turns at `eyeLook*` = 1 | not in the file. In `pipeline/blender/look/look.json`: in 30, out 32, up 22, down 26 degrees | MISSING: request 1 |
| The value of `eyeBlink*` at which the lids meet | not in the file. The rest face already holds a share of the blink (`restMix`) | MISSING: request 2 |
| How the own thing rides the lip (the cigar follows the mean move of a ring of lip points in the head's stills) | not in the file | MISSING: request 3 |
| On the rough head: the eight `eyeLook*` shapes | only `eyeLookInLeft`, `eyeLookOutRight` | MISSING: request 5 |

A shape named in a `Face` that the loaded head does not carry is left out and listed in `head.missing`; nothing fails at run time. The gate's check "every file's shapes exist on its man's head" is for the film head.

## 9. The viewer and the two views

`mountFaceViewer({ container, renderer?, config, man, lineId, stepped, url })` builds the inside of `?mode=face`: the head, any row on any man, stepped or smooth, the shapes on sliders, and `play(tick0)` / `at(second)` for the page, which starts the sound itself and tells the viewer the line's second. It returns `{ setLine, setMan, setStepped, setShape, at, face, dispose }`. It draws on the renderer it is given, or makes one on a canvas inside `container`.

For the diagnostic views of `kit/04-LOOK.md`, section 9: `shapesView(face)` gives rows of name and value, largest first; `gazeView(face, seat)` gives the two lines to draw (eyes and head), room space. Drawing them over the picture is the engine's.

## 10. Requests to other owners

1. Head builder (`pipeline/blender/look/`): write into the head file how far each eyeball turns at `eyeLook*` = 1 (four numbers, degrees), as `extras` on the node `head` (`eyeTurnDegrees: { in, out, up, down }`). Why: the eyeballs are turned by code, and the lids' shapes must agree with them. Until then `head.ts` uses the four numbers of `look.json` as written above, named `EYE_TURN_DEGREES_STATED`.
2. Head builder: write the value of `eyeBlinkLeft` and `eyeBlinkRight` at which the lids meet (`extras.blinkShutAt: { left, right }`), or make it 1. Why: a blink must close fully and not push the lid through the lower lid. Until then the player uses `faces.checks.maxShapeValue`.
3. Head builder: name the ring the own thing rides on (a list of point numbers, or better a small bone or empty that the lip shapes move), and, for the checks of section 9 of the kit, keep the parts `teeth_upper`, `teeth_lower`, `tongue` findable (a point attribute or separate primitives). Why: the cigar must move with the lip in the browser as it does in the stills. Until then the cigar keeps its place on the head.
4. Lead (config): the numbers in `LIVE` in `live.ts` belong in `faces.live` (eye and head limits, the times of eyes, head and shoulders, the dart size, the glance away, the listening and temper mixes). They are listed there with reasons.
5. Lead (kit, `faces.budgets.rough.shapes`): the rough head needs the eight `eyeLook*` shapes too, or its lids cannot follow the eye. Today the rough head's eyeballs still turn (by code) and its lids stay.
6. Men's scenes (`src/scenes/<man>/`): two fields in their own slice, both optional for this folder: `startledAt` (the tick of a loud noise near him: a blink follows) and `lastLineId` (the line he said last: deeper breaths after a laugh). Without them the player plays without those two things.
7. Pipeline of faces (`pipeline/faces/FORMAT.md`), through the lead. Where format 1 and `kit/14` differ, or lack something this folder needs:
   - A mark for a look. `kit/14`, section 6: "the live layer owns the eyes and lids unless a line marks a look". Format 1 has no such mark. Field asked: a mark `["look", first, last, best]`, or a list `looks` of `[first, last]`. Meaning: over these frames the file's own lid, squint and wide curves win over the live layer's lids (a blink still goes through). Why: without it the player cannot tell a lid the line means from one it does not. Until then: the larger of file and live for `eyeBlink*`, the file's value for squint and wide.
   - Rule 4 of the steps ("the last step always shows the last frame") against "a closure always gets a whole step of its own": a `closed` mark whose only free step is the last one loses it. The bake stops on such a row, so no file can carry the fault; the player's own rule does the same and the test says which rows, if any.
   - Rule 3 ("a step that no mark took shows its middle frame") is the reading of "the most important moment inside it" for a step with no mark. The player follows it. Said here because the kit does not say it.
