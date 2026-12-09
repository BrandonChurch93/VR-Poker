# apply.py <fit_head.py to change>: the hairline's rows get charts of their own (lead's B1696 (3))
import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]; s = s.replace(a, b)
rep('''    label[piece_t] = 6
    UA = np.vstack([UA, [0, 0, 0]]); VA = np.vstack([VA, [0, 0, 0]])
''', '''    label[piece_t] = 6
    UA = np.vstack([UA, [0, 0, 0], [0, 0, 0]]); VA = np.vstack([VA, [0, 0, 0], [0, 0, 0]])
    # The hairline's rows (tripo.json hairlineRows; lead's B1696 (3)). MEASURED on rough of pair 69630091: the 40
    # triangles the hair's builder named at the front hairline (23 of skin, 17 of hair, 2,772.5 mm2) held 0.34 texels a
    # mm2 at the middle (skin 1.41, hair 0.92) and showed the hair's edge as a smear some 5 mm wide, where film's colour
    # at the same places holds 2.59 a mm2. They are named by their number among the laid triangles, and by the place of
    # each one's middle so that a changed net stops the build; they go into charts of their own (the named triangles
    # that meet at an edge), each laid flat by looking along its own mean facing, at texelsAMm2.
    HR = T.get("hairlineRows", {}).get(name); own_t = np.zeros(len(Fc), dtype=bool)
    if HR:
        ix_ = np.array(HR["triangles"], dtype=np.int64); off_ = np.linalg.norm(Y[Fo[ix_]].mean(1) * 1e3 - np.array(HR["placesMm"]), axis=1)
        assert off_.max() < HR["withinMm"], "%s: the hairline's rows are not where tripo.json names them (furthest %.2f mm): the net changed, name them anew" % (name, off_.max())
        own_t[ix_] = True; label[own_t] = 7
''')
rep('''        small = (size[comp] < spec["smallChart"]) & ~piece_t
        if not small.any():
            break
        votes = np.zeros((len(Fw), 7))
        for x_, y_ in ((ta, tb2), (tb2, ta)):
            np.add.at(votes, (x_, label[y_]), np.where(small[y_], 0.25, 1.0))
''', '''        small = (size[comp] < spec["smallChart"]) & ~piece_t & ~own_t
        if not small.any():
            break
        votes = np.zeros((len(Fw), 8))
        for x_, y_ in ((ta, tb2), (tb2, ta)):
            np.add.at(votes, (x_, label[y_]), np.where(small[y_], 0.25, 1.0))
        votes[:, 7] = 0                                                 # no triangle joins the hairline's own charts
''')
rep('''    atlas = xatlas.Atlas(); atlas.add_mesh((Vs[px_] * 1e3).astype(np.float32), Fx.astype(np.uint32), uvs=(uv_in * 1e3).astype(np.float32))
    co = xatlas.ChartOptions(); co.use_input_mesh_uvs = True
    po = xatlas.PackOptions(); po.padding = spec["padding"]; po.resolution = spec["picture"]; po.bilinear = True; po.rotate_charts = False
    atlas.generate(co, po)
    vmap, ind, uv = atlas[0]
''', '''    def pack(uv_in):
        atlas = xatlas.Atlas(); atlas.add_mesh((Vs[px_] * 1e3).astype(np.float32), Fx.astype(np.uint32), uvs=(uv_in * 1e3).astype(np.float32))
        co = xatlas.ChartOptions(); co.use_input_mesh_uvs = True
        po = xatlas.PackOptions(); po.padding = spec["padding"]; po.resolution = spec["picture"]; po.bilinear = True; po.rotate_charts = False
        atlas.generate(co, po)
        return atlas
    hr_rec = None
    if own_t.any():
        # each of the hairline's charts flat along its own mean facing, from the points as they lie (not the evened copy)
        Vt = V[wfirst]; own_c = np.unique(comp[own_t]); flat_ = np.zeros((len(uk), 2)); mine = np.zeros(len(uk), dtype=bool); kept_ = []
        for c_ in own_c:
            f_ = Fw[comp == c_]; n_ = np.cross(Vt[f_[:, 1]] - Vt[f_[:, 0]], Vt[f_[:, 2]] - Vt[f_[:, 0]]); nm_ = unit(n_.sum(0)[None])[0]
            kept_.extend(np.abs(unit(n_) @ nm_).tolist())
            u_ = np.cross([0.0, 1.0, 0.0], nm_); u_ = unit((u_ if np.linalg.norm(u_) > 1e-6 else np.array([1.0, 0.0, 0.0]))[None])[0]; v_ = -np.cross(nm_, u_)
            m_ = cx == c_; mine |= m_; flat_[m_] = np.c_[Vt[px_[m_]] @ u_, Vt[px_[m_]] @ v_]
        a3_ = 0.5 * np.linalg.norm(np.cross(Y[Fo[own_t][:, 1]] - Y[Fo[own_t][:, 0]], Y[Fo[own_t][:, 2]] - Y[Fo[own_t][:, 0]]), axis=1) * 1e6
        f_own = 1.0; passes = []
        for _ in range(HR["passes"]):
            uv_try = uv_in.copy(); uv_try[mine] = flat_[mine] * f_own
            atlas = pack(uv_try); vmap, ind, uv = atlas[0]; q_ = uv[ind.astype(np.int64).reshape(-1, 3)[own_t]] * (spec["picture"] - spec["patch"])
            d_ = 0.5 * np.abs((q_[:, 1, 0] - q_[:, 0, 0]) * (q_[:, 2, 1] - q_[:, 0, 1]) - (q_[:, 2, 0] - q_[:, 0, 0]) * (q_[:, 1, 1] - q_[:, 0, 1])) / a3_
            passes.append({"scale": round(float(f_own), 4), "texelsAMm2": {"least": round(float(d_.min()), 2), "middle": round(float(np.median(d_)), 2), "most": round(float(d_.max()), 2)}})
            if HR["texelsAMm2"] <= np.median(d_) <= HR["texelsAMm2"] * HR["over"]:
                break
            f_own *= np.sqrt(HR["texelsAMm2"] * (1 + HR["over"]) / 2 / np.median(d_))
        assert np.median(d_) >= HR["texelsAMm2"], "%s: the hairline's rows hold %.2f texels a mm2 at the middle after %d packings, under %s" % (name, np.median(d_), len(passes), HR["texelsAMm2"])
        hr_rec = {"triangles": int(own_t.sum()), "chartsOfTheirOwn": int(len(own_c)), "chartPoints": int(mine.sum()), "areaMm2": round(float(a3_.sum()), 1), "shareOfATrianglesAreaKeptByItsChartsLaying": {"least": round(float(min(kept_)), 3), "middle": round(float(np.median(kept_)), 3)},
                  "packings": passes, "texels": int(round(float((d_ * a3_).sum())))}
        lap("%s: the hairline's rows: %s" % (name, json.dumps(hr_rec)))
    else:
        atlas = pack(uv_in); vmap, ind, uv = atlas[0]
''')
rep('''    rec = {"charts": int(atlas.chart_count),''', '''    rec = {**({"hairlineRows": hr_rec} if hr_rec else {}), "charts": int(atlas.chart_count),''')
open(p, 'w').write(s)
