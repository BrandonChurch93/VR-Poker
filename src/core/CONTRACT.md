# The contract of the engine

Written by `rules_builder` for Phase 2, Dec 2, 2026 MT. The types are in `src/core/world.ts`; this file says what they mean. If the two disagree, the types win and this file is the fault. Change either only through the lead.

One rule over all of it: **the state changes only at a tick, from the seed and that tick's inputs** (`kit/05-ARCHITECTURE.md`). No system reads a wall clock, `Math.random`, storage or the network. A system gets the world, the inputs, the tick and `ctx`, and nothing else.

## A. The world

`World` is plain data only: numbers, strings, booleans, null, arrays, plain objects. No class, `Map`, `Set`, function or three.js object. `JSON.stringify(world)` must hold all of it, because a take writes it down and `state()` returns it. Anything a system keeps outside the world (a mesh, a cache) must be rebuildable from the world alone.

`world.tick` is the tick the state is at. `world.seed`, `world.mode`, `world.preset` are set by the engine.

| Slice | Owner folder (the only writer) | Holds |
| --- | --- | --- |
| `world.game` | `src/game` | `view` (the `TableView` of `src/game/events.ts`: night, hand, stage, whose turn, every seat's money, the pot, the player's cards), `pending` (what the game waits for, from whom), `happenings` (this tick's `GameEvent`s), `waitingSince` |
| `world.things` | `src/scenes/table` | `list` of every loose thing: `id`, `kind`, `p`, `q`, `v`, `w`, `asleep`, `heldBy`, `where` (`table`, `floor`, `hand`, `man`, `air`, `shards` for visible settled debris, `away`), `owner`, `data` |
| `world.hands` | `src/hands` | `left`, `right` (wrist, pinch, curl, `holds`, `grip`, `gripBlend`), `head`, `reading` (moves inside the commit wait), `moves` (moves that commit this tick), `presses`, `cardsTapped` (for one tick: the side of an open hand that tapped his own lying cards while a check would be legal; no move goes with it) |
| `world.men` | `src/scenes/sal`, `vince`, `donnie` (each writes only `world.men.<its man>`) | `action`, `variant`, `actionSince`, `busyUntil`, `lookAt`, `lineId`, `lineSince`, `temper`, `tells`, `tellSince`, `tellUntil` (section M); at a cut `cut`, `cutOf`, `before`, `befores`, `beforesLong`, `carried`, and the optional `homing` (section K) |
| `world.room` | `src/scenes/room` | `lamp`, `fan`, `beads`, `neon`, `radio`, `marks` |
| `world.talk` | `src/talk` | `started` (lines begun this tick), `speaking`, `said`, `memory` |
| `world.sound` | `src/sound` | `events`: the log. Any system adds a row with `addSound(world, row)`; nobody writes it another way |
| `world.ui` | `src/ui` | `captionsOn`, `captions`, `helpOpen`, `helpSince`, optional `helpFold` (`foldedDown`, `foldSince` while open or closing, including in replay), `handName`, `watchUp`, `screen` |
| `world.shop` | `src/shop` (Phase 6) | `cardOpen`, `card` (the card's face as drawn: `view`, `category`, `selected`, `hovered`, `focus`, `dollars`; a drawing reads it and nothing of the shop's own), `bought` (the things bought tonight, in order: `uid`, `item`, `tick` (the tick its slide ended)), `orders` (the orders that wait for Sal, oldest first: `uid`, `item`, `tick` (when Buy was pressed)), `gone` (what the shop sends away this tick, for the table to take away: the `uid` of an order, by the rule `shop.maxLooseOfAKind` or a cracked roll of quarters, or the `id` of a `made` row; emptied every tick), `made` (what a use made this tick, for the table to make in `world.things` on the next: `id` (`made.<n>`), `kind` (`quarter`, `print`, `firecracker`), `count`, `from` (the id in `world.things` of the thing they come out of); emptied every tick; `src/shop` writes nothing in `world.things`), `spends` (this tick's spends for `game` to take), `temper` (`Sal`, `Vince`, `Donnie` 0..3), `vinceDodging`, `boomboxPlaying`, `serve` (the one serve under way, or null: `uid`, `item`, `phase` (`taking_payment`, `reaching_under`, `sliding`), `since` (the tick of the first state in that phase); the lead's ruling B357, Dec 4, 2026: an order's `uid` is `bought.<n>`, n from 1 tonight, the same in `orders`, `serve` and `bought`; `src/scenes/table` reads these and is the only writer of the bought things in `world.things`: nothing is on the felt while Sal reaches under, at `sliding` it makes the thing under the id `uid` (a second and third thing of one order under `<uid>.2`, `<uid>.3`, each with `data.bought` = the `uid`) and carries it to a clear place over `shop.slideAcrossSeconds`, and an id in `gone` it puts `away`; `src/shop` reads the things' `p`, `q`, `where`, `heldBy`, `data` and the head of `world.hands` and writes none of them; Sal's scene keys his arm on the same row), `flare` (the struck flare, or null: `since` (the tick it caught), `until` (the tick it goes out), `thing` (the id in `world.things` of the flare that burns, its order's `uid`: the burning end is at that thing's pose, `flareTipOf` of `src/shop/flare3d.ts`); kept until its smoke has cleared, ten seconds after `until`; its light, smoke and plume are worked out from it by `src/shop/flare.ts`, and a man's unit can read how bright it is with `flareLight`), `marks` (for each man `frostUntil`, `sootUntil`, `wetUntil`: the tick each lasts until, or null; the man's unit draws them), `hair` (`salBald`, `salSidesCut`, `salNewHairCut`, `donnieMulletCut`, `donnieMustacheWhole`, `vinceHairCut`; the man's unit draws them), `lighterLit`, `blast` (the extinguisher's blast, or null: `since`, `until` (null while the handle is held); kept three seconds past `until`), `flashTick` and `bangTick` (the tick of the camera's last flash and of the last bang tonight, or null), `prints` (the camera's kept prints, oldest first: `id`, `tick`, `developedAt`, `subject`) |

Lists marked "this tick" (`game.happenings`, `hands.moves`, `hands.presses`, `talk.started`) are emptied by their owner at the start of its own step, then filled. Because of the fixed order below, every later system sees them the same tick; an earlier system sees them the next tick.

Space: metres, room space. Origin on the floor under the centre of the table, y up. The player sits at +z looking toward -z; Sal at -z, Vince at -x (the player's left), Donnie at +x. The felt is at y = `seat.tableHeightM`. Rotations are `[x, y, z, w]`.

Need a field your slice does not have? Add it to your slice's type in `world.ts` in your own branch (additive only, filled in `emptyWorld`) and say so in your report. Never add to another owner's slice.

## B. The inputs of one tick

`Inputs`: `tick`, `head` (pose of the eyes), `hands.left` and `hands.right`, `presses`. A headset may also give `headsetField`: the common centred horizontal and vertical angles in degrees and the least forward depth in metres at which they fit both eyes. The source derives these three numbers from the same viewer pose as the head, keeping the last valid field across a lost frame. The UI uses it at step time for plates in the room. A level headset is level, not the desktop's default downward look. Mouse, still, scripted and named-camera inputs need no projection.

Mouse eyes can also give `desktopFovYDegrees`, the known centred vertical field of the drawn view. With a fresh vertical sample the live page supplies `desktopFovXDegrees`, the centred horizontal angle in degrees for the current render width and height. It recomputes X on resize even when Y is unchanged. Both angles must be finite and strictly between 0 and 180 degrees. A source that knows only Y cannot establish the side edges. The table can use known edges to tidy settled pieces between hands; do not assume a default aspect. Omit both fields for other cameras, stale projections, fades and XR (including a mouse fallback during a session); a headset's common field is not a boundary outside which both eyes see nothing.

`Inputs.stereoView` is independent of that caption field. It is absent for desktop and legacy scripts, null for unavailable XR or a break, otherwise a same-tick snapshot of the current head and both eyes plus `previous`, the last successful XR draw in the same room space. Each eye gives four inward unit planes in room metres (w+x, w-x, w+y, w-y); no near or far rejection. A sphere must clear at least one plane per eye in **both** samples, strictly beyond its radius and numerical error. Missing, mismatched or invalid samples establish no exclusion. A draw without steps advances the previous view; multiple steps before a draw share one pair with their own tick numbers. Reading a frame alone does not establish a draw. No XR history goes into the world or script; world takes play the already-stepped slices.

`Inputs.xrViewerGap` is true on ticks sampled with a missing or non-rigid XR viewer, or the first live tick after such a callback went unsampled. It cancels physical watch contact until a clear tracked sample, not a grip. The ordinary head fallback and hand readings remain in use. Missing eye projections alone do not set this flag; the session counter is not part of a take.

`Inputs.xrWatchBlocked` is true only for physical watch inhibition: a hidden or visible-blurred XR session, a stale sample after a visibility transition, and the first live tick from a fresh visible callback after interruption. A visibility event invalidates the last sample immediately. Neither a return event alone nor a callback without a tick clears the interruption. The watch cancels contact and requires a subsequent clear tracked sample before a new touch. This is not viewer loss, grip loss, a press, or a pause; no stereo evidence is needed. The live end fade may repeat the last inhibition with the frozen hands. Otherwise omit the field, including legacy sources with no visibility information or event. Full tick copies carry the fact; the session bookkeeping is not script or world-take data.

For live desktop mouse input only, `Inputs.desktopView` pairs the current `tick` with `previous` (actual submitted eyes camera `head`, `fovXDegrees`, `fovYDegrees`). The current pose and angles remain on Inputs itself. Explicit null means unavailable: no exclusion. A skipped draw cannot advance this fact; multiple steps can share a prior picture. It is not a prediction of a future draw or proof of display by a compositor. Neither scripts nor capture invent a submission. Replay the same input facts, not a reconstruction from tick numbers.

`HandInput`: `tracked`; `wrist` (pose); `pinch` 0 to 1; `curl` of five fingers 0 to 1, thumb first; `joints` (25 WebXR joints, 7 numbers each, or null); `holds`.

- Tracked hands fill `joints` and also `pinch` and `curl`. Controllers, the mouse and scripts leave `joints` null: trigger or mouse button is `pinch`, squeeze curls the last three fingers.
- `holds` is what the source says the hand holds: left out = the hands system decides from the pose and reach (tracked, mouse, controller); a thing id = the hand holds that thing in its authored grip (scripted hands); null = let go now.
- `presses` are names (`watch.leave`, `watch.help`, `shop.buy:<item>`, `shop.use:<json of a use of a thing>`, `shop.hands:<json of a hand on a man>`; the last two are made by `usePress` and `handsPress` of `src/shop/gags.ts`) for a script that presses without a finger path. Live sources leave it empty. The house card's own presses (`shop.card.pick`, `shop.card.put`, `shop.category:<name>`, `shop.tile:<item>`, `shop.buy`, `shop.back`, `shop.hover:<item>`) are also read by the shop itself, on its own step, from `world.hands` and `world.things`: the card taken up or laid down, and an index fingertip of an empty hand coming onto its printed face (`src/shop/touch.ts`).

Every source implements `InputSource.at(tick, world)`. The engine calls it once a tick, before any system steps. The same shape goes into a take. `stillInputs(tick, config)` is the head and hands at rest.

## C. A system

```ts
interface System {
  name: string;          // unique; also the first word of its random streams
  slot: SystemSlot;      // where it steps
  init(world, ctx): void;                 // fill your slice of a fresh world, once a night
  step(world, inputs, tick, ctx): void;   // from the state at `tick` to the state at `tick + 1`
  build?(stage, ctx): void | Promise<void>;  // browser only: make your meshes under stage.root
  draw?(world, frameInfo): void;             // browser only: pose your meshes from the world alone
}
```

The order every tick, fixed: **inputs, hands, things, moves, game, men, room, shop, talk, sound, ui** (`SYSTEM_ORDER`). `moves` is the move reader of `src/hands`; `sound` is the sound events. Several systems may share a slot (the three men: sal, vince, donnie, in that order). The engine sets `world.tick = tick + 1` after the last system.

`ctx` is `{ config, random, clock }` and nothing else. `ctx.random.stream("<your system name>.<anything>")` is yours; never take another system's stream. `ctx.clock` holds the numbers (`tickHz` and the rest); seconds become ticks with `Math.round(seconds * ctx.clock.tickHz)`, at least 1.

`step` never draws and `draw` never changes the world. `draw(world, frameInfo)` must give the same picture for the same world and frame info whatever was drawn before it: a take is drawn one frame alone, in any order. `frameInfo`: `tick`, `shutter` (0 to 1 inside the open shutter), `next` (the world a tick later, to place moving things inside the shutter; the men do not blur and pose by `puppetStep`), `frame`, `seed`, `tier`, `diagnostic`, `captions`.

`init` and `step` must run in Node with no browser (the tests and the takes do). Import three.js only inside `build` and `draw` code paths, or in a file only they import.

## D. How a move reaches the game

The move reader (slot `moves`, in `src/hands`) hands the game a `PlayerInput` of `src/game/game.ts`, by pushing it onto `world.hands.moves` on the tick it commits. The game (slot `game`) takes every entry of `world.hands.moves` that same tick, in order, and calls `game.player(input)`. The reader never asks whether it is the player's turn or whether the move is legal: it reports what the hands did; the game counts or refuses it and says so as a happening (`move`, `move_refused`, `stacks_returned`, ...), which the table and the men answer.

When: a move commits when the hand has let go and **nothing about it has changed for `game.commitSeconds`** (1.2 s; in ticks `Math.round(1.2 * tickHz)`). While waiting it sits in `world.hands.reading` with its `commitTick`; any change (another stack crosses the line, a stack is pulled back, a card is added) updates the entry's `input` and pushes `commitTick` forward again. A thing picked back up before the commit removes it from the move.

| `PlayerInput` | The reader gives it when |
| --- | --- |
| `{ do: "push_stacks", stacks }` | Stacks of the player's lie past the line, let go, unchanged for the commit time. `stacks` is the count past the line that were not there at his last committed move (a roll counts as `rollValue / stackValue` stacks). This is the ante, a bet, a call, a raise, all in |
| `{ do: "knock" }` | An empty hand, open or a fist, strikes bare felt or rail on his side at the knock's speed and comes up again: the tracked hand itself (not the clay hand, which stops on the felt) is `tapLiftM` (0.02 m) above the surface it struck within `tapLiftSeconds` (0.5 s, 30 ticks), and between the strike and that tick it has taken nothing, has not closed from open, has had no fingertip on a card of his and has slid none. Commits on the tick of the lift, not on the strike (in the scripted taps 7 or 8 ticks after it). A strike that lands on a thing gives none; a strike on bare felt beside a thing gives one. A fist's rap that lands on a card lying flat (one of his, the house card, the ranking card) counts as on the felt, provided no card moved more than `tapSlidM` (0.002 m) between the strike and the lift; an open hand's tap on a card gives none. A hand that strikes and stays down gives none, open or fist: so a hand lowered through the table to the lap gives none, and a hand reaching for his chips, his cards or his glass, or touching a card where it lies, gives none. The strike itself (`moreOf(world).knocks`, the table's event and its sound) is given on its own tick either way |
| `{ do: "cards_past_line", cards }` | Cards of his lie face down past the line, let go, unchanged for the commit time. `cards` is their places 0 to 4 in his hand as dealt (`world.game.view.player.cards` order). The game reads it as a fold in a betting round and a swap at the draw |
| `{ do: "show" }` | His cards lie face up on the felt, or the fan is turned to face the men, for the commit time |
| `{ do: "stake_keys" }` | The car keys lie past the line, let go, for the commit time |
| `{ do: "leave" }` | The press `watch.leave` |
| `{ do: "show_cards_to", men }` | The faces of his held cards are turned to these men for longer than `game.cardsSeenSeconds`; given once each time it starts |

An open hand's tap on his own lying cards sends no move (the lead's ruling B399, point 3). When such a hand comes up again as a knock's does (`tapLiftM` above the felt within `tapLiftSeconds`, nothing taken, no close after the strike, no card of his moved more than `tapSlidM`) and a check would be legal (`world.game.pending` is the player's `turn` and `world.game.view.toCallStacks` is 0, as the game left them the tick before), `world.hands.cardsTapped` is that hand's side (`"left"` or `"right"`) for that one tick; on every other tick it is `null`. The same holds for a tap on bare felt that sent no move because a fingertip lay on a card of his. A fist is never named: its rap on a card is a knock. The hands' step sets the field to `null` at its start and then fills it, so every later system sees it the same tick. It is for the words in the world, which tell him to knock on the felt; the game never reads it.

After a refusal or a `stacks_returned` happening the table system slides the things back; the reader then forgets them. The game never moves for the player: with nothing in `world.hands.moves` it waits, and the nudges come due by themselves.

Things the player does that are not a move of the hand (a drink, the lighter, a thing bought) reach the game and the talk as the names of `script/shop_events.json` and `script/moments.json`: the system that sees it pushes `{ name, man }` onto `world.things.done` (added in Phase 4 to 6; not in the Phase 2 world).

## E. The sound event log

`events()` of the frame interface returns `world.sound.events`: every row of the night or take, in tick order. A row (`SoundEvent`):

| Field | Meaning |
| --- | --- |
| `tick` | when it starts or takes effect |
| `action` | `play`, `stop` (ends the playing sound with the same `key`), `set` (new gain or place for the same `key`) |
| `id` | a sound id of `sound/sounds.json` (or one of its music pieces), or a line id of `script/lines.json` |
| `kind` | `sound`, `line`, `music` |
| `at` | the point it sounds from, room space, at that tick; null for a bed with no place |
| `source` | a named source that may move: `Sal.mouth`, `Vince.mouth`, `Donnie.mouth`, `radio`, `thing:<id>`, `hand:left`, `hand:right`, `room`; or null |
| `gain` | 0 to 1, before the levels of `config.mix` |
| `take` | which kept take of the file, from 0, picked by the seed by whoever adds the row |
| `rate` | playing speed, 1 as recorded |
| `loop` | loops until a `stop` with its `key` |
| `key` | names one playing sound for a later `stop` or `set`; null for a one-shot |
| `offsetTicks`, `fadeTicks` | where in the file it starts; the fade in or out |
| `silent` | optional boolean (`true` only): absent unless the line started with its voice or face file not yet loaded (section O) |

Add a row only with `addSound(world, { id, ... })`; left-out fields get the plain values (play, sound, no place, gain 1, take 0, rate 1). A line that is cut off is a `stop` row with the line's `key` (`line:<speaker>`). Sound never changes a pixel or a decision: no system reads the log to decide anything.

## F. Parts and stand-ins

`parts/PARTS.json` is `{ note, made, counts, rows }`. A row:

```json
{ "id": "sal.action.push-a-bet", "unit": "sal", "group": "action", "what": "Sal: push a bet",
  "from": "config acting.frequentActions", "state": "stand-in",
  "files": [], "standInHash": "<sha256>", "history": [{ "state": "stand-in", "at": "Dec 2, 2026, 1:05 AM MT", "by": "rules_builder" }] }
```

- `unit` is a key of `config.units`, or `code` or `sound`. Those two are the kit's "none (code)" and "none (sound)" (`kit/03-METHOD.md`, the parts table): rows that belong to no unit. The config validator (`src/core/validate.ts`, `NO_UNIT`) lets those two names through, by name, and fails any other unit that is not in the config. The file's top also holds `counts`; the validator reads `rows`.
- `state` is `stand-in`, `built` or `fallback`. `files` are the files that make the part as it stands, repo paths. `standInHash` is the sha256 over those files (each as its path, a newline, its bytes; sorted by path) taken while the part was a stand-in; with no file yet it is the hash of nothing.
- Nothing is ever removed: `node parts/make-parts.mjs` makes the list again from `script/`, `sound/sounds.json`, `config` (`hands`, `shop`, `acting`, `units`), `kit/13-SHOP.md` and `kit/14-FACES.md`, keeps every row already there with its state, files and history, and only adds. `--check` fails if the file is not what the sources give.
- Changing a row's state: edit `state` and `files`, add a `history` entry (`state`, `at` in MT, `by`, `commit`, `note`); never touch `standInHash` once the state is not `stand-in`. While it is still `stand-in`, `node parts/make-parts.mjs --rehash` brings `standInHash` up to date with `files`.

A stand-in flags itself in code with the part's id as a plain string, exactly one of:

```ts
import { standIn } from "../../core/parts";
standIn("sal.action.push-a-bet");          // a code path standing in for a part that is not a shape
stage.standIn("sal.body", mesh);           // a shape, in build(): marks it and everything under it
```

Stand-in shapes are plain and unlit (`MeshBasicMaterial`), in any flat colour. The `standins` diagnostic view paints every marked object in `STAND_IN_COLOUR` and everything else black; `info().standIns` lists the flagged ids. `npm run parts` passes a part only when its state is not `stand-in`, its files' hash differs from `standInHash`, and no `standIn("<id>"` or `.standIn("<id>"` call with its id is left in `src/`. A relabel never passes.

## G. Registering a folder, and starting the game

- A scene or system folder exports its system from its `index.ts`: `export const system: System` (or `export const systems: System[]` for more than one). It registers nothing itself. The one list is `src/core/systems.ts`, kept by the lead: it imports each folder's `system` and gives the engine the array; the engine sorts by slot. Until a folder is merged, `src/core/standins/` holds a small marked stand-in system for its slot, behind the same interface.
- `src/ui/index.ts` exports `mountPage(page: Page): void`. `src/main.ts` calls it once with the `Page` of `world.ts`: `mode`, `ready`, `canHeadset()`, `sitDown({ headset })`, `standUp()`, `onSessionEnd(listener)`, `world()`. `onSessionEnd` is how the engine tells the page that a headset session ended (the headset's own button, the browser, or the night's end in it): the player has stood up, the ticks have stopped, and the page goes back to its state before "seated" with "Sit down" usable again (a page's own frames do not run while a session draws). "Sit down" on the page calls `page.sitDown(...)` from the press itself; it draws the night's seed (the one outside draw, unless the address names a seed), reads the memory of earlier nights, starts the night at tick 0 and the loop, and resolves with `{ seed, nightNumber }`.
- The frame interface is `window.vrPoker` (`src/capture/api.ts`): `ready`, `info`, `setFormat`, `setTier`, `setDiagnostic`, `setCaptions`, `loadTake`, `frame`, `still`, `setCamera`, `step`, `state`, `events`, `hands`. `state()` is the `World`. `hands(script)` takes scripted `Inputs` by tick.

## H. Added with the engine (Dec 2, 2026, 1:10 AM MT)

Small additions to the slices, made while the engine was built. Nothing above changed its meaning.

- `world.game.stepNumber` goes up by one each time the thing the game waits for changes; `world.game.waitingSince` is the tick that wait began on. `world.game.over` is true once the night is over and its last line is said.
- `world.game.happenings` holds this tick's happenings. What happened as the night sat down is shown on tick 0 with that tick's own, so every system after the game sees all of it in a step.
- `world.hands.autoplay`: true while a made-up player plays the player's moves (autopilot, the way to a preset's start, a take that says so). In a night played by name his moves are added by name by `madeUpPlayerByName` of `src/core/standins/moves.ts`, after the real reader in the slot `moves`; in a night played by hands his hands make them and the real reader reads them.
- A press named `move:<json of a PlayerInput>` is a move named outright by a script or a test. The move reader passes it on to `world.hands.moves` on that tick. Example: `move:{"do":"knock"}`.
- `world.talk.coming` holds the lines the talk has decided on whose start tick has not come; `started` and `speaking` are as before.
- The game's streams of the seeded random are named `deal`, `man.<Name>`, `pace` and `player`. No other system may take those names; take your own (`createRandom(seed).stream("<your folder>.<what>")` through `ctx.random`).
- The systems are listed once, in `src/core/systems.ts`. Stand-ins live in `src/core/standins/`, one file per folder they stand in for, each marked at its top.
- Storage: one key, `vr-poker.memory`, version 1 (`src/core/storage.ts`). Not read and not written in capture.
- The address: `src/core/address.ts`, `readAddress(search, known)`; it returns the repaired values and the notes for the console.
- A take of the game: `src/capture/worldtake.ts`, format `vr-poker-world-take`. `worldAt(take, t)` is the world `t` ticks into the take; drawing reads that and nothing else.

### An action with a thing (B8051, Dec 15, 2026)

The table may write `{what:"activity",cue,id,at,on,speed}` to the current tick's
`things.happened` at the physical instant of an action. One start per action, not one
per tick of a held pose. The thing's id, contact position, target (seat or thing id)
and magnitude belong to the real interaction. The sound reads it in place. The game
receives only the named table actions, not sound-only contacts. In particular a
`pour.for` with a man's name goes through `pour_for` so his tell changes for the
correct number of hands, never through a second generic `thing` as well.

## I. The page and the frame interface as built (Dec 2, 2026, 1:20 AM MT)

- `window.vrPoker` has everything `kit/05-ARCHITECTURE.md` names: `ready`, `info`, `setFormat`, `setTier`, `setDiagnostic`, `setCaptions`, `loadTake`, `frame`, `still`, `setCamera`, `step`, `state`, `events`, `hands`. The Phase 0 extras stay (`png`, `reset`, `makeTake`, `measure`, `stats`), and two are new: `press(name)` gives a press on the next tick, `setAutoplay(on)` switches the made-up player.
- With a game preset, `state()` is the World of section A, `events()` is `world.sound.events`, `hands(rows)` takes `ScriptRow`s (`src/core/inputs.ts`) whose ticks count from the preset's start, `step(n)` steps the engine, `makeTake()` gives a take of the world. With a `phase0.` preset all of them work on the test scene as before.
- Presets of the game (`src/capture/presets.ts`, `gamePresets`): `night.first`, `night.later`, `night.later-after-bust`, `hand.ante`, `hand.deal`, `hand.before-draw`, `hand.draw`, `hand.after-draw`, `hand.showdown`, `hand.pot`, `hand.whole`, `keys.offer`, `keys.hand`, and the shop's: `shop.<thing>` for each of the eighteen things (it is bought and served) and `gag.<event>` for each other event of `script/shop_events.json` (107), each a later night from tick 0 with the gag of that name played (`src/shop/gags.ts`; the address's `gag=<event>` plays the same gag on any preset), and `shop.card.in-hand`, `shop.card.where-it-lies` and `shop.card.held`, a later night from tick 0 with the player's hands scripted to take the house card up and tap it, or to tap it where it lies (`src/shop/cardhands.ts`, a preset's `hands`: they give the hands' poses, what a hand holds and where the head looks, and no press; of a script given with such a preset only the presses are taken). `shop.card.held` is the same night with the card taken up and held to the eyes. A preset that starts later than tick 0 is reached by the made-up player playing the night from tick 0, without drawing; `info().game.startTick` is the night's tick it starts on. Ticks in a take and in `hands()` count from there; `world.tick` is always the night's own tick.
- With no preset in the address: `capture` opens `phase0.throw` (the helper commands name it), every other mode opens `night.first`.
- Modes: `live`, `autopilot` (the made-up player plays), `capture`, `probe` (the frame-time probe on the regular game). `face` is a stub when the face viewer is not in the build: `info().stub` says so and the page shows the live game.
- SUPERSEDED by section J: the drawing of the game is each folder's own `build` and `draw`; `src/capture/gameview.ts` is gone.
- Live play on stand-ins takes keys in place of hands (`src/main.ts`): A ante or call, B bet or raise, K knock, F fold, 1 to 5 mark cards, D draw, S show, Y stake the keys, L leave, H help. Each is a `move:` press or a watch press.

## J. The join (Dec 2, 2026, 2:20 AM MT)

- The list (`src/core/systems.ts`) holds the real systems of these folders in every night: things (the table's `system`), game, the three men, room, talk (`talkJoin` of `src/talk`, given the sound's `lineSeconds` and `lineReady`), sound, ui. The slots `hands` and `moves` are real in a night played by hands and stand-ins in a night played by name.
- A night played by hands (`makeSystems({ playerByHands: true })`, with `autoplayHands(playerHands(config, tablePort, engine.ctx.random), other)` of `src/hands/player-script.ts` as the engine's source) has `handsSystem(tablePort)` and the real reader `movesSystem(tablePort)`. Every night has both (the hands' step with both hands still is cheap; the lead's decision B41 of Dec 2, 2026 for the reader). `movesSystem` is the one reader of the presses `move:<json>` and of the watch's `leave` in every night. A night played by name (the whole-night tests, autopilot, the way to a preset's start) has, after it in the slot, `madeUpPlayerByName` of `src/core/standins/moves.ts`, which reads nothing and adds the made-up player's moves by name while `world.hands.autoplay` is on; `standIns` of such a set is `["moves"]`. MEASURED Dec 2, 2026: with the reader beside him, seeds 1 to 9 and 1987 each give the night on paper event for event, after two mends of the reader's keys (a stake the game already holds is not told; keys nudged awake where they lie are not a new stake).
- The engine draws: `engine.build(stage)` calls every system's `build` once, in the fixed order; `engine.draw(frameInfo, world?)` calls every system's `draw`. `buildSystems` and `drawSystems` do the same for a list without an engine. A folder's drawer may be kept at module level: one built scene serves every night of the page.
- The game's scene is `src/capture/gamescene.ts`: an empty scene, the stage the systems build into (`stage.scene`, `stage.standIn`), and the eyes at `world.hands.head`. The player's hands are drawn by the hands' own system, which is in every night's list; the scene draws no ball at a wrist (the lead's ruling B483, 3, Dec 5, 2026). The frame interface draws a game preset there for every sample, in live, autopilot and capture. In live and autopilot `frameInfo.frame` is -1; in capture it is the frame's number. The Phase 0 test scene is built only for `phase0.throw` and `phase0.still`.
- The views `still` and `sheet` read are listed in `src/capture/views.ts` as plain numbers (`from`, `aim`, `up`, `fovDegrees`): `room.v1`, `room.v2`, `room.v3` (from `src/scenes/room/views.ts`), `table.top`, `table.player` (from `src/scenes/table/layout.ts`). `info().views` lists the names. No name, or `eyes`, is the player's head.
- The frame interface: `ready` is a getter (a new promise after `reset()` to a preset of the other kind); `sit()`, `stand()`, `seated()`. In live mode no tick is stepped until `sit()`: the first view stands still at the night's first tick. Autopilot and capture do not wait.
- The page's start (`src/main.ts`), in this order: `mountPage(page)`; WebGL 2 is asked for (none: `showNoWebgl()`, and nothing of the sound is made); the sound's start (`await sound.prepare()`; a start that must fail shows `showNoSound()` on `cannot-decode`, else `showFailedStart()`; in capture `await sound.prepareList()` and no audio object); the stage and the night; `showGameFrame()` on the first drawn frame. "Sit down" calls `sound.sitDown()` before anything else, then `sit()`; standing up calls `sound.standUp()` and `stand()`. `canHeadset()` is false FOR NOW: the headset session is not joined to this page.

## K. A man's slice at a cut (Dec 2, 2026, 2:02 PM MT; the lead's ruling B237)

A cut is an action started over one that had not run out: on the puppet step it starts, the action before was not `idle` and `tick < actionUntil`. The game, a reaction or a line of his own can do it. The puppet writes what was going on into `world.men.<man>` on that step, so that a drawer eases out of the cut from the slice alone and keeps no history of its own. All of it is plain data, set only when an action starts, and it moves no tick of the game (`tests/men.cuts.test.ts` holds that over whole nights of seeds 2, 1987 and 3).

| Field | What it holds |
| --- | --- |
| `cut` | True when the action he is doing began at a cut. It stays true for the whole of that action. `actionSince` is the cut's tick. |
| `cutOf` | Null when `cut` is false. Else the action that was cut: `action`, `variant`, `since` (the tick it began), and `line`, `lineSince` (the line as it stood on that action's first tick: `lineId ?? lastLineId`, and `lineSince`). The step the action before had reached is `Math.floor((actionSince - cutOf.since) / k)`, with `k = clock.tickHz / clock.puppetStepHz`. |
| `carried` | What his hands held on the cut's tick and on the puppet step before it (a thing the cut action's keys put into his hand on the cut's very step was never drawn there: it stays where it was and is not carried), one row a thing: `what` (`glass`, `cigar`, `cards`, `deck`, `card`, `stack`, `roll`), `hand` (`L` or `R`) and `from` (where the stand-in had the thing then, room space, metres). A thing still on its way from a cut before stays in the list with the place it has reached. Empty when nothing was held and nothing is on its way. His fan at rest in his left hand is not in it: it stays in that hand. |
| `from` | As before: the stand-in's two hands and trunk on the action's first tick. |
| `before` | What he was doing before the action he is doing now, in `cutOf`'s shape (`action`, `variant`, `since`, `line`, `lineSince`), written at EVERY start, an idle's too, cut or not; null until his first start. `actionSince` is the tick the one before ended or was left. For a drawer whose own row is longer than the action (the action runs out while the row still plays), or whose idle rows move him: it eases out of the row it was playing. `idlePick` moves only when an idle begins, so at the start that follows an idle it is still that idle's number. An action that began and was followed on one and the same tick (an idle of no length, when a pick of his own follows the end of an action on the same puppet step) was never drawn and is never named in `before`. |
| `befores` | The starts before the action he is doing now, newest first, each in `before`'s shape; `befores[0]` is `before`. It holds a start for as long as the start over it began before its own mix was whole: the list goes down from the newest until a start that had run 9 puppet steps or more (`BEFORES_STEPS`; the stand-in's longest eased move at a cut, `CUT_MOVE_MOST_SECONDS`, 0.6 s) when the next one began (the newest: by `actionSince`), which is kept, and there the chain ends; 16 starts at the most (`BEFORES_MOST`): the rule keeps the newest 16 starts, lets the oldest go, and no step throws (the lead's B2622 (1), Dec 7, 2026; `beforesAfterStart` of `src/scenes/sal/puppet/system.ts`; till Dec 7, 2026 it was every start under 9 puppet steps before `actionSince` and the one before those, which is always the head of this list). Written with `before`, on the same starts; empty until his first start. For a drawer that eases out of a row: when an action starts inside the ease of the start before, the rows he was still easing out of are in this list (asked by the scene's third owner, Dec 2, 2026, 2:45 PM MT). The stand-in does not read it. |
| `beforesLong` | As `befores`, kept longer: every start whose `since` is less than 43 puppet steps (`BEFORES_LONG_STEPS`: the 34 steps the built men's pace of the look's turn of the shoulders lasts after a change of action, `shouldersBandAt` in `src/scenes/men/drawn.ts`, and the 9 of `befores`) before `actionSince`, and the one before those, where the chain ends; and on past that one for as long as `befores` goes (a chain of starts each under 9 steps after the one under it that reaches back past the 43, a player's knocking; `tests/men.beforeshead`), so it is never the shorter of the two. `befores` is its head, entry for entry, and is as it was. Written with `before`, on the same starts; empty until his first start. For a drawer that reads how a step of the action before this one was drawn while that action's own pace was still on: every start `befores` held when that action began is in this list on every such cut (the lead's B2549 (3), Dec 7, 2026; held by tests/men.pacebefore.test.ts). The stand-in does not read it. |
| `homing` | OPTIONAL: a cut sip, named until its walk home is over (the lead's rulings B2105, B2108, B2111, Dec 6, 2026). Absent on a slice until a sip of that man's is cut, and always absent on the slice of a man whose character does not ask for it (only Sal's does: `homing` of his `Character`, `HOMING_STEPS` = 40 puppet steps, `src/scenes/sal/puppet/character.ts`). Else the sip that was cut, in `cutOf`'s shape (`action`, `variant`, `since`, `line`, `lineSince`), and `cutAt`, the tick of the start that cut it. Written at a start that cuts a sip; kept as it is at every start less than 40 puppet steps after `cutAt`; null from the first start 40 or more puppet steps after it. A second sip cut while the first walk home still runs takes the field, with its own `cutAt` (he has one glass and one cigar, and they are where the second sip had them). The rule is `homingAfterStart` of `src/scenes/sal/puppet/system.ts`. `befores` drops a start once a later one is 9 puppet steps old; the built man walks a cut sip's glass and cigar home over up to 39 puppet steps, and finds the sip from this field at every draw, with no memory of his own. `cut`, `cutOf`, `before` and `befores` are written exactly as before. A reader that asks whether the man may still carry his glass from a cut sip reads `homing?.action === "sip"` beside `cut` and `cutOf`. |
| `idlePick` | The idle's own draw (B237 (3)): a whole number from 0 to 720719, drawn on the puppet step each `idle` begins, from the seeded stream `<unit>.idle` and from no other, so no other draw of the night moves. A drawer with idle performances of its own plays row `idlePick % rows` from `actionSince`; for any count of rows from 2 to 16 the row is never the same twice running (`idlePickAfter` in `puppet/system.ts`; `tests/men.idle.test.ts`). The stand-in does not read it. An idle is not an action: a move that starts over an idle has `cut` false. |
| `lineAtStart`, `lineSinceAtStart` | The line as it stands on the first tick of the action he is doing. Kept only so that `cutOf.line` and `cutOf.lineSince` can be written at the next cut. |

- The stand-in (`src/scenes/sal/puppet/pose.ts`): at a cut each hand's first move starts on the action's first tick and is eased in and out (smoothstep) over the first key's time, at most `CUT_MOVE_MOST_SECONDS` (exported from `pose.ts`; three times `PLAIN_MOVE`, 0.6 s, 9 puppet steps). A carried thing goes from `carried[].from` to its own place (`homeOf` in `pose.ts`: the cigar to his mouth, the glass to its place on the table, and so on) over the same time, unless the new action's hand takes it up again.
- A drawer that plays whole performances (the built man, `src/scenes/sal/built/`): `from` and `carried[].from` are the stand-in's places, not his. For him they say WHAT was held, not where. He finds the pose he was in from `cutOf` (the row as he named it while it ran, the step as above, held at the row's last step when the performance was shorter) and eases from it to the new action's pose over the same `CUT_MOVE_MOST_SECONDS`. The ease is drawing only: it changes no length and no tick.
- The bound the test holds: at a cut no hand and no held thing of the stand-in moves further in one puppet step than the same man's largest move of that thing inside a whole action of the same night (the smallest of the three seeds), and no held thing leaves a hand without a move of its own.
- `cutsForTest.eased` (`puppet/system.ts`) is the test's switch to step a night with the cuts as they were before. Nothing else may set it.

## L. A look's from-points: three for the faces, one for the stand-in (Dec 2, 2026, 2:46 PM MT; the lead's word of 2:30 PM MT; the fourth 6:06 PM MT)

A new look can begin inside the look before. The drawn head waits and then takes its seconds (`look.headFollowSeconds`), the shoulders longer, so each part must start from where it is. The face keeps no memory: the slice holds it.

| Field of `world.men[man]` | What it holds |
| --- | --- |
| `lookFromEyes` | `Vec3 \| null`. The room point his eyes aimed at on the tick the look began. |
| `lookFromPoint` | As before by name. Now the point his HEAD aimed at on that tick. |
| `lookFromShoulders` | `Vec3 \| null`. The point his shoulders aimed at on that tick. |

- Who writes them: `look()` and `init` of `src/scenes/sal/puppet/system.ts`, and no one else. `look()` takes the three from the faces' `lookFromNow(world, man, T, config)` (`src/faces/live.ts`), read BEFORE `lookPoint`, `lookAt` and `lookSince` are written, with `T` the tick the slice is written for. `init` writes the same straight-ahead point into all three.
- Null (the default of `stillMan`) means a slice of the old kind: the face starts the three parts from `lookFromPoint`. Never write `[0, 0, 0]` for "none": the face reads that as a point in the room.
- THE FOURTH POINT, `lookFromStand` (`Vec3 | null`; Dec 2, 2026, 6:06 PM MT, the lead's ruling). Where the STAND-IN's own head aimed when the look began: `tidy3(headPointNow(s, T, k))` of `puppet/pose.ts`, read in `look()` BEFORE any field of the new look is written, beside `lookFromNow`. `init` writes the straight-ahead point into it. Who reads which: the stand-in (`lookAt` and `headPointNow` of `puppet/pose.ts`) reads `lookFromStand`, and `lookFromPoint` only where `lookFromStand` is null; the faces (`src/faces`) read `lookFromEyes`, `lookFromPoint` and `lookFromShoulders` and never `lookFromStand`.
- Why two points for two heads. The stand-in's head arrives in 3 to 6 puppet steps (0.2 to 0.4 s); the faces' head waits 0.1 s and takes 0.5 s. From 2:46 PM to 6:06 PM MT the stand-in started from `lookFromPoint`, the faces' head. A look begun under 0.6 s after the look before then threw the DRAWN head (`pose.facing`, what `draw.ts` turns the head by) back toward the look before in one step. MEASURED by `src/capture/testing/looktick.ts`, whole nights of seeds 2, 3, 1987, main 7c7f3f10 | join 814db8cf | with `lookFromStand`: looks begun under 0.6 s after the look before whose first step turns the drawn head more than 0.5 rad 21 | 52 | 21, 32 | 71 | 32, 27 | 105 | 27; the largest such first step, Sal 1.3926 | 1.4991 | 1.3926 rad (join: seed 2, tick 15732, Donnie to deck, 12 ticks after the look before began), Vince 1.3009 | 1.3444 | 1.3009 (join: seed 2, tick 31964, Sal to deck, 12 ticks after), Donnie 1.3125 | 1.4043 | 1.3125 (join: seed 3, tick 95604, Sal to Vince, 12 ticks after). The faces' look (`lookAtTick`) is not changed by the fourth point. Held by `tests/men.lookstand.test.ts`.
- MEASURED in the game itself, whole nights of seeds 2, 1987 and 3, every tick, the faces' `lookAtTick`, the largest turn in one tick: head yaw before 0.781 to 0.802 rad, after 0.054 to 0.060 rad (the config's seconds allow 0.1047); shoulders before 0.142 to 0.192 rad, after 0.0112 to 0.0117 rad (allowed 0.0194). The chained sha256 of `world.game` and `world.talk` did not move, and no bound of `tests/men.cuts.test.ts` moved by a millimetre.
- Since Dec 2, 2026, 4:40 PM MT the three from-points are written WHOLE, not rounded to 0.1 mm as the poses are (asked by the faces' fifth owner through the lead). A rounded from-point moved the part by up to 0.087 mm on the tick a look begins, more than the room the faces' test of the largest turn in one tick has. `lookFromNow` is plus, minus, times and one division on doubles, so the numbers are the same on every machine. `lookPoint` is as it was.

## M. The tick each tell was put on and taken off (Dec 2, 2026; `tellSince` 3:10 PM MT, `tellUntil` 9:20 PM MT; asked by the built man's owner)

`tells` says which tells show now. It does not say since when, nor when a tell taken off part way was stopped. A drawer with no history needs both to play a tell's row from step 0 and to ease out of it when the word is taken off mid-row.

| Field of `world.men[man]` | What it holds |
| --- | --- |
| `tellSince` | `Record<string, number>`. One key for each word of `tells`, in the same order, and no other key. The number is the tick the word was put on. |
| `tellUntil` | `Record<string, { since: number; until: number }>`. For each tell word taken off after showing: `since` is the tick it was put on (from `tellSince` before removal) and `until` is the puppet step it was taken off. Absent while the word is showing. |

- The tick is the tick the slice is written for, the same count as `actionSince`: a puppet step, and `world.tick` as every reader sees it on the step the word first shows or stops. `world.tick - tellSince[word]` is how many ticks a showing tell has shown (`clock.tickHz` ticks a second). When taken off, `Math.floor((until - since) / k)` is the step the tell's row had reached at `until`, and `Math.floor((world.tick - until) / k)` steps the ease out.
- A word already showing keeps its `tellSince` tick: the game saying it again does not move it. A word that is taken off leaves `tellSince` and enters `tellUntil` with `{ since, until }`. Put on again later, it leaves `tellUntil` and enters `tellSince` with the new tick. No word is ever in both `tellSince` and `tellUntil` at the same time.
- The defaults of `stillMan` are `tellSince: {}` and `tellUntil: {}`.
- Who writes them: the two places of `src/scenes/sal/puppet/system.ts` that read `r.tellOn` and `r.tellOff`, and no one else. Each is written as a new object, never changed in place.
- The stand-in does not read them. Nothing of `world.game` or `world.talk` reads them.
- The test: `tests/men.tells.test.ts`, whole nights of seeds 2, 1987 and 3 (silent lengths), every tick, the three men, plus a mid-row stop and restart.

## N. Sal's ordered rows whole, and the gate (Dec 2, 2026, 4:10 PM MT; the lead's rulings on item 116 of 3:38 PM and 4:00 PM MT, the manager's M78)

All of this stands behind ONE key, `game.orderedRowsWhole` of `config/showcase.json`. It is false today. With it false no line of this section runs and no field of it is written.

With the key true:

| What | Where | What it holds |
| --- | --- | --- |
| `ROWS_WHOLE_MEN` | `src/core/world.ts` | The men whose ordered rows play whole and gate the game: `["Sal"]`. Vince and Donnie come into it only with rows of their own and the manager's word (M78). |
| `world.men[man].engineUntil` | optional field | The tick the engine's own seconds of his action end. Written at each start. `actionUntil` may be later (below). Absent with the key false. |
| `world.men[man].actionUntil` | as before | For an action the game orders (kind "game") of a man of `ROWS_WHOLE_MEN` that has a built row: `actionSince` plus the longer of the engine's seconds and the row's drawn seconds, `drawnSeconds(unit, action, variant)` of the scene's `seconds.json`. Where the built row is shorter, the engine's seconds stand. |
| his queue | `world.men[man].queue` | An order that comes while such a row runs is put at the end of the queue and starts when the row is over, first come first run. None is dropped and none cuts the row. |
| the gate | `mayMove` of `src/game/system.ts` | A man's step waits while a man of `ROWS_WHOLE_MEN` other than himself is inside an action the game ordered (`tick < busyUntil`). The player's step (seat "You") is never asked. |
| `gameSystem().gateWaits()` | `src/game/system.ts` | `{ rows, bySeat }`: for tests and measures only, the ticks each seat waited and the row it waited behind. Not in the world, not in a take. |

- The three reactions and the sip are as they were: they are not ordered by the game and they gate nothing.
- The player's step cannot be held. So "deal the draw" for You may wait in Sal's queue while the game has already told the swap. The tick his hands begin it is `world.men.Sal.action === "deal the draw"`, `args[0] === "You"`, `actionSince`. The table's part (keeping the swap's cards waiting until that tick) is the table owner's.
- THE ROW'S LENGTH BY PLACE AND COUNT, AND WAY (ii) ONE SWEEP (the manager's M83; Dec 2, 2026, 6:30 PM and 9:25 PM MT). "The row's drawn seconds" above are read through `rowSeconds(unit, action, variant, args, self, draw?)` of `src/scenes/sal/puppet/rowseconds.ts`. It checks three keys of the scene's `src/scenes/sal/built/seconds.json` in order:
  1. `drawPieces` (way (ii) one sweep, when `draw` context is given from `drawRoundOf(world.game.view, place, count)`): `"drawPieces": { "sal": { "takeUp": s, "putDown": s, "cardByPlace": { "Donnie": s, "You": s, "Vince": s, "Sal": s }, "sweepByPlace": { "Donnie": s, "You": s, "Vince": s, "Sal": s } } }`. The first draw row with at least 1 card in the hand pays `takeUp + count * cardByPlace[place]`; later draw rows pay `count * cardByPlace[place]`; the last draw row of the round (Sal's row, or the last in-hand seat if Sal folded) also pays `putDown + sum(sweepByPlace[p])` for every place `p` that drew at least 1 card this hand (Sal too), including when Sal draws 0 cards after an earlier seat drew. A 0-card row that is neither last in the round nor after any card dealt returns `null` (engine's own seconds stand).
  2. `drawnByPlace`: `"drawnByPlace": { "sal": { "deal the draw": { "Donnie": [s1, s2, s3], "You": [...], "Vince": [...] }, "dealer draws": { "Sal": [s1, s2, s3] } } }` (seconds for 1, 2, 3 cards; entry 0 is one card).
  3. `drawn`: `drawnSeconds(unit, action, variant)`, as before.
  The scene's table has neither `drawPieces` nor `drawnByPlace` today, so nothing moves. `useRowTable` is for a test or a trial alone. The test: `tests/men.rowseconds.test.ts`.
- The test: `tests/men.rowswhole.test.ts`. Key false: the three standing nights, to the tick and the chained sha256. Key true: every ordered row whole, no order dropped, the player's step never held, no step held longer than the row it waited behind.

## O. Deferred live-page loading and silent lines (Dec 7, 2026; the lead's rulings B2250, B2264, B2309, B2345 (2))

Three optional fields on `src/core/world.ts` keep deferred live-page loading (sound and face files loaded after frame 0) from cutting into a line mid-way or letting "Sit down" press before the button's share is ready. All three are optional and absent unless used; none appears in a capture or in a normal loaded line.

| Field | Type / where | Who writes it | Who reads it | Meaning |
| --- | --- | --- | --- | --- |
| `notLoaded` | `SpokenLine.notLoaded?: true` on `world.talk.started` (`src/core/world.ts`) | `src/talk/system.ts` (copied from `said.notLoaded` when `lineReady(lineId)` was false at the line's start; never written in capture) | `src/sound/system.ts` (only to set `silent: true` on the matching `SoundEvent`) | Marks a spoken line that started before its voice or face file was in, so it stays silent for its whole silent length even if its files arrive mid-line. Absent when the line started loaded. |
| `silent` | `SoundEvent.silent?: true` on `world.sound.events` (`src/core/world.ts`, carried by `addSound`) | `src/sound/system.ts` via `addSound(world, { ..., silent: true })` when the matching `world.talk.started` row has `notLoaded: true` | `src/sound/player.ts` (`sync()` skips the row and records it in `skip(row)` without re-reading `lineReady`) | Marks a play row that must stay silent and must not be picked up late if its audio file arrives during the line's silent length. Absent on normal play rows. |
| `buttonReady` | `Page.buttonReady?: Promise<void>` (`src/core/world.ts`, page interface, not in `World`) | `src/main.ts` (live mode with shipped sound: waits for `sound.buttonReady()`, `facesButtonReady()`, and `waitForButtonLines(world, sound)` inside the button's decode bound) | `src/ui/page/page.ts` (`mountPage` disables "Sit down" with `aria-busy="true"` until `buttonReady` settles) | Gates the "Sit down" button until the button's share of sound and face files is in and opening lines have decoded (or reached the button's bound). Absent in capture and when sound is not shipped. |

## P. The row a man's face plays (Dec 7, 2026, 2:28 AM MT; the lead's rulings B2279 (2) and B2353 (6))

A man's step takes a line up for his body on his own puppet step alone. His face takes it up on the tick his step first reads the play in the world's talk, 1 to 3 ticks before that puppet step.

| Field of `world.men[man]` | What it holds |
| --- | --- |
| `faceLineId` | Optional in the type (a state made by hand may leave it out and is read by `lineId`), `string \| null`; null from his first tick (`stillMan`), with `faceLineSince` and `faceLineUntil` 0, so the keys of his slice stand in one order. The line his FACE plays. Written on every tick his step finds a play of his in `world.talk.speaking` (not cut, not ended); null from the puppet step on which his step finds none. |
| `faceLineSince` | Optional, a tick. That play's `startTick`. |
| `faceLineUntil` | Optional, a tick. That play's `endTick`. |

- Who writes them: `step` of `src/scenes/sal/puppet/system.ts` (the men's system), and no one else.
- Who reads them: `src/scenes/men/facerow.ts` alone (`faceRowAhead`, `faceRowWorld`), for the three built men's face players. Nothing of his body, of the stand-in, of `world.game` or of `world.talk` reads them.
- A state without them (a take or a world made before 0a9e9b4a, or `stillMan`'s default) is read as his body's three: `lineId`, `lineSince`, `lineUntil`. His body's three are written as before, on his puppet step alone.
- The breath stays his body's row's on the ticks the two differ (`withBodyBreath`), so his bones change on his puppet steps alone.
- The test: `tests/men.linewait.test.ts`, three nights of the page (seeds 2, 1987 and 3, the list read).
