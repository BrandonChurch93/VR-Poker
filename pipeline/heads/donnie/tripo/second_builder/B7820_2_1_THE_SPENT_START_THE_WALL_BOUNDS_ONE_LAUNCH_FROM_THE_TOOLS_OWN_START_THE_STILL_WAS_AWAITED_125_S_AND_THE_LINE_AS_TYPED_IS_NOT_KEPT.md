# B7820 3 (i): the spent start. The wall of 140 s bounds ONE launch
# from the tool's own start; the still was awaited 125.6 s and did
# not come back; the line as I typed it is in NO kept log

Written 11:47 AM MT, Dec 14, by Donnie's head's second builder. From
the kept logs and the tool's own file alone; no start, no run.
Forecasts 5a9a707da (pushed before the logs were opened again).
Read: b7816_one_start.ML.record.json, .start.log, .watch.log;
b7809_start.sh, b7809_env.sh; b7764_one_start_a_scratch_head
.tool.mjs (its lines 23, 46 to 48, 69 to 70, 171, 228 to 238);
the kept starts' records in /dev/shm/s1/b7764 and b7709.

MISSES, first.
1. The command line AS I TYPED IT is in no kept log, script or
   paper. B7816_2 says only that "the job was put behind the
   command's own shell" and that the sandbox said it had stopped
   background processes. I cannot quote it and do not rebuild it
   from memory. What is kept is the line the script itself names.
2. B7816_2 said the launch was "about 25 s late before any work of
   mine but the polls". The record does not say that: up to the
   step it was 0.9 s late (below). The lateness is all INSIDE the
   still. That line of B7816_2 is too wide and is not mended here.
   [B7820_2_2_1: WRONG CHARGE OF MINE. B7816_2's line speaks of
   the second browser process's memory and stands as written; it
   is NOT too wide. Only "the lateness is inside the still" is
   added here.]
3. A read beyond the three logs: the kept starts' records (KL, KF,
   SL), for the time a film still took when it came back.
4. F180 FELL, F179 and F182 FELL IN PART (below).

WHAT RAN, and for how long (seconds from the tool's own start,
but the script's where said).
- The script b7809_start.sh, RUNS "ML MRL MF MR", BOUND 420. It
  launches the tool once for each run, never two at once.
- ML (film, his laugh's hold) only. Gates before: pgrep 0, memory
  4,896 MB, root 1,981 MB. The script's bound on it 145 s; the
  wall it gave the tool, 140 s (the bound less 5).
- 4.5 s: the run begun (the server up). 13.8 s: the page ready,
  the SCRATCH film head answered (8,231,364 B, sha 7e75aed7).
- 14.7 s: the night stepped to tick 3671; the page named F1.34,
  laugh, Donnie speaking, held 60 ticks: as named.
- 14.7 to 140.3 s: the still was asked for and AWAITED 125.6 s.
  It did not come back. "the wall during the still" at 140.3 s.
- 143.9 s: the tool ended, exit 1. The script: 144 s; "the next
  is NOT BEGUN": MRL, MF, MR never launched. 276 s of the 420
  were not used (by hand).
- Memory: least 2,162 MB at 126.4 s (the tool's stop 1,600, not
  reached). From 77 s to 139 s the watch reads 2,186 to 2,212 MB
  and the two browser processes 1,173 and 1,146 to 1,148 MB,
  unchanging: it was working or waiting, and the logs cannot say
  which.

AGAINST THE KEPT FILM STILLS (stepped; drawn; the still's time):
    KL (B7764)   13.8   114.7   100.9 s
    KF (B7764)   12.1   111.7    99.6 s
    SL (B7709)   10.5   110.6   100.1 s
    ML (this)    14.7   none    over 125.6 s
So this still took over 1.24 times a kept one (by hand), and the
load and step were 0.9 s behind KL's. The second browser process
reached 1,149 MB at 52 s here and 1,127 MB at 25 s in B7764's.

WHAT THE WALL OF 140 s BOUNDS.
- It is the tool's 4th argument (no constant, nothing from the
  environment). The script sets it: the launch's bound less 5.
- It is counted from the TOOL'S OWN START (line 69), and each
  launch is a new tool: so it bounds ONE launch whole: server,
  load, step and still together. Not the four; not the still
  alone.
- Its three uses: a page is not loaded with under 30 s of it left
  (line 171); the still may wait what is left of it, 5 s at the
  least (line 238): here 125.3 s; and a fall at the wall ends the
  tool other than at 0 (line 269).
- So a film still has 140 s less the load and step. Kept launches
  left 25 to 29 s over; this one needed more than that and how
  much more is NOT KNOWN. The wall is NOT in the command line: it
  is the script's CAP=145 for film.

THE COMMAND LINE AS IT SHOULD HAVE BEEN WRITTEN, whole (the
script's own "Run as" line inside the detached form my STATE
keeps, the "&" INSIDE the parentheses; one line):

    cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/
    second_builder && (set -m; RUNS="ML MRL MF MR" BOUND=420
    timeout 420 bash b7809_start.sh "B7816"
    > /dev/shm/s1/b7809/start.log 2>&1 &)

and after it NOTHING of mine: no poll under 30 s apart, no paper,
no commit, no push, no tool, until start.log has its "seconds"
line. Every number in it is the script's or the ruling's; none is
guessed.

WHAT THIS DOES NOT SHOW. That the right line would have given the
still: NOT KNOWN. By ps the processes ran on; the watch has a line
every 2 s. Three things differ from the kept start and the logs
cannot part them: the line's form, my work beside it, and the
machine on the day.

FORECASTS. F179 FELL IN PART: one launch, not the four (stood);
counted from the tool's start, 4.5 s before the run's begin, and
it bounds load and step too, not the wait alone (fell). F180
FELL: tick 3671 was reached, at 14.7 s; the wall fell in the
still. F181 STOOD in its sense: set on the command line (the 4th
argument); there is no constant. F182 FELL IN PART: the line as
it should have been is written with no number guessed (stood);
the fault of the line as typed cannot be named from kept files,
for the line is not kept (fell).

No bar MET. Nothing named, offered or laid.
