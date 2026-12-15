import hashlib, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/b8008_cap_out"
VEST = (604, 360, 622, 390)
CTX = (580, 345, 645, 410)
SCALE = 4

def srgb_to_lab(rgb):
    arr = rgb.astype(np.float64) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    X = (lin[..., 0]*0.4124564 + lin[..., 1]*0.3575761 + lin[..., 2]*0.1804375) / 0.95047
    Y = (lin[..., 0]*0.2126729 + lin[..., 1]*0.7151522 + lin[..., 2]*0.0721750)
    Z = (lin[..., 0]*0.0193339 + lin[..., 1]*0.1191920 + lin[..., 2]*0.9503041) / 1.08883
    f = lambda t: np.where(t > 216/24389, np.cbrt(t), ((24389/27)*t + 16)/116)
    return np.stack([116*f(Y)-16, 500*(f(X)-f(Y)), 200*(f(Y)-f(Z))], axis=-1)

try:
    ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
    fl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 12)
except Exception:
    ft = fl = ImageFont.load_default()

PAD, TH, LH = 16, 38, 22
CW_C, CH_C = (CTX[2]-CTX[0])*SCALE, (CTX[3]-CTX[1])*SCALE
CW_V, CH_V = (VEST[2]-VEST[0])*SCALE, (VEST[3]-VEST[1])*SCALE
COL_V = 148
canvas = Image.new("RGB", (PAD + CW_C + PAD + 3*(COL_V + PAD), TH + 2*(LH + CH_C + PAD) + PAD), (24, 24, 28))
draw = ImageDraw.Draw(canvas)
draw.text((PAD, 11), "hand.ante s42 step2 Vest [604,360,622,390] 4x: Kept 07307998 vs afe4d92eb1; cyan=diff", fill=(245,245,245), font=ft)

for ri, tier in enumerate(["rough", "film"]):
    y0 = TH + ri*(LH + CH_C + PAD)
    im_k = Image.open(os.path.join(OUT, f"hand_ante_s42_step2_kept_{tier}.png")).convert("RGB")
    im_f = Image.open(os.path.join(OUT, f"hand_ante_s42_step2_fresh_{tier}.png")).convert("RGB")
    ctx = im_k.crop(CTX).resize((CW_C, CH_C), Image.Resampling.NEAREST)
    ImageDraw.Draw(ctx).rectangle([(VEST[0]-CTX[0])*SCALE, (VEST[1]-CTX[1])*SCALE, (VEST[2]-CTX[0])*SCALE-1, (VEST[3]-CTX[1])*SCALE-1], outline=(255,230,60), width=2)
    draw.text((PAD, y0+4), f"{tier.upper()} context 4x (vest=yellow)", fill=(235,235,235), font=fl)
    canvas.paste(ctx, (PAD, y0+LH))
    vk, vf = np.asarray(im_k.crop(VEST)), np.asarray(im_f.crop(VEST))
    dm = np.abs(vk.astype(np.int16) - vf.astype(np.int16)).max(axis=2) > 0
    de = float(np.linalg.norm(srgb_to_lab(vf).mean(axis=(0,1)) - srgb_to_lab(vk).mean(axis=(0,1))))
    print(f"{tier}: diff_px={int(dm.sum())}/540 dE={de:.3f}")
    ov = vf.copy(); ov[dm] = [0, 255, 255]
    for ci, (lbl, cim, col) in enumerate([
        (f"{tier.upper()} Kept 4x", Image.fromarray(vk).resize((CW_V, CH_V), Image.Resampling.NEAREST), (235,235,235)),
        (f"{tier.upper()} Fresh 4x", Image.fromarray(vf).resize((CW_V, CH_V), Image.Resampling.NEAREST), (235,235,235)),
        (f"Diff {int(dm.sum())}/540 dE {de:.2f}", Image.fromarray(ov).resize((CW_V, CH_V), Image.Resampling.NEAREST), (0,240,240)),
    ]):
        cx = PAD + CW_C + PAD + ci*(COL_V + PAD)
        draw.text((cx, y0+4), lbl, fill=col, font=fl)
        canvas.paste(cim, (cx + (COL_V-CW_V)//2, y0 + LH + (CH_C-CH_V)//2))

out_jpg = os.path.join(OUT, "cut_b8003_hand_ante_vest_4x.jpg")
canvas.save(out_jpg, format="JPEG", quality=93, optimize=True)
data = open(out_jpg, "rb").read()
print(f"OUT={out_jpg} BYTES={len(data)} SHA256={hashlib.sha256(data).hexdigest()}")
