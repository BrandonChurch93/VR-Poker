# B7907 2: the loop, pid 8819, by read alone. 3 MB; 59 s of CPU
# of its own; idle it writes nothing; BUT it runs any file laid
# in its todo folder

Written 2:52 PM MT, Dec 14, by Donnie's head's second builder. Read
by ps, /proc/8819/status, /proc/8819/stat and the file's own
text through /proc/8819/fd/255 (the loop holds it open; it is
gone from the folder). Nothing run, nothing changed, nothing
stopped.

## MISSES, first

1. The loop is mine and has run since Dec 8; no mail of mine
   named it until mail19 (taken at B7907 1).
2. I do not know when or by what run.sh left its folder; not
   looked up.

## The read

- Resident memory: 3,228 kB, 3 MB. Swap 0. One thread.
- CPU time of its own: 59 s in 6 days 9 hours (ps TIME
  00:00:59). Its ended children together: 124,033 s (the queue's
  jobs of Dec 8 to 11 and the sleeps).
- What run.sh does, one line: until a file /dev/shm/q/stop
  exists, every 3 s it takes the first name in /dev/shm/q/todo,
  moves it to /dev/shm/q/doing.<name>, runs it with bash, moves
  it to /dev/shm/q/done and writes two lines to log.txt.
- Does it write: idle, NOTHING (an ls and a sleep). With a job:
  /dev/shm/q/log.txt, /dev/shm/q/log/<name>.out, and the two
  moves; and whatever the job writes.
- Can it start a process of its own: YES. Idle it starts ls,
  sort, head and sleep each 3 s. And it RUNS ANY FILE LAID IN
  /dev/shm/q/todo: laying a file there is a start. The folder is
  empty (ls: 0) and I lay nothing there.
- It would end of itself if a file /dev/shm/q/stop were made.
  That is a stop: not granted, not done.

## My gate from now

pgrep -af "vite|chrom|headless|tsx" must count 0; pgrep -af
"q/run.sh" must show the one loop; ls /dev/shm/q/todo must count
0. The standing line: one loop of mine runs until it is ruled.

No bar MET. Nothing named, offered or laid.

[Added 3:09 PM MT on B7911 4, BEFORE anything is laid. The
lead rules: (a) if none of my granted starts goes through the
loop and none to come needs it, lay /dev/shm/q/stop, the loop's
own way out by its text: that one file is GRANTED; then pgrep.
Nothing in /dev/shm/q is removed.
By file it is (a): my start scripts (b7888_start.sh,
b7888_env.sh) do not name /dev/shm/q; the loop's log.txt was
last written Dec 11, 6:15 PM (its last job ended 11:15 AM by
its own line); todo is empty; no start to come needs it.
One thing the stop would lose: run.sh was deleted from the
folder long ago and its text lives only in the loop's open
file. Its text is copied first, as read, into
b7911_q_run.sh.text_as_read_from_proc_8819_fd_255.txt (12
lines, pushed with this). A copy by read; nothing removed.
Forecast, F343: within 5 s of the file being laid the loop is
gone: pgrep -af "q/run\.sh" gives nothing; /dev/shm/q holds
what it held, and stop; log.txt is not written.]

[Added 3:12 PM MT: DONE under B7911 4 (a). /dev/shm/q/stop laid
(empty, the one granted file) at 3:09:32 PM by my clock. 5 s
later pgrep -af "q/run\.sh" gave NOTHING (exit 1); /proc/8819
is gone. F343 STOOD. /dev/shm/q holds what it held (done, gen,
held, log, log.txt, struck, todo: times unchanged) and stop;
todo counts 0; log.txt not written. Nothing removed. From now
the gate's pgrep for "q/run\.sh" must give nothing, and the
mails end "By pgrep nothing runs." again when the gate says
so.]
