#!/usr/bin/env python3
"""Arrival check of a delivered standing mesh (.glb), before anything is built from it. No Blender, about a minute.

  python3 pipeline/generated/check_arrival.py <man> [file.glb] [--json out.json]
  python3 pipeline/generated/check_arrival.py <man> --head [file.glb] [--json out.json]

<man> is sal, vince or donnie. Without a file name the newest .glb in $ARRIVALS/<man>/ is taken, with --head the
newest in $ARRIVALS/<man>/head/ (default /tmp/gen/arrivals/<man>/; delivered files stay outside the repository).
A head file (a bust: head, neck, perhaps the shoulders) gets the file, mesh, box and texture numbers and the mouth
box; it gets no stance check and no scale to a standing height. Every number printed is MEASURED on
the file. Nothing here says whether the mesh looks like the man: that is for the pictures and the reviewer.

What is read: the file (bytes, sha256, compression, its own rig and clips), the mesh (points, triangles, pieces, open
edges), the box (size, up axis, which way the toes point, scale to our standing height), the textures (sizes, which
maps), the stance (arms clear of the trunk, legs apart), the head (same piece as the body; layers of surface where the
mouth is). The widths against V1 and the colour patch distances need the body on our skeleton and a seat still:
`bash pipeline/generated/arrive.sh <man>` runs this check, the build, the still and those numbers in one go.
"""
import sys, os, io, json, glob, hashlib, struct
import numpy as np
from PIL import Image
from scipy import sparse
from scipy.sparse import csgraph
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb
from turn import find_turn, apply as turn_apply

MEN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "men.json")))        # one row a man
HEIGHT = {k: m["standingM"] for k, m in MEN.items() if isinstance(m, dict)}        # our standing height of each man, metres
BUDGET = {"film": 55038, "rough": 22494}      # triangles of the hand-built Sal body files
HEAD_BUDGET = 35568                           # triangles, film head (the lane's brief)
AX = "xyz"

def runs(row):
    d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0] - 1))

def file_part(path):
    b = open(path, "rb").read(); g = Glb(path); j = g.j
    used = j.get("extensionsUsed", []); need = j.get("extensionsRequired", [])
    packed = [e for e in used + need if "draco" in e.lower() or "meshopt" in e.lower()]
    imgs = []
    for i, im in enumerate(j.get("images", [])):
        if "bufferView" in im:
            bv = j["bufferViews"][im["bufferView"]]; raw = bytes(g.bin[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
            try: size = list(Image.open(io.BytesIO(raw)).size)
            except Exception as e: size = f"not read ({type(e).__name__})"
            imgs.append({"index": i, "name": im.get("name"), "mime": im.get("mimeType"), "size": size, "bytes": len(raw)})
        else: imgs.append({"index": i, "name": im.get("name"), "uri": (im.get("uri") or "")[:60], "size": "outside the file"})
    tex_img = lambda t: (j["textures"][t["index"]].get("source", (j["textures"][t["index"]].get("extensions") or {}).get("EXT_texture_webp", {}).get("source")) if t else None)
    mats = []
    for m in j.get("materials", []):
        p = m.get("pbrMetallicRoughness", {})
        maps = {"base colour": tex_img(p.get("baseColorTexture")), "metal and roughness": tex_img(p.get("metallicRoughnessTexture")), "normal": tex_img(m.get("normalTexture")),
                "occlusion": tex_img(m.get("occlusionTexture")), "emissive": tex_img(m.get("emissiveTexture"))}
        mats.append({"name": m.get("name"), "maps_image_index": {k: v for k, v in maps.items() if v is not None}, "base_colour_factor": p.get("baseColorFactor"),
                     "metallic": p.get("metallicFactor", 1), "roughness": p.get("roughnessFactor", 1), "double_sided": m.get("doubleSided", False), "extensions": sorted((m.get("extensions") or {}).keys())})
    prims = [p for m in j.get("meshes", []) for p in m["primitives"]]; attrs = sorted({a for p in prims for a in p["attributes"]})
    return {"file": path, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "over_10MB_not_committed": len(b) > 10_000_000,
            "generator": (j.get("asset") or {}).get("generator"), "extensions_used": used, "extensions_required": need, "compressed_geometry": packed,
            "nodes": len(j.get("nodes", [])), "mesh_nodes": len([n for n in j.get("nodes", []) if "mesh" in n]), "meshes": len(j.get("meshes", [])), "primitives": len(prims),
            "triangle_primitives_only": all(p.get("mode", 4) == 4 for p in prims), "attributes": attrs, "has_uv": "TEXCOORD_0" in attrs, "has_point_colour": "COLOR_0" in attrs,
            "shape_keys": max([len(p.get("targets", [])) for p in prims] or [0]),
            "own_rig": {"skins": len(j.get("skins", [])), "joints": [len(s["joints"]) for s in j.get("skins", [])], "clips": len(j.get("animations", [])),
                        "joint_names_first_12": [j["nodes"][n].get("name") for sk in j.get("skins", []) for n in sk["joints"]][:12], "clip_names_first_6": [a.get("name") for a in j.get("animations", [])][:6]},
            "images": imgs, "materials": mats}

def mesh_part(path, man, kind="body"):
    import trimesh
    m = trimesh.load(path, force="mesh", process=False); v = np.asarray(m.vertices, float); f = np.asarray(m.faces, np.int64)
    out = {"points_in_file": int(len(v)), "triangles": int(len(f))}
    lo, hi = v.min(0), v.max(0); ext = hi - lo; diag = float(np.linalg.norm(ext))
    # one point per place (the file repeats a point wherever the texture is cut)
    key = np.round((v - lo) / (diag * 1e-6)).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    fw = inv[f]; ok = (fw[:, 0] != fw[:, 1]) & (fw[:, 1] != fw[:, 2]) & (fw[:, 0] != fw[:, 2]); fw = fw[ok]; n = int(inv.max()) + 1
    e = np.sort(np.concatenate([fw[:, [0, 1]], fw[:, [1, 2]], fw[:, [2, 0]]]), 1); ek = e[:, 0] * n + e[:, 1]; uk, cnt = np.unique(ek, return_counts=True)
    ncomp, lab = csgraph.connected_components(sparse.coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
    tri_lab = lab[fw[:, 0]]; sizes = np.bincount(tri_lab, minlength=ncomp); order = np.argsort(-sizes); main = int(order[0])
    out.update({"points_one_per_place": n, "triangles_with_no_area_dropped": int((~ok).sum()), "open_edges": int((cnt == 1).sum()), "edges_shared_by_over_2_triangles": int((cnt > 2).sum()),
                "closed_surface": bool((cnt == 2).all()), "pieces": int(ncomp), "largest_pieces_triangles": [int(sizes[i]) for i in order[:6]],
                "share_of_triangles_in_largest_piece": round(float(sizes[main] / max(1, len(fw))), 5),
                "times_over_film_budget": round(len(f) / (BUDGET["film"] if kind == "body" else HEAD_BUDGET), 1)})
    # the box and the axes
    lo_f, hi_f, ext_f = lo, hi, ext; turn_rec = None
    if kind == "body":        # a body with another axis up is read in our frame from here on: the same turn the fit makes
        M, turn_rec = find_turn(v)
        if not turn_rec["isOurFrame"]: v = turn_apply(M, v); lo, hi = v.min(0), v.max(0); ext = hi - lo
    up = int(np.argmax(ext)); rest = [a for a in range(3) if a != up]; side = rest[int(np.argmax(ext[rest]))]; fwd = [a for a in rest if a != side][0]
    H = float(ext[up])
    P = np.zeros((n, 3)); P[inv] = v                                             # the welded points
    feet = P[P[:, up] < lo[up] + 0.035 * H]; mid = P[(P[:, up] > lo[up] + 0.45 * H) & (P[:, up] < lo[up] + 0.6 * H)]
    toe = float(feet[:, fwd].mean() - mid[:, fwd].mean()); toes = ("+" if toe > 0 else "-") + AX[fwd]
    out["box"] = {"min": [round(float(x), 4) for x in lo], "max": [round(float(x), 4) for x in hi], "size": [round(float(x), 4) for x in ext], "height_in_file_units": round(H, 4),
                  "up_axis": AX[up], "up_is_y_as_glb_expects": up == 1, "widest_level_axis": AX[side], "depth_axis": AX[fwd], "toes_point_to": toes, "toes_ahead_of_trunk_share_of_height": round(abs(toe) / H, 4),
                  "faces_plus_z_as_our_files_do": toes == "+z", "span_over_height": round(float(ext[side] / H), 3), "depth_over_height": round(float(ext[fwd] / H), 3),
                  "our_standing_height_m": HEIGHT.get(man, "not set for this man yet"), "scale_to_our_height": round(HEIGHT[man] / H, 5) if man in HEIGHT else "not set for this man yet"}
    out["box"].update({"min": [round(float(x), 4) for x in lo_f], "max": [round(float(x), 4) for x in hi_f], "size": [round(float(x), 4) for x in ext_f]})        # the box as the file has it
    if turn_rec:
        out["box"].update({"up_axis": turn_rec["upAxisInFile"], "up_is_y_as_glb_expects": turn_rec["upAxisInFile"] == "+y", "toes_point_to": turn_rec["frontInFile"], "faces_plus_z_as_our_files_do": turn_rec["frontInFile"] == "+z"})
        out["turn"] = turn_rec
    tri = P[fw]
    if kind == "head":
        # a bust: the neck sits behind the middle of the head, so the face is on the far side of the box from the lowest eighth
        low8 = P[P[:, up] < lo[up] + 0.125 * H]; upper = P[P[:, up] > lo[up] + 0.5 * H]; off = float(upper[:, fwd].mean() - low8[:, fwd].mean())
        out["box"].pop("toes_point_to"); out["box"].pop("toes_ahead_of_trunk_share_of_height"); out["box"].pop("faces_plus_z_as_our_files_do"); out["box"].pop("our_standing_height_m"); out["box"].pop("scale_to_our_height")
        out["box"]["upper_half_ahead_of_lowest_eighth"] = ("+" if off > 0 else "-") + AX[fwd]; out["box"]["by_share_of_height"] = round(abs(off) / H, 4)
        out["box"]["reading"] = "a guess at which way the face points (a neck sits behind the middle of a head); the picture decides"
        out["box"]["widest_row_at_share_of_height"] = round(float(np.argmax([np.ptp(P[(P[:, up] >= lo[up] + k * H / 40) & (P[:, up] < lo[up] + (k + 1) * H / 40), side]) if ((P[:, up] >= lo[up] + k * H / 40) & (P[:, up] < lo[up] + (k + 1) * H / 40)).any() else 0 for k in range(40)]) / 40.0), 3)
        z0 = lo[up]; zone = "the whole file"
    else:
        z0 = lo[up] + 0.865 * H; zone = "top 13.5 % of the height"
    if kind == "body": out.update(_stance(P, fw, tri, lo, ext, up, side, H))
    # the head zone
    top = int(np.argmax(P[:, up])); head_tri = (tri[:, :, up].min(1) >= z0)
    out["head"] = {"zone": zone, "triangles": int(head_tri.sum()), "top_point_is_in_the_largest_piece": bool(lab[top] == main),
                   "pieces_wholly_in_the_zone": int(len(set(np.unique(tri_lab[head_tri])) - set(np.unique(tri_lab[~head_tri])))),
                   "open_edges_in_the_zone": int(((cnt == 1) & (P[(uk // n), up] >= z0)).sum())}
    if kind == "head":
        oe = uk[cnt == 1]; pe = P[oe // n]
        out["head"]["open_edges_in_lowest_tenth"] = int((pe[:, up] < lo[up] + 0.1 * H).sum()) if len(pe) else 0
    ht = tri[head_tri]; zh = (lo[up] + H) - z0
    if len(ht):
        pts = np.concatenate([ht[:, 0] * (1 - a - b) + ht[:, 1] * a + ht[:, 2] * b for a in np.linspace(0, 1, 5) for b in np.linspace(0, 1, 5) if a + b <= 1])
        if kind == "head": pts = pts[pts[:, up] > z0 + 0.3 * zh]        # the head without the shoulders of a bust, for the width
        hx0, hx1 = pts[:, side].min(), pts[:, side].max(); hy0 = z0; hc = H / 600.0 if kind == "body" else H / 160.0
        sel = (np.abs(pts[:, side] - (hx0 + hx1) / 2) < 0.16 * (hx1 - hx0)) & (pts[:, up] > hy0 + (0.12 if kind == "body" else 0.35) * zh) & (pts[:, up] < hy0 + (0.5 if kind == "body" else 0.6) * zh)
        q = pts[sel]; ci = ((q[:, side] - hx0) / hc).astype(int); cj = ((q[:, up] - hy0) / hc).astype(int); cell = ci * 100000 + cj; o = np.lexsort((q[:, fwd], cell)); cell = cell[o]; z = q[o, fwd]
        newc = np.concatenate([[True], cell[1:] != cell[:-1]]); gap = np.concatenate([[False], (np.diff(z) > 2.5 * hc)]) & ~newc
        layers = np.add.reduceat(gap.astype(int), np.where(newc)[0]) + 1
        out["head"]["mouth_box"] = {"where": "middle third of the head's width, 12 % to 50 % up the zone (mouth and chin of a level head)" if kind == "body" else "middle third of the head's width, 35 % to 60 % up the file (where a bust's mouth and chin usually lie: UNKNOWN for this file until seen)", "cells": int(len(layers)),
                                    "cells_with_over_2_layers_of_surface": int((layers > 2).sum()), "share": round(float((layers > 2).mean()), 4) if len(layers) else None,
                                    "reading": "0 = one shell front and back there; over 2 layers = a pocket (open mouth, hollow) or loose shells inside"}
    return out

def _stance(P, fw, tri, lo, ext, up, side, H):
    out = {}; cnt = None
    # the stance, from the front outline (cell = height / 400)
    c = H / 400.0; nx = int(ext[side] / c) + 3; ny = 403; grid = np.zeros((ny, nx), bool)
    for a, b in [(1 / 3, 1 / 3), (0, 0), (1, 0), (0, 1), (.5, 0), (0, .5), (.5, .5)]:
        p = tri[:, 0] * (1 - a - b) + tri[:, 1] * a + tri[:, 2] * b
        grid[np.clip(((p[:, up] - lo[up]) / c).astype(int), 0, ny - 1), np.clip(((p[:, side] - lo[side]) / c).astype(int) + 1, 0, nx - 1)] = True
    from scipy import ndimage
    grid = ndimage.binary_closing(grid, np.ones((3, 3)), border_value=0); cx = int(np.median((P[:, side] - lo[side]) / c)) + 1
    rows3 = []; gaps = {}
    for r in range(int(0.35 * 400), int(0.9 * 400)):
        rr = runs(grid[r]); trunk = [k for k, (a, b) in enumerate(rr) if a <= cx <= b]
        if len(rr) >= 3 and trunk and 0 < trunk[0] < len(rr) - 1:
            k = trunk[0]; rows3.append(r); gaps[r] = (rr[k][0] - rr[k - 1][1] - 1, rr[k + 1][0] - rr[k][1] - 1)
    crotch = None
    for r in range(int(0.05 * 400), int(0.6 * 400)):
        rr = runs(grid[r])
        if len(rr) >= 2 and any(b1 < cx + 12 and a2 > cx - 12 for (a1, b1), (a2, b2) in zip(rr[:-1], rr[1:])): crotch = r
    if rows3:
        armpit = max(rows3); low = min(rows3); midr = rows3[len(rows3) // 2]
        out["stance"] = {"arms_clear_of_trunk": bool(len(rows3) >= 0.12 * 400), "rows_with_arm_gap_trunk_gap_arm_share_of_height": round(len(rows3) / 400.0, 3),
                         "armpit_at_share_of_height": round(armpit / 400.0, 3), "lowest_clear_row_share_of_height": round(low / 400.0, 3),
                         "gap_arm_to_trunk_at_middle_of_that_range_share_of_height": [round(float(g) / 400.0, 4) for g in gaps[midr]],
                         "gap_at_10_cells_below_armpit_share_of_height": [round(float(g) / 400.0, 4) for g in gaps.get(armpit - 10, gaps[midr])]}
    else:
        out["stance"] = {"arms_clear_of_trunk": False, "rows_with_arm_gap_trunk_gap_arm_share_of_height": 0.0}
    out["stance"]["legs_apart"] = crotch is not None; out["stance"]["crotch_at_share_of_height"] = round(crotch / 400.0, 3) if crotch else None
    return out

def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]; man = a[0]; kind = "head" if "--head" in sys.argv else "body"
    if "--json" in sys.argv: a.remove(sys.argv[sys.argv.index("--json") + 1])
    folder = os.path.join(os.environ.get("ARRIVALS", "/tmp/gen/arrivals"), man, "head" if kind == "head" else "")
    path = a[1] if len(a) > 1 else (sorted(glob.glob(os.path.join(folder, "*.glb")), key=os.path.getmtime) or [None])[-1]
    assert path and os.path.exists(path), f"no .glb for {man} in {folder}"
    rec = {"man": man, "kind": kind, "file_part": file_part(path)}
    fp = rec["file_part"]
    if fp["compressed_geometry"]:
        rec["stop"] = [f"geometry is compressed ({', '.join(fp['compressed_geometry'])}): this reader cannot open it; ask for an export without compression"]
    else:
        rec["mesh_part"] = mesh_part(path, man, kind); mp = rec["mesh_part"]; stop = []; note = []
        if not fp["has_uv"] or not any("base colour" in m["maps_image_index"] for m in fp["materials"]): note.append("no base colour texture on the mesh: colour would have to be projected from the pictures, as on the stand-in")
        if kind == "body" and not mp["stance"]["arms_clear_of_trunk"]: stop.append("arms are not clear of the trunk on enough rows: the sleeves cannot be cut free")
        if kind == "body" and not mp["stance"]["legs_apart"]: stop.append("legs are joined: no crotch found")
        if mp["share_of_triangles_in_largest_piece"] < 0.9: note.append(f"{mp['pieces']} pieces, the largest holds {100 * mp['share_of_triangles_in_largest_piece']:.1f} % of the triangles: the smaller ones need a look (loose shells, hair, props)")
        if not mp["box"]["up_is_y_as_glb_expects"]: note.append(f"up axis is {mp['box']['up_axis']}, not +y: " + ("the fit turns the file into our frame (turn.py)" if kind == "body" else "a head file, not turned here"))
        if kind == "body" and not mp["box"]["faces_plus_z_as_our_files_do"]: note.append(f"toes point to {mp['box']['toes_point_to']}, not +z: the fit turns the file into our frame (turn.py)")
        if fp["own_rig"]["skins"] or fp["own_rig"]["clips"]: note.append(f"the file carries its own rig ({sum(fp['own_rig']['joints'])} bones, first: {', '.join(str(x) for x in fp['own_rig']['joint_names_first_12'][:4])}) and {fp['own_rig']['clips']} clips: recorded here and dropped by the build; the man keeps the game's skeleton and its performances")
        if mp["open_edges"]: note.append(f"{mp['open_edges']} open edges: holes or cut rims in the surface")
        if kind == "head":
            note.append("a head file: no step of this lane puts a delivered head on our face shapes; it is checked and recorded, and the body's build goes on with OUR head on the mount (lead, Dec 4, 3:01 PM MT: 'the head is ours')")
            note.append(f"{mp['head']['open_edges_in_lowest_tenth']} open edges in the lowest tenth (0 = closed under the neck)")
        rec["stop"] = stop; rec["notes"] = note
    out = sys.argv[sys.argv.index("--json") + 1] if "--json" in sys.argv else os.path.splitext(path)[0] + ".arrival.json"
    json.dump(rec, open(out, "w"), indent=1)
    P = lambda k, v: print(f"  {k:<46} {v}")
    print(f"ARRIVAL CHECK  {man}  {kind}  {path}   (every number MEASURED on the file)")
    P("bytes / sha256", f"{fp['bytes']:,} / {fp['sha256']}"); P("generator named in the file", fp["generator"]); P("extensions used", fp["extensions_used"] or "none")
    P("meshes / primitives / triangles only", f"{fp['meshes']} / {fp['primitives']} / {fp['triangle_primitives_only']}"); P("own rig: skins, joints, clips", f"{fp['own_rig']['skins']}, {fp['own_rig']['joints']}, {fp['own_rig']['clips']}")
    P("point data", ", ".join(fp["attributes"])); P("shape keys", fp["shape_keys"])
    for im in fp["images"]: P(f"image {im['index']}", f"{im.get('size')}  {im.get('mime')}  {im.get('bytes', 0):,} bytes  {im.get('name') or ''}")
    if not fp["images"]: P("images", "none")
    for m in fp["materials"]: P(f"material {m['name']}", f"maps (image index) {m['maps_image_index'] or 'none'}; metallic {m['metallic']}, roughness {m['roughness']}, two-sided {m['double_sided']}")
    if "mesh_part" in rec:
        mp = rec["mesh_part"]; b = mp["box"]; s = mp.get("stance"); h = mp["head"]
        P("triangles / points in file / one per place", f"{mp['triangles']:,} / {mp['points_in_file']:,} / {mp['points_one_per_place']:,}   ({mp['times_over_film_budget']} x the film {'body' if kind == 'body' else 'head'}'s {BUDGET['film'] if kind == 'body' else HEAD_BUDGET:,})")
        P("triangles with no area (two corners in one place)", f"{mp['triangles_with_no_area_dropped']:,}"); P("pieces (largest, triangles)", f"{mp['pieces']}  {mp['largest_pieces_triangles']}"); P("open edges / edges with over 2 triangles", f"{mp['open_edges']:,} / {mp['edges_shared_by_over_2_triangles']:,}   closed surface: {mp['closed_surface']}")
        P("box min / max", f"{b['min']} / {b['max']}"); P("size x, y, z / height", f"{b['size']} / {b['height_in_file_units']}")
        if kind == "head":
            P("up axis / upper half ahead of the lowest eighth", f"{b['up_axis']} / {b['upper_half_ahead_of_lowest_eighth']} by {100 * b['by_share_of_height']:.1f} % of the height  ({b['reading']})")
            P("width : height / depth : height", f"{b['span_over_height']} / {b['depth_over_height']}"); P("widest row at (share of height)", b["widest_row_at_share_of_height"])
            P("pieces besides the largest / open edges", f"{mp['pieces'] - 1} / {mp['open_edges']}  (in the lowest tenth: {h['open_edges_in_lowest_tenth']})")
        else:
            P("up axis / toes point to", f"{b['up_axis']} / {b['toes_point_to']}"); P("arm span : height / depth : height", f"{b['span_over_height']} / {b['depth_over_height']}"); P("scale to our standing height", f"{b['scale_to_our_height']}  (ours {b['our_standing_height_m']} m)")
            P("arms clear of the trunk", f"{s['arms_clear_of_trunk']}  (rows with arm, gap, trunk, gap, arm: {100 * s['rows_with_arm_gap_trunk_gap_arm_share_of_height']:.1f} % of the height; armpit at {s.get('armpit_at_share_of_height')})")
            if "gap_arm_to_trunk_at_middle_of_that_range_share_of_height" in s: P("gap arm to trunk, mid range (share of height)", s["gap_arm_to_trunk_at_middle_of_that_range_share_of_height"])
            P("legs apart / crotch at", f"{s['legs_apart']} / {s['crotch_at_share_of_height']}")
            P("head in the same piece as the body", f"{h['top_point_is_in_the_largest_piece']}  (pieces wholly in the head zone: {h['pieces_wholly_in_the_zone']}; open edges there: {h['open_edges_in_the_zone']})")
        if "mouth_box" in h: P("mouth box: cells with over 2 surface layers", f"{h['mouth_box']['cells_with_over_2_layers_of_surface']} of {h['mouth_box']['cells']}  (0 = closed there; the picture decides whether the lips are shut)")
        for x in rec["notes"]: print("  NOTE ", x)
    for x in rec["stop"]: print("  STOP ", x)
    print("  written", out)
    return 1 if rec["stop"] else 0

if __name__ == "__main__":
    sys.exit(main())
