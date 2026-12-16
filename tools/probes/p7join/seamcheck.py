#!/usr/bin/env python3
# scratch (B8543): both sides of a join, measured on decoded RGB.
#   python3 seamcheck.py A.mp4 B.mp4 KEEP [JOINED.mp4 SEAM] [--png-a DIR FIRST] [--png-b FILE...]
# A's frames KEEP.. (its overlap) against B's first frames: PSNR and largest difference of each pair.
# The step between following frames around the cut: A[KEEP-4..KEEP-1] then B[0..4] (what the join plays), against
# the steps inside A and inside B, so a jump at the cut shows. With JOINED and SEAM (frame number of the cut in the
# joined file): the joined file's frames SEAM-4..SEAM+4 must be A's and B's decoded frames, pixel for pixel.
import subprocess, sys, numpy as np
W, H = 1280, 720
def frames(f, start, n):
    out = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-map", "0:v:0", "-vf", f"select='between(n,{start},{start+n-1})'", "-vsync", "0", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(out, np.uint8).reshape(-1, H, W, 3).astype(np.int16)
    if len(a) != n: raise SystemExit(f"{f}: {len(a)} frames read from {start}, not {n}")
    return a
def psnr(x, y):
    m = ((x - y).astype(np.float64) ** 2).mean()
    return float("inf") if m == 0 else 10 * np.log10(255 * 255 / m)
def step(x, y): return float(np.abs(x - y).mean())
A, B, keep = sys.argv[1], sys.argv[2], int(sys.argv[3])
count = lambda f: int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip())
nA, nB = count(A), count(B); over = nA - keep
print(f"A {A}: {nA} frames, kept 0..{keep-1}, overlap {over} frames; B {B}: {nB} frames")
ok = True
a_tail = frames(A, keep - 6, 6 + over); b_head = frames(B, 0, 8)
for k in range(over):
    x, y = a_tail[6 + k], b_head[k]; d = np.abs(x - y)
    print(f"  overlap pair {k}: A frame {keep+k} against B frame {k}: PSNR {psnr(x,y):.2f} dB, mean {d.mean():.3f}, largest {int(d.max())}, pixels over 24: {int((d.max(axis=2)>24).sum())}")
inA = [step(a_tail[i], a_tail[i+1]) for i in range(0, 5)]
cut = step(a_tail[5], b_head[0])
inB = [step(b_head[i], b_head[i+1]) for i in range(0, 7)]
alt = [step(a_tail[5], a_tail[6])] if over else []
print("  steps (mean difference of following frames): inside A before the cut " + " ".join(f"{s:.3f}" for s in inA) + f" | ACROSS THE CUT {cut:.3f} | inside B after it " + " ".join(f"{s:.3f}" for s in inB) + (f" | A's own step over the same instant {alt[0]:.3f}" if alt else ""))
most = max(inA + inB)
print(f"  the cut's step is {cut/most:.2f} times the largest step beside it")
if len(sys.argv) > 5 and not sys.argv[4].startswith("--"):
    J, seam = sys.argv[4], int(sys.argv[5]); j = frames(J, seam - 4, 9)
    wantA = a_tail[2:6]; wantB = b_head[0:5]
    same = bool((j[0:4] == wantA).all() and (j[4:9] == wantB).all())
    print(f"  joined {J}: frames {seam-4}..{seam-1} are A's {keep-4}..{keep-1} and {seam}..{seam+4} are B's 0..4, pixel for pixel: {'yes' if same else 'NO'}"); ok = ok and same
sys.exit(0 if ok else 1)
