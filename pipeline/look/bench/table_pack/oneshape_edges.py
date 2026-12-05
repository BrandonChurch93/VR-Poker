#!/usr/bin/env python3
"""Sets two outputs of oneshape_edges.mjs side by side (B759, item 2: the 3x 5 / 5 traced):
  python3 pipeline/look/bench/table_pack/oneshape_edges.py <edges.off.json> <edges.on.json> [--bits N]
For each pixel asked, in the first sample of each: how far the pixel's centre is from the nearest edge of a stack's
triangle with the trial off and with it on (pixels; from the 32-bit numbers the card is given, summed in 64 bits),
which stack, how far that edge's two ends moved between the two (pixels), and, when the card's grid is known
(SUBPIXEL_BITS in either output, or --bits), whether either end falls on another point of that grid (each end
rounded to the nearest 1 / 2^bits of a pixel: this check's rounding, not read from the card). Prints one JSON object."""
import json, sys, math

args = sys.argv[1:]
bits = int(args[args.index("--bits") + 1]) if "--bits" in args else None
off, on = (json.load(open(p)) for p in args[:2])
card = on.get("card") or off.get("card")
if bits is None and card:
    bits = card.get("subpixelBits")
out = {"off": {"commit": off["commit"], "trialAsked": off["trialAsked"], "shapes": off["shapes"], "samples": len(off["samples"])},
       "on": {"commit": on["commit"], "trialAsked": on["trialAsked"], "shapes": on["shapes"], "samples": len(on["samples"])},
       "size": on["size"], "card": card, "gridBits": bits, "pixels": []}
snap = lambda v: None if bits is None else [round(v[0] * 2 ** bits), round(v[1] * 2 ** bits)]
for a, b in zip(off["samples"][0]["pixels"], on["samples"][0]["pixels"]):
    ea, eb = a["edge64"], b["edge64"]
    ends = []
    for pa in (ea["from"], ea["to"]):
        pb = min((eb["from"], eb["to"]), key=lambda p: math.dist(p, pa))
        ends.append({"movedPx": math.dist(pa, pb), "gridOff": snap(pa), "gridOn": snap(pb), "otherGridPoint": None if bits is None else snap(pa) != snap(pb)})
    out["pixels"].append({
        "pixel": a["pixel"], "stackOff": ea["id"], "stackOn": eb["id"],
        "edgePxOff": a["d64"], "edgePxOn": b["d64"], "edgePxOff32": a["d32"], "edgePxOn32": b["d32"],
        "signedOff": ea["signed"], "signedOn": eb["signed"], "edgeLengthPx": ea["lengthPx"],
        "centreInsideItsTriangleOff": ea["inside"], "centreInsideItsTriangleOn": eb["inside"], "ends": ends,
    })
out["greatestEdgeDistancePx"] = max(max(p["edgePxOff"], p["edgePxOn"]) for p in out["pixels"])
out["greatestEndMovePx"] = max(e["movedPx"] for p in out["pixels"] for e in p["ends"])
print(json.dumps(out, indent=1))
