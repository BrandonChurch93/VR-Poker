#!/usr/bin/env python3
"""Cut-outs of the DERIVED working inputs the lead sent on Dec 4, 2026, 3:00 PM MT.

They were made by the lead with an image model (STATED by the lead: Nano Banana Pro, one take
each except WV1 and WV2 which are take 2) from our cut-outs. They are NOT approved pictures.
Likeness is judged only against the approved pictures.

  python3 pipeline/generated/make_inputs_derived.py

Reads copies in /tmp/derived_copy/W??.png, writes pipeline/generated/inputs_derived/<man>/.
Same cut-out as make_inputs.py (cutout.py). Not enlarged.
"""
import os, sys, json, hashlib
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cutout import cutout, square
import make_inputs as mi

TAG = "derived working input (lead, Dec 4, 3:00 PM MT)"
SRC = "/tmp/derived_copy"
FILES = {
    "sal": {"WS1": ("apose_front", "Sal A-pose front, rest face, no cigar, no smoke"),
            "WS2": ("apose_back", "Sal A-pose back"),
            "WS3": ("right", "Sal right side, arms down"),
            "WS4": ("head_front", "Sal head front, cigar removed"),
            "WS5": ("head_right", "Sal head right side at rest, mouth closed, no cigar")},
    "vince": {"WV1": ("apose_front", "Vince A-pose front, no toothpick (take 2)"),
              "WV2": ("apose_back", "Vince A-pose back (take 2)"),
              "WV3": ("left", "Vince left side, arms down")},
    "donnie": {"WD1": ("apose_front", "Donnie A-pose front, mouth closed"),
               "WD2": ("apose_back", "Donnie A-pose back"),
               "WD3": ("left", "Donnie left side, arms down"),
               "WD4": ("head_left", "Donnie head left side at rest")},
}
FIX = json.load(open(os.path.join(HERE, "inputs_derived.config.json"))) if os.path.exists(os.path.join(HERE, "inputs_derived.config.json")) else {}
ORIG = {"WS1": "VR Poker - WS1 Sal A-Pose Front - 2048x2048.png", "WS2": "VR Poker - WS2 Sal A-Pose Back - 2048x2048.png",
        "WS3": "VR Poker - WS3 Sal Right Side - 2048x2048.png", "WS4": "VR Poker - WS4 Sal Head Front No Cigar - 2048x2048.png",
        "WS5": "VR Poker - WS5 Sal Head Right Side At Rest - 2048x2048.png", "WV1": "VR Poker - WV1 Vince A-Pose Front - 2048x2048.png",
        "WV2": "VR Poker - WV2 Vince A-Pose Back - 2048x2048.png", "WV3": "VR Poker - WV3 Vince Left Side - 2048x2048.png",
        "WD1": "VR Poker - WD1 Donnie A-Pose Front - 2048x2048.png", "WD2": "VR Poker - WD2 Donnie A-Pose Back - 2048x2048.png",
        "WD3": "VR Poker - WD3 Donnie Left Side - 2048x2048.png", "WD4": "VR Poker - WD4 Donnie Head Left Side At Rest - 2048x2048.png"}

def do_man(man):
    out = os.path.join(HERE, "inputs_derived", man); os.makedirs(out, exist_ok=True)
    rec = {"man": man, "standing": TAG + ". NOT approved pictures.", "source": "message from the lead (/root), Dec 4, 2026, 3:01 PM MT",
           "model": "Nano Banana Pro (STATED by the lead)", "cut_out": "cutout.py: rembg isnet-general-use + tint key + guided filter; not enlarged", "files": {}}
    sheet = []
    for code, (name, what) in FILES[man].items():
        p = os.path.join(SRC, code + ".png")
        rgb = np.asarray(Image.open(p).convert("RGB"))
        fx = FIX.get(code, {})
        a = cutout(rgb, tiles=False, rescue_boxes=fx.get("rescue", []), fill_boxes=fx.get("fill", []))
        notes = dict(cutout.notes)
        # the backdrop is flat (about 205,204,209): any pixel within 6 of the border colour that is joined to the
        # picture border through such pixels is backdrop, whatever the matte said (clears faint leftover strips)
        Bc = np.median(np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3), rgb[:, :8].reshape(-1, 3), rgb[:, -8:].reshape(-1, 3)]), 0)
        near = (np.abs(rgb.astype(int) - Bc).max(2) <= 6).astype(np.uint8)
        nl, lab = cv2.connectedComponents(near, connectivity=4)
        edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); edge = edge[edge > 0]
        bd = np.isin(lab, edge)
        notes["backdrop_keyed_px_that_matte_kept"] = int((bd & (a > 0.02)).sum())
        a = np.where(bd, 0.0, a).astype(a.dtype)
        a, dropped = mi.keep_main(a)
        rgba, B = mi.rgba_of(rgb, a)
        canvas, place = square(rgba, margin=0.04)
        Image.fromarray(canvas).save(os.path.join(out, name + ".png"), optimize=True)
        r = {"standing": TAG, "what": what, "lead_file": ORIG[code], "copy": p, "sha256_of_copy": mi.sha(p), "take": 2 if code in ("WV1", "WV2") else 1,
             "white_part_fixes": dict(notes, **fx), "stray_pixels_dropped": dropped, "backdrop_rgb_removed_from_edge": B, "enlargement": 1.0, **place}
        if name == "apose_front": r["arms"] = mi.arm_gaps(a)
        rec["files"][name + ".png"] = r
        sheet.append((name, canvas))
    T = 420; pad = 10; n = len(sheet); cols = min(n, 5)
    S = np.full((T + 34 + 40 + 2 * pad, cols * (T + pad) + pad, 3), 24, np.uint8)
    cv2.putText(S, f"{man}: {TAG} - NOT approved pictures", (pad, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (120, 200, 255), 2, cv2.LINE_AA)
    for i, (nm, cv_) in enumerate(sheet):
        y = pad + 40; x = pad + i * (T + pad)
        S[y + 34:y + 34 + T, x:x + T] = mi.on_checker(cv_, T)
        cv2.putText(S, f"{nm}.png  {cv_.shape[1]}x{cv_.shape[0]}", (x + 2, y + 24), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (235, 235, 235), 1, cv2.LINE_AA)
    Image.fromarray(S).save(os.path.join(out, "inputs_sheet.png"), optimize=True)
    for nm in rec["files"]:
        q = os.path.join(out, nm); rec["files"][nm]["bytes"] = os.path.getsize(q); rec["files"][nm]["sha256"] = mi.sha(q)
    json.dump(rec, open(os.path.join(out, "record.json"), "w"), indent=1)
    print(man, "wrote", len(rec["files"]))

if __name__ == "__main__":
    for m in (sys.argv[1:] or list(FILES)): do_man(m)
