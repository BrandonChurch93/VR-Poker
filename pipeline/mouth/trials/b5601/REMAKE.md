# B5601 (2), B5605 (4): the two scratch trials as text, and one remake of each. Written 9:03 PM MT, Dec 9 (the time set right at 9:03 PM: the first line's 9:04 was written without a read of the clock)

The lead's words (B5601 (2)): "their recipe, their sha256 and the command that remakes them go to your scratch branch as text; the two files
themselves only if a remake does not give the same bytes."

Both files stay ON SCRATCH: not placed, not named, nothing on agent/mouth-inside-carried (B5577 (2)). No bar is read here; a remake is a check of
bytes, not of a look. No draw was made.

## The two files

| trial | tier | sha256 | bytes | git blob |
|---|---|---|---|---|
| VT95r | rough | 27ea664055b077dc6fd47f2cb89b43271f774f7a633f777f565ff87f50c67c29 | 3,142,148 | 7aa4588c |
| VT96f | film | fa3640d35ffad6bad69c1ea1cb46a6c132ae84a49a195e52fffa5bc3693fc727 | 8,458,108 | (not hashed into the store) |

VT96f is made in two steps: a film fit (its own file 195951c999a3b84b87e199b3b16e5d4de5164f4474cd841cca72460d2629f286, blob 74b82801) and a carry
of that fit's piece rows into the base 30fd4eeb (below).

## What a remake reads, and where the repository holds it (MEASURED)

| what | id | where |
|---|---|---|
| recipe VT95r | sha256 922a17c9d910df4a9ab56f529457968a70099242d148bbe2edb8340e35e00639, blob 5f4cff37 | this branch, pipeline/mouth/trials/b5545/wall/vince.VT95r.json |
| recipe VT96f | sha256 ea0f30dfa2b97f17628d02a2847802ba30bb61b991788db61ca3fc948db50600, blob 6af3a8bc | this branch, pipeline/mouth/trials/b5547/vince.VT96f.json |
| the fit's script | blob 22df6778 | this branch, pipeline/mouth/trials/b4213/fitvin5.sh |
| the carry's tool | blob 2a74a322 | this branch, pipeline/mouth/carry_piece.py |
| the tool, rough (41 files; fit_mouth.py blob a831966e, 109,044 B; make_piece.py 4abb559a; glbio.py 9b64de6e) | tree ca3ee93ede2b1ffed0b5bffd528dad3952579dd4 | agent/mouth-inside-carried, carried/mouth1/vtool (the same tree id at 930da37f and at the tip 3f4e868c) |
| the tool, film: the same 41 files with fit_mouth.py patched (the `tongueTip` key) to blob 0ed946dbd1f8321f93657c066aa29e439105365f, 110,626 B | patch blob df5e9ce6 | this branch, pipeline/mouth/trials/b5288/tongue/tongueTip.patch, laid on the tree above |
| the head pair | film sha256 2eae7bc5e0e87b2d2583b1bfb6c2e23c6a8a2aa1beb647f61b9dad0bd1621af6 (blob 72111dd2, 9,989,532 B); rough cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f (blob b8de1b3f, 3,539,896 B) | commit 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b, public/assets/men/vince-head.{film,rough}.glb |
| film's base (the made file VT94f) | sha256 30fd4eebb1491fc18bc04990ed8f9e101d3b8a6027cc5cdbdea63fc09ca3d75e, blob 9b8ada83ee791161f7186edc1256040ac5eb223d, 8,458,108 B | agent/mouth-inside-carried at 3f4e868c, carried/mouth1/VT94f/vince-head.film.glb |

A finding of this read: the film tool's fit_mouth.py (blob 0ed946db) is in NO commit as a whole file. It stood in /dev/shm/vtool2 alone. It is
remade from the carried tree and the patch on this branch, and the remake below reads the same blob id, so the film tool's text is not committed a
second time. The rough tool in /tmp/vtool is file for file the carried tree (41 of 41 blobs the same; none more, none fewer).

Where the base was read from: root's own store does not hold blob 9b8ada83 and nothing is fetched into root (B5244), so the remake read it from my
scratch clone /dev/shm/c79, which holds refs/remotes/origin/agent/mouth-inside-carried at 3f4e868c. That origin's tree at 3f4e868c lists the blob
at that path with 8,458,108 B is MEASURED by one read of the tree through gh api (two gh api calls in this work, 4 in all by my count; no loop).

## The command

`bash pipeline/mouth/trials/b5601/remake.sh` (beside this file; written before the run and not changed after it). It lays the tool out by
`git archive`, lays the patch on a second copy, reads the pair and the base out of git by `git cat-file blob`, stops if the film tool or the base is
not the one the trial used, and then runs, one at a time:

    VTOOL=<tool A> bash pipeline/mouth/trials/b4213/fitvin5.sh <out>/VT95r pipeline/mouth/trials/b5545/wall/vince.VT95r.json <pair> 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough
    VTOOL=<tool B> bash pipeline/mouth/trials/b4213/fitvin5.sh <out>/VT96f pipeline/mouth/trials/b5547/vince.VT96f.json <pair> 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film
    python3 pipeline/mouth/carry_piece.py <base 30fd4eeb> <out>/VT96f/vince-head.film.glb <out>/made.film.glb <out>/made.carry.json

It took nothing from /tmp/vtool, /dev/shm/vtool2 or /tmp/vinB (the three folders the trials themselves were made from).

On another machine three things in the scripts name this one and must be set: `R` in remake.sh (the clone's path), the clone that holds
agent/mouth-inside-carried (`/dev/shm/c79` in remake.sh), and the clone's path that fitvin5.sh uses to print a blob id (it does not change the
file). NOT RUN on another machine: UNKNOWN.

## The one remake of each (MEASURED; remake.out beside this file)

| trial | remade sha256 | the trial in hand | bytes | time |
|---|---|---|---|---|
| VT95r | 27ea664055b077dc6fd47f2cb89b43271f774f7a633f777f565ff87f50c67c29 | the same | THE SAME BYTES | 8 s, 8:58 PM MT |
| VT96f, the fit's own file | 195951c999a3b84b87e199b3b16e5d4de5164f4474cd841cca72460d2629f286 | the same as the first fit's | the same | 194 s |
| VT96f, the made file | fa3640d35ffad6bad69c1ea1cb46a6c132ae84a49a195e52fffa5bc3693fc727 | the same | THE SAME BYTES | 9:01 PM MT |

So by B5601 (2) the two files themselves are NOT committed. Root read 827 MB before and after; /dev/shm 2,788 MB before, 2,768 after.

## What is UNKNOWN

- Whether another python, numpy or scipy gives the same bytes. This machine: python 3.14.8, numpy 2.5.5, scipy 1.18.1 (fit_mouth.py reads numpy and
  scipy.spatial.cKDTree; carry_piece.py, glbio.py and make_piece.py read numpy alone). One machine, one remake each.
- Whether a fresh clone of origin gives the same inputs: every id above is read on this machine's two clones, and the base's place on origin by the
  one tree read named above.

## What stays as it was

The NOT METs these two trials do not close stand by name in RESULT_VT97f.md and LIST_B5545.md; VT97f (316cc977, the tongue's miss) is not part of
this file: its recipe and its carry's trial tool (carry_colour.py) are on this branch under b5601/, its fit used the film tool above, and it stays
in /dev/shm until the lead says.
