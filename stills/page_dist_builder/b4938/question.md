# The eleventh card job (B4938): what it reads, written before the job

Written 5:21 to 5:23 AM MT, Dec 9, 2026, before the job is sent. ONE T4, submitted once, never resubmitted. The function's own limit is
15 minutes (my choice: the order names none; the plan is 6 to 9 minutes; the tenth took 174.9 s). The game's folder built from
cc39f475 (the same file jobs 8, 9 and 10 used). No change in src, no file of the game touched, no size changed in src, no bar
moved, no row retaken. These are readings; nothing here is a row with a bar. Both reload rows stay NOT MET by name and the bar
of 5 s stays, whatever (4) reads. The cause of the empty maps stays UNKNOWN by name.

Tools (beside this file under tool/): eleventh.mjs; eleventh.page.js (the tenth's reader with two changes: its count of what
the page holds is left out, so that no call of a timed frame passes through the reader, and the block "the eleventh" is added);
job_eleven20.py; wait_eleven20.py.

## The page

A FRESH browser and a fresh seated page for each load, opened as tests/page.b3635-reload opens it: 1280x720,
/?tier=<tier>&seed=7&sw=0, the frame limit on, #sit clicked.

- 512: nothing is set (the size in src).
- 1024, 2048: in the reader only, each top light's map size is set the moment the light is first found (a look every 10 ms
  and before every frame), and never switched after. The reader says for each light where it was found, how many frames had
  been given to the page, and whether a map of it was already made. MEASURED under software (5:15 to 5:19 AM MT): the lights
  are found after 44 (rough) and 59 (film) frames given to the page before the seat, 0 frames at the seat, no map made yet.
  So "before the first frame" is read here as: before the first frame at the seat and before any map of the light is made;
  the page's own frames before the seat (the lobby's) come before it.
- Frames are counted AT THE SEAT: frame 1 is the first frame given to the page after vrPoker.seated() is true.

## What is read

1. Film, 512, 1024, 2048, three loads each: the page is given no frame after frame 21 and after frame 120; at each stop the
   three top lights' maps are read (the tenth's read: through the texture, as a shadow is asked, and by a copy): px at 0 and
   px over 0 in each.
2. On the first 512 load, after frame 120: the three top lights' settings, 84 values a light, the library's (light, shadow,
   shadow camera, map, depth texture) and the drawer's (the framebuffer's state and attachments, the texture's settings), with
   the order of the lights in the scene; Vince's set against Sal's and Donnie's.
3. With nothing asked of the drawer and no call of the page's passing through the reader: the ms of frames 22 to 120, the
   middle and the worst, where a frame's ms is the time from its first callback to the next frame's first callback. Film: the
   nine loads of (1). Rough: one load a size. Frame 22 follows the read of the maps; the middle and worst of 23 to 120 are
   printed beside.
4. The reload row's own steps (the read() of tests/page.b3635-reload.test.ts: seated 2 s, page.reload to the commit), written
   again in the tool; the file itself is not run. One browser, film then rough, as the file has them; three times, a fresh
   browser each. A number beside the software drawer's; no row is retaken by it and neither row is called MET by it.

The order on the card, so that each part is read at least once if the time runs out: film 512, 1024, 2048; reload; rough 512,
1024, 2048; film 512, 1024, 2048; reload; film 512, 1024, 2048; reload. A load not begun for want of time is said "out of time".

## The tool seen under software before the job (MEASURED, folder /dev/shm/dry-mend, 4 processors, each alone)

- Rough, 1024, stops after frames 3 and 8 (5:14:50 to 5:15:26 AM MT): the three lights set 512 to 1024, no map yet; on rough
  the three maps read "not made yet" at both stops.
- Film, 1024, stops after frames 1 and 2, with the settings (5:15:43 to 5:19:13 AM MT): the three lights set 512 to 1024, no
  map yet; all three maps 1024, 0 px at 0, 1,048,576 px over 0 at both stops; the settings printed, 84 values a light; the
  three differ only in who, the order (Sal 0, Vince 2, Donnie 4 among ten lights), position, target and the two matrices that
  follow from them.
- The reload steps of (4), film then rough (5:20:03 to 5:22:56 AM MT): film 66.18 s and rough 4.75 s to the commit. These are
  the row's steps outside the file; the file was not run and no row is retaken by them.
- Under software a frame's ms by this measure means little: the page is given its frames in bursts while the drawer is behind
  (rough: middle 15.8 ms, worst 3,431.5 ms in five frames). It is read on the card, where the tenth read 207.6 ms a frame with
  the drawer asked at each frame's end.

## The charge

The charge cannot be read by me. The job prints its seconds on the card; one T4, 4 processors and 16,384 MB asked.
