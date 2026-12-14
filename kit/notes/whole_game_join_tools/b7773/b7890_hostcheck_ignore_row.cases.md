# B7890 (4): (a) the row's test as text; (b) what the kit says of vercel.json

Written 2:38:18 PM MT, Dec 14. Beside the diff `b7879_hostcheck_ignore_row.diff` (commit 2a646d8790c617a1d890f5b6f615801679b5eb4e).
Nothing run: no node, no build, no browser, no test. Every line below is worked by hand from the diff's text. NOT CHECKED by a run.
No file in tests/ is written or changed. Whether any of this becomes a test of record: the lead's, with the 8.

## (a) The cases

The row is `ignoreRow(text, files)`: `text` is the ignore file's text, or null when there is none; `files` is the site's list, `{ file }` each.
Each line begins `nothing listed in .vercelignore is in the site: `; only what follows it is shown as "detail".

| # | case | text | files | pass | detail, by the diff |
|---|---|---|---|---|---|
| 1 | none listed | the repo's file today (18 lines, 15 rules) | index.html, assets/a.js, assets/never-asked.bin | true | `15 rules read (13 with a slash at the start, 2 without); 3 files of the site, none listed` |
| 2 | a listed file | `/kit/` then `*.blend` | index.html, kit/a.md, models/room.blend, assets/kit/b.md, kit | false | `2 of 5 files of the site are listed: kit/a.md (line 1, /kit/); models/room.blend (line 2, *.blend)` |
| 3 | a rule not read | `# what must not ship`, `/kit/`, `!kit/keep.md`, `docs/**/draft` | index.html | false | `2 of 3 rules are in a form this check does not read: line 3, !kit/keep.md; line 4, docs/**/draft` |
| 4 | 0 rules | `# nothing` and a blank line (and, the same, an empty text) | index.html | false | `.vercelignore holds no rule` |
| 5 | no ignore file | null | index.html | false | `there is no .vercelignore at the top of the repo: what must not ship is listed nowhere (kit/05-ARCHITECTURE.md, Hosting and the live address)` |
| 6 | two causes at once | `/kit/` then `!x` | kit/a.md | false | `1 of 2 rules are in a form this check does not read: line 2, !x. 1 of 1 files of the site are listed: kit/a.md (line 1, /kit/)` |

What the row gives back beside the line, by the diff: case 1 `rules 15, unread [], listed 0, matched []`; case 2 `rules 2, listed 2`, matched the two files each with its rule and line; case 3 `rules 3, unread ["!kit/keep.md", "docs/**/draft"], listed 0`; case 4 `rules 0`; case 5 `rules 0`; case 6 `rules 2, unread ["!x"], listed 1`.

In case 2 three things are held at once: `assets/kit/b.md` is not listed (a rule with a slash at its start is held to the top); `kit`, a file of that name at the top, is not listed (a rule that ends in a slash names a folder only); `models/room.blend` is listed (a rule of one name is tried at every depth).

### The matcher alone, `ignoredBy(file, rule)`, rule taken from `ignoreRules`

| rule | file | answer, by the diff |
|---|---|---|
| `/kit/` | kit/a.md | true |
| `/kit/` | kit | false |
| `/kit/` | assets/kit/a.md | false |
| `/AGENTS.md` | AGENTS.md | true |
| `/AGENTS.md` | docs/AGENTS.md | false |
| `/AGENTS.md` | AGENTS.md/x.txt | true (a folder of that name) |
| `*.blend` | a.blend | true |
| `*.blend` | deep/er/a.blend | true |
| `*.blend` | a.blend1 | false |
| `*.blend` | ablend | false (the dot is a dot) |
| `*.blend` | a.blend/x.glb | true (a folder of that name) |
| `*.blend1` | a.blend | false |
| `/references/drafts/` | references/drafts/a.png | true |
| `/references/drafts/` | references/approved/a.png | false |
| `/references/drafts/` | references/drafts | false |
| `/references/drafts/` | x/references/drafts/a.png | false |
| `references/cache/` | x/references/cache/a.png | false (a slash in the middle holds it to the top) |
| `node_modules/` | a/node_modules/b.js | true |
| `node_modules/` | a/node_modules | false |
| `/.tools/` | xtools/a | false |

### The reader alone, `ignoreRules(text)`

- The repo's file today: 15 rules, on lines 4 to 18; 13 with `top` true; 11 with `folder` true (the 13 less /AGENTS.md and /FILMING.md); 15 with `read` true.
- A line `/kit/` with spaces after it, and a file with Windows line ends: the rule is `/kit/` in both.
- Each of `!a`, `a?`, `[ab]`, `a\b`, `a/**/b`, `/`, `a//b`, `./a`, `../a`: `read` false.

### The tool whole (this one starts a browser, as every run of the tool does)

- The small site of tests/tools.files.test.ts (index.html, assets/a.js, assets/never-asked.bin), `--skip-build --dist`: the print holds `PASS  nothing listed in .vercelignore is in the site: 15 rules read (13 with a slash at the start, 2 without); 3 files of the site, none listed`; the record's `ignore` is `{ file: ".vercelignore", there: true, rules: 15, unread: [], listed: 0, matched: [] }`.
- The same site with a file `kit/a.md` put in it: exit 1; the print holds `FAIL  nothing listed in .vercelignore is in the site: 1 of 4 files of the site are listed: kit/a.md (line 4, /kit/)`; the record's `pass` is false.
- No ignore file (case 5) cannot be held through the tool whole without moving the repo's own file: it is held on the row alone.

Cases 1 to 6 and the two tables need no browser. Where they would stand: NOT RULED (tests/tools.files.test.ts already imports the tool's pure rows; a file of its own is the other way).

## (b) What the kit says of vercel.json

MEASURED, `rg -n 'vercel\.json' kit -g '!kit/notes/**'`, at 07307998: 2 lines in 2 files.

- kit/05-ARCHITECTURE.md line 174: "`vercel.json` names the build command and the output folder."
- kit/PROGRESS.md line 4451 (the log of Dec 1): "`vercel.json` and `.vercelignore` added".

Beside it, MEASURED:
- The kit gives hostcheck nothing by name on vercel.json: kit/09-QA-GAUNTLET.md line 82 names three things and vercel.json is not one.
- The tool reads vercel.json for one thing only, a Permissions-Policy header (lines 376 to 389). `rg -n 'buildCommand|outputDirectory|installCommand'` outside dist, node_modules, .git and my notes: 3 lines, all in vercel.json itself; so no tool and no test reads whether it names the build command or the output folder.
- With no vercel.json the tool prints PASS: "the deploy settings leave the headset permission alone: there is no vercel.json" (line 387).
- The file is there today and names both (buildCommand "npm run build", outputDirectory "dist").

So: the kit's one sentence says what vercel.json names; no check holds that sentence; a missing file passes the one line that reads it. Whether that is short of the kit: not judged by me. FOUND, NOT MENDED.

Also read in the same lines, MEASURED: kit/05 line 174 ends "MEASURED Dec 1, 2026: no Vercel project is connected to this repo, so there is no Vercel status to read yet; log that and go on." and README.md line 6 says "no Vercel project is connected yet". My (1930) wrote "whether a project is connected: UNKNOWN": the kit STATES none was on Dec 1; today is not read by me.

One more, MEASURED: kit/05 line 174 and HOUSE-RULES line 90 say each folder rule starts with a slash. The diff counts the rules that start with a slash and prints the count; it does not FAIL a folder rule that has none. Line 82 does not give that to hostcheck. Today: 11 folder rules, 11 start with a slash.
