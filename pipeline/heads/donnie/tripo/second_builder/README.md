# The second builder's scratch scripts (B3599)

Scripts of the second builder of Donnie's head (machine of Dec 8, 2026), as they ran. They land nothing.

- `gate_on_trial.sh NAME`: the gates on a fitted trial pair laid into the join's sparse scratch tree `/tmp/w/jn`, then put back.
- `film_laugh_px_draws.sh`: the six film stills of the laugh (three gl, three ss) for `reread_laugh_px.sh film`.
- `pale_rim_draws.sh`: the four rough draws (ss and gl, lit and grey) for `pale_rim_at_the_hairs_foot.py`.
- `far_eye_draws.sh`: the six film draws (three ss, three gl) for `far_eye_dark.py`.
- `one_heavy_job_at_a_time.sh`: runs the job files of `/dev/shm/q/todo` one after another in the order of their names.

The page tree: `/tmp/w/j2`, a sparse worktree of the joiner's 2e3f4fe7 with this branch's pair of a6d55268 laid into
`public/assets/men/` and committed locally as 3ee7ed3751e776af49fee0c4c0b2169c88aee51e (never pushed). The first builder's
b08c7556 (the same parent, an older pair) was never pushed and is lost. `node_modules` there is a link to the main clone's
(same package-lock.json) and is named in `.git/info/exclude`, so that a still's record counts 0 files that differ.
Sparse list of both scratch trees: `/*`, without `/references/` (the page tree keeps `/references/approved/` for the commit
hook), `/pipeline/look/**/*.png|jpg|mp4`, `/audio/**/*.wav`, `/audio/music/source/`.
- stills_by_jobs.sh JOBS SDIR PORT: draws one still a line of JOBS
  (name|tier|head file|drawer|fov|face name|shapes JSON) on the page
  tree; run from scratch as /dev/shm/rr3/st.sh.
- gate_on_trial_named.sh K [more tests]: the gate on fitted trial K
  (K=base lays nothing); run from scratch as /dev/shm/g/gate2.sh.
- scowl_shapes.ts: prints the shapes of Donnie's scowl as
  tests/faces.smile-scowl.test.ts samples it (npx tsx, in the join).
- f1_sheet_rows.py: rows file for lot_sheet.py of the frown sheet.
- jobs/: the jobs files and the faces file the stills were drawn by.
- film_lids_draw.sh FRAME N: one draw of the film lids' stills with
  each png's clock (run from scratch as /dev/shm/rr3/lids.sh).
  film_lids_first_draw_1.times.txt: the first draw's clocks (epoch
  seconds): 1,019 s whole, 161 s a png, 335 s from start to the
  first png, 41 s to close.
- chin_rough_laugh_stills.sh, chin_trace.sh: the rough laugh's two
  stills and trace_box.py's trace of the chin's lower part of the
  film laugh, for chin_depth_and_dark_band.py and
  chin_band_lit_and_unlit.py.
- jobs/fitted_scowl_stills_jobs.txt: the scowl at 26.3 on the fitted
  files of the pair, f2, f2+m15 and f1 (stills_by_jobs.sh).
- mouth_inside_scratch_checkout.sh, mouth_page_row_on_a_fitted_film_
  head.sh: the second mouth's page rows (tests/world.donnie.mouthpage
  at his c95321fa, sparse worktree /tmp/w/mi) on a fitted film head,
  at that tree's own pose. jobs/u1_film_laugh.jobs.txt,
  u1_film_laugh_trace.sh: the laugh's stills and trace of trial u1.
- laugh_sheet_rows.py: rows file for lot_sheet.py of the laugh sheet
  on film (peak at 26.3 and 70, hold at 26.3). jobs/u1_*_stills.
  jobs.txt: their stills (u1_sheet_stills: the whole list; drawn in
  parts: rough, hold, film 70, ss).
- u1_fitted_film_laugh_trace.sh, u2_film_laugh_trace.sh,
  jobs/u2_stills.jobs.txt: traces of the fitted pair and fitted
  trial u1, and the stills and traces of trial u2 (lip_roll_tuck.py
  --foot-both-sides --face-x-in 30 --face-x-out 38), film laugh gl.
- u2_fitted_film_laugh_ss_trace.sh, jobs/u2_ss_still.jobs.txt: the
  same on the second drawer (ss), fitted pair and fitted trial u2.
- mouth_page_row_a_on_the_second_roll_tuck_trial_film.log.txt: the
  second mouth's page row a read here on fitted trial u2.
- FINDS_ON_THE_PAIR.md: what blind readers name on the pair in hand
  that no row holds yet (B3786 (4)).
- gates_on_trial_u2.log.txt: the gate on fitted trial u2 (film; the
  rough is the pair's own), by gate_on_trial_named.sh.
- fitted_record.py: writes which fitted file the join's fit made of
  which raw head file (../fitted_by_the_joins_fit_film.json), for
  rows that read a fitted file.
