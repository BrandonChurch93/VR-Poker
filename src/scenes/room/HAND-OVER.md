# The room: hand-over of the second owner (Dec 2, 2026, 4:40 AM MT)

Every line is MEASURED, STATED or UNKNOWN as marked. Nothing here says the room is good: what was measured and what
differs from the approved pictures is in `DISAGREEMENTS.md`.

## The one command

`bash pipeline/blender/room/make_room.sh` makes the room from nothing: Blender if it is missing
(`pipeline/blender/install.sh`), `room.layout.json` from `layout.ts`, then for the rough and the film set the shapes
and the light map of three groups into `public/models/room/`, then the room's tests. MEASURED: about 8 minutes a set
on 4 cores with no graphics card (film 8 min 6 s; rough 7 min 40 s alone on the machine), so about 17 minutes;
Blender's install 74 s the first time. STATED: the script itself was not run end to end; each of its lines was.

## The numbers

- Views (`fit.ts`, `FITTED`; eye 0, 1.2, 0.9; the upright angle is `eyesFovDegrees`): V1 yaw 0, pitch -10.1; V2 yaw
  60.0, pitch -19.5; V3 yaw -68.9, pitch -27.6 degrees. `tests/room.views.test.ts` holds every measured landmark
  within its stated number of pixels. The engine's aim for V1 is 10.6 degrees down: the two agree to half a degree.
- Shell (`layout.ts`, `shell`): xLeft -1.3, xRight 2.5, zBack -2.0, zOutside 2.0, ceiling 2.6 m. Door 0.9 by 2.04 m at
  x 0.765. Shelf 1.47 m up (V1). Lamp's rim 1.53 m up.
- Light map (reached: the three groups, not the fallback): one PNG a set, 2048 by 2048, 48 samples, lamp in red, neon
  in green, fill in blue; rough 2,051,421 bytes, film 2,103,138 bytes; shapes with UVs 1,070,256 and 6,946,868 bytes;
  all under `repo.hostedFileMaxMb`. Seconds by group in `pipeline/blender/room/README.md`.
- Rough set: 24,826 triangles (budget share proposed 40,000). Lamp-off: MEASURED, the lamp's group goes out with
  `world.room.lamp.level`.
- Tests: `npx tsc --noEmit` clean; the room's tests are `tests/room.*.test.ts` (54).

## What is a stand-in or not yet

Stand-in: the alcove behind the beads (a box); every surface's colour (one plain colour times the baked light: no
material before the Look lock, B21); the gains in `LIGHT_MAP` (`shapes.ts`), which are the room owner's and belong
in `config/look.json`. Not yet: smoke in the lamp's light; stains, cracks and papers on the walls; KTX2 for the
light map; bounce light stored per group for the things that move (`kit/03`). No windows: `kit/02` says none show.
The whole list with what each picture shows: `DISAGREEMENTS.md`, Every thing the three pictures show.

## Where the pictures disagree (for Review stop 1)

- The shelf: 1.47 m up by V1, 0.96 m read from V3, where it sits in the middle of the frame with six bottles and the
  calendar. V1 was followed (B25); under the fitted V3 the shelf is above the frame and the wall is bare.
- The right wall: V1 shows no right corner (the look's is at 0.85 of V1's width); V2 shows a corner at 0.55 of its
  width (the look's at 0.36) and no doorway (the look's doorway and neon are at V2's left edge).
- The pink light: V1 has the neon behind the beads of the doorway; V2 has pink falling from high in the corner
  behind Donnie. MEASURED: the neon as V1 places it gives about 1.4 of 255 of red on V2's upper right wall for each
  unit of gain.
- The men: T's seats (0.86 m) draw the stand-ins larger in V1 than the picture's men, so they cover the shelf, the
  calendar and the dartboard. No seat and no table was moved.

## A fresh owner's next steps, in order

1. Read what the second owner did NOT read in full: `kit/00-README.md`, `kit/05-ARCHITECTURE.md`, every file of
   `kit/addenda/`, `kit/shared/quality-bar.md`, and `kit/shared/HOUSE-RULES.md` from "Portfolio Live link" on.
2. Run `bash pipeline/blender/room/make_room.sh` once and compare the four files' sha256 with the committed ones
   (UNKNOWN whether the light map is byte for byte the same on a second bake; the shapes are, MEASURED).
3. The neon's group: bake it with more samples than the other two (its grain shows as blotches from a gain of 3 up).
4. With the quality team: move the three gains into `config/look.json` (STATED: a gain of 1 on the 100 W bake of grey
   0.5 is 3.98 candela of a three.js lamp), and measure the fixed patches of `quality.measures.patchesPerView`.
5. The table's owner: row 1 of `kit/REQUESTS.md` (the table's stand-in `ROOM` should read the room's `shell`).
6. Not re-read under the fitted views: the peeled patches of the walls, the fan's blades (smaller than V1's), the top
   crate behind the kegs (0.22 of V1's height in the picture, about 0.265 in the look), the bottles' places (READ
   ROUGHLY: z -0.50 to -0.15 on V1, the layout has -0.68 to -0.18).
7. KTX2 for the light map; bounce light by group for what moves; the room's part of the live lights (`kit/03`).
8. Known to the lead, not the room's: `npm run still` needs `--preset hand.before-draw` for `room.v2` and `room.v3`;
   `layout.ts` cannot import `src/capture/views.ts` (a module cycle), so the test compares the two.
