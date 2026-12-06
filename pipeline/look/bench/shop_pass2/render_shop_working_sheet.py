#!/usr/bin/env python3
"""
Render the Phase 6 working sheet for VR Poker (unit: shop).
Outputs:
  - out/shop/VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg
  - pipeline/look/bench/shop_pass2/shop_working_sheet.jpg

Specs:
  - kit/13-SHOP.md §3 (house card front category view + expanded big view, coffee ring,
    typewriter face, pen-corrected prices, no extra floating text on card)
  - kit/13-SHOP.md §5 & §9 (all 18 items, 1980s worn clay-and-miniature look,
    made-up labels, no real brands or real faces)
  - config/showcase.json (formats.sheetStill = 2400x1792, export.files.shopSheet)
"""

from __future__ import annotations

import json
import math
import os
import random
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[4]
SHOWCASE_PATH = ROOT / "config" / "showcase.json"
OUT_PRIMARY = ROOT / "out" / "shop" / "VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg"
OUT_BENCH = ROOT / "pipeline" / "look" / "bench" / "shop_pass2" / "shop_working_sheet.jpg"

W, H = 2400, 1792

FONT_MONO_REG = "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf"
FONT_MONO_BOLD = "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"
FONT_SANS_BOLD = "/usr/share/fonts/truetype/lato/Lato-Bold.ttf"
FONT_PEN = "/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf"

# Palette — warm 1980s back-room felt, tungsten lamp, aged diner cardstock, clay props
BG_FELT = (23, 46, 36)
BG_FELT_DARK = (12, 24, 19)
CARD_CREAM = (241, 230, 206)
CARD_BORDER = (138, 46, 38)
CARD_RULE = (176, 158, 126)
INK_DARK = (36, 30, 24)
INK_MUTED = (98, 86, 70)
PEN_BLUE = (24, 62, 146)
COFFEE_RGB = (118, 72, 36)
LAMINATE_BORDER = (212, 204, 186)

# Pen-corrected "old prices" for authentic hand-corrected diner menu feel
OLD_PRICES = {
    "whiskey_bottle": "$15",
    "beer": "$8",
    "darts": "$15",
    "camera": "$35",
    "boombox": "$45",
    "flare": "$15",
    "extinguisher": "$35",
    "tonic": "$25",
}


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def draw_rounded_rect(draw: ImageDraw.ImageDraw, box, radius: int, fill=None, outline=None, width: int = 1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def make_felt_background(w: int, h: int) -> Image.Image:
    """Dark back-room green poker felt with warm overhead tungsten vignette & subtle grain."""
    base = Image.new("RGB", (w, h), BG_FELT)
    px = base.load()
    cx, cy = w * 0.48, h * 0.42
    max_r = math.hypot(w * 0.65, h * 0.65)
    rng = random.Random(1987)
    # Compute smooth radial gradient on smaller buffer for speed, then upscale
    gw, gh = 300, 224
    grad = Image.new("RGB", (gw, gh))
    gpx = grad.load()
    for y in range(gh):
        for x in range(gw):
            dx = (x / gw - 0.48) * w
            dy = (y / gh - 0.42) * h
            t = min(1.0, math.hypot(dx, dy) / max_r)
            # Warm tungsten lift in center, cool deep shadow at corners
            falloff = (1.0 - t * t) ** 1.15
            r = int(BG_FELT_DARK[0] + (BG_FELT[0] - BG_FELT_DARK[0] + 18) * falloff)
            g = int(BG_FELT_DARK[1] + (BG_FELT[1] - BG_FELT_DARK[1] + 22) * falloff)
            b = int(BG_FELT_DARK[2] + (BG_FELT[2] - BG_FELT_DARK[2] + 10) * falloff)
            gpx[x, y] = (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)))
    base = grad.resize((w, h), Image.Resampling.BICUBIC)
    # Subtle felt fiber noise
    noise = Image.effect_noise((w, h), 9).convert("RGB")
    base = Image.blend(base, noise, 0.035)
    return base


def add_cardstock_texture(card: Image.Image, seed: int = 42) -> Image.Image:
    """Subtle aged paper grain + warm edge darkening for stiff diner cardstock."""
    w, h = card.size
    noise = Image.effect_noise((w, h), 14).convert("RGB")
    out = Image.blend(card, noise, 0.04)
    # Subtle warm vignette around edges
    edge = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ed = ImageDraw.Draw(edge)
    for i in range(18):
        alpha = int((18 - i) * 1.4)
        ed.rounded_rectangle([i, i, w - 1 - i, h - 1 - i], radius=max(4, 24 - i), outline=(140, 112, 74, alpha), width=2)
    return Image.alpha_composite(out.convert("RGBA"), edge).convert("RGB")


def draw_coffee_ring(img: Image.Image, cx: int, cy: int, radius: int, seed: int = 7) -> Image.Image:
    """Authentic overlapping diner coffee mug ring stain."""
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    rng = random.Random(seed)
    # Primary uneven ring built from tiny overlapping arcs/dots
    for deg in range(0, 360, 2):
        rad = math.radians(deg)
        wobble = math.sin(rad * 3.0 + 0.5) * 3.0 + math.cos(rad * 5.0) * 1.8
        r = radius + wobble
        x = cx + math.cos(rad) * r
        y = cy + math.sin(rad) * r
        thick = 5.5 + 3.0 * math.sin(rad * 2.0 + 1.1)
        alpha = int(34 + 26 * (0.5 + 0.5 * math.sin(rad * 2.0 - 0.6)))
        d.ellipse([x - thick, y - thick, x + thick, y + thick], fill=(*COFFEE_RGB, alpha))
    # Faint inner wash
    d.ellipse(
        [cx - radius + 6, cy - radius + 6, cx + radius - 6, cy + radius - 6],
        fill=(*COFFEE_RGB, 10),
    )
    # Secondary slight drip smudge
    for _ in range(12):
        ang = rng.uniform(0.3, 1.4)
        rr = radius + rng.uniform(4, 16)
        dx = cx + math.cos(ang) * rr
        dy = cy + math.sin(ang) * rr
        sz = rng.uniform(3, 7)
        d.ellipse([dx - sz, dy - sz, dx + sz, dy + sz], fill=(*COFFEE_RGB, rng.randint(14, 28)))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=1.6))
    return Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")


def add_lamination_sheen(img: Image.Image) -> Image.Image:
    """Diagonal soft glossy sheen across a laminated card."""
    w, h = img.size
    sheen = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(sheen)
    # Soft diagonal light bands
    d.polygon([(int(w * 0.08), 0), (int(w * 0.24), 0), (0, int(h * 0.34)), (0, int(h * 0.14))], fill=(255, 250, 238, 22))
    d.polygon([(int(w * 0.62), 0), (int(w * 0.72), 0), (int(w * 0.22), h), (int(w * 0.12), h)], fill=(255, 250, 238, 16))
    d.polygon([(w, int(h * 0.55)), (w, int(h * 0.72)), (int(w * 0.72), h), (int(w * 0.55), h)], fill=(255, 250, 238, 14))
    sheen = sheen.filter(ImageFilter.GaussianBlur(radius=14))
    return Image.alpha_composite(img.convert("RGBA"), sheen).convert("RGB")


def draw_pen_corrected_price(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    price_str: str,
    old_price: str | None,
    mono_font: ImageFont.FreeTypeFont,
    pen_font: ImageFont.FreeTypeFont,
    align_right: bool = False,
):
    """Draw typewriter price, or struck-through typewriter price with blue-pen correction."""
    if not old_price:
        if align_right:
            bbox = draw.textbbox((0, 0), price_str, font=mono_font)
            tw = bbox[2] - bbox[0]
            draw.text((x - tw, y), price_str, fill=INK_DARK, font=mono_font)
        else:
            draw.text((x, y), price_str, fill=INK_DARK, font=mono_font)
        return

    # Old price struck through in blue pen, new price hand-written right beside it
    old_bbox = draw.textbbox((0, 0), old_price, font=mono_font)
    ow = old_bbox[2] - old_bbox[0]
    oh = old_bbox[3] - old_bbox[1]
    new_bbox = draw.textbbox((0, 0), price_str, font=pen_font)
    nw = new_bbox[2] - new_bbox[0]
    total_w = ow + 10 + nw

    ox = (x - total_w) if align_right else x
    draw.text((ox, y), old_price, fill=INK_MUTED, font=mono_font)
    # Slight diagonal pen slash across old price
    mid_y = y + oh // 2 + 2
    draw.line([(ox - 3, mid_y + 4), (ox + ow + 3, mid_y - 4)], fill=PEN_BLUE, width=3)
    draw.text((ox + ow + 8, y - 3), price_str, fill=PEN_BLUE, font=pen_font)


# ---------------------------------------------------------------------------
# Supersampled 1980s miniature-clay-style illustrations for all 18 shop items
# ---------------------------------------------------------------------------

def render_item_icon(item_id: str, size: int) -> Image.Image:
    """Render a crisp 2x supersampled illustration of one of the 18 items."""
    S = size * 2
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Warm clay-studio soft shadow oval under every prop
    d.ellipse([S * 0.16, S * 0.78, S * 0.84, S * 0.90], fill=(70, 56, 40, 55))

    f_tiny = load_font(FONT_MONO_BOLD, max(12, S // 18))
    f_micro = load_font(FONT_SANS_BOLD, max(11, S // 20))
    f_label = load_font(FONT_MONO_BOLD, max(14, S // 14))

    if item_id == "lighter":
        # Brass flip-top pocket lighter ("SPARK-O") with small flame
        # Flame
        d.polygon([(S * 0.50, S * 0.10), (S * 0.59, S * 0.24), (S * 0.50, S * 0.33), (S * 0.41, S * 0.24)], fill=(245, 138, 32))
        d.polygon([(S * 0.50, S * 0.17), (S * 0.55, S * 0.25), (S * 0.50, S * 0.31), (S * 0.45, S * 0.25)], fill=(255, 224, 110))
        # Open flip lid
        d.rounded_rectangle([S * 0.22, S * 0.22, S * 0.37, S * 0.44], radius=S // 30, fill=(198, 158, 66), outline=(92, 68, 26), width=4)
        # Chimney guard
        d.rectangle([S * 0.43, S * 0.32, S * 0.57, S * 0.45], fill=(170, 174, 178), outline=(72, 74, 78), width=3)
        # Main brass body
        d.rounded_rectangle([S * 0.33, S * 0.43, S * 0.67, S * 0.84], radius=S // 24, fill=(214, 172, 72), outline=(92, 68, 26), width=5)
        d.rectangle([S * 0.37, S * 0.46, S * 0.43, S * 0.81], fill=(242, 212, 128))
        # Red stripe + made-up label
        d.rectangle([S * 0.35, S * 0.57, S * 0.65, S * 0.69], fill=(166, 44, 36))
        d.text((S * 0.38, S * 0.60), "SPARK-O", fill=(252, 240, 214), font=f_tiny)

    elif item_id == "whiskey_bottle":
        # Square-shouldered amber whiskey bottle ("OLD MILL NO. 7")
        # Cap
        d.rounded_rectangle([S * 0.43, S * 0.11, S * 0.57, S * 0.19], radius=6, fill=(44, 34, 28), outline=(22, 16, 12), width=3)
        # Neck
        d.rectangle([S * 0.44, S * 0.19, S * 0.56, S * 0.34], fill=(156, 86, 26), outline=(74, 38, 12), width=4)
        # Shoulders + square body
        d.polygon([(S * 0.44, S * 0.34), (S * 0.56, S * 0.34), (S * 0.69, S * 0.44), (S * 0.69, S * 0.84), (S * 0.31, S * 0.84), (S * 0.31, S * 0.44)], fill=(142, 72, 18), outline=(66, 32, 10), width=5)
        # Amber liquid highlight
        d.rectangle([S * 0.34, S * 0.46, S * 0.40, S * 0.80], fill=(198, 120, 42, 190))
        # Cream paper label
        d.rounded_rectangle([S * 0.34, S * 0.48, S * 0.66, S * 0.76], radius=6, fill=(242, 230, 198), outline=(146, 112, 54), width=4)
        d.rectangle([S * 0.36, S * 0.51, S * 0.64, S * 0.56], fill=(144, 42, 32))
        d.text((S * 0.37, S * 0.58), "OLD MILL", fill=INK_DARK, font=f_tiny)
        d.text((S * 0.40, S * 0.67), "NO. 7", fill=(144, 42, 32), font=f_tiny)

    elif item_id == "glass":
        # Heavy faceted rocks glass with amber whiskey + ice cubes
        d.polygon([(S * 0.30, S * 0.32), (S * 0.70, S * 0.32), (S * 0.65, S * 0.83), (S * 0.35, S * 0.83)], fill=(216, 224, 222, 180), outline=(88, 96, 98), width=5)
        # Amber pour inside
        d.polygon([(S * 0.33, S * 0.52), (S * 0.67, S * 0.52), (S * 0.64, S * 0.77), (S * 0.36, S * 0.77)], fill=(182, 104, 30, 225))
        # Ice cubes
        d.rounded_rectangle([S * 0.38, S * 0.47, S * 0.50, S * 0.60], radius=6, fill=(238, 246, 248, 210), outline=(150, 170, 178), width=3)
        d.rounded_rectangle([S * 0.51, S * 0.50, S * 0.62, S * 0.62], radius=6, fill=(232, 242, 246, 200), outline=(150, 170, 178), width=3)
        # Thick glass base
        d.polygon([(S * 0.35, S * 0.76), (S * 0.65, S * 0.76), (S * 0.65, S * 0.83), (S * 0.35, S * 0.83)], fill=(188, 198, 198, 220), outline=(88, 96, 98), width=3)
        # Rim ellipse
        d.ellipse([S * 0.30, S * 0.28, S * 0.70, S * 0.36], fill=(236, 242, 240, 160), outline=(88, 96, 98), width=4)

    elif item_id == "beer":
        # Brown stubby 1980s beer bottle ("BOULEVARD BREW")
        # Crown cap
        d.rounded_rectangle([S * 0.44, S * 0.12, S * 0.56, S * 0.17], radius=4, fill=(196, 158, 56), outline=(88, 66, 22), width=3)
        # Foil neck
        d.polygon([(S * 0.45, S * 0.17), (S * 0.55, S * 0.17), (S * 0.58, S * 0.36), (S * 0.42, S * 0.36)], fill=(178, 138, 48), outline=(82, 58, 20), width=4)
        # Brown glass body
        d.polygon([(S * 0.42, S * 0.36), (S * 0.58, S * 0.36), (S * 0.66, S * 0.48), (S * 0.66, S * 0.84), (S * 0.34, S * 0.84), (S * 0.34, S * 0.48)], fill=(96, 52, 24), outline=(48, 26, 12), width=5)
        # Label
        d.rounded_rectangle([S * 0.36, S * 0.52, S * 0.64, S * 0.75], radius=6, fill=(246, 236, 208), outline=(176, 46, 36), width=4)
        d.rectangle([S * 0.36, S * 0.52, S * 0.64, S * 0.59], fill=(176, 46, 36))
        d.text((S * 0.38, S * 0.61), "BLVD", fill=INK_DARK, font=f_label)
        d.text((S * 0.39, S * 0.69), "BREW", fill=(176, 46, 36), font=f_tiny)

    elif item_id == "dice":
        # Pair of translucent ruby-red casino dice with crisp white pips
        def draw_die(x0, y0, sz, pips):
            d.rounded_rectangle([x0, y0, x0 + sz, y0 + sz], radius=sz // 8, fill=(184, 34, 38), outline=(92, 16, 18), width=5)
            d.rounded_rectangle([x0 + 6, y0 + 6, x0 + sz - 6, y0 + sz * 0.35], radius=sz // 10, fill=(216, 66, 68, 120))
            r = sz * 0.09
            for px, py in pips:
                cx, cy = x0 + sz * px, y0 + sz * py
                d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(248, 244, 234))

        draw_die(S * 0.18, S * 0.34, S * 0.34, [(0.25, 0.25), (0.75, 0.25), (0.5, 0.5), (0.25, 0.75), (0.75, 0.75)])
        draw_die(S * 0.48, S * 0.46, S * 0.34, [(0.25, 0.25), (0.75, 0.25), (0.25, 0.5), (0.75, 0.5), (0.25, 0.75), (0.75, 0.75)])

    elif item_id == "peanuts":
        # Scuffed wooden bar bowl heaped with roasted in-shell peanuts
        # Heap of peanuts sticking up
        rng = random.Random(101)
        for i in range(14):
            px = S * (0.26 + 0.48 * (i / 13.0))
            py = S * (0.40 + 0.10 * math.sin(i * 1.3))
            d.ellipse([px - S * 0.06, py - S * 0.04, px + S * 0.06, py + S * 0.04], fill=(214, 174, 114), outline=(126, 92, 48), width=3)
            d.ellipse([px - S * 0.02, py - S * 0.035, px + S * 0.08, py + S * 0.035], fill=(204, 162, 102), outline=(126, 92, 48), width=3)
        # Wooden bowl
        d.chord([S * 0.18, S * 0.26, S * 0.82, S * 0.86], start=0, end=180, fill=(134, 78, 38), outline=(66, 36, 16), width=5)
        d.ellipse([S * 0.18, S * 0.46, S * 0.82, S * 0.58], fill=(168, 104, 54), outline=(66, 36, 16), width=4)
        # Front peanuts resting inside rim
        for px, py in [(0.34, 0.49), (0.48, 0.50), (0.62, 0.49), (0.42, 0.44), (0.55, 0.45)]:
            d.ellipse([S * (px - 0.06), S * (py - 0.035), S * (px + 0.06), S * (py + 0.035)], fill=(222, 184, 124), outline=(126, 92, 48), width=3)

    elif item_id == "darts":
        # Three brass-barrel steel-tip darts with striped red/gold flights
        for idx, (ox, oy) in enumerate([(0.26, 0.22), (0.44, 0.18), (0.62, 0.24)]):
            x0, y0 = S * ox, S * oy
            x1, y1 = x0 + S * 0.12, y0 + S * 0.58
            # Flight
            d.polygon([(x0 - S * 0.06, y0), (x0 + S * 0.08, y0 - S * 0.02), (x0 + S * 0.04, y0 + S * 0.16), (x0 - S * 0.04, y0 + S * 0.14)], fill=(186, 38, 34), outline=(82, 18, 16), width=3)
            d.line([(x0 - S * 0.03, y0 + S * 0.06), (x0 + S * 0.06, y0 + S * 0.05)], fill=(238, 198, 72), width=4)
            # Shaft
            d.line([(x0 + S * 0.01, y0 + S * 0.14), (x0 + S * 0.06, y0 + S * 0.34)], fill=(44, 42, 40), width=7)
            # Knurled brass barrel
            d.line([(x0 + S * 0.06, y0 + S * 0.32), (x0 + S * 0.10, y0 + S * 0.48)], fill=(214, 170, 62), width=14)
            # Steel point
            d.line([(x0 + S * 0.10, y0 + S * 0.48), (x1, y1)], fill=(168, 174, 180), width=5)

    elif item_id == "ball":
        # Dusty-pink rubber spaldeen bounce ball ("HI-BOUNCE")
        d.ellipse([S * 0.22, S * 0.22, S * 0.78, S * 0.78], fill=(224, 126, 144), outline=(128, 56, 72), width=5)
        # Clay-rubber soft highlight
        d.ellipse([S * 0.30, S * 0.29, S * 0.48, S * 0.43], fill=(246, 182, 194, 180))
        # Subtle rubber mold seam
        d.arc([S * 0.24, S * 0.38, S * 0.76, S * 0.62], start=10, end=170, fill=(164, 78, 96), width=3)
        d.text((S * 0.32, S * 0.48), "HI-BOUNCE", fill=(116, 42, 58), font=f_tiny)

    elif item_id == "quarters":
        # Kraft-paper coin roll + 2 loose made-up silver coins (geometric star/crown, NO real face!)
        # Paper roll cylinder
        d.rounded_rectangle([S * 0.16, S * 0.40, S * 0.76, S * 0.62], radius=S // 18, fill=(216, 166, 86), outline=(112, 76, 30), width=5)
        # Orange wrapper band
        d.rectangle([S * 0.28, S * 0.40, S * 0.64, S * 0.62], fill=(224, 126, 42), outline=(112, 76, 30), width=3)
        d.text((S * 0.30, S * 0.44), "$10 ROLL", fill=(44, 24, 10), font=f_tiny)
        d.text((S * 0.30, S * 0.53), "QUARTERS", fill=(44, 24, 10), font=f_tiny)
        # Loose made-up coins with geometric 8-point star (no real face)
        for cx, cy in [(0.34, 0.74), (0.64, 0.72)]:
            r = S * 0.105
            d.ellipse([S * cx - r, S * cy - r, S * cx + r, S * cy + r], fill=(194, 198, 202), outline=(88, 92, 96), width=4)
            d.ellipse([S * cx - r * 0.78, S * cy - r * 0.78, S * cx + r * 0.78, S * cy + r * 0.78], outline=(126, 130, 134), width=2)
            # Geometric diamond/star emblem
            pts = []
            for k in range(8):
                ang = k * math.pi / 4
                rr = r * (0.52 if k % 2 == 0 else 0.24)
                pts.append((S * cx + math.cos(ang) * rr, S * cy + math.sin(ang) * rr))
            d.polygon(pts, fill=(134, 138, 144))

    elif item_id == "camera":
        # Chunky 1980s instant camera ("SNAP-MATIC 80") + developing print sliding out
        # Body
        d.rounded_rectangle([S * 0.18, S * 0.24, S * 0.82, S * 0.66], radius=18, fill=(56, 54, 52), outline=(26, 24, 22), width=5)
        # Top flash bar
        d.rounded_rectangle([S * 0.24, S * 0.16, S * 0.56, S * 0.27], radius=8, fill=(84, 82, 80), outline=(26, 24, 22), width=4)
        d.rectangle([S * 0.28, S * 0.19, S * 0.52, S * 0.24], fill=(236, 232, 212))
        # Retro rainbow stripe
        stripe_cols = [(204, 52, 44), (232, 146, 36), (236, 206, 62), (62, 152, 86), (52, 118, 178)]
        for i, col in enumerate(stripe_cols):
            x = int(S * 0.44 + i * (S * 0.024))
            d.rectangle([x, S * 0.50, x + int(S * 0.024), S * 0.65], fill=col)
        # Lens
        d.ellipse([S * 0.36, S * 0.32, S * 0.64, S * 0.60], fill=(32, 34, 38), outline=(146, 150, 154), width=5)
        d.ellipse([S * 0.42, S * 0.38, S * 0.58, S * 0.54], fill=(20, 36, 54), outline=(92, 112, 132), width=3)
        # Red shutter button
        d.ellipse([S * 0.68, S * 0.34, S * 0.77, S * 0.43], fill=(198, 44, 38), outline=(92, 18, 16), width=3)
        # Developing instant print emerging from bottom slot
        d.rectangle([S * 0.30, S * 0.64, S * 0.70, S * 0.88], fill=(244, 240, 230), outline=(120, 114, 102), width=4)
        d.rectangle([S * 0.34, S * 0.67, S * 0.66, S * 0.81], fill=(104, 132, 124))

    elif item_id == "boombox":
        # Silver 1980s twin-speaker boombox ("STEREO-88") with Donnie's yellow cassette
        # Carry handle
        d.rounded_rectangle([S * 0.26, S * 0.22, S * 0.74, S * 0.36], radius=12, outline=(76, 80, 84), width=10)
        # Main silver chassis
        d.rounded_rectangle([S * 0.12, S * 0.34, S * 0.88, S * 0.78], radius=14, fill=(176, 180, 184), outline=(64, 68, 72), width=5)
        # Top control strip
        d.rectangle([S * 0.16, S * 0.36, S * 0.84, S * 0.44], fill=(48, 52, 56))
        # Left & right speakers
        for cx in (0.27, 0.73):
            r = S * 0.12
            d.ellipse([S * cx - r, S * 0.60 - r, S * cx + r, S * 0.60 + r], fill=(42, 44, 48), outline=(112, 116, 120), width=4)
            d.ellipse([S * cx - r * 0.45, S * 0.60 - r * 0.45, S * cx + r * 0.45, S * 0.60 + r * 0.45], fill=(82, 86, 92))
        # Center cassette deck with Donnie's yellow tape
        d.rounded_rectangle([S * 0.41, S * 0.49, S * 0.59, S * 0.71], radius=6, fill=(36, 38, 42), outline=(110, 114, 118), width=3)
        d.rectangle([S * 0.43, S * 0.53, S * 0.57, S * 0.64], fill=(238, 206, 74))
        d.ellipse([S * 0.455, S * 0.56, S * 0.495, S * 0.60], fill=(44, 42, 38))
        d.ellipse([S * 0.505, S * 0.56, S * 0.545, S * 0.60], fill=(44, 42, 38))
        d.text((S * 0.36, S * 0.37), "STEREO-88", fill=(232, 236, 240), font=f_tiny)

    elif item_id == "hairspray":
        # Tall turquoise & pink 1980s aerosol can ("MEGA-HOLD")
        # Plastic cap / nozzle
        d.rounded_rectangle([S * 0.43, S * 0.13, S * 0.57, S * 0.23], radius=6, fill=(242, 240, 234), outline=(110, 108, 102), width=3)
        # Metallic dome
        d.chord([S * 0.34, S * 0.20, S * 0.66, S * 0.38], start=180, end=360, fill=(190, 194, 198), outline=(84, 88, 92), width=4)
        # Tall turquoise cylinder
        d.rounded_rectangle([S * 0.34, S * 0.28, S * 0.66, S * 0.84], radius=10, fill=(58, 166, 168), outline=(32, 88, 92), width=5)
        # Hot-pink 80s diagonal band
        d.polygon([(S * 0.34, S * 0.46), (S * 0.66, S * 0.39), (S * 0.66, S * 0.56), (S * 0.34, S * 0.63)], fill=(216, 86, 134))
        d.text((S * 0.36, S * 0.47), "MEGA", fill=(252, 246, 234), font=f_label)
        d.text((S * 0.36, S * 0.64), "HOLD", fill=(252, 246, 234), font=f_label)

    elif item_id == "flare":
        # Waxed red cardboard road flare tube ("HI-WAY FLARE") with striker cap & red sparks
        # Sparks at top-right
        for ang, dist, col in [(-0.8, 0.14, (255, 86, 56)), (-0.4, 0.17, (255, 206, 92)), (-1.2, 0.15, (255, 118, 66)), (-0.1, 0.12, (255, 226, 128))]:
            sx = S * 0.72 + math.cos(ang) * S * dist
            sy = S * 0.26 + math.sin(ang) * S * dist
            d.line([(S * 0.70, S * 0.28), (sx, sy)], fill=col, width=5)
        # Diagonal red tube
        d.polygon([(S * 0.20, S * 0.72), (S * 0.64, S * 0.24), (S * 0.76, S * 0.34), (S * 0.32, S * 0.82)], fill=(196, 44, 36), outline=(92, 20, 16), width=5)
        # Yellow caution stripe
        d.polygon([(S * 0.36, S * 0.54), (S * 0.50, S * 0.39), (S * 0.62, S * 0.49), (S * 0.48, S * 0.64)], fill=(238, 198, 64))
        d.text((S * 0.39, S * 0.48), "FLARE", fill=INK_DARK, font=f_tiny)

    elif item_id == "firecrackers":
        # Braided red paper string of firecrackers ("RED DRAGON") with twisted fuse
        # Center braid spine
        d.line([(S * 0.50, S * 0.16), (S * 0.50, S * 0.82)], fill=(168, 152, 122), width=6)
        # Sparking fuse tip
        d.ellipse([S * 0.46, S * 0.11, S * 0.54, S * 0.19], fill=(255, 174, 48))
        # Individual red crackers alternating left & right
        for row in range(6):
            y = S * (0.24 + row * 0.095)
            # Left cracker
            d.rounded_rectangle([S * 0.24, y, S * 0.48, y + S * 0.065], radius=6, fill=(196, 38, 34), outline=(94, 18, 16), width=3)
            d.rectangle([S * 0.33, y + 3, S * 0.39, y + S * 0.062], fill=(238, 198, 64))
            # Right cracker
            d.rounded_rectangle([S * 0.52, y + S * 0.02, S * 0.76, y + S * 0.085], radius=6, fill=(186, 34, 30), outline=(94, 18, 16), width=3)
            d.rectangle([S * 0.61, y + S * 0.023, S * 0.67, y + S * 0.082], fill=(238, 198, 64))

    elif item_id == "bottle_rocket":
        # Striped red/white/gold stick rocket ("SKY-WHISTLER")
        # Wooden tail stick
        d.line([(S * 0.22, S * 0.84), (S * 0.62, S * 0.40)], fill=(196, 156, 102), width=8)
        # Rocket tube
        d.polygon([(S * 0.44, S * 0.50), (S * 0.66, S * 0.26), (S * 0.78, S * 0.36), (S * 0.56, S * 0.60)], fill=(244, 236, 218), outline=(92, 32, 26), width=4)
        # Red stripes
        d.polygon([(S * 0.50, S * 0.43), (S * 0.56, S * 0.37), (S * 0.68, S * 0.47), (S * 0.62, S * 0.53)], fill=(196, 42, 36))
        # Red nose cone
        d.polygon([(S * 0.66, S * 0.26), (S * 0.82, S * 0.16), (S * 0.78, S * 0.36)], fill=(196, 42, 36), outline=(92, 20, 16), width=4)
        # Fuse
        d.line([(S * 0.50, S * 0.56), (S * 0.44, S * 0.68)], fill=(120, 114, 104), width=4)

    elif item_id == "extinguisher":
        # Compact red steel fire extinguisher ("SAFE-CO") with brass valve, pull pin & horn nozzle
        # Handle & lever
        d.line([(S * 0.42, S * 0.22), (S * 0.64, S * 0.16)], fill=(44, 44, 46), width=9)
        d.line([(S * 0.42, S * 0.27), (S * 0.62, S * 0.24)], fill=(44, 44, 46), width=8)
        # Brass valve + yellow pull ring
        d.rectangle([S * 0.42, S * 0.23, S * 0.54, S * 0.34], fill=(208, 168, 66), outline=(92, 70, 24), width=3)
        d.ellipse([S * 0.55, S * 0.25, S * 0.64, S * 0.34], outline=(238, 198, 64), width=5)
        # Black hose & flared horn nozzle
        d.arc([S * 0.16, S * 0.24, S * 0.46, S * 0.62], start=130, end=270, fill=(36, 36, 38), width=10)
        d.polygon([(S * 0.20, S * 0.48), (S * 0.32, S * 0.48), (S * 0.36, S * 0.64), (S * 0.16, S * 0.64)], fill=(36, 36, 38))
        # Red tank
        d.rounded_rectangle([S * 0.33, S * 0.33, S * 0.65, S * 0.85], radius=24, fill=(188, 36, 32), outline=(88, 16, 14), width=5)
        # White instruction label
        d.rounded_rectangle([S * 0.37, S * 0.48, S * 0.61, S * 0.72], radius=6, fill=(244, 240, 228), outline=(120, 34, 28), width=3)
        d.text((S * 0.38, S * 0.52), "SAFE-CO", fill=INK_DARK, font=f_tiny)
        d.text((S * 0.40, S * 0.62), "B · C", fill=(188, 36, 32), font=f_tiny)

    elif item_id == "clippers":
        # Heavy cream-and-chrome corded 1980s barber clippers ("BUZZ-MASTER")
        # Power cord curving out bottom
        d.arc([S * 0.46, S * 0.68, S * 0.86, S * 0.94], start=0, end=180, fill=(44, 42, 40), width=9)
        # Chrome comb blade teeth at top
        d.rectangle([S * 0.33, S * 0.18, S * 0.67, S * 0.30], fill=(188, 194, 198), outline=(72, 76, 80), width=4)
        for i in range(8):
            tx = S * (0.35 + i * 0.043)
            d.line([(tx, S * 0.14), (tx, S * 0.24)], fill=(120, 126, 130), width=4)
        # Tapered cream body
        d.polygon([(S * 0.34, S * 0.30), (S * 0.66, S * 0.30), (S * 0.60, S * 0.78), (S * 0.40, S * 0.78)], fill=(234, 222, 194), outline=(92, 82, 64), width=5)
        # Red side toggle switch
        d.rounded_rectangle([S * 0.61, S * 0.44, S * 0.68, S * 0.56], radius=4, fill=(188, 42, 36), outline=(88, 18, 16), width=3)
        # Ribbed grip + label
        d.rectangle([S * 0.40, S * 0.40, S * 0.60, S * 0.52], fill=(56, 52, 48))
        d.text((S * 0.41, S * 0.43), "BUZZ-82", fill=(238, 222, 186), font=f_tiny)

    elif item_id == "tonic":
        # Ribbed emerald-green apothecary bottle ("CROWN RESTORER · HAIR TONIC")
        # Brass shaker cap
        d.rounded_rectangle([S * 0.43, S * 0.12, S * 0.57, S * 0.22], radius=6, fill=(214, 174, 68), outline=(92, 68, 24), width=4)
        # Neck
        d.rectangle([S * 0.45, S * 0.22, S * 0.55, S * 0.33], fill=(46, 128, 84), outline=(22, 64, 40), width=4)
        # Emerald apothecary body
        d.rounded_rectangle([S * 0.30, S * 0.33, S * 0.70, S * 0.84], radius=22, fill=(44, 134, 86), outline=(20, 66, 40), width=5)
        d.rectangle([S * 0.34, S * 0.38, S * 0.39, S * 0.79], fill=(96, 188, 134, 180))
        # Cream & gold starburst label
        d.rounded_rectangle([S * 0.35, S * 0.45, S * 0.65, S * 0.76], radius=8, fill=(246, 236, 206), outline=(186, 146, 48), width=4)
        d.rectangle([S * 0.37, S * 0.48, S * 0.63, S * 0.55], fill=(176, 134, 38))
        d.text((S * 0.39, S * 0.57), "CROWN", fill=INK_DARK, font=f_tiny)
        d.text((S * 0.39, S * 0.66), "TONIC", fill=(36, 108, 68), font=f_tiny)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def render_house_card_front(items: list[dict], w: int, h: int) -> Image.Image:
    """Render the laminated diner-style House Card — Front Category View (Buy it again)."""
    card = Image.new("RGB", (w, h), CARD_CREAM)
    card = add_cardstock_texture(card, seed=11)
    d = ImageDraw.Draw(card)

    # Outer lamination clear margin + double red diner border
    draw_rounded_rect(d, [8, 8, w - 9, h - 9], radius=22, outline=LAMINATE_BORDER, width=8)
    draw_rounded_rect(d, [22, 22, w - 23, h - 23], radius=14, outline=CARD_BORDER, width=4)
    draw_rounded_rect(d, [30, 30, w - 31, h - 31], radius=10, outline=CARD_RULE, width=2)

    f_tab = load_font(FONT_MONO_BOLD, 22)
    f_price = load_font(FONT_MONO_BOLD, 24)
    f_pen = load_font(FONT_PEN, 27)

    # Category tabs across the top (shop.categories)
    cats = ["Buy it again", "Fun and games", "Bad ideas"]
    tab_y0, tab_y1 = 44, 98
    pad_x = 42
    gap = 12
    tab_w = (w - pad_x * 2 - gap * 2) // 3
    for i, cat in enumerate(cats):
        tx0 = pad_x + i * (tab_w + gap)
        tx1 = tx0 + tab_w
        active = i == 0
        fill = CARD_BORDER if active else (228, 214, 186)
        txt_col = (250, 242, 224) if active else INK_DARK
        draw_rounded_rect(d, [tx0, tab_y0, tx1, tab_y1], radius=10, fill=fill, outline=CARD_BORDER, width=3)
        bbox = d.textbbox((0, 0), cat, font=f_tab)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        d.text((tx0 + (tab_w - tw) // 2, tab_y0 + (tab_y1 - tab_y0 - th) // 2 - 2), cat, fill=txt_col, font=f_tab)

    # 3x2 grid of square tiles for "Buy it again" (picture + price ONLY on card per kit/13-SHOP.md §3)
    buy_again = [it for it in items if it["category"] == "Buy it again"]
    grid_x0 = 46
    grid_y0 = 118
    cols, rows = 3, 2
    tile_gap_x = 20
    tile_gap_y = 18
    tile_w = (w - grid_x0 * 2 - tile_gap_x * (cols - 1)) // cols
    tile_h = (h - grid_y0 - 46 - tile_gap_y * (rows - 1)) // rows
    tile_sz = min(tile_w, tile_h)
    # Center the 3x2 grid horizontally
    total_grid_w = cols * tile_sz + (cols - 1) * tile_gap_x
    start_x = (w - total_grid_w) // 2

    for idx, it in enumerate(buy_again):
        r = idx // cols
        c = idx % cols
        x0 = start_x + c * (tile_sz + tile_gap_x)
        y0 = grid_y0 + r * (tile_sz + tile_gap_y)
        draw_rounded_rect(d, [x0, y0, x0 + tile_sz, y0 + tile_sz], radius=12, fill=(248, 240, 222), outline=CARD_RULE, width=3)

        icon_sz = int(tile_sz * 0.72)
        icon = render_item_icon(it["id"], icon_sz)
        card.paste(icon, (x0 + (tile_sz - icon_sz) // 2, y0 + 8), icon)

        # Typewriter price (with pen correction where applicable)
        price_str = f"${it['price']}"
        old_p = OLD_PRICES.get(it["id"])
        draw_pen_corrected_price(
            d,
            x0 + tile_sz - 14,
            y0 + tile_sz - 36,
            price_str,
            old_p,
            f_price,
            f_pen,
            align_right=True,
        )

    # Coffee ring stain + lamination sheen
    card = draw_coffee_ring(card, int(w * 0.84), int(h * 0.24), 76, seed=19)
    card = add_lamination_sheen(card)
    return card


def render_house_card_big_view(item: dict, w: int, h: int) -> Image.Image:
    """Render the laminated House Card — Expanded Big View (picture, name, price, Buy & Back)."""
    card = Image.new("RGB", (w, h), CARD_CREAM)
    card = add_cardstock_texture(card, seed=29)
    d = ImageDraw.Draw(card)

    draw_rounded_rect(d, [8, 8, w - 9, h - 9], radius=22, outline=LAMINATE_BORDER, width=8)
    draw_rounded_rect(d, [22, 22, w - 23, h - 23], radius=14, outline=CARD_BORDER, width=4)
    draw_rounded_rect(d, [30, 30, w - 31, h - 31], radius=10, outline=CARD_RULE, width=2)

    f_name = load_font(FONT_MONO_BOLD, 34)
    f_price = load_font(FONT_MONO_BOLD, 36)
    f_pen = load_font(FONT_PEN, 40)
    f_btn = load_font(FONT_MONO_BOLD, 28)

    # Left side: large square illustration frame
    frame_sz = h - 96
    fx0, fy0 = 52, 48
    draw_rounded_rect(d, [fx0, fy0, fx0 + frame_sz, fy0 + frame_sz], radius=14, fill=(249, 242, 225), outline=CARD_RULE, width=3)
    icon_sz = int(frame_sz * 0.88)
    icon = render_item_icon(item["id"], icon_sz)
    card.paste(icon, (fx0 + (frame_sz - icon_sz) // 2, fy0 + (frame_sz - icon_sz) // 2), icon)

    # Right side: item name, pen-corrected price, BUY and BACK buttons (no extra text!)
    rx0 = fx0 + frame_sz + 40
    rx1 = w - 54
    d.text((rx0, 74), item["name"], fill=INK_DARK, font=f_name)
    d.line([(rx0, 126), (rx1, 126)], fill=CARD_RULE, width=2)

    draw_pen_corrected_price(
        d,
        rx0,
        150,
        f"${item['price']}",
        OLD_PRICES.get(item["id"]),
        f_price,
        f_pen,
        align_right=False,
    )

    # BUY button
    btn_h = 74
    buy_y0 = h - 216
    draw_rounded_rect(d, [rx0, buy_y0, rx1, buy_y0 + btn_h], radius=12, fill=CARD_BORDER, outline=(88, 24, 18), width=4)
    bb = d.textbbox((0, 0), "BUY", font=f_btn)
    d.text((rx0 + (rx1 - rx0 - (bb[2] - bb[0])) // 2, buy_y0 + (btn_h - (bb[3] - bb[1])) // 2 - 2), "BUY", fill=(252, 244, 228), font=f_btn)

    # BACK button
    back_y0 = buy_y0 + btn_h + 20
    draw_rounded_rect(d, [rx0, back_y0, rx1, back_y0 + btn_h], radius=12, fill=(228, 214, 186), outline=INK_DARK, width=3)
    bb2 = d.textbbox((0, 0), "BACK", font=f_btn)
    d.text((rx0 + (rx1 - rx0 - (bb2[2] - bb2[0])) // 2, back_y0 + (btn_h - (bb2[3] - bb2[1])) // 2 - 2), "BACK", fill=INK_DARK, font=f_btn)

    # Subtle edge coffee smudge + lamination sheen
    card = draw_coffee_ring(card, int(w * 0.10), int(h * 0.88), 64, seed=41)
    card = add_lamination_sheen(card)
    return card


def main():
    with open(SHOWCASE_PATH, "r", encoding="utf-8") as f:
        showcase = json.load(f)
    items = showcase["shop"]["items"]
    assert len(items) == 18, f"Expected 18 shop items, got {len(items)}"

    canvas = make_felt_background(W, H)
    d = ImageDraw.Draw(canvas)

    # Fonts
    f_title = load_font(FONT_MONO_BOLD, 34)
    f_sub = load_font(FONT_MONO_REG, 20)
    f_sec = load_font(FONT_MONO_BOLD, 22)
    f_cat = load_font(FONT_MONO_BOLD, 21)
    f_item = load_font(FONT_SANS_BOLD, 17)
    f_id = load_font(FONT_MONO_REG, 13)
    f_price_sm = load_font(FONT_MONO_BOLD, 18)
    f_pen_sm = load_font(FONT_PEN, 21)
    f_note = load_font(FONT_MONO_REG, 16)

    # Top header bar
    d.rectangle([0, 0, W, 94], fill=(16, 30, 24))
    d.line([(0, 94), (W, 94)], fill=(182, 148, 86), width=3)
    d.text((48, 22), "VR POKER  ·  THE BUY MENU AND ITS THINGS (UNIT: SHOP)", fill=(244, 232, 202), font=f_title)
    d.text((48, 62), "PHASE 6 WORKING SHEET 01  |  HOUSE CARD (FRONT & BIG VIEW) + ALL 18 PROPS  |  1980s MADE-UP LABELS, NO REAL BRANDS OR FACES", fill=(184, 174, 150), font=f_sub)

    # ---- LEFT COLUMN: HOUSE CARD (FRONT + EXPANDED BIG VIEW) ----
    left_x = 48
    left_w = 860

    d.text((left_x, 114), "HOUSE CARD · FRONT CATEGORY VIEW (LAMINATED DINER CARD STOCK)", fill=(236, 218, 174), font=f_sec)
    front_h = 665
    front_card = render_house_card_front(items, left_w, front_h)
    # Drop shadow
    shadow = Image.new("RGBA", (left_w + 24, front_h + 24), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([12, 12, left_w + 12, front_h + 12], radius=24, fill=(0, 0, 0, 125))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    canvas.paste(shadow, (left_x - 4, 146), shadow)
    canvas.paste(front_card, (left_x, 150))

    d.text((left_x, 842), "HOUSE CARD · EXPANDED BIG VIEW (TAPPING A TILE)", fill=(236, 218, 174), font=f_sec)
    big_h = 460
    tonic_item = next(it for it in items if it["id"] == "tonic")
    big_card = render_house_card_big_view(tonic_item, left_w, big_h)
    shadow2 = Image.new("RGBA", (left_w + 24, big_h + 24), (0, 0, 0, 0))
    ImageDraw.Draw(shadow2).rounded_rectangle([12, 12, left_w + 12, big_h + 12], radius=24, fill=(0, 0, 0, 125))
    shadow2 = shadow2.filter(ImageFilter.GaussianBlur(10))
    canvas.paste(shadow2, (left_x - 4, 874), shadow2)
    canvas.paste(big_card, (left_x, 878))

    # Bottom-left spec note card
    note_y0 = 1368
    note_y1 = 1744
    draw_rounded_rect(d, [left_x, note_y0, left_x + left_w, note_y1], radius=14, fill=(18, 34, 27), outline=(126, 112, 82), width=2)
    d.text((left_x + 24, note_y0 + 20), "DESIGN & SPEC NOTES (kit/13-SHOP.md §3, §5, §9)", fill=(236, 218, 174), font=f_sec)
    notes = [
        "• House card lies on player's side of table; grip 'house card'; alwaysComeBack.",
        "• Typewriter prices with blue-pen corrections, coffee ring, laminated card.",
        "• No floating UI text: only category tags, square tiles + prices, Buy / Back.",
        "• All 18 objects styled as 1980s worn clay-and-miniature props.",
        "• Made-up labels only (SPARK-O, OLD MILL, BLVD BREW, SNAP-MATIC 80, etc.).",
        "• Quarters roll & loose coins use geometric star emblem — zero real faces.",
        "• Sound hooks: menu.pick & menu.tap only; Sal slides bought items (shop.slide).",
    ]
    for idx, line in enumerate(notes):
        d.text((left_x + 24, note_y0 + 66 + idx * 41), line, fill=(214, 210, 194), font=f_note)

    # ---- RIGHT COLUMN: ALL 18 ITEM THUMBNAILS BY CATEGORY ----
    right_x = 956
    right_w = W - right_x - 48
    d.text((right_x, 114), "ALL 18 THINGS · 1980s MINIATURE CLAY PROP THUMBNAILS", fill=(236, 218, 174), font=f_sec)

    categories = [
        ("Buy it again", "BUY IT AGAIN (6) — REPLACEMENTS FOR ROOM PROPS"),
        ("Fun and games", "FUN AND GAMES (5) — TABLE TOYS & DONNIE'S TAPE"),
        ("Bad ideas", "BAD IDEAS (7) — CHAOS, FIRE, FROST & HAIR"),
    ]

    cur_y = 150
    for cat_key, cat_header in categories:
        cat_items = [it for it in items if it["category"] == cat_key]
        # Section banner
        draw_rounded_rect(d, [right_x, cur_y, right_x + right_w, cur_y + 38], radius=8, fill=(34, 58, 46), outline=(156, 134, 92), width=2)
        d.text((right_x + 16, cur_y + 7), cat_header, fill=(246, 232, 198), font=f_cat)
        cur_y += 50

        # Grid layout: 6 cols for Buy it again (1 row), 5 cols for Fun & games (1 row), 4 cols x 2 rows for Bad ideas (or 7 in 1 row? Let's use 4 cols for Bad ideas -> crisp & spacious!)
        if cat_key == "Buy it again":
            cols = 6
            tile_h = 285
        elif cat_key == "Fun and games":
            cols = 5
            tile_h = 285
        else:
            cols = 4
            tile_h = 370

        gap_x = 16
        gap_y = 16
        tile_w = (right_w - gap_x * (cols - 1)) // cols

        for idx, it in enumerate(cat_items):
            r = idx // cols
            c = idx % cols
            tx0 = right_x + c * (tile_w + gap_x)
            ty0 = cur_y + r * (tile_h + gap_y)
            tx1 = tx0 + tile_w
            ty1 = ty0 + tile_h

            # Warm cream thumbnail card
            draw_rounded_rect(d, [tx0, ty0, tx1, ty1], radius=12, fill=(244, 234, 212), outline=(156, 138, 108), width=3)

            # Icon area
            icon_box_h = tile_h - 86
            icon_sz = min(tile_w - 22, icon_box_h - 8)
            icon = render_item_icon(it["id"], icon_sz)
            canvas.paste(icon, (tx0 + (tile_w - icon_sz) // 2, ty0 + 8 + (icon_box_h - icon_sz) // 2), icon)

            # Divider rule
            div_y = ty1 - 76
            d.line([(tx0 + 10, div_y), (tx1 - 10, div_y)], fill=CARD_RULE, width=2)

            # Item name (truncate cleanly if needed, though all fit!)
            name_str = it["name"]
            if len(name_str) > 20 and cols >= 6:
                name_str = name_str.replace("Bottle of ", "")
            d.text((tx0 + 12, div_y + 8), name_str, fill=INK_DARK, font=f_item)

            # Bottom row: id + price
            d.text((tx0 + 12, ty1 - 34), it["id"], fill=INK_MUTED, font=f_id)
            draw_pen_corrected_price(
                d,
                tx1 - 12,
                ty1 - 36,
                f"${it['price']}",
                OLD_PRICES.get(it["id"]),
                f_price_sm,
                f_pen_sm,
                align_right=True,
            )

        rows_used = math.ceil(len(cat_items) / cols)
        cur_y += rows_used * tile_h + (rows_used - 1) * gap_y + 24

    # Save both primary export path and bench path
    OUT_PRIMARY.parent.mkdir(parents=True, exist_ok=True)
    OUT_BENCH.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT_PRIMARY, "JPEG", quality=93, optimize=True)
    canvas.save(OUT_BENCH, "JPEG", quality=93, optimize=True)
    print(f"Wrote {OUT_PRIMARY} ({OUT_PRIMARY.stat().st_size} bytes)")
    print(f"Wrote {OUT_BENCH} ({OUT_BENCH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
