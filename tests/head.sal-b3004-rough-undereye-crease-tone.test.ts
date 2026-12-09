import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

interface RoughUnderEyeMetrics {
  rollTopLum: number;
  rollTopSat: number;
  bagFootLum: number;
  bagFootMinLum: number;
  bagFootLumDrop: number;
  bagFootNyMean: number;
  bagFootNyMin: number;
  cheekLum: number;
  cheekSat: number;
  satGap: number;
  lumGap: number;
}

function measureRoughUnderEye(): RoughUnderEyeMetrics {
  const glb = resolve(process.cwd(), 'public/assets/men/sal-head.rough.glb');
  const script = `
import io, json, struct, numpy as np
from PIL import Image

data = open(${JSON.stringify(glb)}, 'rb').read()
jlen = struct.unpack_from('<I', data, 12)[0]
gltf = json.loads(data[20:20+jlen])
blob = data[20+jlen+8:]
mesh = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames'))
prim = mesh['primitives'][0]
def ra(idx):
    acc = gltf['accessors'][idx]; bv = gltf['bufferViews'][acc['bufferView']]
    c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
    dt = {5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
    arr = np.frombuffer(blob, dtype=dt, count=acc['count']*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0))
    return arr.reshape(acc['count'], c) if c > 1 else arr
pos = ra(prim['attributes']['POSITION'])
nrm = ra(prim['attributes']['NORMAL'])
uv  = ra(prim['attributes']['TEXCOORD_0'])
part = ra(prim['attributes']['_PART'])
alb_i = next(i for i, im in enumerate(gltf['images']) if 'albedo' in im.get('name',''))
bv = gltf['bufferViews'][gltf['images'][alb_i]['bufferView']]
alb = np.asarray(Image.open(io.BytesIO(blob[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'), dtype=np.float32)
H, W, _ = alb.shape
u = np.clip((uv[:,0]*W).astype(int), 0, W-1)
v = np.clip((uv[:,1]*H).astype(int), 0, H-1)
rgb = alb[v, u]
lum = 0.299*rgb[:,0] + 0.587*rgb[:,1] + 0.114*rgb[:,2]
sat = (rgb.max(axis=1) - rgb.min(axis=1)) / np.maximum(rgb.max(axis=1), 1.0)

roll_top = (part==0) & (np.abs(pos[:,0])>=0.018) & (np.abs(pos[:,0])<=0.055) & (pos[:,1]>=-0.014) & (pos[:,1]<=-0.006) & (pos[:,2]>0.020)
bag_foot = (part==0) & (np.abs(pos[:,0])>=0.018) & (np.abs(pos[:,0])<=0.055) & (pos[:,1]>=-0.023) & (pos[:,1]<-0.015) & (pos[:,2]>0.018)
cheek    = (part==0) & (np.abs(pos[:,0])>=0.022) & (np.abs(pos[:,0])<=0.055) & (pos[:,1]>=-0.038) & (pos[:,1]<-0.026) & (pos[:,2]>0.018)

rt_lum = float(lum[roll_top].mean()); rt_sat = float(sat[roll_top].mean())
bf_lum = float(lum[bag_foot].mean()); bf_min = float(lum[bag_foot].min())
ch_lum = float(lum[cheek].mean());    ch_sat = float(sat[cheek].mean())
print(json.dumps({
    'rollTopLum': round(rt_lum, 2),
    'rollTopSat': round(rt_sat, 4),
    'bagFootLum': round(bf_lum, 2),
    'bagFootMinLum': round(bf_min, 2),
    'bagFootLumDrop': round(rt_lum - bf_lum, 2),
    'bagFootNyMean': round(float(nrm[bag_foot, 1].mean()), 4),
    'bagFootNyMin': round(float(nrm[bag_foot, 1].min()), 4),
    'cheekLum': round(ch_lum, 2),
    'cheekSat': round(ch_sat, 4),
    'satGap': round(abs(rt_sat - ch_sat), 4),
    'lumGap': round(abs(rt_lum - ch_lum), 2),
}))
`;
  return JSON.parse(execFileSync('python3', ['-c', script], { encoding: 'utf8' }).trim());
}

describe('B3004 (3): Sal rough under-eye soft crease along bag foot and cheek-matched tone', () => {
  it('rough: under-eye band tone matches cheek (satGap <= 0.035, lumGap <= 5.0) and bag foot has a soft crease without dark', () => {
    const m = measureRoughUnderEye();
    console.log(
      `MEASURED B3004(3) rough under-eye: rollTop(Lum=${m.rollTopLum}, sat=${m.rollTopSat}) vs cheek(Lum=${m.cheekLum}, sat=${m.cheekSat}) | satGap=${m.satGap} lumGap=${m.lumGap} | bagFoot(Lum=${m.bagFootLum}, drop=${m.bagFootLumDrop}, minLum=${m.bagFootMinLum}, nyMean=${m.bagFootNyMean}, nyMin=${m.bagFootNyMin})`
    );
    expect(m.satGap, 'under-eye vs cheek saturation gap').toBeLessThanOrEqual(0.035);
    expect(m.lumGap, 'under-eye vs cheek luminance gap').toBeLessThanOrEqual(5.0);
    expect(m.bagFootLumDrop, 'soft crease Lum drop along bag foot').toBeGreaterThanOrEqual(8.0);
    expect(m.bagFootNyMean, 'soft crease downward normal tilt along bag foot').toBeLessThanOrEqual(0.12);
    expect(m.bagFootMinLum, 'no dark bruise along bag foot').toBeGreaterThanOrEqual(115.0);
    expect(m.bagFootNyMin, 'no steep downward normal spike along bag foot').toBeGreaterThanOrEqual(-0.32);
  });
});
