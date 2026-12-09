#!/usr/bin/env python3
"""far_band_row_again.py <a record far_band_row.py wrote> <the work it read> <out json> [<JSON: {"paintSkin": [r, g, b]}>]

Every number that went through far_band_row.py, read again with the tree's reader (lead's B3533 (3): after the reader's
colour fault is mended, read again every number that went through it and say which changed and by how much). The stills
are the ones the record names (the far frame, or its list of stills with their own paths under the work); nothing is
drawn. A fourth word names the skin's paint for a record whose stills were painted by holes.mjs and that names none.
Written out: for each still and tier every number before and after, and the list of the ones that changed with the
amount. No bar: a print. Writes "zero +changes" only when git status is empty."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import far_band_row as R
KEYS = ("columnsWithTheUpperRow", "columnsRead", "columnsThatHoldPxOfTheHeadsOwn", "theHeadsOwnPx", "tallMeanPx", "tallGreatestPx", "theTeethsOwnHeightInThoseColumnsMeanPx", "columnsThatHoldPxOfTheFirstMouthsPieces", "mixedPx")


def flat(r):
    o = {k: r.get(k) for k in KEYS}
    for k, v in (r.get("pxByPart") or {}).items(): o["pxByPart." + k] = v
    w = r.get("withinUpMostPxOfTheUpperRow")
    if w:
        o["darkPxOfTheSkinBehindTheLipsNearTheUpperRow"] = w.get("theHeadsSkinBehindTheLipsPxAtOrUnderSeamLumOver")
        for k, v in (w.get("pxByPart") or {}).items(): o["nearTheUpperRow." + k] = v
    return o


def main():
    old, work, outp = sys.argv[1:4]; over = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    was = json.load(open(old)); rows = {}; changed = []
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
           "theRecordReadAgain": {"file": os.path.basename(old), "itsCommit": was.get("commit"), "itsChanges": was.get("changes"), "pair": was.get("pair")}, "theReader": {"blob": git("hash-object", os.path.join(HERE, "far_band_row.py"))}}
    if over: rec["theSkinsPaintNamedForItsStills"] = over.get("paintSkin")
    todo = [(n, s["lit"], s["paint"], True, s.get("paintSkin") or over.get("paintSkin"), s) for n, s in was["stills"].items()] if "stills" in was else [("theFarFrame", "lit/vince_%s_cam13.3.png", "paint/vince_%s_cam13.3.png", False, None, was)]
    for n, lit, paint, whole, skin, src in todo:
        for t in ("film", "rough"):
            b = flat(src[t]); a = flat(R.tier(work, t, lit, paint, whole, skin)); ch = {k: {"before": b.get(k), "after": a.get(k), "by": (round(a[k] - b[k], 2) if isinstance(a.get(k), (int, float)) and isinstance(b.get(k), (int, float)) else None)} for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)}
            rows.setdefault(n, {})[t] = {"before": b, "after": a, "changed": ch}
            if ch: changed.append("%s %s: %d numbers changed" % (n, t, len(ch)))
            print("far_band_row_again", n, t, "changed: %s" % (json.dumps(ch) if ch else "none"))
    rec["rows"] = rows; rec["changed"] = changed; json.dump(rec, open(outp, "w"), indent=1)
    print("far_band_row_again: " + ("no number changed" if not changed else "; ".join(changed)))


if __name__ == "__main__": main()
