import {createStage} from "../../src/capture/api";
import {worldAt} from "../../src/capture/worldtake";
import {eyesFovDegrees} from "../../src/capture/views";
import {config} from "../../src/core/config";
import {PerspectiveCamera,Vector3} from "three";
import {headDrawnAt as Donnie} from "../../src/scenes/donnie/built/headdrawn";
import {headDrawnAt as Vince} from "../../src/scenes/vince/built/headdrawn";
import {headDrawnAt as Sal} from "../../src/scenes/sal/built/headdrawn";

window.openR=async take=>{
  const api=createStage({canvas:document.querySelector("canvas"),mode:"capture",tier:"rough",
    seed:1987,preset:"hand.whole",width:1280,height:720,view:"eyes",captions:true,diagnostic:"none"});
  await api.ready;
  await api.loadTake(take);
  const lens=new PerspectiveCamera(eyesFovDegrees(config,16/9),16/9,0.01,100);
  window.frameR=f=>{
    const png=api.still("eyes",f);
    const {mouths,plates,plateBoxes,captions}=api.info();
    const w=worldAt(take,f*2),{p,q}=w.hands.head;
    lens.position.fromArray(p);
    lens.quaternion.fromArray(q);
    lens.updateMatrixWorld(true);
    const lines=w.ui.captions.map(({lineId,speaker,text})=>({lineId,speaker,text}));
    const lips={};
    for(const [man,head] of Object.entries({Vince,Donnie,Sal})){
      const v=new Vector3(...head(w,w.tick,config).mouth).project(lens);
      lips[man]=[Math.round(640*(1+v.x)),Math.round(360*(1-v.y)),v.z<1&&v.z>0];
    }
    return {png,f,tick:w.tick,mouths,lips,plates,plateBoxes,captions,lines};
  };
  const {men,format,hashes,take:record,sceneTier,captionFps,captureFps}=api.info();
  return {men,format,hashes,record,sceneTier,captionFps,captureFps};
};
