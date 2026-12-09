"""lip_band_row.py <folder with vince-head.{film,rough}.glb> <out json> [<jawOpen weight> ...]

The row of lip_band_row.json (lead's B2934 (1)(a)): how far the lower lip's front row stands over the lip's top line with
jawOpen alone at 0.42 and at 0.5 (or at the weights given), in px at 13.3 and 26.3 degrees. Exit 1 while one is over its bar."""
import sys, os, json, struct, subprocess
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import lip_band
C = json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["lipBand"]; K = json.load(open(os.path.join(HERE, "lip_band_row.json")))
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def read(f, weights):
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]
        return np.frombuffer(raw, DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int)
    sp = g["accessors"][pr["targets"][list(mesh["extras"]["targetNames"]).index("jawOpen")]["POSITION"]]["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
    ix = np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
    J = np.zeros((len(P), 3)); J[ix] = np.frombuffer(raw, "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
    cols = lip_band.row_and_crest(P, tris, part, ex["skinBehindTheLips"], J, C); own = [c for c in cols if c[1] == c[2]]; cols = [c for c in cols if c[1] != c[2]]; k = np.array([c[1] for c in cols]); t = np.array([c[2] for c in cols]); out = {"columnsRead": len(cols), "columnsLeftOutWhereTheRowsPointIsTheTopLinesPoint": len(own)}
    for w in weights:
        d = (P[k] + w * J[k]) - (P[t] + w * J[t]); o = {}
        for lens, up in K["upThePictureAFileUnitPx"].items():
            px = d @ np.array(up); o[lens] = {"overPxMost": round(float(px.max()), 2), "atColumnFileThousandths": round(cols[int(np.argmax(px))][0] * 1e3, 1), "overPxAtTheMiddle": round(float(px[len(px) // 2]), 2), "barPx": K["barPx"], "met": bool(px.max() <= K["barPx"])}
        out[str(w)] = o
    return out


if __name__ == "__main__":
    src, outp = sys.argv[1:3]; weights = [float(a) for a in sys.argv[3:]] or K["jawOpenAlone"]
    git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    rows = {t: read(os.path.join(src, f"vince-head.{t}.glb"), weights) for t in ("film", "rough")}
    notmet = [f"{t} jawOpen {w} at {l} degrees: {rows[t][w][l]['overPxMost']} px over, bar {K['barPx']}" for t in rows for w in rows[t] if isinstance(rows[t][w], dict) for l in rows[t][w] if not rows[t][w][l]["met"]]
    rec = {"what": K["what"], "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "stepsShares": C["shapes"],
           "pair": {t: {"blob": git("hash-object", os.path.abspath(os.path.join(src, f"vince-head.{t}.glb"))), "bytes": os.path.getsize(os.path.join(src, f"vince-head.{t}.glb"))} for t in ("film", "rough")}, "rows": rows, "notMet": notmet}
    json.dump(rec, open(outp, "w"), indent=1)
    for t in rows:
        print(f"lip_band_row: {t}: {rows[t]['columnsRead']} columns read, {rows[t]['columnsLeftOutWhereTheRowsPointIsTheTopLinesPoint']} left out where the row's point is the top line's point")
        for w in [w for w in rows[t] if isinstance(rows[t][w], dict)]:
            print(f"lip_band_row: {t} jawOpen {w} alone: " + ", ".join(f"{l} degrees {rows[t][w][l]['overPxMost']} px over (middle {rows[t][w][l]['overPxAtTheMiddle']})" for l in rows[t][w]))
    print("lip_band_row:", "MET" if not notmet else "NOT MET: " + "; ".join(notmet)); sys.exit(1 if notmet else 0)
