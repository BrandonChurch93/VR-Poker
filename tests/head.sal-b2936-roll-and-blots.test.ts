import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const LASH_LIST_PATH = join(process.cwd(), 'tests/head.sal-b2936-lash-line-verts.json');
const PINNED_LASH_COUNTS: Record<'film' | 'rough', { L: number; R: number }> = {
  film: { L: 37, R: 19 },
  rough: { L: 16, R: 12 },
};

function inspectGlbViaPython(tier: 'film' | 'rough') {
  const glbPath = join(process.cwd(), 'public/assets/men', `sal-head.${tier}.glb`);
  const script = `
import json, struct, io, sys
import numpy as np
from PIL import Image

with open(sys.argv[1], 'rb') as f: data = f.read()
with open(sys.argv[2], 'r') as f: lash_all = json.load(f)
lash_tier = lash_all[sys.argv[3]]
tol_mm = float(lash_all.get('matchToleranceMm', 0.01))
tol_m = tol_mm / 1000.0
jlen, _ = struct.unpack_from('<II', data, 12)
gltf = json.loads(data[20:20+jlen].decode('utf-8'))
blen, _ = struct.unpack_from('<II', data, 20+jlen)
bd = data[28+jlen:28+jlen+blen]

def get_acc(idx):
    acc = gltf['accessors'][idx]
    cnt = acc['count']
    comps = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
    dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
    bv = gltf['bufferViews'][acc['bufferView']]
    off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    arr = np.frombuffer(bd, dtype=dt, count=cnt*comps, offset=off).copy()
    return arr.reshape((cnt, comps)) if comps > 1 else arr

def resolve_rest_points(pos, part, pts):
    p0_idx = np.where(part == 0)[0]
    p0_pos = pos[p0_idx]
    resolved = []
    missing = 0
    ambiguous = 0
    max_dist_mm = 0.0
    for pt in pts:
        target = np.array(pt, dtype=np.float64)
        dists = np.linalg.norm(p0_pos.astype(np.float64) - target, axis=1)
        hits = np.where(dists <= tol_m)[0]
        if len(hits) == 0:
            missing += 1
        elif len(hits) > 1:
            ambiguous += 1
        else:
            resolved.append(int(p0_idx[hits[0]]))
            d_mm = float(dists[hits[0]] * 1000.0)
            if d_mm > max_dist_mm:
                max_dist_mm = d_mm
    return {
        'listed': len(pts),
        'matched': len(resolved),
        'missing': missing,
        'ambiguous': ambiguous,
        'maxDistMm': max_dist_mm,
        'tolMm': tol_mm,
        'indices': resolved,
    }

out = {}
for m in gltf['meshes']:
    for p in m['primitives']:
        mat = gltf['materials'][p['material']]
        if 'clay_head' not in mat.get('name', ''): continue
        pos = get_acc(p['attributes']['POSITION'])
        nrm = get_acc(p['attributes']['NORMAL'])
        uv  = get_acc(p['attributes']['TEXCOORD_0'])
        part = get_acc(p['attributes']['_PART']) if '_PART' in p['attributes'] else np.zeros(len(pos))
        bidx = gltf['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
        bv = gltf['bufferViews'][gltf['images'][bidx]['bufferView']]
        tex = np.array(Image.open(io.BytesIO(bd[bv['byteOffset']:bv['byteOffset']+bv['byteLength']])))
        H, W = tex.shape[:2]
        nrm_tex = None
        if 'normalTexture' in mat:
            nidx = gltf['textures'][mat['normalTexture']['index']]['source']
            nbv = gltf['bufferViews'][gltf['images'][nidx]['bufferView']]
            nrm_tex = np.array(Image.open(io.BytesIO(bd[nbv['byteOffset']:nbv['byteOffset']+nbv['byteLength']])))

        def sample_lum(mask):
            u = np.clip((uv[mask,0]*W).astype(int), 0, W-1)
            v = np.clip((uv[mask,1]*H).astype(int), 0, H-1)
            rgb = tex[v, u, :3].astype(float)
            return 0.2126*rgb[:,0] + 0.7152*rgb[:,1] + 0.0722*rgb[:,2]

        roll = {}
        blots = {}
        lash = {}
        match = {}
        for side, sgn in [('L', -1), ('R', +1)]:
            # Roll top (y in [-18,-11]mm) vs sagging lower crease (y in [-25,-20]mm) under pupil (|x| in [32,48]mm)
            top_m = (part==0)&(sgn*pos[:,0]>=0.032)&(sgn*pos[:,0]<=0.048)&(pos[:,1]>=-0.018)&(pos[:,1]<=-0.011)&(pos[:,2]>0.020)
            cr_m  = (part==0)&(sgn*pos[:,0]>=0.032)&(sgn*pos[:,0]<=0.048)&(pos[:,1]>=-0.025)&(pos[:,1]<=-0.020)&(pos[:,2]>0.020)
            top_lum = float(np.median(sample_lum(top_m)))
            cr_lum  = float(np.median(sample_lum(cr_m)))
            # Roll lower-edge tilt (normal ny drops from top to crease) and z-relief
            ny_top = float(nrm[top_m, 1].mean())
            ny_cr  = float(nrm[cr_m, 1].mean())
            z_top  = float(pos[top_m, 2].mean() * 1000)
            z_cr   = float(pos[cr_m, 2].mean() * 1000)
            roll[side] = {
                'topLum': top_lum, 'crLum': cr_lum, 'shadeDrop': top_lum - cr_lum,
                'nyTop': ny_top, 'nyCr': ny_cr, 'nyDrop': ny_top - ny_cr,
                'zTopMm': z_top, 'zCrMm': z_cr, 'zReliefMm': z_top - z_cr,
            }

            # B4347: resolve committed lash-line rest positions uniquely within matchToleranceMm
            res = resolve_rest_points(pos, part, lash_tier[side])
            match[side] = {
                'listed': res['listed'],
                'matched': res['matched'],
                'missing': res['missing'],
                'ambiguous': res['ambiguous'],
                'maxDistMm': res['maxDistMm'],
                'tolMm': res['tolMm'],
            }
            listed_set = set(res['indices'])

            # Outer-corner blots: |x| in [52,68]mm, y in [-14,+8]mm, z > 12mm
            # B4274: leave out the painted upper-lid lash line by its committed rest-position list only;
            # every dark vertex (< 122 Lum) in the box not on the list stays red.
            oc_m = (part==0)&(sgn*pos[:,0]>=0.052)&(sgn*pos[:,0]<=0.068)&(pos[:,1]>=-0.014)&(pos[:,1]<=0.008)&(pos[:,2]>0.012)
            oc_non_lash_m = oc_m.copy()
            for vi in listed_set:
                if 0 <= vi < len(oc_non_lash_m):
                    oc_non_lash_m[vi] = False
            oc_lum = sample_lum(oc_non_lash_m)
            non_lash_idxs = np.where(oc_non_lash_m)[0]
            dark_unlisted = [int(non_lash_idxs[k]) for k in np.where(oc_lum < 122.0)[0]]
            dark_alb_n = len(dark_unlisted)
            min_alb_lum = float(oc_lum.min())
            oc_front = oc_m & (pos[:,2] > 0.018)
            harsh_down_n = int((nrm[oc_front, 1] < -0.55).sum())
            min_nrm_g = 128
            if nrm_tex is not None:
                nh, nw = nrm_tex.shape[:2]
                nu = np.clip((uv[oc_m,0]*nw).astype(int), 0, nw-1)
                nv = np.clip((uv[oc_m,1]*nh).astype(int), 0, nh-1)
                min_nrm_g = int(nrm_tex[nv, nu, 1].min())
            blots[side] = {
                'darkAlbVerts': dark_alb_n, 'minAlbLum': min_alb_lum,
                'darkUnlistedVerts': dark_unlisted,
                'harshDownVerts': harsh_down_n, 'minNrmG': min_nrm_g,
            }

            # B4274 + B4292 + B4295 + B4347 lash-line list check: count, y in [-2, +4] mm strip, Lum >= 70, R-G cap, outer end |x| in mm
            l_arr = np.array(res['indices'], dtype=int)
            if len(l_arr) > 0:
                ys_mm = pos[l_arr, 1] * 1000.0
                absx_mm = np.abs(pos[l_arr, 0]) * 1000.0
                lu_px = np.clip((np.mod(uv[l_arr, 0], 1.0) * W).astype(int), 0, W - 1)
                lv_px = np.clip((np.mod(uv[l_arr, 1], 1.0) * H).astype(int), 0, H - 1)
                l_rgb = tex[lv_px, lu_px, :3].astype(float)
                l_lum = 0.2126 * l_rgb[:, 0] + 0.7152 * l_rgb[:, 1] + 0.0722 * l_rgb[:, 2]
                l_rg = l_rgb[:, 0] - l_rgb[:, 1]
                dark_rg = l_rg[l_lum < 122.0]
                lash[side] = {
                    'count': int(len(l_arr)),
                    'minYMm': float(ys_mm.min()),
                    'maxYMm': float(ys_mm.max()),
                    'outerEndMm': float(absx_mm.max()),
                    'minLum': float(l_lum.min()),
                    'maxRG': float(l_rg.max()),
                    'maxDarkRG': float(dark_rg.max()) if len(dark_rg) else 0.0,
                }
            else:
                lash[side] = {
                    'count': 0, 'minYMm': 999.0, 'maxYMm': -999.0,
                    'outerEndMm': 0.0, 'minLum': 0.0, 'maxRG': 999.0, 'maxDarkRG': 999.0,
                }
        out = {'roll': roll, 'blots': blots, 'lash': lash, 'match': match}
        break
print(json.dumps(out))
`;
  const raw = execFileSync('python3', ['-c', script, glbPath, LASH_LIST_PATH, tier], { encoding: 'utf8' });
  return JSON.parse(raw);
}

describe('B2936 (3): Sal under-eye roll (shape + shade) and outer-corner blots (Copy of F1: rollTop 177-180, crease 106-109 @ +61..63 px)', () => {
  for (const tier of ['film', 'rough'] as const) {
    it(`${tier} Row 1: under-eye roll has pale top, sagging lower-edge shape tilt, and soft shaded crease (both eyes)`, () => {
      const m = inspectGlbViaPython(tier);
      for (const side of ['L', 'R'] as const) {
        const r = m.roll[side];
        console.log(
          `MEASURED B2936(3) ${tier} roll ${side}: topLum=${r.topLum.toFixed(1)} crLum=${r.crLum.toFixed(1)} shadeDrop=${r.shadeDrop.toFixed(1)} | nyTop=${r.nyTop.toFixed(2)} nyCr=${r.nyCr.toFixed(2)} nyDrop=${r.nyDrop.toFixed(2)} | zRelief=${r.zReliefMm.toFixed(2)}mm`
        );
        // Pale roll top (no dark bruise), soft crease shade drop (8..26 Lum, no hard bruise), and positive roll-to-crease shape drop
        expect(r.topLum, `${tier} ${side} roll top Lum`).toBeGreaterThanOrEqual(130);
        expect(r.shadeDrop, `${tier} ${side} soft crease shadeDrop`).toBeGreaterThanOrEqual(8);
        expect(r.shadeDrop, `${tier} ${side} no hard bruise shadeDrop`).toBeLessThanOrEqual(26);
        expect(r.nyDrop, `${tier} ${side} roll-to-crease normal drop`).toBeGreaterThanOrEqual(0.18);
      }
    });

    it(`${tier} Row 2: outer-corner blots mended (0 dark baked-shadow albedo verts < 122 Lum outside B4274 lash list, no steep normalMap/pocket spikes)`, () => {
      const m = inspectGlbViaPython(tier);
      for (const side of ['L', 'R'] as const) {
        const b = m.blots[side];
        console.log(
          `MEASURED B2936(3) ${tier} outer-corner ${side}: darkAlbVerts=${b.darkAlbVerts} unlisted=${JSON.stringify(b.darkUnlistedVerts)} minAlbLum=${b.minAlbLum.toFixed(1)} harshDownVerts=${b.harshDownVerts} minNrmG=${b.minNrmG}`
        );
        expect(b.darkAlbVerts, `${tier} ${side} dark outer-corner albedo verts`).toBe(0);
        expect(b.minNrmG, `${tier} ${side} outer-corner normalMap min G`).toBeGreaterThanOrEqual(100);
      }
    });

    it(`${tier} Row 3: B4274/B4292 lash-line vertex list count pinned, y in [-2, +4] mm, Lum >= 70, R-G capped, prints outer end in mm`, () => {
      const m = inspectGlbViaPython(tier);
      for (const side of ['L', 'R'] as const) {
        const l = m.lash[side];
        console.log(
          `MEASURED B4292 ${tier} lash-line ${side}: count=${l.count} y=[${l.minYMm.toFixed(2)}, ${l.maxYMm.toFixed(2)}]mm minLum=${l.minLum.toFixed(1)} maxRG=${l.maxRG.toFixed(1)} maxDarkRG=${l.maxDarkRG.toFixed(1)} outerEnd=${l.outerEndMm.toFixed(2)}mm`
        );
        expect(l.count, `${tier} ${side} lash-line vertex count`).toBe(PINNED_LASH_COUNTS[tier][side]);
        expect(l.minYMm, `${tier} ${side} lash-line min y mm`).toBeGreaterThanOrEqual(-2.0);
        expect(l.maxYMm, `${tier} ${side} lash-line max y mm`).toBeLessThanOrEqual(4.0);
        expect(l.minLum, `${tier} ${side} lash-line min Lum`).toBeGreaterThanOrEqual(70.0);
        const rgCap = tier === 'rough' ? 50.0 : 70.0;
        expect(l.maxDarkRG, `${tier} ${side} lash-line darkened max R-G`).toBeLessThanOrEqual(rgCap);
      }
    });

    it(`${tier} Row 4 (B4347): every listed lash-line rest position matches uniquely within 0.01 mm`, () => {
      const m = inspectGlbViaPython(tier);
      for (const side of ['L', 'R'] as const) {
        const mt = m.match[side];
        console.log(
          `MEASURED B4347 ${tier} lash-line rest-match ${side}: matched=${mt.matched}/${mt.listed} missing=${mt.missing} ambiguous=${mt.ambiguous} maxDist=${mt.maxDistMm.toFixed(6)}mm tol=${mt.tolMm.toFixed(2)}mm`
        );
        expect(mt.listed, `${tier} ${side} listed count`).toBe(PINNED_LASH_COUNTS[tier][side]);
        expect(mt.missing, `${tier} ${side} missing rest-place matches`).toBe(0);
        expect(mt.ambiguous, `${tier} ${side} ambiguous rest-place matches`).toBe(0);
        expect(mt.matched, `${tier} ${side} unique matched count`).toBe(mt.listed);
        expect(mt.maxDistMm, `${tier} ${side} max match dist mm`).toBeLessThanOrEqual(mt.tolMm);
      }
    });
  }
});
