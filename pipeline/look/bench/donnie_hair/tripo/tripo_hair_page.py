"""One page for a man's head builder about his hair piece (B1017 (5)): the files and their sha256, the scale and the origin as his head has
them, the material's name, where the tangents are, and the rim's loop for his seam. Also copies the cut's loop (ordered points) into the
proofs folder, since the piece's own files never go into git.

    python3 tripo_hair_page.py --name donnie --hair <folder of tripo_hair_pack.py> --mm 529.262 --origin "[-0.0012, 0.51888, 0.2155]"
        --frame "<how his head builder brings the file's points into his head's frame, in his words>" --clock "1:45 PM MT" --run "<the command>"
"""
import argparse, hashlib, json, os, shutil
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    ap = argparse.ArgumentParser()
    for k in ("name", "hair", "mm", "origin", "frame", "clock", "run"): ap.add_argument("--" + k, required=True)
    a = ap.parse_args(); n = a.name; H = os.path.join(a.hair, n + "_hair."); L = ["# %s's hair piece: the page for his head builder" % n.capitalize(), ""]
    L += ["Written %s by the hair's builder. Every number below is MEASURED from the files named, unless it is marked STATED. The files themselves never go into git; they are in `%s`." % (a.clock, a.hair.rstrip("/") + "/"), "",
          "Made by: `%s`" % a.run, "", "## The files and their sha256", "", "| file | bytes | sha256 |", "|---|---|---|"]
    for f in ("film.glb", "rough.glb", "film.npz", "rough.npz", "film.edge.npy", "rough.edge.npy", "rough.colour.jpg", "rough.normal.png", "kept.npz"):
        p = H + f; L.append("| `%s_hair.%s` | %s | %s |" % (n, f, format(os.path.getsize(p), ","), hashlib.sha256(open(p, "rb").read()).hexdigest()))
    J = {t: json.load(open(H + t + ".json")) for t in ("film", "rough")}
    L += ["", "## What each tier is", "", "| | film | rough |", "|---|---|---|"]
    row = lambda name, f: L.append("| %s | %s | %s |" % (name, f(J["film"]), f(J["rough"])))
    row("points in the file (seams and rim included)", lambda j: format(j["points"], ","))
    row("triangles (of them the rim)", lambda j: "%s (%s)" % (format(j["triangles"], ","), format(j["trianglesOfTheRim"], ",")))
    row("charts; seam edges", lambda j: "%d; %d" % (j["charts"], j["seamEdges"]))
    row("in the GLB", lambda j: "POSITION, NORMAL, TEXCOORD_0" + (", TANGENT; colour and normal JPEG at %d px inside" % j["pictureKeptAt"] if j["file"]["picturesInside"] else "; no pictures inside (colour JPEG and normal PNG at %d px beside it)" % j["pictureKeptAt"]))
    row("the cut's loops (points each)", lambda j: ", ".join(str(v) for v in j["loopsOfTheCut"]))
    m = J["film"]["file"]
    L += ["", "## Scale and origin", "", "The piece is in his file's own frame and units, untouched. STATED by his head builder: %s mm to a unit; origin %s. %s" % (a.mm, a.origin, a.frame), "",
          "## Material", "", "`%s`, roughness %s (the mean of his file's roughness picture over the hair; B1017 (3): it stays as the file's own number), metal %s, one-sided. One mesh, one primitive, one material in each file." % (m["material"], m["roughnessFactor"], m["metallicFactor"]), "",
          "## Tangents", "", "The tangents the normal picture was drawn in (Blender's MikkTSpace at the corners, one a point) are in the film GLB as TANGENT and in both npz files as `ta`: xyz in the file's frame, w the bitangent's sign as in glTF. A head builder who draws the normals again from his file's surface into his own atlas does not need them.", "",
          "## The rim and its loop, for the seam", "", "Each point on the cut's edge stands a second time %s units inward along the surface's normal, joined by one band of triangles (the rim); the rim has the edge's own unwrapping, normals and tangents. The cut's edge itself, as ordered points in the file's frame (float32, one row a point, the loop closes from the last to the first), is committed beside this page: `%s.hair.film.edge.npy` (%d points) and `%s.hair.rough.edge.npy` (%d points): the longest loop of each tier. Every loop is in the tier's npz as `edge0`, `edge1`, ... ." % (J["film"]["rimInward"], n, len(np.load(H + "film.edge.npy")), n, len(np.load(H + "rough.edge.npy"))), "",
          "## The npz", "", "`co` (points), `no` (normals), `ta` (tangents), `uv` (v running down the picture, as glTF's), `tri` (triangles; the first `trianglesBeforeTheRim` are the hair, the rest the rim), `edge0`, `edge1`, ... (the cut's loops). The tier's measures are in `%s.hair.film.json` and `%s.hair.rough.json` beside this page. `%s_hair.kept.npz` says which triangles of his file are in the piece; what the edge lost is in `%s.hair.prep.json`." % (n, n, n, n), "",
          "## UNKNOWN", "", "How either tier draws in the game and on his reduced head. That is the head builder's to draw; the hair's builder mends what comes back.", ""]
    open(os.path.join(HERE, n + ".hair.PAGE.md"), "w").write("\n".join(L))
    for t in ("film", "rough"): shutil.copy(H + t + ".edge.npy", os.path.join(HERE, "%s.hair.%s.edge.npy" % (n, t)))
    print("wrote", n + ".hair.PAGE.md")


if __name__ == "__main__":
    main()
