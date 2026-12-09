# SCRATCH edge.py (B5415 (2)): a READ. From lipread3's print: the upper lip's lower edge px (the skin px just over the first px of the mouth's parts in each column) with its place in the head mesh's own frame (mm).
# Left against right at the same distance from the mesh's own middle (x = 0): the edge's own y and z in the mesh, and what the eye's angle makes of them in the picture.
import json, sys, numpy as np
name = sys.argv[1]
d = [json.loads(l) for l in open('/tmp/s100/lipread3.tree.jsonl')]; d = [q for q in d if q['name'] == name][0]
U = np.array(d['upper']); eye = np.array(d['eyeInHeadMm'])
print(name, '|', d['more'], '| eye in the mesh frame', eye.tolist())
m0 = U[np.argmin(np.abs(U[:, 2]))]; print(f"the mesh's middle (x = 0) stands on the edge at picture x {m0[0]:.0f}, y {m0[1]:.0f}; edge columns {len(U)}, picture x {U[:,0].min():.0f} to {U[:,0].max():.0f}, mesh x {U[:,2].min():.1f} to {U[:,2].max():.1f} mm")
mouth = np.array([0, U[:, 3].mean(), U[:, 4].max()]); v = eye - mouth; el = np.degrees(np.arctan2(v[1], v[2])); tu = np.degrees(np.arctan2(v[0], v[2]))
print(f"the eye from the lip's middle, in the mesh frame: {el:.2f} degrees above the mesh's forward line, {tu:.2f} degrees toward +x (the picture's right); distance {np.linalg.norm(v):.0f} mm; px a mm at the lip {np.hypot(*(U[-1,:2]-U[0,:2]))/np.linalg.norm(U[-1,2:]-U[0,2:]):.2f}")
print("band of |x| mm in the mesh: LEFT picture y, mesh y, z | RIGHT picture y, mesh y, z | right less left: picture px (over 0 = lower), mesh y mm (over 0 = higher), mesh z mm (over 0 = further front) | px that the z step makes at the eye's height (z step x sin(elevation) x px a mm)")
ppm = np.hypot(*(U[-1,:2]-U[0,:2]))/np.linalg.norm(U[-1,2:]-U[0,2:])
for a in range(0, 52, 4):
    l = U[(U[:, 2] <= -a) & (U[:, 2] > -a - 4)]; r = U[(U[:, 2] >= a) & (U[:, 2] < a + 4)]
    if len(l) and len(r):
        L = l.mean(axis=0); R = r.mean(axis=0)
        print(f"  {a:2d} to {a+4:2d}: {L[1]:6.1f}, {L[3]:7.2f}, {L[4]:5.1f} | {R[1]:6.1f}, {R[3]:7.2f}, {R[4]:5.1f} | {R[1]-L[1]:+.1f} px, {R[3]-L[3]:+.2f}, {R[4]-L[4]:+.2f} | {(R[4]-L[4])*np.sin(np.radians(el))*ppm:+.2f} px by z, {-(R[3]-L[3])*np.cos(np.radians(el))*ppm:+.2f} px by y")
