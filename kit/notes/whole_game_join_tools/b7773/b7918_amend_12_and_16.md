# B7918 (6): the tool's diff amended by item 12, the test's diff by items 16 and 12. On paper; NOT RUN; NOT GRANTED.

Written 3:37:28 PM MT, Dec 14. By file, no start: no node, no test, no tsc, no browser. `git apply --check` and `--numstat` were read in the standing tree, named in my notes before (3:36:45 PM entry); they write nothing; status 0 before and after.

## The two diffs (MEASURED by file)

| | bytes | lines | sha256 | added, removed | apply --check at 07307998 |
|---|---|---|---|---|---|
| `b7918_hostcheck_ignore_row.diff` (the tool) | 9,486 | 127 | 527e20eeb200b3bdb4e119dc12e73ff375a52725a11f8e4fa191d1675af652ae | 97, 0; 4 hunks | alone exit 0 |
| `b7918_tools_hostignore_test.diff` (the test) | 14,729 | 245 | 60632bf7851f6591814852890970ef9f1a88ec600fc48e87c07984175dd381ee | 242, 0; 1 hunk | alone exit 0 |
| both together | | | | | exit 0 |

- The tool after: 520 lines, 36,368 bytes, sha256 e4c308b274fe7882e10eb4d8298c4d8d0a97a3a618d14f9078d4c913b3b85378. Against the copy the two sittings ran (23e8f532, 503 lines): 20 lines in, 3 out (`diff`, 2 files).
- The test after: 242 lines, 14,418 bytes, sha256 71d2ba7488ce45fc6242b8e555c28268ed4ea18c799028bdcc638f633d193b25. Against the one the second sitting ran (b35fb102, 227 lines): 18 lines in, 3 out. 18 `it` in 4 groups (`rg -c`, 1 file). Rows 38 = 12 + 20 + 3 + 3.
- Neither file holds a raw control character other than its line ends (`grep -c -P '[\x00-\x08\x0b-\x1f\x7f]'`, 2 files: 0 and 0).
- The earlier diffs (5b92e4bf, f0681f3b, 71ea739b) stay as pushed. Each tool diff is whole against 07307998: one or the other, not both.

## Item 12, in the tool

The lead read the copy right. By its lines: the text is split on `\r?\n` only, so "/kit/\r*.blend\r" is one line; the trim takes the last return; the rule "/kit/<CR>*.blend" has the names "kit" and "<CR>*.blend", no sign that marks it, so `read: true`; it names no file of the three; the row PASSES with "1 rules read". The tab rule the same way. A rule passed over.

Form A, the lead's, and what the diff does:
- `const CONTROL = /[\x00-\x1f\x7f]/` (a code under 32, or 127). In `ignoreRules`, a rule that holds one after the trim is `read: false`. One more condition in the one line that decides `read`.
- So it is in the first FAIL cause, by name, with its line: "N of M rules are in a form this check does not read: ...".
- How the detail prints it: a new pure function `ruleShown(rule)`, exported. A rule with no control character is printed as it is (every line printed so far is letter for letter the same). In a rule with one, a carriage return is written as the two letters `\r`, a tab as `\t`, any other as `\x` and two hex digits; then the codes follow in words. For the lead's text the line is:
  `FAIL  nothing listed in .vercelignore is in the site: 1 of 1 rules are in a form this check does not read: line 1, /kit/\r*.blend (control character, code 13)`
  The words in brackets are there because a rule that holds a real backslash and an r is also not read and would print the same letters; the code tells them apart. No raw control character reaches the print.
- `ruleShown` is used in the two causes that can print such a rule (not read; no slash at the start). The listed cause prints only rules that are read.
- The record's `unread` and `noSlash` keep the rule as the file has it; the JSON writer escapes codes under 32 itself. Code 127 is written raw in the JSON, as JSON allows. Not changed by me; say if the record should hold the printed form.

Form B, beside, as asked: split on a carriage return alone as well (`/\r\n|\r|\n/`). Then the lead's text is two rules on lines 1 and 2 and FAILS with "2 of 3 files of the site are listed".
- B alone does not hold a tab or any other control character inside a rule: A is needed with it in any case.
- B makes the check read a return alone as a line end. Whether the host does is UNKNOWN (B7912 (7): its page says nothing of it). If the host does not, a file B reads as fifteen rules is one long rule at the host, and B's PASS would be of a reading the host does not make.
- Which: A alone, as ruled and as written. It guesses nothing about the host: the file fails by name until its line ends are mended. B is NOT in the diff.

Not held by A as ruled (a code under 32, or 127), said and not added: the codes 128 to 159, U+2028 and U+2029, a no-break space or a byte order mark inside a rule, a plain space inside a rule. They stay `read: true`. The trim takes every one of these at a rule's two ends.

## In the test

- Item 12's case, one `it` on the row alone: the lead's text over index.html, kit/a.md and models/room.blend asked to FAIL with the detail whole (as above), `rules` 1, `unread` holding the raw rule, `listed` 0; beside it in the same `it`, the same two rules with `\n` ("2 of 3 files of the site are listed: kit/a.md (line 1, /kit/); models/room.blend (line 2, *.blend)"), the tab rule ("line 1, /kit/\t/x/ (control character, code 9)") and a rule with code 127 ("line 1, a\x7fb (control character, code 127)").
- Item 16, one line in the passing case of the tool whole: the record's `lines` hold exactly one line of the row's name, with `pass` true.
- The header comment names B7918 and the new cause.

Read by hand against the amended copy; I found no line of the test the copy does not give. NOT RUN: neither file has been through node or tsc. The likeliest fault is in `ruleShown`'s escapes (three levels of backslash: the tool's source, the test's source, this paper).

## FORECAST (i): the ONE sitting that would run them. NOT GRANTED.

As B7918 (4), with 527e20ee and 60632bf7 in place of 5b92e4bf and 71ea739b: the gates, apply --check and apply uncommitted, the type check, then the 3 files, the putting back with the removal of the one untracked file (to be granted by name again), one script pushed with its sha256 first.

| | MEASURED at 3:15 and 3:32 PM | FORECAST | cut (the lead's so far) |
|---|---|---|---|
| put in | | exit 0; tool e4c308b2; test 71d2ba74, 14,418 bytes | |
| type check | exit 0 twice; 10.124 and 8.631 s; 0 error lines | exit 0; 9 s; 0 error lines | 30 s |
| tests | exit 0 twice; 26.135 and 27.776 s; 61 of 61, 64 of 64 | exit 0; 27 s; 65 rows = 22 + 5 + 38, 0 failed | 45 s |
| the new file | 4.5 and 11.1 s | 8 s (3 runs of the tool, as at 3:32 PM; the new case starts no tool) | |
| least MemAvailable | 4,898 and 4,883; 5,323 and 5,507 MB | above 4,500 MB in each start | gate 3,000 |
| / | 1,694 MB at the lowest | 1,690 MB or more | no start under 1,640; stop under 1,600 |
| written outside /dev/shm | about 82 KB that stayed | the same kinds; the 27th test picture in out/work/copies; under 1 MB | |
| after the putting back | all eight held twice | all eight | |

If it falls, the likeliest: the new case's detail, by an escape of mine.

## FORECAST (ii): ONE commit over 07307998 that holds both, on a branch not offered. NOT GRANTED.

The way I would take, with no working tree touched (the standing tree stays at 07307998 with status 0, its dist as it is; no checkout, no fetch, no second tree: the tracked files are 5,494 MB in 21,433 files by `git ls-tree -r -l 07307998`, and / has 1,695 MB):
1. Read df. Read the standing tree: status 0, HEAD 07307998, approved status prints nothing, 15 OK.
2. An index of its own in memory: `GIT_INDEX_FILE=/dev/shm/b7918/index git read-tree 07307998`.
3. The two files as blobs, from the copies whose sha256 are above: `git hash-object -w` twice; `git update-index --add --cacheinfo 100644,<blob>,tools/hostcheck.mjs` and the same for tests/tools.hostignore.test.ts.
4. `git write-tree`, then `git commit-tree -p 07307998` with the author of the repo's config, the message ending in the one trailer line.
5. Proofs by reading, before any push: `git diff-tree --numstat 07307998 <new>` shows 2 files (97 0 and 242 0); `git show <new>:tools/hostcheck.mjs | sha256sum` is e4c308b2 and the test's is 71d2ba74; the trailer counted once; the parent is 07307998.
6. Push that one hash to the branch the lead names, once, no force.

- Cost: 6 new loose objects in the standing tree's .git (2 blobs, 3 trees, 1 commit), under 40 KB on /; a push of the same; under 10 s in all. No start of node, of a test or of a browser. The tool is not run by it.
- The branch: not `agent/whole-game-upper` and not either line. The pattern on the remote is `agent/whole-game-local-not-offered-N` (N = 3 is at 07307998). The name is the lead's to give.
- What the commit would NOT be: offered, laid or joined; a proof. A proof from a clean commit (rule 6) needs a tree AT that commit: on this machine that is the standing tree moved by a checkout of those 2 files (dist stays, it is ignored), the run, and the tree moved back. That is a checkout and a start, not forecast here.
- Not in it either: tsc and the three of B446 on that commit; the unit whole; whether a kit file must name the new test (NOT READ).
- A second way, not chosen: apply and commit in the standing tree and move it back. It moves the standing tree's HEAD while the chain of pid 26565 lives in it.
