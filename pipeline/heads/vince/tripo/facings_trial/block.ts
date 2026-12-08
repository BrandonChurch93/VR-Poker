// TRIAL, not landed (lead's B3298 (3), B3316 (4)): a head's shapes carry places and no facings, so a moved point is shaded
// by its rest facing. For the skin points jawOpen moves by more than REFACE_MOVED_M the facing is made again from the
// triangles with jawOpen whole, and laid between the rest facing and that one by jawOpen's weight, as the places are.
const REFACE_MOVED_M = 0.001;
interface Reface { which: Uint32Array; rest: Float32Array; turn: Float32Array; laid: number; from: number; count: number }
const refaces = new WeakMap<THREE.Mesh, Reface>();
const refaceWord = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("reface");   // the trial's switch: all, step, or none
const refaceMeshes: THREE.Mesh[] = [];
const refaceHeads: { set: string; mesh: THREE.Mesh; at: Record<string, number> }[] = [];                      // every head whose file numbers its parts, whatever the word
const refaceWeights = (): { set: string; points: number; shapes: Record<string, number>; world: number[]; skinned: boolean }[] => refaceHeads.map(({ set, mesh, at }) => {
  const shapes: Record<string, number> = {};
  for (const name in at) { const v = mesh.morphTargetInfluences?.[at[name]!] ?? 0; if (v !== 0) shapes[name] = Math.round(v * 1e5) / 1e5; }
  mesh.updateWorldMatrix(true, false);
  return { set, points: mesh.geometry.getAttribute("position").count, shapes, world: Array.from(mesh.matrixWorld.elements).map((v) => Math.round(v * 1e6) / 1e6), skinned: (mesh as unknown as { isSkinnedMesh?: boolean }).isSkinnedMesh === true };
});
export const refaceTrial = { word: refaceWord, madeMs: 0, points: 0, lays: 0, meshes: [] as { set: string; of: number; carriesPart: boolean; points: number; bytesSentALay: number; madeMs: number }[], weights: refaceWeights, bench: (_n: number): number => 0 };
(globalThis as unknown as { vrPokerReface?: unknown }).vrPokerReface = refaceTrial;
const makeReface = (mesh: THREE.Mesh, at: Record<string, number>, set: "film" | "rough"): void => {
  if (mesh.geometry.getAttribute("_part") ?? mesh.geometry.getAttribute("_PART")) refaceHeads.push({ set, mesh, at });
  if (refaceWord !== "all" && refaceWord !== "step") return;
  const t0 = performance.now();
  const g = mesh.geometry;
  const k = at["jawOpen"];
  const move = k === undefined ? undefined : g.morphAttributes.position?.[k];
  const place = g.getAttribute("position");
  const normal = g.getAttribute("normal");
  const index = g.getIndex();
  if (!move || !normal || !index || !(normal.array instanceof Float32Array) || normal.itemSize !== 3) return;
  const n = place.count;
  const part = g.getAttribute("_part") ?? g.getAttribute("_PART");
  if (!part) return;                                                                         // a head whose file numbers no parts is left as it is: the trial is of the files that do
  const rel = g.morphTargetsRelative;
  // Points at one place share one facing (a seam of the picture does not split the shade).
  const group = new Uint32Array(n);
  const seen = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const key = `${Math.round(place.getX(i) * 1e6)},${Math.round(place.getY(i) * 1e6)},${Math.round(place.getZ(i) * 1e6)}`;
    const first = seen.get(key);
    if (first === undefined) { seen.set(key, i); group[i] = i; } else group[i] = first;
  }
  const a = new Float64Array(3 * n), b = new Float64Array(3 * n), restAt = new Float64Array(3 * n), openAt = new Float64Array(3 * n);
  for (let i = 0; i < n; i++) {
    const x = place.getX(i), y = place.getY(i), z = place.getZ(i);
    restAt[3 * i] = x; restAt[3 * i + 1] = y; restAt[3 * i + 2] = z;
    openAt[3 * i] = rel ? x + move.getX(i) : move.getX(i); openAt[3 * i + 1] = rel ? y + move.getY(i) : move.getY(i); openAt[3 * i + 2] = rel ? z + move.getZ(i) : move.getZ(i);
  }
  const add = (at3: Float64Array, into: Float64Array, p: number, q: number, r: number): void => {
    const ux = at3[3 * q]! - at3[3 * p]!, uy = at3[3 * q + 1]! - at3[3 * p + 1]!, uz = at3[3 * q + 2]! - at3[3 * p + 2]!;
    const vx = at3[3 * r]! - at3[3 * p]!, vy = at3[3 * r + 1]! - at3[3 * p + 1]!, vz = at3[3 * r + 2]! - at3[3 * p + 2]!;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;          // the triangle's facing times twice its area
    for (const c of [p, q, r]) { const gi = 3 * group[c]!; into[gi] += nx; into[gi + 1] += ny; into[gi + 2] += nz; }
  };
  for (let t = 0; t < index.count; t += 3) {
    const p = index.getX(t), q = index.getX(t + 1), r = index.getX(t + 2);
    add(restAt, a, p, q, r); add(openAt, b, p, q, r);
  }
  const only = refaceWord === "step" ? new Set<number>((REFACE_STEP as Record<string, number[]>)[set] ?? []) : null;
  const which: number[] = [];
  for (let i = 0; i < n; i++) {
    if (part && Math.round(part.getX(i)) !== 0) continue;                                    // the head's skin alone
    const dx = openAt[3 * i]! - restAt[3 * i]!, dy = openAt[3 * i + 1]! - restAt[3 * i + 1]!, dz = openAt[3 * i + 2]! - restAt[3 * i + 2]!;
    if (Math.hypot(dx, dy, dz) <= REFACE_MOVED_M || (only && !only.has(i))) continue;
    which.push(i);
  }
  if (which.length === 0) return;
  const rest = new Float32Array(3 * which.length), turn = new Float32Array(3 * which.length), arr = normal.array as Float32Array;
  for (let w = 0; w < which.length; w++) {
    const i = which[w]!, gi = 3 * group[i]!;
    const la = Math.hypot(a[gi]!, a[gi + 1]!, a[gi + 2]!) || 1, lb = Math.hypot(b[gi]!, b[gi + 1]!, b[gi + 2]!) || 1;
    for (let c = 0; c < 3; c++) { rest[3 * w + c] = arr[3 * i + c]!; turn[3 * w + c] = b[gi + c]! / lb - a[gi + c]! / la; }   // the file's own rest facing, turned by what the triangles turn
  }
  refaces.set(mesh, { which: Uint32Array.from(which), rest, turn, laid: 0, from: which[0]!, count: which[which.length - 1]! - which[0]! + 1 });
  const made = performance.now() - t0;
  refaceTrial.madeMs += made; refaceTrial.points += which.length; refaceMeshes.push(mesh);
  refaceTrial.meshes.push({ set, of: n, carriesPart: !!part, points: which.length, bytesSentALay: 12 * (which[which.length - 1]! - which[0]! + 1), madeMs: made });
  refaceTrial.bench = (times: number): number => {                                           // one lay of every head on the page, the sending to the card not in it
    const was = refaceMeshes.map((m) => refaces.get(m)!.laid);
    const t = performance.now();
    for (let i = 0; i < times; i++) for (const m of refaceMeshes) layReface(m, (i % 100) / 100 + 0.001);
    const ms = (performance.now() - t) / times;
    refaceMeshes.forEach((m, j) => layReface(m, was[j]!));
    return ms;
  };
};
const layReface = (mesh: THREE.Mesh, weight: number): void => {
  const f = refaces.get(mesh);
  if (!f || weight === f.laid) return;
  const normal = mesh.geometry.getAttribute("normal") as THREE.BufferAttribute;
  if (!normal || !(normal.array instanceof Float32Array)) return;
  f.laid = weight; refaceTrial.lays++;
  const arr = normal.array, { which, rest, turn } = f;
  for (let w = 0; w < which.length; w++) {
    const x = rest[3 * w]! + weight * turn[3 * w]!, y = rest[3 * w + 1]! + weight * turn[3 * w + 1]!, z = rest[3 * w + 2]! + weight * turn[3 * w + 2]!;
    const l = 1 / (Math.sqrt(x * x + y * y + z * z) || 1), i = 3 * which[w]!;
    arr[i] = x * l; arr[i + 1] = y * l; arr[i + 2] = z * l;
  }
  normal.clearUpdateRanges(); normal.addUpdateRange(3 * f.from, 3 * f.count); normal.needsUpdate = true;
};

