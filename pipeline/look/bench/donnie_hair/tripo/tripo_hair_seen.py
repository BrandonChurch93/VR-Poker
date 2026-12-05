"""Which triangle of a hair piece is nearest at each pixel of the views tool's front picture, and how many pixels show the rim (B1081 (2)).

    python3 tripo_hair_seen.py --piece <npz> --mm 529.262 --eye -0.0012,0.51888,0.2268 [--px 1.5 --frame 340,400]
        [--still <front png of tripo_hair_views.py> --band 149,163 --cols 150,360 --dark 40] [--out <json>] [--ids <npy>]

A plain z-buffer in tripo_hair_views.py's front camera (looking along -z, x to the right, the eye line on the middle row, no perspective).
A triangle FACES the camera when its winding is counter-clockwise in the picture; the views tool draws the other side as the grey ground.
Counted: pixels whose nearest triangle is of the rim and faces the camera (the whole picture; inside the band of rows --band, millimetres
under the eye line), of the body and faces it, or faces away. With --still: the LINE is the still's pixels inside the band and the columns
--cols whose luma is under --dark (the ground is 46); each line pixel is given its nearest triangle's kind. --behind z (default -0.02):
rim triangles whose middle lies behind z are the ones seen through the open inside from the front; their pixels are counted apart, with
the rows they fall on. `seen()` is the same z-buffer for a test to call. Needs numpy, and Pillow with --still.
"""
import sys, json
import numpy as np



def seen(co, tri, r, MM, EYE, PX=1.5, FW=340.0, FH=400.0):
    """kind at each pixel (0 none, 1 rim facing the camera, 2 body facing it, 3 facing away) and the nearest triangle's number (-1 none)"""
    co = np.asarray(co, float); tri = np.asarray(tri).reshape(-1, 3); W, H = int(round(FW * PX)), int(round(FH * PX))
    X = (co[:, 0] - EYE[0]) * MM * PX + W / 2 - 0.5; Y = H / 2 - 0.5 - (co[:, 1] - EYE[1]) * MM * PX; Z = co[:, 2]
    depth = np.full((H, W), -1e9); ids = np.full((H, W), -1, np.int32)
    for t, (i, j, k) in enumerate(tri):
        x0, x1 = int(np.floor(min(X[i], X[j], X[k]))), int(np.ceil(max(X[i], X[j], X[k]))); y0, y1 = int(np.floor(min(Y[i], Y[j], Y[k]))), int(np.ceil(max(Y[i], Y[j], Y[k])))
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W - 1), min(y1, H - 1)
        if x1 < x0 or y1 < y0: continue
        d = (Y[j] - Y[k]) * (X[i] - X[k]) + (X[k] - X[j]) * (Y[i] - Y[k])
        if abs(d) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); l0 = ((Y[j] - Y[k]) * (gx - X[k]) + (X[k] - X[j]) * (gy - Y[k])) / d; l1 = ((Y[k] - Y[i]) * (gx - X[k]) + (X[i] - X[k]) * (gy - Y[k])) / d; l2 = 1 - l0 - l1
        zz = l0 * Z[i] + l1 * Z[j] + l2 * Z[k]; m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0) & (zz > depth[y0:y1 + 1, x0:x1 + 1])
        depth[y0:y1 + 1, x0:x1 + 1][m] = zz[m]; ids[y0:y1 + 1, x0:x1 + 1][m] = t
    faces = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]])[:, 2] > 0
    kind = np.full((H, W), 0, np.int8); has = ids >= 0
    kind[has & faces[ids] & (ids >= r)] = 1; kind[has & faces[ids] & (ids < r)] = 2; kind[has & ~faces[ids]] = 3
    return kind, ids, faces


def band_rows(H, PX, b0, b1): return slice(int(H / 2 + b0 * PX), int(H / 2 + b1 * PX) + 1)


def rim_behind(co, tri, kind, ids, behind):
    """pixels whose nearest triangle is of the rim, faces the camera and has its middle behind z: the rim seen through the open inside"""
    mid = np.asarray(co, float)[np.asarray(tri).reshape(-1, 3)].mean(1)[:, 2]; return (kind == 1) & (mid[ids] < behind)


if __name__ == "__main__":
    a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); MM = float(arg["--mm"]); EYE = [float(v) for v in arg["--eye"].split(",")]; PX = float(arg.get("--px", 1.5))
    FW, FH = [float(v) for v in arg.get("--frame", "340,400").split(",")]; W, H = int(round(FW * PX)), int(round(FH * PX))
    z = np.load(arg["--piece"]); co = z["co"].astype(float); tri = z["tri"].reshape(-1, 3); r = int(z["trianglesBeforeTheRim"])
    kind, ids, faces = seen(co, tri, r, MM, EYE, PX, FW, FH); rows = band_rows(H, PX, *[float(v) for v in arg.get("--band", "149,163").split(",")])
    names = {0: "noTriangle", 1: "rimFacingTheCamera", 2: "bodyFacingTheCamera", 3: "facingAway"}
    rec = dict(piece=arg["--piece"].split("/")[-1], picture=[W, H], rimTrianglesInThePiece=int(len(tri) - r), rimTrianglesFacingTheCamera=int(faces[r:].sum()),
               rimTrianglesNearestAndFacingAtSomePixel=int(len(np.unique(ids[kind == 1]))),
               pixelsOfTheWholePicture={names[k]: int((kind == k).sum()) for k in names}, pixelsOfTheBand={names[k]: int((kind[rows] == k).sum()) for k in names}, bandRows=[rows.start, rows.stop - 1])
    BEHIND = float(arg.get("--behind", -0.02)); rb = rim_behind(co, tri, kind, ids, BEHIND); ry = np.nonzero(rb)[0]
    rec["rimFacingTheCameraWithItsMiddleBehindZ"] = dict(z=BEHIND, pixelsOfTheWholePicture=int(rb.sum()), pixelsOfTheBand=int(rb[rows].sum()), triangles=int(len(np.unique(ids[rb]))),
                                                          rowsMmUnderTheEyeLine_5_50_95=[round(float((np.percentile(ry, q) - H / 2) / PX), 1) for q in (5, 50, 95)] if len(ry) else None,
                                                          pixelsOnTheFullestRow=int(rb.sum(1).max()), rowsWithAny=int((rb.sum(1) > 0).sum()))
    if "--still" in arg:
        from PIL import Image
        im = np.asarray(Image.open(arg["--still"]).convert("RGB")).astype(float); luma = im @ np.array([0.2126, 0.7152, 0.0722]); c0, c1 = [int(v) for v in arg.get("--cols", "150,360").split(",")]
        line = np.zeros((H, W), bool); line[rows, c0:c1 + 1] = luma[rows, c0:c1 + 1] < float(arg.get("--dark", 40))
        rec["line"] = dict(rule="the still's pixels in rows %d to %d, columns %d to %d, luma under %s (ground 46)" % (rows.start, rows.stop - 1, c0, c1, arg.get("--dark", 40)), pixels=int(line.sum()),
                           **{names[k]: int((kind[line] == k).sum()) for k in names})
        off = np.abs(im - 46).max(2) > 6; rec["pixelsOfTheStillOffTheGroundInTheBandAndColumns"] = int(off[rows, c0:c1 + 1].sum())
    if "--ids" in arg: np.save(arg["--ids"], ids)
    if "--out" in arg: json.dump(rec, open(arg["--out"], "w"), indent=1)
    print(json.dumps(rec))
