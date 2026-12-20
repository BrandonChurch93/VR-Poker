# B14770 — two registered free returns

Both men touch the ten at the last held tick. Donnie looks at it before contact, not during contact. Vince's hands still intersect the moving bill after release, just as in the control. This is a measurement of two throws, not a quality verdict.

- Combined B14769: 73cac81a826a385123676e4051cce6f178ae027d, tree c0a6863711e7740121187536d903b7ee8507e383.
- Control B14767: 802f114e207b3ee382032ad9355de4de2dd112cf, tree b8b7c1f291d4efbf9c901b0ff5a01db9542f629b.
- Proof only on public base ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. No gameplay sources or private parents included.

## Registration and capture

Night.later, seed 1987, timed list on disk, autoplay, scripted player. At the before-draw deal with five settled cards and a live pot, take the top sleeping ten, toss toward ±1.4, 1.1 and rest. No forced return, teleport or edited world state. Once settled, take it with the opposite hand.

| Player throw | Table exit | Release | Floor | Man pickup | pathT0 | Last held | First air | Settled | Regrab |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Right / Donnie | 1127 | 1207 | 1234 | 1243 | 1282 | 1283 | 1284 | 1323 | 1364 left |
| Left / Vince | 1081 | 1152 | 1179 | 1186 | 1231 | 1232 | 1233 | 1262 | 1309 right |

The eight whole PNGs show the final held state (close) and first air (seat), one of each per man per tier. Capture used overlapping windows of registered states and frame 8, not a hand-authored pose. Each sidecar's PNG hash, commit/tree and money position, orientation and location were checked against the file and sequential trace. The rough sidecars retain the recorder's default agent label “lead”; B14770 made both sets.

## Measurements

The index joint is index_3_R, not a fingertip surface. Distances below are in mm. Face gaze means the drawn gaze point is within 10 mm of the stack centre while the stack is the look target, not a measured pupil ray. The control never met that condition on either hold.

- Donnie: minimum joint-to-centre 144.582 → 13.000 (4.46 outside the oriented box at 1283). Face on ten at 1279–80; cards at 1281–83, then pot and scheduled knock at 1284. No control right-hand triangle crossings. Combined right-hand triangles cross the rendered bill only at 1282–83: rough 33/45 faces, film 24/35; of these, 30/24 and 21/18 include distal index vertices. No left contact or continued crossing on first air.
- Vince: minimum 3.000 → 3.000 at 1232. Face on ten at 1224–32, then You. Right hand crosses at 1227–36, distal index at 1229–36. Left hand crosses at 1228–34 rough and 1227–34 film. Thus four airborne ticks still overlap the right hand, two the left. All 17 surface samples per tier match control exactly.

| Maximum successive step, control → combined | Donnie | Vince |
| --- | ---: | ---: |
| Right wrist | 50.216 → 57.672 | 40.123 → 40.126 |
| Distal index joint | 41.312 → 134.956 | 37.835 → 38.999 |
| Held ten | 51.444 → 50.000 | 47.361 → 47.361 |
| Ten from last hold through landing | 42.755 → 42.755 | 35.725 → 35.725 |

Both wrists remain below BAR_MM 60, but Donnie's index moves 134.956 into the knock at 1284. Combined left wrist peaks are 2.491 and 12.283 respectively. Wrist positions are not invariant: Donnie L differs by up to 22.037 from control at samples within 1264–79; Vince L/R by up to 4.952/2.694 at 1244–51. Donnie's stack centre differs only at 1244–82 (maximum 158.175); pickup, final held point, flight and regrab agree. Vince's entire stack trajectory and both throws' orientations agree.

## Scope and reproduction

Run the probes from the root of the corresponding clean checkout with the evidence scripts in the same ignored directory. Use node_modules/.bin/tsx followed by the script path, rough or film, then an ignored output JSON path for the two measurement scripts. For views.mts pass only the tier and use the combined build. The scripts require the project's assets and dependencies.

- audit.mts → fresh-* (combined) and control-*.json (excluding surface files). Each night runs 1700 steps. Forward draw from release through regrab, reverse draws of serialized worlds (158 per side per tier), and independently rebuilt rigs and tables at selected states. Zero reverse or cold sample differences; combined 11 cold checks per side per tier including pickup −1/0/+1, last hold, first air, landing and regrab. This compares the recorded fields, not framebuffer equality. The skin check here uses posed triangles against an oriented stack box.
- surface.mts → surface-* and control-surface-*. Independent pathT0 ±8 inclusive check of the actual instanced stack and both skinned hands. Select faces touching vertices weighted most strongly to hand or finger bones, transform posed triangles into the registered bill's local coordinates, and intersect against a BVH of cloned bill geometry. Counts are crossing hand faces, not area or grip force; nearest fields use vertex-to-surface distances in model units ×1000. Combined instance centres agree with sequential world positions within 0.00004 mm.
- One came_back event per throw. One stack.You.12, owner You, pile, worth one ten, one matching table instance, no duplicate man row. Not grabbable during the hold; available from first air. Pot 40 / four tens, all seats 190 / nineteen tens at pickup and regrab. No skipped controls.
- Schedule and money hashes match the quiet run; repeated simulation summaries agree. Across builds the same side has matching schedule, money, recorded player input fields and final saved look/business streams for all three men. Schedule covers stage, turn, step, pending actor/action, next tick and men's actions, start times, variants, lines and busy deadlines from deal registration onward. This does not establish equivalence of unrelated streams or other seeds.
