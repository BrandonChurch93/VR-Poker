p='/tmp/wt2/src/scenes/table/letgo.ts'
s=open(p).read()
a='''export const freeGridPlaceNear = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM = Infinity, may?: (x: number, z: number) => boolean): Flat | null => {'''
b='''export const freeGridPlaceNear = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM = Infinity, may?: (x: number, z: number) => boolean): Flat | null => {
  const G = ((globalThis as any).__fg ??= { calls: 0, walk: 0, ends: 0 });
  G.calls++;
  const T0 = performance.now();
  const got = fgInner(list, t, q, near, mostM, may);
  G.walk += performance.now() - T0;
  G.ends = ((G.ends ?? 0) * 31 + (got ? Math.round(got[0] * 1000) * 7 + Math.round(got[1] * 1000) + 1 : 0)) | 0;
  return got;
};
const fgInner = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM: number, may?: (x: number, z: number) => boolean): Flat | null => {'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
