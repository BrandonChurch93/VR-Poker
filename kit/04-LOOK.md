# 04 · The look

Project: VR Poker.

## 1. The bar

Brandon's words:

- Nov 30, 2026, on the setup form: "Everyone has like whiskey glasses and they're smoke in the air. It's a little grimy"
- Nov 30, 2026, 12:12 PM MT: "The atmosphere is also super important. First we need to settle on the art direction and style and then we really need to make sure it's like super refined intensely texture so it looks beautiful."
- Nov 30, 2026, 12:49 PM MT: "we record framed by frame so no matter what it's beautiful crisp 1080 P or even 4K quality and it will look insanely good."
- Nov 30, 2026, 2:22 PM MT, on the eleven Round 4 pictures (the fourteen in `keys` are those eleven and H3 to H5 of Round 5, which the planner locked): "Round four just finished and it looks great!"

How these are read: the look is stop-motion puppets on a miniature set, filmed for real: three clay men at a card table in the back room of a bar, in the 1980s, under one low lamp, in smoke. It is finished to the level of a puppet feature film, not a web demo of one.

- The approved images (`kit/06-ASSETS.md`) are the bar made concrete. When words and an approved image disagree, the approved image wins except on settled differences.
- See `kit/shared/HOUSE-RULES.md`, Seeing the work (rules 3–3c): aim is 9, minimum is 7 [HOUSE-RULES.md, 3]; a 7 matches at least the weakest picture from work Brandon has called done, with no open severe fault, and a 9 beats all of it [HOUSE-RULES.md, 3a; kit/shared/quality-bar.md, rule 36]; Brandon's eye beats critic scores [HOUSE-RULES.md, 3c].
- Never (the planner's list, from the pictures): smooth plastic toys; realistic human skin; flat cartoon shading or outlines; clean new surfaces; bright even light; an empty dark where the room should be; anything cute or childish; a real brand, a real bill, or a real person's face.

## 2. What sells the subject

Most important first. Each line names what gives it away when it is wrong.

1. Faces that act (`kit/14-FACES.md`). Wet eyes with a highlight from the lamp that look at the player; lids, brows, cheeks and jaw moving together; something going on in a face between lines. Gives it away: a mouth that flaps on a still face; eyes that stare through the player.
2. Clay made by hand. Matte and slightly waxy, with soft shadow edges. A fine stipple, small dents, tool lines in the brows and hair, soft seams where parts join, edges that are never perfectly straight or round. The marks are small beside a face, as on F1 to F3: a thumbprint as big as a cheek would make the men toys in a hand. Gives it away: an even noise over everything; a perfect sphere of a head; shine.
3. Puppet shapes at a man's size. The men sit as big as real men, with the build of puppets (picture L): large heads and hands, short thick fingers, simple strong shapes. Gives it away: realistic anatomy; thin fingers; three men of one build.
4. Cloth that was sewn small. Pinstripes a little uneven, thick seams, a stiff collar; leather with creases and worn edges; satin with broad soft highlights; ribbed knit; denim with its weave, its stitches and a metal button. Gives it away: a pattern painted on a smooth body; cloth passing through an arm.
5. The lamp's pool. Bright on the felt and gone quickly beyond the rail. The men are lit from above and a little in front, with soft shadows under brows, noses and chins. The walls are dim and the corners nearly dark, yet every shape in them can still be made out. Gives it away: the far wall as bright as the table. This is what held the Metal Cabin test at 6.
6. The pink neon through the beads. A second colour on the door frame, the wall beside it and the floor, and along the edge of each man's head and shoulder on that side.
7. Smoke. It hangs under the lamp and shows the light; threads rise from the cigar and the ashtray.
8. Wear. Two-tone plaster that peels and stains; burns and rings in the felt; tape on the rail; scuffed crates, dented kegs, dust on the shelf. Nothing in the room is new and nothing is evenly dirty.
9. Small things that hold at arm's length. Printed bills with paper bands; cards with a printed back and soft corners; thick-bottomed glasses with whiskey that catches the lamp; a brass lighter with wear on its edges; labels with made-up names.

Study references: photographs and frames of real stop-motion puppets, miniature sets and clay under one lamp, and of real card tables and back rooms of the 1980s (`work.studySources`, in `references/cache/`). Rejected directions are in `references/drafts/` and in `kit/02-SUBJECT.md`.

## 3. The light

- The key is the green enamel lamp that hangs low over the middle of the table on its chain: one warm bulb. It lights the felt hard, and the men softly. Hands, glasses and stacks throw soft but definite shadows on the felt.
- The second light is the pink neon behind the bead curtain in the doorway behind Sal. It never lights a face from the front.
- The fill is very low: what the walls and ceiling give back, a little cooler than the lamp. The fan turns slowly and its shadow is faint.
- Small lights: the cigar's ember, brighter on a draw; the lighter and a match; the radio's dial; and the things from the buy menu that burn or spark (`kit/13-SHOP.md`). Each lights what is near it for as long as it lasts.
- Lamp off (the chain): the neon alone, with the embers. The men are dark shapes edged in pink, and their eyes can still be found.
- Shadows stay deep without crushing; the main shapes read clearly on a phone.
- The amounts are measured, never guessed: patches of the frame against the same patches of V1 to V3 (`kit/03-METHOD.md`, The room and its light), with the numbers in `look.file`.

## 4. The lens and camera

- The camera is the player's eyes at the seat (`seat`). In a headset the headset sets the view. In `capture` the view is `formats.seatFovDegrees` wide.
- Depth of field: none in a headset. In `capture`, a gentle one as in V1, focused on what the player is looking at. It never softens a man who is speaking or the cards in the player's hand.
- Movement: the head of a seated person. It looks before the hand reaches, it is never perfectly still, and it never jerks, shakes, cuts or zooms. Cinematic cameras belong to the trailer's plan; this plan gives it free cameras through `FILMING.md` (`kit/01-BRIEF.md`).
- Motion blur: a film shutter across the tier's samples for hands and loose things. The men are stepped like puppets and get none (`clock.note`).

## 5. Exposure, tone and colour

- Work in linear light with a filmic tone curve and a single grade across the project, locked on the look sample unit ("Look lock", `kit/08-BUILD-ORDER.md`).
- The colours are the pictures': warm ivory from the lamp, deep green felt, red-brown leather, cream over grey-green on the walls, pink neon, purple-grey pinstripe, black leather, cream satin, denim blue, amber whiskey, brass.
- Blacks are never crushed and whites never clip except the bulb, the core of the neon tube, embers, flames and sparks.
- Avoid flat dark bands and fine noise that break into blocks under social-media compression.

## 6. Glow

- Bloom only on truly bright sources (the bulb under the shade, the neon tube, embers, flames, sparks). The haze around the lamp is smoke, not bloom. Never veil a face or add decorative flares.

## 7. Grain and banding

- Add fine, even grain after the tone curve and dither before final output so dark gradients never band. Never copy compression artefacts from reference images.

## 8. Samples (computed frames)

- Each computed frame averages its tier's samples in `tiers`, jittered across pixel, lens and shutter. Never lower `tiers.film` for speed; fix the technique instead. Which tier a judged still or clip is made at: `kit/07-QUALITY-BAR.md`, Judged views.

## 9. Diagnostic views

| View | Shows |
| --- | --- |
| `standins` | Every stand-in part in a flat warning colour |
| `ids` | Flat colour per part or layer |
| `albedo` | Base colour before lighting |
| `normals` | Surface normals |
| `depth` | Distance from camera |
| `light` | One light group alone (`look.lightGroups`) |
| `texels` | Texture detail per pixel from the seat and at a face-filling distance |
| `shapes` | Which face shapes are on, and how far, per man |
| `gaze` | Where each man's eyes and head are aimed |
| `grips` | Where a hand overlaps what it holds, and the table |
| `colliders` | The shapes physics uses |
| `captions` | The area each caption may use, the faces and the player's cards |

## 10. The ladder

After 2 rounds in a row with no gain on a scene, stop tuning and change how it is made [quality-bar.md, rule 16]. A gain means what `kit/07-QUALITY-BAR.md`, The critics, Until the sets exist, says. After 2 more rounds with no gain following that change, flag it in the `Decision needed:` line of the next status, show it beside the approved picture, ask the quality check question for that scene alone, and move to the next lowest scene [quality-bar.md, rule 17]. Nothing waits for the answer, and the unit is then `parked`. Log every rung.

1. Fix camera/framing fit, light rig, or grade against the approved image.
2. Change the technique for the failing part (`kit/03-METHOD.md`).
3. Restage within the approved composition so the weakness is not where the eye lands.
4. Enter the fallback chain (`kit/03-METHOD.md`, The fallback chain).

When a picture looks wrong, check these first:

- Reads as plastic: the clay is too smooth or too shiny, or the shadow edges are too hard.
- Reads as a video game: the light is too even, the corners are too clean, or the men are too still.
- Reads as a toy: the marks on the clay are too big, or the depth of field is too strong.
- A face reads as dead: the eyes have no highlight, do not move, or do not meet the player's.
