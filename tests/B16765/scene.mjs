import * as THREE from "three";
import { clockNumbers, config, look } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { Sampler } from "../../src/core/sampler";
import { buildGameScene } from "../../src/capture/gamescene";
import { system as vince } from "../../src/scenes/vince";
import { system as room } from "../../src/scenes/room";
import { system as table } from "../../src/scenes/table";
import { shopSystem } from "../../src/shop/system";
import { gradeNumbers } from "../../src/world/look";

globalThis.openScene = async () => {
  const width=1152,height=864,canvas=document.createElement("canvas");
  const renderer=new THREE.WebGLRenderer({canvas,alpha:false,preserveDrawingBuffer:true});
  renderer.setSize(width,height,false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  const sampler=new Sampler(renderer);
  sampler.setSize(width,height);
  const ctx={clock:clockNumbers(),config,random:createRandom(1060)};
  const g=await buildGameScene([table,vince,room,shopSystem()],ctx,"rough");
  const {scene,camera}=g;
  globalThis.drawOne=async name=>{
    const w=await (await fetch(name+".json")).json();
    g.aim(g.views["vince.close"],w,width/height);
    g.draw(w,{tick:w.tick,frame:w.tick,shutter:0,next:null,seed:w.seed,tier:"rough",diagnostic:"none",captions:false});
    sampler.render({scene,camera,samples:1,msaaSamples:config.tiers.rough.samples,grade:gradeNumbers(),lens:look.lens});
    const read=bone=>{
      const point=scene.getObjectByName(bone)?.getWorldPosition(new THREE.Vector3());
      if(!point)return null;
      const p=point.clone().project(camera);
      return {xyz:point.toArray(),px:[(p.x+1)*width/2,(1-p.y)*height/2]};
    };
    return {name,T:w.tick,wrist:read("hand_R"),tip:read("index_3_R"),standIns:g.standIns(),png:canvas.toDataURL()};
  };
};
