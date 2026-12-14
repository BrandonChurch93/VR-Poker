# B7912 (8): the test's diff amended by 6 (a), (b), (c). On paper; NOT RUN; NOT GRANTED.

Written 3:20:05 PM MT, Dec 14. By file, no start: no node, no test, no tsc, no browser. `git apply --check` was read, twice (below); it writes nothing.

## The amended diff

- File: `b7912_tools_hostignore_test.diff`. The first one, `b7899_tools_hostignore_test.diff` (f0681f3b...), stays as it was: it is the one the sitting of 3:15 PM ran.
- 13,238 bytes, 230 lines, sha256 71ea739b34eb95a621198cf81872feb142295dbbca02fe62f10ea765b9eeb295. 1 hunk, 227 lines added, 0 removed (`git apply --numstat`, 1 file: 227 0).
- The file it makes: tests/tools.hostignore.test.ts, 227 lines, 12,942 bytes, sha256 b35fb102d11fd1fc894c2580224caf50cd8e35b17da80714d7da3e3b27208075. Against the first (190 lines): 8 lines out, 45 in (`diff`, 2 files).
- `git apply --check` in the standing tree at 07307998, status 0 before and after: of this diff alone, exit 0; of the tool's diff (5b92e4bf) and this one together, exit 0. The two test diffs make the same file: one or the other, not both.
- `it` in it: 17 (`rg -c "^\s*it(\.each)?\("`, 1 file), in 4 groups. Rows: 37 = 11 + 20 + 3 + 3 (the first had 34 = 9 + 20 + 3 + 2).
- No change to the tool's diff: 5b92e4bf stands as pushed.

## What was put in

(a) With and without --strict. The REFUSES case of the tool whole is now two rows, "plain" and "with --strict". Each makes its own small site with kit/a.md in it and asks: exit 1; the print holds `FAIL  nothing listed in .vercelignore is in the site: 1 of 4 files of the site are listed: kit/a.md (line 4, /kit/)`; the record's `pass` false; the record's `sound.strict` false, then true (so the switch is seen to be taken); the row's name among the failed lines; the record's `ignore` as before. Failed lines: 1 plain; 2 with --strict, by my read of the copy: the made-up site ships no sound, and the sound's line is a warning plain and a failure with --strict (the copy's lines 119 to 121 and 440 to 444). That 2 is a forecast by reading.

(b) The order of the causes, on the row alone. One case, three causes at once, the detail asked whole:
`1 of 3 rules are in a form this check does not read: line 2, !x. 1 of 2 folder rules do not start with a slash: line 3, node_modules/. 1 of 2 files of the site are listed: kit/a.md (line 1, /kit/)`
The lead read the copy right: four cannot hold at once. With 0 rules the lists of unread, of no slash and of listed are all empty (the copy's lines 265 to 279). The test says so in a comment.

(c) The first 5 named and the first 50 kept, on the row alone. One case: 13 rules (/kit/; 6 of the form !aN on lines 2 to 7; 6 folder rules fN/ on lines 8 to 13), 61 files (index.html and 60 under kit/). Asked whole: the detail with 5 names in each of the three causes and the counts "6 of 13", "6 of 7", "60 of 61"; `rules` 13; `unread` all 6; `noSlash` all 6; `listed` 60; `matched` 50 long, its first kit/f00.md and its 50th kit/f49.md.
Shown by it and not asked before: the record keeps every unread rule and every folder rule without a slash (no cap of 50 on those two); only `matched` is cut at 50. That is the copy as it stands, not a change.

Not put in, by 6 (d), (e), (f): spaces at a rule's start, a star elsewhere, the other signs, capital letters, a listed dot folder; the 14th place; no ignore file through the tool whole.

## Read by hand against the copy (NOT RUN)

- (a): `parse` takes `strict` as a switch at any place among the arguments (the copy's line 388). Plain: the same case that passed at 3:15 PM, under a new folder name. With --strict: exit 1 by two failed lines.
- (b): rules 3; unread `!x` (line 2); folders `/kit/` and `node_modules/`, the second without a slash (line 3); kit/a.md by line 1; index.html by none. The three sentences joined by ". " in the order of the copy's lines 277 to 279.
- (c): the `!aN` rules are not folder rules and are not tried against files; `fN/` names no file of the 61; every kit/ file is taken by line 1 in the order given.
- Types: the new table is cast as the first file's table is (`as [string, string[], number][]`); the record's lines are typed where they are read. Whether tsc passes it: UNKNOWN until run; the first file passed (0 error lines, 3:15 PM).

## What the amended test still does not show

- The paper's other eleven (b7909_test_read_against_copy.md: 3, 4, 5, 9, 12, 16 and those under 6 (d)), not ruled yet.
- With --strict on a site that passes: not asked (the made-up site ships no sound, so --strict fails it by the sound's line).
- More than 5 named or 50 kept through the tool whole: on the row alone.
- The host's own reading of its ignore file: UNKNOWN. STATED by the lead in B7912 (7), from the host's public page (vercel.com/docs/deployments/vercel-ignore, a stored copy dated Mar 12, 2025), the letters not checked by him and not read by me: the file "works similarly to a .gitignore file, but it is specific to Vercel"; one entry a line; an entry may begin with ! to allow; its one example with a slash is /* for the root only; nothing of spaces, capital letters or a slash in the middle. The same words are added under item 19 of b7909_test_read_against_copy.md.

## FORECAST of the ONE start that would run it. NOT GRANTED.

- As the sitting of 3:15 PM, with this diff in place of the first: gates (3,000 MB memory, 1,640 MB on /, 0 chrome, 0 test runs, stop under 1,600), `git apply --check` and `git apply` of 5b92e4bf and 71ea739b in the standing tree, uncommitted; the start; the putting back with the removal of the one untracked file (a removal: to be granted by name again); one script pushed with its sha256 first.
- The start: the same command, the 3 files (`npx vitest run --project unit tests/tools.hostignore.test.ts tests/tools.files.test.ts tests/tools.hostcredits.test.ts`, json, log and TMPDIR in /dev/shm).

| | at 3:15 PM, MEASURED | this start, FORECAST | bound (1.5 x) |
|---|---|---|---|
| exit | 0 | 0 | |
| rows | 61 passed of 61 | 64 = 22 + 5 + 37, 64 passed, 0 failed | |
| the new file | 4.5 s, 2 runs of the tool (2.2 and 2.3 s) | 7 s, 3 runs of the tool | |
| the start whole | 26.135 s | 26 s (the new file is not the longest of the three: tools.files took 23.0 s) | 39 s |
| least MemAvailable | 5,323 MB | above 4,500 MB | gate 3,000 at the start |
| / | 1,695 MB throughout | 1,690 MB or more | no start under 1,640; stop under 1,600 |
| written outside /dev/shm | about 110 KB | the same kinds: npm's log, vitest's cache, one more test picture in out/work/copies (the 26th), the small files of Chrome and of /tmp; under 1 MB | |

- Not in the one start: the type check. vitest does not check types, so without it the new lines' types stay unread. If granted beside: `npx tsc --noEmit`, forecast 10 s (10.124 at 3:15 PM), bound 15 s, exit 0, 0 error lines.
- If the lead would rather the new file alone: forecast 10 s, bound 15 s, 37 rows; the old two files then stay as read at 3:15 PM.
- If it falls, the likeliest by my read: the count of 2 failed lines with --strict, or a type in the new table.
