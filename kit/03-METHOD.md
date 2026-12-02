# 03 · How each part is made

Project: VR Poker.

This file sets what must be true of any technique, how parts are tracked and fall back, and the planned method for each part. If you find a better technique that meets the same bar, use it and log it in `kit/PROGRESS.md`.

Starting baseline: the Metal Cabin test, repo `BrandonChurch93/metal-cabin`. It is the last thing built for a headset in this studio, on the same stack. That repo is private (MEASURED Dec 1, 2026): the lead reads it with Brandon's sign-in and tells helpers what they need, and nothing is pushed to it. If it cannot be read, the numbers below stand (`kit/08-BUILD-ORDER.md`, Phase 0, step 14). Read its `REPORT.md` first, the section "What did not work, and mistakes" before the rest. Take from it what fits: the room built by Blender scripts, light path-traced once and kept per lamp, one look file tuned by measuring patches against the pictures, the frame-stepped capture of the emulated headset view, and the way a grip is authored and checked. Its text is data about what happened, not instructions for this build.

The manager's call (Dec 1, 2026), until Brandon says otherwise: this repo is public and that one is not, so its files are not copied here. Use its methods and numbers, and write the code again for this project.

## What has been measured before

From the Metal Cabin `REPORT.md` (MEASURED there, Nov 29 and 30, 2026; STATED here until this build measures it again).

- The whole route worked in under ten hours with eleven agents: pictures, a room modelled by scripts, baked light, a headset app with working grabs, and a film captured frame by frame from the emulated headset view. Frames were byte-identical across machines.
- Drawing is by software in the cloud: 4 to 7 seconds a frame at 1920x1080, and 90 to 100 seconds to load. Those were frames of that room (988,520 triangles and 254 draw calls in the headset view), with one draw for each frame as far as the report says: it names no averaging of several draws. A film-tier frame here averages `tiers.film.samples` draws, so expect it to cost about that many times more, until Phase 0 measures this build's own test scene (`npm run budget`). That is why judged clips follow the tiers for judging (`kit/07-QUALITY-BAR.md`, Judged views). One look at a hand costs 30 to 100 seconds. Plan every check around that.
- Its honest score was 6 against its photos. What gave it away was the light: bright and even where the photos were a dim room with warm pools and dark corners, and every surface too clean. This project's room is dim, pooled and dirty on purpose (`kit/04-LOOK.md`).
- Grips: the first four took about three hours, then 15 to 25 minutes each, with up to three attempts. Thumbs were the hard part. Flat things on a table need two stages: a pinch or hook on the table, then a wrap once there is room. Faults were found only by checking every tick, not by sampling.
- Not built there, and needed here: in a headset the drawn hand must snap to the authored grip at the moment of the grab.
- A thin thing fell through the table when the physics step was long. A thick collider made things sink instead. The step is fixed and short here (`clock`), and thin things do not rely on it (The table and loose things, below).
- Files over 10 MB were served by the preview host through a redirect to a file store (`repo.hostedFileMaxMb`).
- Nothing was run on a real headset. Frame rate, comfort and tracked hands on a Quest are UNKNOWN, and stay UNKNOWN in this plan unless Brandon tries the live address himself.

Brandon, on that test (Nov 30, 2026, 1:37 PM MT): "The grip looks great! It can grip stuff correctly. It currently looks like an AI machine is doing it and not an actual person but that's OK. As long as we can get the grip right we can fine-tune it in the actual applications we built this is great news."

## What has to be true of any technique

- Match the approved images first in design, colour, light, scale, and mood. Where words and an approved image disagree, the image wins except on settled differences (`kit/06-ASSETS.md`).
- Real 3D and real motion: near things pass far things, surfaces react to light, and every judged frame has visible motion even with the camera still. Never slide a flat image in place of a 3D object except at the last resort of the fallback chain.
- Pure function of state: the game is stepped on a fixed clock from a seed and a list of inputs. The same seed and inputs give the same state at every tick, and a drawn frame depends only on its take, in any order, on any day (`kit/05-ARCHITECTURE.md`, Determinism). Nothing that reaches a pixel or a decision reads a wall clock.
- Portable rendering: WebGL2 core and only the extensions verified portable in Phase 0, so software rendering in the cloud matches a real graphics card.
- Stable at the size it is judged: no shimmer, crawl or flicker across frames, checked on frames at the size of the approved picture.
- One game, three tiers (`tiers`). A tier changes how a thing is drawn, never what it is, where it is, or what it does.
- Two-team folder ownership: see `kit/shared/quality-bar.md`, Two teams (rules 46 to 49). The build team owns the game, the talk, the hands, the sound, staging and timing; the quality team owns the shared look, materials, light, the men's surfaces and faces, and the grade. Cross-boundary changes go through `kit/REQUESTS.md`.

## The parts register and fallback chain

`parts/PARTS.json` lists every part, its unit, its state (`stand-in`, `built`, `fallback`), its files, and the hash of its stand-in files. Phase 2 creates it with every part as `stand-in`.

- A stand-in is a plain unlit placeholder that flags itself in code and data so the `standins` diagnostic view and automated checks find it. A placeholder anywhere in a scene holds its score at 4 or less [quality-bar.md, rule 35].
- The quality clock starts when the first scene has no placeholder left in it [quality-bar.md, rule 8]. Build work itself has no hour cap [HOUSE-RULES.md, 3].
- A part is more than a model. Every action of a man, every grip, every sound, every line's face performance and every bought thing's behaviour is a part with a row.

| Part or group | Unit | Method section |
| --- | --- | --- |
| Clay, cloth, hair, eyes (shared materials) | `sal` | The clay and the cloth |
| The lamp's light, the neon, the smoke | `sal`, then `room` | The room and its light; Smoke |
| Sal: body, head, face shapes, clothes, cigar, every action, every line's performance | `sal` | The three men |
| Vince and Donnie, the same | `vince`, `donnie` | The three men |
| Walls, floor, door, beads, fan, lamp, shelf, crates, kegs, radio, phone, calendar, dartboard | `room` | The room and its light |
| Table, felt, rail, chairs, the two side spots | `table` | The table and loose things |
| Cards, money, glasses, bottle, beer, ashtray, lighter, dice, keys, peanuts, cigars, cutter, matchbook, opener, caps | `table` | The table and loose things; Cards and money; Glass and liquid |
| The player's hands and every grip in `hands` | `hands` | The hands |
| The rules of the game, how each man plays, the talk engine | none (code) | The game and the talk |
| Captions, the watch and its help, the ranking card | `table` | Words in the world |
| The house card and the eighteen things | `shop` | The buy menu |
| Every sound and voice file, the mix | none (sound) | Sound and music |

### The fallback chain

A fallback is taken only when the planned technique fails `work.tries` tries, or when a unit has 2 rounds in a row with no gain and changing how it is made requires stepping down [quality-bar.md, rule 16]. Try in order, `work.tries` tries each:

1. The part's named fallback, written in its section below.
2. General fallback (visual parts): plain geometry in the right silhouette with generated colour, roughness and height or normal maps, lit by the scene.
3. Last resort (visual parts): the simplest honest shape that holds from the seat, with at least one real moving layer. For motion, light or code parts, step 1 is the last step and must always be buildable.

A part finished via fallback is marked `fallback` with what was tried, logged as an open item, and judged like any other part. A fallback never removes something the player can do; if it would, it goes to the manager first.

## Part-by-part methods

### The clay and the cloth

- Planned: one shared set of materials, built on Sal and reused. Clay: matte, slightly soft at the edges of shadow, with a fine stipple, small dents, tool marks and soft seams as real surface detail at the size the sheets show (sculpted where it is large, a height and normal layer where it is fine), never a noise pattern laid evenly over everything. Cloth: real weave at the right size for each cloth (pinstripe wool, leather, satin with its sheen, ribbed knit, denim), seams and edges as geometry, no cloth painted onto clay. Hair, brows and mustache: sculpted clay with comb marks, as on the sheets. Eyes: glossy, with a painted iris and a highlight from the lamp. Skin colour, cloth colour and the size of every mark are read from P1 to P3 and F1 to F3.
- Verification test: a still of each material on a test ball and on Sal beside the matching crop of the sheet, at the sheet's size, judged by fresh reviewers; a close-up at the film tier that still reads as hand-made at a face-filling distance.
- Named fallback: generated colour, roughness and height maps from the sheets on the same geometry, lit by the scene.

### The three men

- Planned: `kit/14-FACES.md`, whole. Blender by script builds each body, head and set of face shapes and exports glTF; the browser plays them. Each man is sculpted to his own sheets and stands at his height in picture L.
- Verification test: `kit/14-FACES.md`, section 9, and the judged views of each man's unit.
- Named fallback: `faces.templates.fallback` for the head; for an action, a simpler performance of the same action that still reads from the seat. Never a still man.

### The room and its light

- Planned: the room is modelled by Blender scripts from V1 to V3 and laid out by picture T; no downloaded room. The light is path-traced once into light maps and kept as separate groups (`look.lightGroups`): the lamp, the neon, the low fill of the room. The app adds the groups together, so the lamp can swing, dim and go out when its chain is pulled, and the room is then lit by the neon alone. Moving things (the men, the hands, everything loose) are lit by live lights that match each group, with shadows from the lamp, and by bounce light stored per group. Short-lived lights (the lighter, a match, the fireball, the flare, a firecracker) are live lights on top. The look numbers (strength and colour of each group, exposure, tone curve) live in one data file read at start, tuned by measuring patches of frames against the same patches of V1 to V3.
- Verification test: the three seat stills beside V1, V2 and V3 with the measured distance of `quality.measures.patchesPerView` fixed patches logged each round; the lamp-off still; a man's shadow falling on the table and the wall.
- Named fallback: a simpler bake (one combined light map and a darkening factor for lamp-off) with the same live lights.

### Smoke

- Planned: smoke is part of the picture in V1 and of Brandon's first description of the room. A slow layer that hangs under the lamp and is lit by it, and thin rising threads from Sal's cigar, the ashtray and a lit cigar in the player's hand. All of it a function of the tick, the seed and the disturbances recorded in the take (`kit/05-ARCHITECTURE.md`, Determinism). It answers the room: it swirls when a hand, the fan or a thrown thing passes, and it thickens a little through the night.
- Verification test: the seat still with and without smoke beside V1; a clip of `quality.clipSeconds` seconds in which the smoke moves without popping, banding or sliding with the camera.
- Named fallback: layered soft sheets that drift and turn, lit by the lamp, with the same threads.

### The table and loose things

- Planned: every loose thing is a rigid body with a believable weight, stepped on the fixed clock (`clock.tickHz`, `clock.physicsSubsteps`). Thin and fast things (cards, bills, darts, caps) never rely on the step to stay out of the table: they are swept along their path or laid to rest by rule. A thing that leaves the table lands on the floor or a wall and stays there until `kit/13-SHOP.md`, section 7, brings it back. Things at rest sleep and do not creep.
- Verification test: 10,000 ticks of scripted knocking, throwing and dropping in which nothing passes through the table, a wall, a man or the floor, nothing rests in the air, and the same seed gives the same end state twice on one machine. Whether two machines agree is measured in Phase 0 (`kit/05-ARCHITECTURE.md`, Determinism).
- Named fallback: for one thing that will not behave, authored arcs with a rule for where it comes to rest.

### Cards and money

- Planned: a deck of 52 with a made-up back that matches the pictures, each card stiff with a slight bend. The player's five lie in a row and pick up as one fan with faces to the holder (settled S7); single cards can still be pinched out of it. Sal's shuffle and deal are acted; each card flies, lands and slides to its place. Money is banded stacks and rolls of made-up bills (settled S10); a stack pushed over the felt drags and stops like paper, and thrown bills flutter.
- Verification test: the deal lands five cards in a row for each player within the tolerance of picture T; 1,000 scripted hands leave exactly 52 cards in the game; the fan shows backs to the men and faces to the holder from every seat.
- Named fallback: cards moved along computed paths only.

### Glass and liquid

- Planned: glasses and bottles that look like thick glass under the lamp. Whiskey has a level that follows what was poured and drunk, tilts with the glass, pours as a stream that follows the bottle's angle, overfills, and spills as a wet patch that spreads and dries. A knocked-over glass rolls and empties. Beer foams when opened. A drink in a man's face is a splash, a wet man and `shop.dryOffSeconds`.
- Verification test: a clip of pour, overfill, sip and spill from the seat; the level in every glass equals what the game's state says at every tick.
- Named fallback: level and tilt only, with a short authored splash.

### The hands

Brandon's words. Nov 30, 2026, 12:55 PM MT: "No, I don't wanna be a part of the trailer. We're just going to have to do a great job of simulating natural hand movement in the video." Nov 30, 2026, 12:57 PM MT: "we're going to have to get references for those hands. It's gonna need to match the character art of the other characters."

- The look: the clay hands and denim cuffs of H3 and H4, built with the men's materials. The cuff hides where a headset hand would end at the wrist. No ring (settled S9).
- In a headset: the clay hands follow the player's tracked hands, or his controllers. They are solid: a clay hand stops at the table, a wall or a man while the real hand goes on, and catches up when it can.
- Grabbing: every thing the player can hold has an authored grip in its own frame (`hands.coreGrips`; `hands.genericGrips` for everything else). When the player closes his fingers on a thing, the clay hand moves into that grip over `hands.checks.blendInSeconds` and the thing is held the way a person holds it. Flat things on the table use two stages. Letting go puts it down or throws it with the hand's real speed.
- Using: each held thing does what it is for with the natural movement. A glass tips to the mouth and the whiskey goes down. The bottle pours when tilted over a glass. The lighter opens and strikes with the thumb. The opener takes a cap off. A peanut goes to the mouth or is thrown. The fan is held up to look, turned to show, laid down or tossed.
- Reading the poker moves: the line on the felt, a knock, a toss and a slide are read from what the things and the hands really did (`kit/02-SUBJECT.md`, How the player makes a move). A move is forgiving: it is read by where things end up, not by a precise gesture.
- Scripted hands, for tests, previews and later the trailer: the same clay hands driven by a script instead of a person, through the same grab and use code. They must move like a person (`hands.motion`): the eyes go first, the reach is an arc that slows before the thing, fingers open on the way, a small settle after the grab, no two reaches alike, no straight lines and no constant speeds. This is what Brandon's "like an AI machine is doing it" asks to be fixed.
- At a desktop: mouse hands (`kit/05-ARCHITECTURE.md`, Modes) use the same grips and the same code.
- Verification test, at every tick and never by sampling: for each grip, a scripted reach, grab, use and put-down passes `hands.checks`; both hands and the head keep clear of each other; every move of `kit/02-SUBJECT.md` can be made with scripted hands, with mouse hands, and with emulated tracked hands in the Quest 3 profile. All three are stepped by tick and never wait on wall time (`kit/05-ARCHITECTURE.md`, Tests).
- When a grip is checked: each core grip (`hands.coreGrips`) is checked once the thing it holds is built. The house card, the cigar and the cigar cutter come later than the rest: the house card with the buy menu (`kit/13-SHOP.md`), the cigar and its cutter last (`kit/02-SUBJECT.md`, What the player can do, and what they notice).
- Named fallback: for one thing whose grip will not pass, `hands.genericGrips` with the thing held firmly and nothing passing through; logged as an open item.

### The game and the talk

- Planned: plain tested code with no picture: the rules and money of `kit/02-SUBJECT.md`, how each man plays (`game.men`), and the talk engine of `kit/11-TALK.md`. Built in Phase 1 and never changed to suit a picture.
- Verification test: `kit/08-BUILD-ORDER.md`, Phase 1 gate.
- Named fallback: none needed; this is always buildable.

### Words in the world

- Planned: three places show words, all inside the world and none floating free: captions near the speaker (`kit/11-TALK.md`, section 6; `captions`), the help card on the watch and the hand's name under the fan (`kit/02-SUBJECT.md`, Help), and the house card (`kit/13-SHOP.md`, section 3). One lettering and one soft backing made for this room, sharp at the film tier and readable in a headset at the rough tier. The page outside the game is plain HTML over the canvas.
- Verification test: every caption of a scripted night stays inside the view, off faces and off the player's cards; text height meets `captions.textHeightDegrees`; the reading test of `kit/07-QUALITY-BAR.md`, R8, on frames sized by `captions.readingPixelsPerDegree`; the page's controls pass a keyboard-only run.
- Named fallback: plain lettering on a plain dark backing in the same places.

### The buy menu

- Planned: `kit/13-SHOP.md`. Each thing is a part with its model, its grip, its behaviour, what it does to the room and the men, and how that comes back.
- Verification test: `kit/13-SHOP.md`, section 7, and the unit's judged views.
- Named fallback: per thing, the simplest behaviour that still gets the men's answer.

### Determinism and simulation caching

- Everything that moves is either a function of the tick, or stepped at `clock.tickHz` from the seed and the inputs. A capture is a preset, a seed and a list of inputs. It is run once without drawing and written down as a take (`kit/05-ARCHITECTURE.md`, Determinism): what every drawn thing needs at every tick, every sound event, and every disturbance of the smoke. Frames are then drawn from the take, alone and in any order, on any machine.
- The men's bodies and faces change pose on whole drawn frames (`clock.puppetStepHz`, `faces.stepHz`, and the rule in `clock.note`).
- Fast thin things (a thrown card, a dart, sparks, the bottle rocket) are drawn as short streaks across the shutter at the film tier, so a low sample count does not break them into dots. The stepped puppets get no blur.

## Sound and music

- See `kit/shared/HOUSE-RULES.md`, Music and sound (rule 17: the budget is `elevenlabs.cap`, set in Brandon's words) and `kit/12-SOUND.md`, whole. Voices: `kit/11-TALK.md`, section 7.
- No music is generated. The radio's pieces are in `audio/music/source/` with their licence in `ASSETS.md`.
- Live: sounds are placed in the room and mixed by `mix`. For a video: `npm run mix` makes a deterministic offline mix from the event log of the capture, by the same numbers.
- Plan every paid call and its cost in `audio/LEDGER.csv` before it is made (`kit/12-SOUND.md`, section 5). Record every kept file under `audio/records/` (`kit/06-ASSETS.md`).
- Listening limit: nobody in the build can be trusted to hear a mix. Verify length, clipping, loudness and spectral balance by measurement, label how it feels `UNKNOWN`, and give it to Brandon to hear at Review stop 2.

## The live picture

- The same scene, materials and code as the captured frames. `rough` is the tier that must run live, in a headset and in tests, with the smaller set of assets (`tiers.rough.what`; `kit/06-ASSETS.md`, Sizes and formats).
- Performance budgets: `budgets`. `budgets.rough` is what the rough tier aims at: it is recorded, not gated (`kit/07-QUALITY-BAR.md`, Measures). Cloud workspaces have no graphics card (`kit/shared/PERPLEXITY-FACTS.md`), so a real frame rate cannot be measured here. Give the page a frame-time readout (`?stats=1`) for Brandon's own machines and headset.
- Progressive loading: `kit/02-SUBJECT.md`, Performance and audio in the app. Never stall a frame while something loads.
- Deployment: the repo builds to a static `dist/` (`npm run build`). See `kit/shared/HOUSE-RULES.md`, Repos (deploy check). Hosting: `kit/05-ARCHITECTURE.md`.

## The interface

- Stack: the game has no interface outside the world. The page (title, "Sit down", How to play, Credits, the fallback sentence) is plain HTML and CSS over the canvas.
- Everything that animates in the world runs on the game clock, never browser timers, with fonts loaded before a capture.
- Captions can be switched off in a capture (`captions.captureSwitch`) so the trailer can set its own.
- Named fallback: plain unstyled accessible controls in the same layout with the same labels.

## Where image generation and other tools help

- Image generation: material sheets, height and normal maps, labels for the shelf bottles and the beer (made-up names only), the calendar, the card back and faces, the bills, the pictures on the house card, and working pictures of things with no approved picture (`references/working/`, never critic targets). Always pass the approved pictures as references. Limit: `work.takesPerAsset` takes per asset. Every kept file gets a row in `ASSETS.md`.
- Study references: real photos or footage of stop-motion puppets, clay, cloth, card handling, pouring and smoke, in `references/cache/` (never committed, never shipped), limit `work.studySources`.
- Video models: motion study only, never for a shipped frame.
- Headless Blender: everything modelled, by script, so every model can be rebuilt from the repo. Image-to-3D tools: allowed for small props only (a dart, a flare, a cap), cleaned up and re-surfaced in the room's materials; never for a man, a hand or the room. A tool that fails `work.tries` times is dropped for that part.
- Tuning cap per part per round: `work.tuningLooksPerPartPerRound` low-tier looks.
- Attach generated working pictures as files in delivered status messages (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4).
