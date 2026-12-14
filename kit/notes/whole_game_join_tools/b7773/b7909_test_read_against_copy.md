# B7909 (4): the new test read against the amended copy, line by line; what it still does not show

Written 2:57:34 PM MT, Dec 14. By file and on paper. No start: no node, no test, no tsc, no browser.
Read: `b7899_tools_hostignore_test.diff` (sha256 f0681f3b..., 190 lines, 15 `it`) against the amended tool (sha256 23e8f532..., 503 lines; `ignoreRules`, `nameTest`, `ignoredBy`, `ignoreRow`, and the two places in `run`).

## The reading (by hand; NOT RUN)

Each `it` was worked through the copy's lines. Where the one start of 2:53 PM shows the same thing, it is said.

| # | it | by the copy | seen in the one start |
|---|---|---|---|
| 1 | names the file it reads | `IGNORE_FILE` is ".vercelignore" | the record's `ignore.file` |
| 2 | none listed, the file of today, 3 files | 15 rules; 13 top; no rule not read; 11 folder rules all with the slash; no file named; the PASS words with "3 files" | the same words with "3915 files" |
| 3 | a listed file | lines 1 and 2; kit/a.md by `/kit/`, models/room.blend by `*.blend` at depth 1; assets/kit/b.md and the file `kit` not named; "2 of 5" | no |
| 4 | a rule not read | the comment is line 1; `!kit/keep.md` (line 3) and `docs/**/draft` (line 4) marked; "2 of 3" | no |
| 5 | 0 rules, two texts | both give 0 rules; ".vercelignore holds no rule" | no |
| 6 | no ignore file | the first `return` of `ignoreRow`; the words; `noSlash: []` in it | no |
| 7 | two causes at once | not read first, then listed, joined by ". " | no |
| 8 | a folder rule without the slash | 3 folder rules, 2 without; the lead's words; line 2 and line 3 | no |
| 9 | the file of today passes | 0 of 11 | `noSlash: []` in the record |
| 10 | the matcher, 20 rows | each row worked: the start places, the last place, the folder's one name more | no |
| 11 | the reader, the file of today | lines 4 to 18; 13; 11; 15 | 15 rules, 13 and 2 in the print |
| 12 | spaces after a rule; Windows line ends | `trim`; the split on `\r?\n` | no |
| 13 | 9 forms marked not read | `!a`, `a?`, `[ab]`, `a\b`, `a/**/b` by the pattern; `/`, `a//b` by an empty name; `./a`, `../a` by the dot names | no |
| 14 | the tool whole, small site | exit 0 as tests/tools.files.test.ts holds for the same site; the PASS line; the record's `ignore` with its 7 keys | the 7 keys, on the held folder |
| 15 | the tool whole, kit/a.md in the site | `walk` gives 4 files; kit/a.md by line 4; exit 1; 1 failed line (the sound's line is a warning without --strict) | no |

I found no line of the test that the copy does not give. That is a reading by eye by the one who typed both; it is not a run.

## What the test still does not show

Of the row:
1. The first 5 only are named in each cause, and the first 50 matches only are kept while `listed` counts all: no case has more than 2.
2. The order of the causes when three or four hold at once (0 rules, not read, no slash, listed): only "not read, then listed" is held. Where "no slash" stands among them is not held.
3. A rule that is both not read and a folder rule without the slash (`a/**/b/`) is named in two causes: not held.
4. A file named by two rules is reported under the first: not held.
5. The `where` option, and `text` undefined: not held.

Of the reader and the matcher:
6. Spaces at a rule's start are trimmed (the lead's note), so `  # x` is a comment and `  /kit/` is `/kit/`: not held.
7. A `*` elsewhere than before a dot: `*` alone (names every file), `a*b`, a `*` in a folder rule, a `*` that matches nothing (`*.blend` against `.blend` is true by the copy): not held.
8. The other signs that the copy escapes (`+ ^ $ ( ) { } |`): only the dot is held.
9. A rule of several names with a `*` (`/out/*.log`): not held.
10. Capital letters: the match is by exact letters (`KIT/a.md` is not `/kit/`): not held, and whether the host treats them so is not read.
11. A dot folder that is listed (`.vercel/x` by `/.vercel/`): only the row "`/.tools/` against xtools/a: false" is there.
12. A line end of `\r` alone: not held.

Of the tool whole:
13. "With and without --strict": both tool cases run without --strict. No case runs the listed file with --strict.
14. No ignore file through the tool (`there: false`): held on the row alone; the repo's own file cannot be moved by a test.
15. The line's place as the 14th: the test asks only that the print contains it.
16. That the row is in the record's `lines` by name in the passing case: only the print and the key `ignore` are asked.

Outside this file:
17. That tests/tools.files.test.ts and tests/tools.hostcredits.test.ts stay green with one more line: by reading only (no line of theirs counts the tool's lines); NOT RUN.
18. That the new file passes tsc: NOT RUN. It copies the `@ts-expect-error` line of tests/tools.hostcredits.test.ts for the same import.
19. That the rules as the copy reads them are the rules as the host reads its ignore file: the kit names no source for that and I read none. UNKNOWN.
    Added 3:20 PM, Dec 14, by B7912 (7): STATED by the lead, from the host's public page on the ignore file (vercel.com/docs/deployments/vercel-ignore, a stored copy dated Mar 12, 2025), the letters not checked by him and not read by me: the file "works similarly to a .gitignore file, but it is specific to Vercel"; one entry a line; an entry may begin with ! to allow; its one example with a slash is /* for the root only. It says nothing of spaces, capital letters or a slash in the middle. UNKNOWN stays.
20. That an upload was made with the ignore file applied (kit/09 line 83): not this row's, said in its comment.

None of 1 to 20 is mended or added by me. Which of them the test must hold: NOT RULED.
