# front ortho band of the eyes, lit by one lamp, with the facings worked out anew from the posed points (as Blender does)
import sys, json, struct, io, numpy as np; sys.path.insert(0,'/tmp/vh'); sys.path.insert(0,'/tmp/vh/eye'); import tgt, lab
from PIL import Image
glb, out = sys.argv[1:3]; shapes = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
j, names, prims = tgt.head(glb); p = prims[0]
b = open(glb,'rb').read(); jl = struct.unpack('<I', b[12:16])[0]; bin_ = b[20+jl+8:]
def img(i):
    im = j['images'][j['textures'][i]['source']]; bv = j['bufferViews'][im['bufferView']]
    return np.asarray(Image.open(io.BytesIO(bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'))
col = img(j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'])
P0 = p['POSITION'].astype(np.float64); P = lab.posed(p, shapes); P = P + (float(sys.argv[5]) * np.load(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] != '-' else 0); tri = p['idx'].astype(np.int64).reshape(-1,3); part = p['_PART'].reshape(-1); uv = p['TEXCOORD_0'].astype(np.float64)
_, winv = np.unique(np.round(P0, 6), axis=0, return_inverse=True); winv = winv.reshape(-1); nW = winv.max()+1
fn = np.cross(P[tri[:,1]]-P[tri[:,0]], P[tri[:,2]]-P[tri[:,0]]); nk = np.zeros((nW,3))
for c in range(3): np.add.at(nk, winv[tri[:,c]], fn)
N = (nk/np.maximum(np.linalg.norm(nk,axis=1),1e-20)[:,None])[winv]
t = tri[np.isin(part[tri], (0,6,7)).all(1)]
mpp = 0.00015; x0, x1, y0, y1 = [float(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 else (-0.125, 0.125, -0.045, 0.045)
W, H = int((x1-x0)/mpp), int((y1-y0)/mpp)
zb = np.full((H, W), -np.inf); UVb = np.zeros((H, W, 2)); Nb = np.zeros((H, W, 3))
a, bb, c = P[t[:,0]], P[t[:,1]], P[t[:,2]]
keep = (np.maximum.reduce([a[:,0],bb[:,0],c[:,0]]) > x0) & (np.minimum.reduce([a[:,0],bb[:,0],c[:,0]]) < x1) & (np.maximum.reduce([a[:,1],bb[:,1],c[:,1]]) > y0) & (np.minimum.reduce([a[:,1],bb[:,1],c[:,1]]) < y1) & (np.maximum.reduce([a[:,2],bb[:,2],c[:,2]]) > -0.06)
for ti in np.where(keep)[0]:
    q = P[t[ti]]; px = (q[:,0]-x0)/mpp; py = (y1-q[:,1])/mpp
    i0, i1 = max(int(px.min()),0), min(int(px.max())+1, W-1); j0, j1 = max(int(py.min()),0), min(int(py.max())+1, H-1)
    if i1 < i0 or j1 < j0: continue
    gx, gy = np.meshgrid(np.arange(i0,i1+1)+0.5, np.arange(j0,j1+1)+0.5)
    d = (py[1]-py[2])*(px[0]-px[2]) + (px[2]-px[1])*(py[0]-py[2])
    if abs(d) < 1e-12: continue
    w0 = ((py[1]-py[2])*(gx-px[2]) + (px[2]-px[1])*(gy-py[2]))/d; w1 = ((py[2]-py[0])*(gx-px[2]) + (px[0]-px[2])*(gy-py[2]))/d; w2 = 1-w0-w1
    ins = (w0>=0)&(w1>=0)&(w2>=0); z = w0*q[0,2]+w1*q[1,2]+w2*q[2,2]
    sub = zb[j0:j1+1, i0:i1+1]; upd = ins & (z > sub)
    if not upd.any(): continue
    sub[upd] = z[upd]
    u = uv[t[ti]]; UVb[j0:j1+1, i0:i1+1][upd] = (w0[:,:,None]*u[0] + w1[:,:,None]*u[1] + w2[:,:,None]*u[2])[upd]
    n = N[t[ti]]; Nb[j0:j1+1, i0:i1+1][upd] = (w0[:,:,None]*n[0] + w1[:,:,None]*n[1] + w2[:,:,None]*n[2])[upd]
h, w = col.shape[:2]; o = col[np.clip((UVb[:,:,1]*h).astype(int),0,h-1), np.clip((UVb[:,:,0]*w).astype(int),0,w-1)].astype(float)
l = np.array([float(v) for v in sys.argv[7].split(',')]) if len(sys.argv) > 7 else np.array([-0.45, 0.55, 0.7]); l /= np.linalg.norm(l); Nb /= np.maximum(np.linalg.norm(Nb, axis=2), 1e-9)[:,:,None]
sh = 0.25 + 0.85*np.clip(Nb @ l, 0, 1); o = np.clip(o*sh[:,:,None], 0, 255); o[~np.isfinite(zb)] = 40
# the eye openings (hidden skin behind the ball) greyed: where z is behind the ball's front
Image.fromarray(o.astype(np.uint8)).save(out); print(out, W, H)
