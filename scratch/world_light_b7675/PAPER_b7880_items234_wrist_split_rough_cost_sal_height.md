# B7880 Items 2, 3, and 4: Donnie Wrist `+z >= 0.24 m` Vertex Split, One-Rough-Start Cost/Value, and Sal Hand Height `> 1.02 m`

Date: 2026-12-14 (~2:19 PM MST)
Order: B7880 Items 2, 3, and 4 (by file, nothing typed, no start)
Files read: `/tmp/work_draw/public/assets/men/donnie-body.rough.glb`, `/tmp/work_draw/src/scenes/sal/puppet/pose.ts` (`lines 150–175`), `/tmp/work_draw/src/world/HANDOVER.md` (`line 65`), prior rough start `3c8592ac10`.

---

## 1. B7880 Item 2 — Donnie Left-Hand/Wrist Skin Vertex Split at `world_z = +0.24 m` (`MEASURED`)

Using Donnie's room transform (`world_z = -0.0018 + local_x`, `seat = (+0.8555, 0, -0.0018)`, `rotation.y = -pi/2`) on `donnie-body.rough.glb` (`donnie_painted`, left hand/wrist skin vertices `local_x > 0.05, y < 0.90`, `651` verts total):
- **`world_z >= +0.24 m`** (`bsUp = 0.0`, cap completely off, `bsDonnieL = 1.0`, full `2.08x` red lift): **`39` of `651` vertices (`6.0%`)**.
- **`world_z < +0.24 m`**: **`612` of `651` vertices (`94.0%`)** (all `612` lie in the `0.04 < world_z < 0.24` taper zone; `0` lie at `world_z <= 0.04`).
- **Wrist cuff subset specifically (`local_z < 0.35`, `91` verts, `world_z = [+0.107, +0.268]`)**: **`23` of `91` (`25.3%`)** lie at `world_z >= +0.24 m` and **`68` of `91` (`74.7%`)** lie under `+0.24 m`.

---

## 2. B7880 Item 3 — Cost and Value of ONE Rough Start of Widened Gate `(-0.016, -0.002, 0.074, 0.086)` (`RECKONED`, nothing typed, no start)

- **Cost (`RECKONED` from B7840 Item 3 rough pair `3c8592ac10`)**: **`~40 s`** wall time (`40.06 s` prior, under `120 s` bound), **`memLeast ~4,800–5,200 MB`** (from `6,915 MB` `MemAvailable` minus `~1,800–2,000 MB` rough peak draw, `+1,800 MB` above `3,000 MB` floor); writes Vite dev cache (`~10 MB` under `/tmp/b7880_vite_rough` on `/`) and 2 PNGs (`~3.2 MB` under `/dev/shm/b7880_rough_out` on `/dev/shm`); removes nothing.
- **What it settles that reckoning does not**: exact rendered burnt share on `brow_bridge` and `tight_cluster` (`0.0%` vs residual px under actual perspective, pose, and lighting) and exact rendered pixel counts and max delta at Donnie's front temple (`x = 1131..1150`) and ear/hair/hat-brim (`x >= 1150`), at ~4.5x lower time cost and ~1,000 MB lower memory draw than film.

---

## 3. B7880 Item 4 — Does Sal's Hand Rise Over `world_y = 1.02 m` in a Night? (`MEASURED` by file)

- **YES (`MEASURED`, `src/scenes/sal/puppet/pose.ts:173-175`, `src/world/HANDOVER.md:65`)**: `pointOf("mouth")` puts Sal's hand at `tr.head.y - sz.head * 0.4` (`~1.15–1.20 m` relative to Sal's seated eye height of `1.302 m`) during cigar-puff / drink actions, and `pointOf("hair")` puts it at head height (`~1.35 m`) — both well above `world_y = 1.02 m`, where `bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)` drops to `0.0` and releases Sal's hand cap. Whether Sal's raised hand actually burns in rendered pixels at those moments remains `UNKNOWN` without drawing those ticks.
