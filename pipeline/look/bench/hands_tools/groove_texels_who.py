# what the texels of the cloth's normal picture at the groove's cuff-side wall draw (film; a read)
import sys, json, struct, numpy as np
sys.path.insert(0, "/tmp/wp/g2/hands"); import grain_normal as G
for side in ("left", "right"):
    raw = open(f"/home/user/workspace/VR-Poker/public/models/hands/{side}-hand.film.glb", "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); b = raw[20 + n + 8:]
    ii = next(i for i, im in enumerate(j["images"]) if im["name"] == "denim_normal"); tx = [i for i, t in enumerate(j["textures"]) if t["source"] == ii]
    print(side, "image", ii, "textures", tx, "sampler", [j["samplers"][j["textures"][t]["sampler"]] if "sampler" in j["textures"][t] else None for t in tx])
    for mi, m in enumerate(j["materials"]):
        s = json.dumps(m)
        for t in tx:
            for key in ("normalTexture", "occlusionTexture", "emissiveTexture"):
                if key in m and m[key]["index"] == t: print("   material", mi, m["name"], key, {k: v for k, v in m[key].items()})
            if f'"index": {t}' in json.dumps(m.get("pbrMetallicRoughness", {})) or f'"index": {t}' in json.dumps(m.get("extensions", {})): print("   material", mi, m["name"], "also in pbr or extensions")
        if any(m.get("normalTexture", {}).get("index") == t for t in tx):
            for me in j["meshes"]:
                for p in me["primitives"]:
                    if p.get("material") != mi: continue
                    at = p["attributes"]; pos = G.accessor(j, b, at["POSITION"]); uv = G.accessor(j, b, at["TEXCOORD_0"]); tris = G.accessor(j, b, p["indices"]).astype(int).reshape(-1, 3)
                    v = 1 - uv[:, 1]   # the sheet's v from the foot, if the file's v runs down
                    print(f"   mesh {me['name']}: {len(pos)} points, {len(tris)} triangles; file's uv: u {uv[:,0].min():.3f} to {uv[:,0].max():.3f}, v {uv[:,1].min():.3f} to {uv[:,1].max():.3f}")
                    for name, vv in (("file v", uv[:, 1]), ("1 - file v", 1 - uv[:, 1])):
                        lo, hi = 0.1855, 0.1915; tv = vv[tris]; hit = (tv.min(1) < hi) & (tv.max(1) > lo)
                        if hit.sum() == 0: print(f"      by {name}: no triangle crosses v {lo} to {hi}"); continue
                        pp = pos[tris[hit].ravel()]; print(f"      by {name}: {int(hit.sum())} triangles cross v {lo} to {hi}; their points: x {pp[:,0].min():.4f} to {pp[:,0].max():.4f}, y {pp[:,1].min():.4f} to {pp[:,1].max():.4f}, z {pp[:,2].min():.4f} to {pp[:,2].max():.4f} m; u {uv[tris[hit].ravel(),0].min():.3f} to {uv[tris[hit].ravel(),0].max():.3f}; rings (distinct v of their points): {sorted(set(np.round(vv[tris[hit].ravel()], 4)))[:8]}")
