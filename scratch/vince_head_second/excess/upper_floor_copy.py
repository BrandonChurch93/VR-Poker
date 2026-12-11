"""upper_floor_copy.py -- Vince's head: upper_floor.py's read (how bright the px are that the reader of record counts as upper lip) ON THE COPY the
bars U1 to U4 name ("the copy": F2's rest panel), so that upper_floor.print.txt's numbers have the copy's beside them. A READ BY FILES: no make, no
draw, no build; it rules nothing, HAS NO BAR and moves none. Usage: upper_floor_copy.py <the copy of F2's rest panel.png>   (under /dev/shm alone).
THE COPY: a copy of the approved picture "VR Poker - R4 F2 - 2400x1792.png" is laid by cp under /dev/shm, its left upper 1200 x 896 px (F2's rest
panel, as lit_line.out.txt and lips_rest_outline.out.txt of Dec 9 name it) is cut to /dev/shm by the two lines of the run's command, the whole copy
is deleted, this tool reads the panel, and the panel is deleted after: no px of it goes into any print, commit or mail; numbers alone. The approved
folder itself is never named to this tool or to the reader (both assert it).
THE READ: the reader of record as it was run on Dec 9: lips_rest_outline.py <panel> <name> 0 12 16 box=530.3,519.7,668.1,616.3 (the box brought to
40 by 28 px by the mean of the px each new px covers). CHECK 1: the reader's line "UPPER LIP px" and its line for the 28 columns against the kept log
skin_paint/lips_rest_outline.out.txt of Dec 9 on scratch (given as the second argument): EQUAL or the tool stops. Then upper_floor.py's function
read(), its text as it stands with two changes said here: the picture is the box brought to 40 by 28 px as the reader brings it, and x0, yLo, yHi are
0, 12, 16. CHECK 2: its heights against the reader's printed UPPER LIP px, 40 columns: EQUAL or the tool stops. Printed: upper_floor.py's lines (a)
and (b). NOTE said before the read: the copy's px here are means of about 3.4 by 3.5 px of the panel; a still's px are the page's own.
WRITTEN BEFORE ANY BRIGHTNESS OF THE COPY WAS READ BY ME FOR THIS (lit_line.out.txt of Dec 9 holds mean luma of six rows over the 11 middle columns)."""
import sys, os, re, subprocess, hashlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; T0 = time.time(); p, kept = sys.argv[1], sys.argv[2]
assert p.startswith("/dev/shm/") and "references/approved" not in p
RD = "/tmp/vh/ulrow/lips_rest_outline.py"; BOX = (530.3, 519.7, 668.1, 616.3); NAME = "the copy of F2's rest panel, brought to the same px across the mouth"
im = Image.open(p); print("upper_floor_copy.py: the panel %d x %d px (its bytes and sha256 are not printed: it is a cut of an approved picture); the box %s; the reader %s, sha256 %s" % (im.size[0], im.size[1], BOX, RD, hashlib.sha256(open(RD, "rb").read()).hexdigest()))
out = subprocess.run([sys.executable, "-B", RD, p, NAME, "0", "12", "16", "box=" + ",".join("%s" % v for v in BOX)], capture_output=True, text=True, check=True).stdout
K = open(kept).read().splitlines(); i0 = [i for i, l in enumerate(K) if l.startswith(NAME + ": the box")]; assert len(i0) == 1; K = K[i0[0]:]
def one(lines, key):
    c = [l for l in lines if l.startswith(key)]; assert len(c) >= 1, key; return c[0]
ok1 = all(one(out.splitlines(), k) == one(K, k) for k in ("  UPPER LIP px", "  skin q over", "  peak q over", "  %s, the 28 columns free of the stick" % NAME))
print("CHECK 1: the reader's lines today (UPPER LIP px, skin q over, peak q over, the 28 columns) against the kept log of Dec 9: %s" % ("EQUAL" if ok1 else "DIFFER"))
if not ok1: print("THE TOOL STOPS: the reader's lines are not the kept log's."); sys.exit(0)
print("   the reader:%s" % one(out.splitlines(), "  %s, the 28 columns free of the stick" % NAME))
SRC = open("/tmp/vh/u1/upper_floor.py").read(); body = SRC[SRC.index("def med(v)"):SRC.index("tab = {}")]
a = 'A = np.asarray(Image.open(p).convert("RGB")).astype(float)'; assert body.count(a) == 1
body = body.replace(a, 'A = np.asarray(Image.open(p).convert("RGB").resize((40, 28), Image.BOX, box=BOX)).astype(float)'); X0, YLO, YHI = 0, 12, 16; exec(body)
row, h0, h1, tested, beside = read(p); rd = [int(v) for v in re.findall(r"-?\d+", one(out.splitlines(), "  UPPER LIP px"))]; same = rd == [int(v) for v in h0]
print("CHECK 2: the line's row y %d | this tool's heights against the reader's printed UPPER LIP px, 40 columns: %s" % (row, "EQUAL" if same else "DIFFER"))
if not same: print("THE TOOL STOPS: its heights are not the reader's."); sys.exit(0)
print("        (a) the px counted by test, the 28 columns: %s" % shares(tested))
print("            the 1 px beside the line, the columns with a read: %s" % shares(beside))
print("        (b) the reader's own  | %s | columns 0..27: %s" % (cnt(h0), " ".join("%d" % v for v in h0[:28])))
print("            with the floor    | %s | columns 0..27: %s" % (cnt(h1), " ".join("%d" % v for v in h1[:28])))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
