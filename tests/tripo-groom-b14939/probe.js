import * as T from "three";

// Observation only: count the meshes submitted by the page itself, not a GLB reloaded for this test.
export async function compare(states, expected) {
  const api = window.vrPoker;
  await api.ready;
  const w = api.state();
  const meshes = new Map();
  const original = T.Mesh.prototype.onAfterRender;
  T.Mesh.prototype.onAfterRender = function (...args) {
    if (this.name === "head" || this.name === "hair") {
      for (let p = this; p; p = p.parent) {
        if (/donnie/i.test(p.name)) meshes.set(this.name, this);
      }
    }
    return original.apply(this, args);
  };
  api.still("eyes");
  const head = meshes.get("head");
  if (!head || head.geometry.attributes.position.count !== expected) throw Error("Missing submitted Tripo head: " + [...meshes.keys()]);
  const point = (x,y,z) => head.localToWorld(new T.Vector3(x,y,z)).toArray();
  const views = {
    face: [point(0,-.064,.50), point(0,-.064,.07), 32],
    back: [point(.18,-.024,-.445), point(0,-.060,-.06), 40],
    seat: [[0,1.25,.898], point(0,-.04,0), 18]
  };
  const attr = (mesh, key) => {
    const a = mesh.geometry.attributes[key];
    return a && Array.from({length:a.count}, (_, i) => [a.getX(i),a.getY(i),a.getZ(i)]);
  };
  const rest = new Map([...meshes].map(([name,m]) => [name,[attr(m,"position"),attr(m,"color")]]));
  const geometry = () => Object.fromEntries([...meshes].map(([name,m]) => {
    const [p,c] = rest.get(name);
    const pos = attr(m,"position"), color = attr(m,"color");
    const counts = {points:p.length, leftMoved:0,rightMoved:0,leftTint:0,rightTint:0,leftRaw:0,rightRaw:0,maxMm:0};
    p.forEach(([x,y,z],i) => {
      const side = x>0 ? "left" : "right";
      const d = 1000*Math.hypot(pos[i][0]-x,pos[i][1]-y,pos[i][2]-z);
      if (d) counts[side+"Moved"]++;
      // keep() copies normalized unsigned short RGB through Float32Array before any tint.
      // Compare exactly at that precision; also retain raw JS differences, including conversion.
      if (c && c[i].some((v,j)=>v!==color[i][j])) counts[side+"Raw"]++;
      if (c && c[i].some((v,j)=>Math.fround(v)!==Math.fround(color[i][j]))) counts[side+"Tint"]++;
      counts.maxMm = Math.max(counts.maxMm,d);
    });
    return [name,counts];
  }));
  const photos = {}, report = {};
  for (const [view,cam] of Object.entries(views)) {
    api.setCamera(...cam);
    const frames = {};
    report[view] = {cam};
    for (const [key,flags] of Object.entries(states)) {
      Object.assign(w.shop.hair, flags);
      meshes.clear();
      const png = api.still("eyes");
      if (meshes.get("head")!==head) throw Error(view+": head not submitted");
      photos[view+"-"+key] = png.split(",")[1];
      const image = new Image();
      image.src = png;
      await image.decode();
      const {width,height} = image;
      const canvas = Object.assign(document.createElement("canvas"),{width,height});
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image,0,0);
      const pixels = ctx.getImageData(0,0,width,height).data;
      frames[key]=pixels;
      const delta = (base) => {
        const result = {any:0,over8:0,screenLeft:0,screenRight:0,box:[width,height,-1,-1]};
        for (let i=0;i<pixels.length;i+=4) {
          const amount = Math.max(...[0,1,2].map(j=>Math.abs(base[i+j]-pixels[i+j])));
          if (amount) result.any++;
          if (amount<=8) continue;
          result.over8++;
          const x = i/4%width, y = Math.floor(i/4/width);
          result[x<width/2?"screenLeft":"screenRight"]++;
          const [l,t,r,b] = result.box;
          result.box=[Math.min(l,x),Math.min(t,y),Math.max(r,x),Math.max(b,y)];
        }
        if (!result.over8) result.box=null;
        return result;
      };
      report[view][key] = {tick:w.tick,pose:[...head.matrixWorld.elements,...head.morphTargetInfluences],
        geometry:geometry(),fromVirgin:delta(frames.virgin),fromLip:frames.lip && delta(frames.lip)};
    }
  }
  delete T.Mesh.prototype.onAfterRender;
  return {photos,report};
}
