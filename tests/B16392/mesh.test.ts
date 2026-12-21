import { expect, it } from "vitest";
import { Box3, Mesh, Quaternion, Ray, Triangle, Vector3 } from "three";
import { headOf } from "../../src/faces/head";
import { parseGlb } from "../../src/scenes/sal/built/testing";
import box from "../../src/scenes/vince/built/head.json";
import { CLIPPERS_FACE_M, CLIPPERS_HALF_EDGE_M, CLIPPERS_HALF_THICKNESS_M } from "../../src/shop/hears";
import { saved } from "./poses";

const v = (a: number[]) => new Vector3().fromArray(a);
const face = v(CLIPPERS_FACE_M);
const half = new Vector3(CLIPPERS_HALF_EDGE_M, CLIPPERS_HALF_THICKNESS_M, 0);
const steel = new Box3(face.clone().sub(half),face.clone().add(half));
steel.min.z -= .018 * .17 / .103;
// The wrist was kept at one turn. Use the pre-stroke head attitude as a
// reference, then align the measured tooth vector. Roll is NOT recorded:
// oriented box counts are diagnostic; the proof below needs no roll.
const ref = new Quaternion(-.002368487542476879,.7306460955502562,.0011636900817374731,.6827512864501398)
  .invert().multiply(new Quaternion(.11109768322361421,.13293767487135286,-.7219644350285859,.6698897177416583))
  .multiply(new Quaternion(-.0164871,.9727497,-.0730933,.2194163)).normalize();

for (const tier of ["rough","film"] as const) it(tier+": archived metal enters Vince's actual side hair",async()=>{
  const {scene} = await parseGlb("public/assets/men/vince-head."+tier+".glb");
  const head = headOf("Vince",tier,scene);
  head.root.updateMatrixWorld(true);
  const mesh = head.root.getObjectByName("head") as Mesh;
  const m = head.root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  const g=mesh.geometry, pos=g.getAttribute("position"), tags=g.getAttribute("_part");
  const middle = v(box.middleOwn);
  const triangles:{i:number; t:Triangle}[]=[];
  for(let i=0;i<(g.index?.count ?? pos.count);i+=3) {
    const ids = [i,i+1,i+2].map(j=>g.index?.getX(j) ?? j);
    if(!ids.every(j=>Math.round(tags.getX(j))===6 && pos.getX(j)<-.03 && pos.getY(j)>=-.05)) continue;
    const [a,b,c] = ids.map(j=>new Vector3().fromBufferAttribute(pos,j).applyMatrix4(m).sub(middle));
    const t=new Triangle(a,b,c);
    if(t.getArea()>0) triangles.push({i:i/3,t});
  }
  console.log(tier, "triangles",triangles.length, "matrix",m.elements);
  let proven = 0;
  for(const [tick,centre,tip] of saved) {
    const o=v(centre), axis=v(tip).sub(o);
    expect(Math.abs(axis.length()-face.length())).toBeLessThan(1e-6);
    const dir=axis.clone().normalize();
    const ray=new Ray(o,dir);
    // A ball around a point on the segment is inside the metal for ANY
    // rotation about that segment. Use the exact box, not a head radius.
    const balls = [1,3,5,8,12,16,20,24,27].map(mm=>{
      const f=1-mm/85, p=face.clone().multiplyScalar(f);
      const r=Math.min(...p.clone().sub(steel.min).toArray(),...steel.max.clone().sub(p).toArray());
      return {p:o.clone().addScaledVector(axis,f),r};
    });
    const turn=new Quaternion().setFromUnitVectors(face.clone().applyQuaternion(ref).normalize(),dir).multiply(ref).invert();
    const local = (x:Vector3)=>x.clone().sub(o).applyQuaternion(turn);
    const work=new Vector3();
    let boxes=0, front=0, nearest=Infinity, depth=-Infinity, witness:unknown;
    const hits:unknown[]=[];
    const slab=steel.clone(); slab.min.z=slab.max.z;
    for(const {i,t} of triangles) {
      const point=t.closestPointToPoint(v(tip),work);
      const gap=point.distanceTo(v(tip));
      nearest=Math.min(nearest,gap);
      if(gap>.053) continue;
      for(const b of balls) {
        const p=t.closestPointToPoint(b.p,work), d=b.r-p.distanceTo(b.p);
        if(d>depth) {depth=d;witness={i,p:p.toArray(),ball:b};}
      }
      if(ray.intersectTriangle(t.a,t.b,t.c,false,work)) {
        const f=work.distanceTo(o)/axis.length();
        if(steel.containsPoint(face.clone().multiplyScalar(f))) hits.push({i,p:work.toArray(),behindMM:85*(1-f)});
      }
      const transformed=new Triangle(local(t.a),local(t.b),local(t.c));
      if(steel.intersectsTriangle(transformed)) boxes++;
      if(slab.intersectsTriangle(transformed)) front++;
    }
    if(depth>1e-5 || hits.length) proven++;
    console.log("metal",JSON.stringify({tier,tick,nearest,depth,witness,hits,boxes,front}));
  }
  console.log(tier,"proven ticks",proven);
  expect(proven).toBeGreaterThan(0);
},90000);
