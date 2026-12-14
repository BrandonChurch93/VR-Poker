# B7971 Item 3(b): Forecast for ONE Start of tests/world.sal.bodymask.test.ts -t B1515 on afe4d92eb1
Work folder: /dev/shm/b7965_bodymask_out/work (105 MB, all 16 config paths PRESENT, references/approved real copy).

## Four parts — pass or fail and why
1. gates sal_clay_skin with a vertex-color skin mask on rough while keeping film unmasked -> PASS (already MEASURED PASS in 11-12 ms; afe4d92eb1 keeps rough maskExpr and film float bsMask = 1.0).
2. film Lab record matches current film assets and light settings -> FAIL (already MEASURED FAIL in 58-110 ms; afe4d92eb1 changes src/world/lights.ts sha256 while pipeline/look/film-lab-record.json is not rebuilt).
3. LAB_ROW (hand.ante seed 42 rough, sal.built + room.walls + room.beads) -> FAIL on handLShift (red test is a reading): see 3 Lab forecasts below.
4. GRADE_ROW (hand.before-draw seed 1987 tick 1260 rough, sal.built, mengrade on vs off) -> PASS: Sal's collar/tie/vest/jacket are masked out by bsSkinMask on rough, so capStart/capKnee leaves all 4 clothing boxes <= 1.0 CIELAB while grading his face.

## Three Lab forecasts (RECKONED)
- F1: tie/shirt/vest dE <= 6.0 Lab vs recorded film -> PASS / STOOD (clothing masked on rough).
- F2: handRShift [716,376,740,394] (cigar hand) <= 1.0 Lab -> PASS / STOOD (0-1 px moved on cigar hand).
- F3: handLShift [556,362,590,380] (Sal's right hand on screen-left) > 1.0 Lab (~3 to 10 Lab) -> FAIL / FELL (afe4d92eb1 removes 26.64% rough burn there).

## Cost (RECKONED) and raw machine state (MEASURED 4:45:54 PM MST)
- Wall seconds: 45-75 s (1 Vite build ~2.5 s + 3 rough draws: 1 in LAB_ROW, 2 in GRADE_ROW; bound 120 s).
- Peak memory: ~1,500-2,000 MB RAM (one Chromium; MemAvailable stays >= 4,800 MB).
- Disk: <= 5 MB temp in /dev/shm/b7965_bodymask_out/work/out/work/site (deleted on exit) + <= 0.2 MB log.
- Raw free -m: Mem: total 7957, used 1207, free 3959, shared 430, buff/cache 3523, available 6749; Swap: 0 0 0.
- Raw df -m / /dev/shm: /dev/root 25189 23556 1363 95% / ; tmpfs 3979 430 3549 11% /dev/shm.
