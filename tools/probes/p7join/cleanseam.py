# scratch (B8543, the lead's "compare all join seams to clean C"): the joined file's decoded frames each side of
# every cut against the same frames drawn on clean C by the page's own still() (PNG, tierstill.mjs at rough).
# The file is coded (x264), so a frame is never equal to its PNG: each frame's PSNR is read, and the frames coded
# from the other machine's drawing are compared with the frames coded from this machine's.
#   python3 tools/probes/p7join/cleanseam.py OUT.mp4 CLEANDIR CUT [CUT ...]
import sys, subprocess, numpy as np
from PIL import Image
out, clean, *cuts = sys.argv[1:]
W, H = 1280, 720
def frames(a, b):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", out, "-map", "0:v:0", "-vf", f"select='between(n\\,{a}\\,{b})'", "-vsync", "0", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    n = len(raw) // (W * H * 3); assert n == b - a + 1, f"decoded {n} frames, not {b - a + 1}"
    return np.frombuffer(raw, np.uint8).reshape(n, H, W, 3).astype(np.int16)
worst = None
for cut in map(int, cuts):
    got = frames(cut - 2, cut + 3)
    print(f"cut at {cut}: frames {cut-2}..{cut-1} are the earlier quarter's, {cut}..{cut+3} the later quarter's")
    for i, f in enumerate(range(cut - 2, cut + 4)):
        png = np.asarray(Image.open(f"{clean}/rough.f{f:04d}.png").convert("RGB")).astype(np.int16)
        d = np.abs(got[i] - png); mse = float((d.astype(np.float64) ** 2).mean()); psnr = 10 * np.log10(255 ** 2 / mse)
        worst = psnr if worst is None else min(worst, psnr)
        print(f"  frame {f} ({'before' if f < cut else 'after '} the cut): PSNR {psnr:.2f} dB against clean C's drawing; mean {d.mean():.3f}, largest {d.max()}, pixels over 24: {int((d.max(axis=2) > 24).sum())}")
print(f"lowest PSNR of all: {worst:.2f} dB")
