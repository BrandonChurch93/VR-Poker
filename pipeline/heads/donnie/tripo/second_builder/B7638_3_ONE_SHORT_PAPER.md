# B7638 3: one short paper: the served text read; the cause (4:56 AM MT Dec 13)

## Misses first

M1. THE CAUSE IS MINE. I wrote the pattern from the FILE's print. The
served text is the file REPRINTED by the server: other line ends, and
numbers under 1 with no leading 0. I never read a served line of his row.
M2. The tool's test stands where the page asks for the module: before
any still, but after the page begins to load. A miss still opens one
browser; it draws nothing and now ends at 1.
M3. My pushed forecast named no cause. It was NOT KNOWN before the read.

## The read as it went (step one, SPENT)

timeout 40 bash b7638_read.sh, alone, no browser. Before: pgrep 0,
memory 5,056 MB, root 2,110 MB. Exit 0; 2 s (the tool 1 s). After:
pgrep 0, memory 5,036 MB. Status 200, text/javascript; 265,534
characters (and bytes); sha256
5140b92f847974706836e310a6f4146e5e3570496a00fdeb2383dd3a4b85da57:
length and sha256 EQUAL the browser's answer in B7633's two launches,
so this is the text the browser got. Kept whole at
/dev/shm/s1/b7638/served.lights.ts.txt (not committed). Records:
b7638_served_text.record.json, b7638_one_read.reads.json.

## The cause, by a print (no process)

    the file, lights.ts 157 to 160      the served text, 135 to 142
    donnie: {                           donnie: {
      grade: [1.92, 2.48, 2.28],          grade: [
      roughMin: 0.91,                       1.92,
      feltStrength: 0.14,                   2.48,
                                            2.28
                                          ],
                                          roughMin: .91,
                                          feltStrength: .14,

(The served text is set in with tabs; shown here with spaces.)
My old pattern, part by part, counted in the served text:
    donnie:\s*\{\s*grade:               found 2
    ... \s*\[1\.92,                     found 0
It fails at THREE places: (1) \[1 where the served text has a line end
and tabs after the bracket; (2) 2\.28\] where it has a line end before
the bracket; (3) 0\.91 and 0\.14 where it has .91 and .14.
THE CAUSE BY NAME: the served text is reprinted; my pattern allowed no
space inside the brackets and required the leading 0.
The lead's carried line (B7638 5) is another cause, his own: my pattern
held no line end of that kind. Nothing of his is touched.

## The new pattern

(donnie:\s*\{\s*grade:\s*\[\s*1\.92,\s*2\.48,\s*2\.28\s*\],\s*roughMin:
\s*0?\.91,\s*feltStrength:)\s*0?\.14\b      (one line; split here)
Found in the kept served text: EXACTLY 1 (by python; by node, as the
tool tests it: 1). Found in the file: 1. Replaced with "$1 0.00" or
"$1 1.40": one line changes ("feltStrength: 0.00," or "1.40,");
265,535 characters.

## Step two, pushed before it

TOOL CHANGED (one_start_runs_X_then_Y_one_text_each.tool.mjs, parsed):
on a pattern not found exactly once it keeps the served text WHOLE
(<out>.<run>.served.lights.ts.txt), draws nothing and ends at 1.
SCRIPT b7638_start.sh (texts in b7638_env.sh, parsed): the second
launch begins only if the first ended at 0 AND its still exists; the
script ends other than at 0 otherwise.
Run as: timeout 318 bash b7638_start.sh "B7638", alone.
SECONDS anew: low 225, high 245 (two whole launches as B7598's and
B7610's ran, about 116 s each); timeout 318 = 1.3 times 245, rounded
down. Least memory 2,150 to 2,330 MB. Before each launch pgrep 0,
memory at or over 4,900 MB, root at or over 1,640 MB; the tool stops
under 1,600 MB. No retry.
PRINT BACK forecast: found 1, replaced, 265,534 then 265,535
characters, the two sha256 unlike, span after ending "feltStrength:
0.00" (F0) and "1.40" (F10).
FORECAST of F0 and F10 and outcome lines O1 to O7: as pushed at
3be6ffbbb, unchanged (F0 PATCH 0.122 to 0.135, CHEEK 460 to 466; F10
PATCH 0.135 to 0.257, CHEEK 466 to 530).
The stills are read by b7633.driver.py WITHOUT P3's copy (no read of it
stands granted); times P3's from the kept H 1.7922 and 1.8205.

No bar MET. Nothing named, offered or laid. Strength 0.14, reach 0.05.
