# 14 · The men: faces and acting

Project: VR Poker.

How the three men are made to move, talk, laugh and look alive. This is the hardest part of the project and the part Brandon cares most about. Numbers are in `faces`, `acting` and `clock` in the config.

## 1. What Brandon said

- Dec 1, 2026, about 6:10 PM MT: "I think probably the biggest part of this application is going to be animating the people correctly I mean their facial expressions have to be really good then laughing, smiling, and just in general all the different facial expressions that they're going to use while talking. If we need to build this in blender, that's totally OK. I'm gonna let you research and figure out the best way to do this whether we do it with code or blender first"
- Nov 30, 2026, 12:12 PM MT: "The people are done super well. They have good natural movements, a poll to choose from animations for throwing money down for looking at their cards, everyone feels alive."
- Nov 30, 2026, 12:47 PM MT, on the stop-motion look: "I chose it because it looked like the most doable within VR."

What follows is the planner's method, researched at his request and told to him on Dec 1, 2026, at about 6:27 PM MT. One thing in it changes a line he liked on Nov 30 ("talk with swapped mouth shapes"): the men now have full moving faces. The stepped, stop-motion movement stays.

## 2. The method in one page

1. Blender builds, code plays. Each head is built in Blender by script, with no window, and carries one standard set of face shapes. It is exported as glTF, where Blender's shape keys become morph targets, and three.js plays them in the browser and in the headset.
2. One shape set for all three men (`faces.shapes`): the 52 face movements in the ARKit naming, the 15 speech mouth shapes in Meta's naming, a few shapes of a man's own, and real parts inside the mouth and eyes (teeth, tongue, eyeballs, lids). The same names on every head, so one performance format drives all three.
3. Each man is sculpted to his own sheet. A ready-made head gives only the layout of points and the set of shapes (`faces.templates`). It is never the likeness. The four faces on each sheet (`faces.expressions.order`) are poses the finished head must reach.
4. Every line gets a face performance worked out ahead of time from its own sound: the mouth from the timing of the letters, the jaw from the loudness, a laugh from the pulses of the laugh, brows and nods on the words he leans on, the mood from the line's acting note. It is stored beside the sound file.
5. A live layer runs on top and whenever a man is silent: blinks, eye darts, where he looks, breathing, listening, his tell, his temper. It is what makes three men alive while one is talking.
6. They move in steps, like puppets shot a frame at a time: the face at `faces.stepHz`, the body at `clock.puppetStepHz`. Hands of the player, loose things, smoke and light are smooth.
7. Two choices are made by measuring, on Sal, before the other two men are built: which starting head, and which way of getting the mouth's movement (section 7).

Whether faces built in Blender run in a headset browser was his question. STATED: Blender's glTF exporter writes shape keys as morph targets ([Blender manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)); three.js plays a 52-shape face in its own example ([three.js face example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_morphtargets_face.html)) and keeps many shapes in a texture so their number is not capped at a handful ([three.js PR 22293](https://github.com/mrdoob/three.js/pull/22293)). UNKNOWN until measured: three such heads on a real Quest. Phase 0 measures what the workspace can (section 8); the real headset belongs to Plan 3.

## 3. The heads

- Built by script under `pipeline/blender/`, so any head is rebuilt from text. Exported to `public/assets/men/` as binary glTF, one film head and one rough head per man (`faces.budgets`).
- A head file over `repo.hostedFileMaxMb`: first store the shapes sparsely, then split the file, then use fewer points. Never fewer shapes.
- The likeness is the sheet: P1 and F1 for Sal, P2 and F2 for Vince, P3 and F3 for Donnie, L for their sizes. What makes each man himself is listed in `kit/02-SUBJECT.md`.
- They are clay. Thumb marks, tool marks and the slight unevenness of a hand-made puppet stay on the surface when the face moves. A shape that smears the surface, or makes clay look like rubber or skin, is a fault. Measure the stretch of the surface for every shape and keep the worst cases as crops.
- A ready-made human head looks like wax when it is only re-shaped a little. STATED from Brandon's earlier projects: faces from the same family of tools were sent back for that. So the template's face is sculpted over completely, and its shapes are corrected for each man in that man's script (under `pipeline/blender/`, so the correction is rebuilt from text) where his sheet needs it: Sal's heavy brows and jowls, Vince's hooded lids, Donnie's wide grin.
- Inside the mouth: upper and lower teeth, tongue, and a dark mouth interior. They follow the jaw, show in the open laugh, and never pass through lips or cheeks.
- Eyes: two eyeballs that turn, lids that close fully, and lids that follow the eye when it looks up or down.
- What each man carries on his face:

| Man | Carries | Rule |
| --- | --- | --- |
| Sal | One cigar in the corner of his mouth (settled S4) | `sal_cigarClench` holds it. He talks around it. The cigar moves with the lip, puffs are a face and chest action, and his tell is that the puffs come faster (`game.men.Sal.tell`). He takes it out for his biggest laughs and his longest speeches |
| Vince | A toothpick | `vince_toothpickBite` holds it. It rolls from side to side while he thinks and stops dead when his hand is good (`game.men.Vince.tell`) |
| Donnie | A mustache | It rides the upper lip through every shape and never slides or stretches. His grin with good cards is his tell (`game.men.Donnie.tell`) |

- The four sheet faces are presets: mixes of shapes, tuned per man until the rendered head beside the sheet panel reads as the same face. Other moods (section 5) are mixes built from these and the 52.

## 4. The bodies

- The men sit. They move from the hips up: lean, turn, reach, shrug, slump. Each has a skeleton with enough in the spine, neck, shoulders, arms and fingers to deal, bet, drink and smoke.
- Movement is pose to pose, like a puppet: a clear pose, a quick change, a small settle, held. Bodies step at `clock.puppetStepHz`. No floating, no sliding, no endless swaying.
- A pool to choose from, as Brandon asked. Every action in `acting.frequentActions` has at least `acting.actionVariantsMin` performances per man, in his own character, picked by seed and never the same one twice running. Sal's deal has its own variants. Rarer actions have at least one.
- The list of actions is: `acting.frequentActions`; every `act` and `detail` in `script/moments.json` that asks a man to do something; the hands-on and bought-thing answers in `kit/13-SHOP.md`; and each man's idle business (Sal with his cigar and ashtray, Vince with his toothpick and his cuffs, Donnie with his hair, his chain and his peanuts). The build writes the full list into `parts/PARTS.json` and none is left a stand-in.
- Each man moves like himself. Sal is short, broad and takes up room: big hands, big gestures, a whole-body laugh. Vince is tall and still: small exact movements, long holds, the eyes do the work. Donnie cannot sit still: quick, loose, leans in, talks with his hands.
- The men's hands hold real things: cards in a fan with the backs to the player, a glass, a stack. A man's fingers close on the thing and nothing passes through anything. Their cards and money are real objects of the game, not painted on.
- Where a man looks is never baked into a body action. Head, neck and eyes are aimed by the live layer on top (section 6), so any action can be done while looking at anyone.

## 5. The performance of a line

Made ahead of time by `npm run faces`, for every row of `script/lines.json`. Output: one small file per row in `public/faces/`, curves for the shapes of `faces.shapes` sampled at `faces.bakeHz`, plus head and brow accents and marked moments. The record of how each was made is kept with it. Nothing here is worked out while the game runs.

| Layer | Comes from | Notes |
| --- | --- | --- |
| Mouth | The letters and their timings, or the model, or both: whichever won on Sal (section 7) | Lips close on `faces.checks.lipsClosedOn`. The lower lip meets the teeth on `faces.checks.lipToTeethOn`. Each sound leans toward the next |
| Jaw | The loudness of the voice | Louder and longer vowels open wider. A mumble barely opens |
| Laughs and other wordless sounds | The pulses of the sound itself | Each pulse is a small jaw, cheek and shoulder beat. The sheet's open laugh is the peak of the biggest laugh, not the start of every one. Groans, sighs and gasps (`sound_lead`, `sound_mid`) have their own short shapes: a sigh empties the cheeks and drops the lids |
| Brows, lids, nods | The words he leans on: peaks of loudness and pitch | Small. One accent a phrase is plenty for Vince; Donnie gets more |
| Mood | The row's `how` note and `to` | A small fixed set of moods, each a mix of shapes, built from the four sheet faces. Each row is given a mood, a strength and where it changes ("outraged, then grudging, then a threat" is three). The table of moods and the mood of every row are committed data, made once and read through, not guessed at run time |
| The man's own shapes | Section 3 | Sal's cigar, Vince's toothpick |

- Stepping without losing the words. A lip closure can be shorter than one step. When curves are stepped, each step shows the most important moment inside it, and a closure always gets a whole step of its own. Stepping by taking whatever falls on the step's first instant is a fault: the men would mumble.
- A line that is cut off in the game stops on a closed or resting mouth within one step, never frozen open.
- Smiling while talking, talking through a laugh, talking around a cigar: moods and mouth are added together and then kept inside what the face can do, so a grin never tears a closure open and nothing goes past `faces.checks.maxShapeValue`.

### Lines with no voice yet

A row with no sound file still plays (`kit/11-TALK.md`, section 6). Its mouth is made from the letters alone, spread over the line's silent length, with the same moods and accents. It is marked `silent` in its file and is re-made when the row gets a voice. This is how the whole game can be played, filmed and judged before, and beyond, what the credit cap covers.

## 6. The live layer

Runs every tick for every man, seeded from the `faces` stream, added over whatever line or action is playing. Starting numbers: `faces.live`.

- Blinks: at uneven gaps inside `faces.live.blinkEverySeconds`, more often after a big look or a loud noise, never in step with another man.
- Eyes: small darts inside `faces.live.eyeDartEverySeconds`. The eyes lead, the head follows, the shoulders last.
- Where he looks: at whoever is talking; at the player when it is the player's turn or the player is spoken to; at whatever the player just did, within `talk.lookWithinSeconds`; at his own cards when he is deciding; at another man when a line is "to" him. He looks away again. Nobody stares at the player all night.
- Listening: the two men who are not talking react to the one who is: a slow look, a smirk, a shake of the head, a laugh under the line (the script's "under the line" rows and cues).
- Breathing: chest and shoulders at `faces.live.breathsPerMinute`, deeper after a laugh.
- Tells (`game.men`): they are in the face and hands, small and honest, so a player who watches can learn them.
- Temper: the step each man is on (`kit/13-SHOP.md`, section 6) shows in his face between lines.
- Order when two things want the same part of the face: a spoken line owns the mouth; the live layer owns the eyes and lids unless a line marks a look; a blink always goes through.

## 7. Two choices made by measuring

Both are made on Sal in Phase 3, before Vince and Donnie are built, and written into the Look lock with their numbers.

### Which starting head

- Candidates: `faces.templates.candidates`. Fallback: `faces.templates.fallback`.
- Build Sal's head from each, to the same point: sculpted to P1 and F1, all shapes present, the four presets tuned.
- Judge: the four presets beside the four panels of F1, by fresh reviewers who get files only; each of the 15 mouth shapes shown as a still to a fresh reviewer who is asked which sound it is; the surface stretch measure of section 3; and the hours each cost. The better one is used for all three men.
- Licences are recorded in `ASSETS.md` before either is used. A tool whose code is under a copyleft licence stays in `pipeline/` and is not shipped; only the exported models are.

### Which mouth

- Candidates: `faces.curveSources.candidates` (`letters`, `model`, `hybrid`).
- Run all three on the same voiced Sal line from the early pieces (`faces.earlyPieces`), on the same head.
- If no voiced Sal line exists when the choice is due, nothing waits: the letters route is used on silent timing (`talk.silentCharactersPerSecond`), the Look lock says so, and the choice is run again when a voiced line exists.
- Score on the mesh, with no camera, by `faces.checks`: the share of closures reached (the gap between the lips at its smallest, as a share of the open gap, measured at the middle of the mouth, away from the cigar); the share of lip-to-teeth sounds reached; how well the jaw follows the loudness; nothing past the top of a shape's range.
- Then fresh reviewers who can watch video with sound judge the three clips for whether the mouth says the words. If none can, they get sheets of frames with the word under each frame, and the status says the motion was not watched.
- The winner makes every line. If none passes the checks, the letters route is kept and worked on, because it is the only one whose closures can be guaranteed.

## 8. What Phase 0 measures

Each is logged MEASURED in `kit/PROGRESS.md`, with what was tried when it fails.

- The build installs Blender itself (the official release, or the `bpy` wheel) and, if the workspace has none, a browser for the driver, into a git-ignored folder, and records the versions (`kit/08-BUILD-ORDER.md`, Phase 0). Then: Blender runs with no window in the workspace; a test head with every name in `faces.shapes` exported to glTF, its size, and the same file with sparse storage.
- three.js loads that head, finds every shape by name, and moves them; three heads at `faces.budgets.film.headPoints` morphing at once in the workspace browser and in the headset emulator (Quest 3 profile), in milliseconds a frame.
- The voice calls on the two early pieces, made after the price test (`elevenlabs.priceTest`; `kit/12-SOUND.md`, section 5): whether timing data comes back for every character, how the bracketed directions and the wordless sounds appear in it, and whether a scene can be cut cleanly into rows (`kit/11-TALK.md`, section 7).
- The speed of the model candidate on the workspace's processor, in seconds per second of sound, and its licence file saved.
- The pronouncing dictionary the letters route uses, and its licence.

## 9. Checks

Machine checks, run by `npm run gate` from Phase 3 on. None needs a camera.

- Every row has a performance file, and every file's shapes exist on its man's head.
- Closures, lip-to-teeth, jaw and range by `faces.checks`, over every voiced line, reported as shares with the worst twenty lines listed.
- After stepping, every closure still has its step.
- Teeth, tongue and eyeballs never pass through lips, cheeks or lids, for every shape alone and for the mixes the moods use.
- Lids close fully in a blink. The mustache stays on the lip, the cigar and the toothpick stay held, across every shape.
- Every action in section 4 exists for every man it belongs to, with its variants, and no hand passes through what it holds.
- The same seed and input give the same faces, tick for tick.

A viewer for people: `?mode=face` plays any row on any man, stepped or smooth, with the shapes on sliders and the sound. Brandon gets its address in the status that carries Review stop 1.

## 10. What Brandon sees first

Review stop 1 (`kit/08-BUILD-ORDER.md`, Phase 3): Sal finished at the table beside his sheet, talking in his real voice, laughing and looking at the player; the same clip stepped and smooth, side by side, with the build's pick named; the four presets beside F1. His notes on the face are severe faults in his words and come before anything else on the men.

## 11. Sources

STATED, read at planning on Dec 1, 2026. The build re-reads what it relies on and records what it measured.

- Morph targets from Blender to the browser: [Blender manual, glTF](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html), [three.js PR 22293](https://github.com/mrdoob/three.js/pull/22293), [three.js face example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_morphtargets_face.html), [Meta WebXR performance practices](https://developers.meta.com/vr/documentation/web/webxr-perf-bp/).
- The 15 speech shapes: [Meta viseme reference](https://developers.meta.com/vr/documentation/native/audio-ovrlipsync-viseme-reference/). A working browser lip-sync built on them: [TalkingHead](https://github.com/met4citizen/talkinghead).
- Starting heads: [MPFB2 FaceService](https://github.com/makehumancommunity/mpfb2/blob/master/docs/services/faceservice.md), [MakeHuman licence](https://static.makehumancommunity.org/about/license.html), [ICT-FaceKit](https://github.com/USC-ICT/ICT-FaceKit).
- The model candidate: [wav2arkit_cpu](https://huggingface.co/myned-ai/wav2arkit_cpu). The 52 names: [MediaPipe Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker).
- Voice timing: [ElevenLabs dialogue with timestamps](https://elevenlabs.io/docs/api-reference/text-to-dialogue/convert-with-timestamps), [Text to Dialogue](https://elevenlabs.io/docs/overview/capabilities/text-to-dialogue), [audio tags](https://elevenlabs.io/blog/elevenlabs-audio-tags-list).

The inner workings are the builder's. A better way to any of this is allowed when it passes the same checks, keeps the shape names and file places above, and is logged; the manager is told when one of the two measured choices goes another way.
