FORECAST.B6967.1 — the step lines on the lift, ONE start (B6967 (1))
Written 5:48 AM MT, Dec 12, before the start. Root 1795 MB free.

WHAT IT STANDS ON
60fbf82135992f3ede92a858aa2e1ae6bea6c859 on scratch/men_builder-b6967-liftsteps = the rail count 8e1ccd60 + a pick of the step reader 2936eca2. By git diff (MEASURED): its src/ is the lift's 6e61bdeb, 0 lines differ; tests/men.padsin.test.ts and tests/men.padsin.helpers.ts are 2936eca2's, 0 lines differ; it has no tests/men.heldpush.test.ts, which the count does not use. NOT type checked as a commit of its own: no start is spent on it, since its src was checked on the lift and its two test files on 2936eca2.

THE START
NO_COLOR=1 timeout 363 npx vitest run tests/men.padsin.test.ts > /dev/shm/men_builder-b6106/b6967/railcount.lift.txt : about 280 s, bound 363 s, ONE start, 0 MB on root. No start under 1,640 MB free on root; stop at 1,600 MB. Root read before and after.
Beside the run, said here before it: I read src/scenes/men/reach.ts lines 1070 to 1265 by eye for the sum of (2). No script, no other start.

FORECAST
- 2 passed. Every line that is not a STEP or clock line the same as the lift's print of 4:33 AM MT: the run is the same commit's src and the same count. 9 in 10.
- STEP, Donnie's held call of seed 2 (since 47,408): steps 51.6 51.8 51.9 52.0 52.1 52.2 mm, each within 0.2 (my row on the lift read these at 3:51 AM MT); longest 52.2. 9 in 10.
- STEP, Donnie's held call of seed 1987 (since 38,892): 46.0, then every step between 51.5 and 52.8 mm; longest between 52.0 and 52.8. (W read 46.0 55.1 52.3 54.2 52.1 52.0 51.9.) 7 in 10.
- STEP, Donnie's held raise of seed 3 (since 85,928): steps 1 to 3 as on W (55.5 55.5 53.8); steps 4 to 9 each between 55.0 and 56.3; longest between 55.4 and 56.3 mm; no step over 57. So the 59.1 and 57.3 of W are W's. (By sum: the lift's rise on seed 2 was 5 mm in one step, which on a 55.4 mm step adds 0.2 mm.) 7 in 10.
- STEP, Vince's three held payments: 46.5|46.1, 47.4|47.2, 48.0|47.6 mm as on W, each within 1.0. If they are the same to the digit, W did not lift them; if not, it did. 6 in 10 for the same to the digit.
- STEP, the wrist's longest step in a tick by man and seed: Vince 55.7|55.8, 57.1, 56.4 as on W (W does not change a hand carrying a stack, by file). 9 in 10. Donnie: seed 2 between 52.2 and 54.4; seed 1987 between 52.9 and 55.0; seed 3 between 55.5 and 57.0. 6 in 10: a step with a stack in the hand may be the longest and I have no reading of those.
- Ways in with a step over 57 mm: 0 for both men on every seed; over 60 mm: 0. 8 in 10.

WHAT STOPS OR IS WRITTEN FIRST
- A red, or a line of the count (not a STEP line) other than the lift's of 4:33 AM: I stop and mail; the two runs of one commit would then not agree.
- A forecast line fallen: written and pushed before any further start (B6967 (3)); (2) is paper and goes on.
- A step over 57 mm on a held payment's way in on the lift: said first; then 59.1 was not W's alone, and the sum of (2) says so.
