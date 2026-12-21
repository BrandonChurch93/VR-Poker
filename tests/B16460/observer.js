(() => {
  "use strict";
  const now = () => performance.now(), trace = {voices:[], frames:[], held:[], events:[], lines:{},
    plates:[], flags:[], clicks:[], state:[], poses:[], errors:[]};
  let ctx, faces={}, captions=[], cursor=0, first, gl, armed=false, end=false, latest;
  const nodes=new WeakMap(), plates=new Map(), poses=new Map();
  const audio=()=>ctx?.currentTime ?? null;
  const state=()=>[now(), audio(), ctx?.state];
  const note=(...x)=>trace.flags.push([now(),...x]);
  for(const ev of ["click","keydown","visibilitychange","webglcontextlost"]) {
    document.addEventListener(ev,e=>{
      if(ev==="click" && e.target.closest?.("#sit")) {
        trace.clicks.push([now(),e.isTrusted]); armed=true; faces={};captions=[];
      } else note(ev);
    },true);
  }
  function add(table, map, obj) {
    const key=JSON.stringify(obj);
    if(!map.has(key)) {map.set(key, table.length);table.push(obj)}
    return map.get(key);
  }
  function hardware() {
    gl=document.querySelector("#view").getContext("webgl2");
    const d=gl.getExtension("WEBGL_debug_renderer_info");
    const name=d&&gl.getParameter(d.UNMASKED_RENDERER_WEBGL);
    if(!/ANGLE.*NVIDIA.*T4/i.test(name)||/software|llvmpipe|swiftshader/i.test(name)||gl.isContextLost()) throw Error("renderer");
    return name;
  }
  function probe(w) {
    const a=now(), width=gl.drawingBufferWidth, height=gl.drawingBufferHeight;
    const stats=vrPoker.stats(), built=vrPoker.drawn(), n=192, data=new Uint8Array(n*n*4);
    if(gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)!==null) throw Error("framebuffer");
    gl.readPixels((width-n)>>1,(height-n)>>1,n,n,gl.RGBA,gl.UNSIGNED_BYTE,data);
    const read=now(); let s=0,ss=0;
    for(let i=0;i<data.length;i+=4) {
      const y=(data[i]+data[i+1]*2+data[i+2])/4;
      s+=y;ss+=y*y;
    }
    const sd=Math.sqrt(ss/(n*n)-(s/(n*n))**2);
    first=trace.probe={a,read,at:now(),tick:w.tick,width,height,sd,calls:stats.calls,
      triangles:stats.triangles,built,renderer:hardware(),seed:w.seed,mode:w.mode};
    if(!(sd>2 && stats.calls>10 && stats.triangles>1000 && built?.built.length===3 &&
      w.mode==="live" && !w.hands.autoplay && !document.hidden && w.ui.captionsOn)) throw Error("seat gate");
    trace.start=now(); trace.startTick=w.tick;
  }
  const o=globalThis.__B16460={
    hardware,trace,
    // No calls to start, stop, decode, resume, or game commands.
    before(source,row,when,offset,tick) {
      if(!armed||end)return;
      if(!ctx) {
        ctx=source.context;trace.state.push(state());
        ctx.addEventListener("statechange",()=>trace.state.push(state()));
        trace.audio={sampleRate:ctx.sampleRate,base:ctx.baseLatency,out:ctx.outputLatency};
      }
      if(row.kind!=="line")return;
      if(ctx!==source.context||!(source instanceof AudioBufferSourceNode)) note("context");
      const b=source.buffer;
      const r={id:row.id,tick:row.tick,source:row.source,invokedTick:tick,when,offset,
        length:b.length,sr:b.sampleRate,duration:b.duration,rate:source.playbackRate.value,
        detune:source.detune.value,loop:source.loop,stops:[],pre:state()};
      nodes.set(source,r);trace.voices.push(r);
    },
    after(source) {
      const r=nodes.get(source);
      if(!r)return;
      r.post=state();
      source.addEventListener("ended",()=>{r.ended=state()},{once:true});
    },
    stop(source,when) {
      const r=nodes.get(source); if(r&&!end) r.stops.push([when,...state()]);
    },
    face(head,f) {
      if(!armed||end)return;
      const {id,frame,state,closed,silent}=f.line;
      const skin=head.skins.find(k=>k.at.jawOpen!==undefined);
      const jaw=skin?.mesh.morphTargetInfluences[skin.at.jawOpen];
      faces[head.man]=[id,state,frame,closed,silent,jaw,now(),audio()];
    },
    cap(c) {
      if(!armed)return;
      captions.push(add(trace.plates,plates,[c.lineId,c.speaker,c.fromTick,c.toTick,c.text]));
    },
    held(w) {
      if(armed&&!end)trace.held.push([now(),w.tick,audio()]);
    },
    draw(w,stamp) {
      if(!armed||!w)return;
      const p=now(), clock=audio();
      const seated=document.body.dataset.page==="seated" && w.ui.screen==="seated";
      latest={at:p,tick:w.tick,caps:captions.slice(),audio:clock};
      if(!first && seated) {
        try { probe(w); } catch(e) {trace.errors.push(e.message);end=true}
      } else if(first && !end) {
        if(!seated||w.hands.autoplay||document.hidden||!w.ui.captionsOn||w.mode!=="live") note("seat");
        for(const r of w.talk.speaking) {
          const key=r.lineId+"@"+r.startTick;
          if(!(key in trace.lines)) trace.lines[key]={...r};
        }
        const log=w.sound.events;
        for(;cursor<log.length;cursor++) {
          const r=log[cursor];
          if(r.kind==="line")trace.events.push([r.id,r.action,r.tick,r.key,r.offsetTicks,r.rate,!!r.silent]);
        }
        const row=[w.tick,stamp,p,clock,ctx?.state,captions,w.ui.captions.length];
        for(const m of ["Sal","Vince","Donnie"]) {
          const f=faces[m];
          row.push(f?[add(trace.poses,poses,f.slice(0,6)),f[6],f[7]]:null);
        }
        row.push(now());
        trace.frames.push(row);
        if(p-trace.start>=25000) {
          end=true;trace.end=p;trace.endTick=w.tick;trace.lost=vrPoker.contextHold.state().lost;
        }
      }
      faces={};captions=[];
    },
    latest:()=>latest,
    done:()=>end
  };
})();
