# The push of the page branch: what git sent, by count, and what that means for a fetch of it

Written after a clock read of 11:14:10 AM MT, Dec 14, 2026. PAPER ONLY, from the kept push log and the kept list of dist's blobs; nothing run but two counts. It mends my miss of (1915) and (1920) as far as a count can.

## MEASURED

- Git's lines in the push log (/dev/shm/b7812_push.log): "Counting objects: 100% (3299/3299)"; "Writing objects: 100% (3299/3299), 214.62 MiB"; "Total 3299 (delta 721)".
- The commit 0e46adbc9eb78e2746c169167e8841f935b98548 holds: 3,915 files in 3,277 different blobs (`sort -u dist.shas.txt | wc -l`: 3,277; 276.17 MB of file bytes), 21 trees (the root and 20 folders, by the API's reading of (1920)) and 1 commit. 3,277 + 21 + 1 = 3,299.
- So the push sent EVERY object of the commit. Git left out nothing that the remote already held under 07307998, though 3,899 of the files (238.1 MB) are byte for byte files of that tree.

## Cause

- MEASURED: the count above. STATED (how git counts a push, not measured by a second push): a commit with no parent has no common commit with anything on the remote, so nothing is counted as held there. My forecast of about 46 MB in (1915) took the leaving-out for granted: MISS of mine.
- On the remote the bytes are the same objects as before under their own names; whether GitHub's store grew by the 214.62 MiB or by less: UNKNOWN.

## What it means for whoever fetches the branch (FORECAST, none made)

- (1915) wrote, as STATED: "a fetch of that one commit brings the 16 new files if his repo holds 07307998". That line no longer stands as written. A fetch of 0e46adbc may bring all 3,299 objects, about 215 MiB (225 MB), whether or not 07307998 is held. Which of the two it brings: UNKNOWN until one is made.
- The folder checked out is 283 MB more on the disk that takes it.
- The Dec 7 branch was sent the same way (0 parents); what its fetch brought on the lead's machine is not held by me.
- By B5277 (5) a fetch or checkout over 300 MB is said in one line first: a pack of 225 MB and a folder of 283 MB together are over it.

## Not asked

- No second push, no fetch and no test of this is asked. Nothing named, offered or laid. No bar MET.
