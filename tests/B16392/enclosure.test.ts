import { expect, it } from "vitest";
import { Box3, Mesh, Quaternion, Triangle, Vector3 } from "three";
import { headOf } from "../../src/faces/head";
import { parseGlb } from "../../src/scenes/sal/built/testing";
import table from "../../src/scenes/vince/built/head.json";
import { CLIPPERS_FACE_M, CLIPPERS_HALF_EDGE_M, CLIPPERS_HALF_THICKNESS_M } from "../../src/shop/hears";
import { passes } from "./archive";

// Bounds in tool coordinates relative to the front face midpoint. Every
// possible pose takes the unit vector from the tool centre to that point
// to the observed direction. Its only remaining freedom is roll about it.
const face = new Vector3(...CLIPPERS_FACE_M);
const axis = face.clone().normalize();
const x = CLIPPERS_HALF_EDGE_M, y = CLIPPERS_HALF_THICKNESS_M, depth = .018*.17/.103;
const box = new Box3(new Vector3(-x,-y,-depth),new Vector3(x,y,0));
const corners = Array.from({length:8},(_,i)=>new Vector3(i&1?x:-x,i&2?y:-y,i&4?-depth:0));
const radius = Math.max(...corners.map(c=>c.length()));
const rollRadius = Math.max(...corners.map(c=>c.clone().cross(axis).length()));
const front = Math.max(...corners.map(c=>c.dot(axis)));
const eps = .000001; // enlarge by one micrometre beyond the chord bound
type Surface = {t:Triangle; id:string; mixed:boolean};

// One rotation interval. The box at its midpoint, expanded on every
// side by the maximum chord travel, contains the union over this interval.
// Conversely a point in the shrunken box stays inside throughout.
function interval(parts:Surface[], origin:Vector3, inv:Quaternion, angle:number, width:number, level=0):
    { miss:boolean; certain:boolean; witness?:string; unresolved?:string } {
  const turn = new Quaternion().setFromAxisAngle(axis,-angle).multiply(inv);
  const pad = 2*rollRadius*Math.sin(width/4)+eps;
  const outer=box.clone().expandByScalar(pad), inner=box.clone().expandByScalar(-pad);
  const unresolved:Surface[]=[];
  const u=new Triangle();
  let witness:string|undefined;
  for(const s of parts) {
    u.a.copy(s.t.a).sub(origin).applyQuaternion(turn);
    u.b.copy(s.t.b).sub(origin).applyQuaternion(turn);
    u.c.copy(s.t.c).sub(origin).applyQuaternion(turn);
    if(!outer.intersectsTriangle(u)) continue;
    unresolved.push(s);
    if(!s.mixed && box.intersectsTriangle(u)) witness=s.id;
    if(!s.mixed && inner.intersectsTriangle(u)) return {miss:false,certain:true,witness:s.id};
  }
  if(!unresolved.length) return {miss:true,certain:false};
  if(level===4) return {miss:false,certain:false,witness,unresolved:unresolved[0].id};
  const a=interval(unresolved,origin,inv,angle-width/4,width/2,level+1);
  const b=interval(unresolved,origin,inv,angle+width/4,width/2,level+1);
  return {miss:a.miss && b.miss,certain:a.certain && b.certain,
    witness:witness??a.witness??b.witness,unresolved:a.unresolved??b.unresolved};
}

for(const tier of ["rough","film"] as const) it(tier+": bound every archived pose for every possible roll",async()=>{
  const {scene}=await parseGlb("public/assets/men/vince-head."+tier+".glb");
  const head=headOf("Vince",tier,scene);
  head.root.updateMatrixWorld(true);
  const parts:Surface[]=[];
  const middle=new Vector3().fromArray(table.middleOwn);
  let maxMorph=0;
  head.root.traverse(o=>{
    const mesh=o as Mesh;
    if(!mesh.isMesh) return;
    const g=mesh.geometry, pos=g.getAttribute("position"), tags=g.getAttribute("_part");
    if(!tags && mesh.name!=="hair") return;
    const m=head.root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    const included=(id:number)=>mesh.name==="hair" || Math.round(tags.getX(id))===6;
    const before=parts.length;
    for(let i=0;i<(g.index?.count??pos.count);i+=3) {
      const ids=[i,i+1,i+2].map(j=>g.index?.getX(j)??j);
      if(!ids.some(included)) continue;
      const [a,b,c]=ids.map(j=>new Vector3().fromBufferAttribute(pos,j).applyMatrix4(m).sub(middle));
      parts.push({t:new Triangle(a,b,c),id:mesh.name+":"+i/3,mixed:!ids.every(included)});
      for(const attr of g.morphAttributes.position??[]) for(const j of ids) {
        const delta=new Vector3().fromBufferAttribute(attr,j);
        if(!g.morphTargetsRelative) delta.sub(new Vector3().fromBufferAttribute(pos,j));
        maxMorph=Math.max(maxMorph,delta.length());
      }
    }
    console.log("tagged",JSON.stringify({tier,mesh:mesh.name,triangles:parts.length-before,
      matrix:m.elements,morphs:g.morphAttributes.position?.length??0,skinned:!!(mesh as Mesh & {isSkinnedMesh?:boolean}).isSkinnedMesh}));
  });
  expect(parts.length).toBeGreaterThan(0);
  console.log("bounds",JSON.stringify({tier,all:parts.length,mixed:parts.filter(s=>s.mixed).length,
    maxMorph,front,radius,rollRadius,eps}));
  for(const [grip,rows] of Object.entries(passes)) {
    const missed:number[]=[], uncertain:number[]=[], guaranteed:number[]=[], possible:number[]=[];
    let minTip=Infinity, minTick=-1, minPlane=Infinity;
    for(const [tick,c,f] of rows) {
      const tip=new Vector3(...f), d=tip.clone().sub(new Vector3(...c));
      expect(Math.abs(d.length()-face.length())).toBeLessThan(eps);
      d.normalize();
      const inv=new Quaternion().setFromUnitVectors(d,axis);
      const close:Surface[]=[];
      let gap=Infinity, plane=Infinity, nearest="";
      const work=new Vector3();
      for(const s of parts) {
        const t=s.t;
        const dist=t.closestPointToPoint(tip,work).distanceTo(tip);
        if(dist<gap) {gap=dist;nearest=s.id;}
        // Exact sphere and axial supports of the rotating metal relative
        // to the midpoint. Retain every triangle not separated by either.
        const beyond=Math.min(t.a.dot(d),t.b.dot(d),t.c.dot(d))-tip.dot(d)-front;
        plane=Math.min(plane,Math.max(dist-radius,beyond));
        if(dist>radius+eps || beyond>eps) continue;
        close.push(s);
      }
      if(gap<minTip) {minTip=gap;minTick=tick;}
      minPlane=Math.min(minPlane,plane);
      const width=Math.PI/180;
      let excluded=0, definite=0, witness:string|undefined, edge:string|undefined;
      for(let i=0;i<360;i++) {
        if(!close.length) {excluded=360;break;}
        const r=interval(close,tip,inv,(i+.5)*width,width);
        if(r.miss) excluded++;
        if(r.certain) definite++;
        if(r.witness && !witness) witness=i+":"+r.witness;
        if(r.unresolved && !edge) edge=i+":"+r.unresolved;
      }
      if(witness) possible.push(tick);
      if(excluded===360) missed.push(tick);
      else if(definite===360) guaranteed.push(tick);
      else uncertain.push(tick);
      console.log("pose",JSON.stringify({tier,grip,tick,gap,nearest,plane,candidates:close.length,
        excluded,definite,witness,edge}));
    }
    console.log("summary",JSON.stringify({tier,grip,minTip,minTick,minPlane,missed,uncertain,guaranteed,possible}));
    expect(rows.map(r=>r[0])).toEqual(Array.from({length:53},(_,i)=>1149+i));
    expect(missed.length+uncertain.length+guaranteed.length).toBe(rows.length);
  }
},180000);
