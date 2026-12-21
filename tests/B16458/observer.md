# B16458 · Observer source

These are the local measurement scripts as run, not game or Vitest files. They rely on the stock local player in out/work/play/site. Stash the earlier ignored build before building the next clean pin. For each pin the loopback server runs on the same machine as the browser. It serves one parent frame at /case, calls the observer in the same origin, and writes to a fresh out/work/resolve-before or out/work/resolve-after. The only difference in observer setup is the server's before or after argument and associated port.

The query expression was evaluated once in the parent document after the raw files for that run arrived. On a subsequent browser turn, resultQuery() returned the query JSON. The first script registers its observer on iframe load, not on every animation frame. The 158 s guard terminates the page if left open; no measured interval depends on that guard.

## resolve-server.mjs

```js
import {createServer} from 'node:http';
import {readFileSync,createReadStream,mkdirSync,writeFileSync,statSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
const phase=process.argv[2],port=phase==='before'?48558:48559;
const base=resolve('out/work/play/site'),out=resolve('out/work/resolve-'+phase);
mkdirSync(out);
const observer=readFileSync('out/work/resolve-observe.js','utf8');
const html='<title>B16458</title><style>body{margin:0;background:#222;color:white}iframe{border:0}</style><iframe width="1280" height="720" src="/?mode=live&preset=night.first&seed=1987&w=1280&h=720"></iframe><div id="status">Loading</div><script>setTimeout(()=>location.replace("about:blank"),158000);'+observer+'</script>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const hashes={};
const server=createServer((req,res)=>{
  const p=new URL(req.url,'http://127.0.0.1').pathname;
  if(p==='/case'){res.setHeader('Content-Type','text/html');res.end(html);return}
  if(req.method==='POST'&&req.headers.origin==='http://127.0.0.1:'+port&&/^\/(report|error|0|48|120|280)$/.test(p)){
    const buf=[]; req.on('data',b=>buf.push(b)); req.on('end',()=>{
      const bytes=Buffer.concat(buf);
      if(p==='/report'||p==='/error'){
        const data={...JSON.parse(bytes.toString()),hashes};
        writeFileSync(out+p+'.json',JSON.stringify(data,null,2)+'\n',{flag:'wx'});
      }else{
        hashes[p.slice(1)]=createHash('sha256').update(bytes).digest('hex');
        writeFileSync(out+p+'.rgba',bytes,{flag:'wx'});
      }
      console.log(p,bytes.length,new Date());res.end('ok')
    });return
  }
  const file=resolve(base,'.'+(p==='/'?'/index.html':p));
  if(!file.startsWith(base+'/')||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',mime[extname(file)]??'application/octet-stream');
  createReadStream(file).pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log(port,Date.now()));
```

## resolve-observe.js

```js
const f=document.querySelector('iframe'), statusText=document.querySelector('#status');
const send=(path,body)=>fetch('/'+path,{method:'POST',body});
async function measure(w){
  const d=w.document, c=d.querySelector('#view'), gl=c.getContext('webgl2'),api=w.vrPoker;
  await d.fonts.ready;
  const now=()=>Math.round(w.performance.now()*10)/10;
  const report={search:w.location.search,epoch:w.performance.timeOrigin,canvas:[c.width,c.height],maxSamples:gl.getParameter(gl.MAX_SAMPLES),extensions:gl.getSupportedExtensions().filter(v=>/multisampled_render_to_texture|timer_query/.test(v)),rows:[]};
  const images=[],originals={};
  let r,targets;
  function wrap(name,fn){
    const native=originals[name]=gl[name];
    gl[name]=function(...a){return fn(a,()=>native.apply(this,a))};
  }
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    wrap(name,(a,call)=>{
      const fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      if(!targets.has(fb))targets.set(fb,{screen:!fb,samples:gl.getParameter(gl.SAMPLES),depth:gl.getParameter(gl.DEPTH_BITS),stencil:gl.getParameter(gl.STENCIL_BITS),depthTestFirst:gl.isEnabled(gl.DEPTH_TEST),calls:0,tris:0});
      const t=targets.get(fb),el=name.startsWith('drawElements');
      t.calls++;if(a[0]===gl.TRIANGLES)t.tris+=a[el?1:2]/3*(name.endsWith('Instanced')?a[el?4:3]:1);
      t.first??=now();const v=call();t.last=now();return v;
    });
  }
  wrap('blitFramebuffer',(a,call)=>{
    const t=targets.get(gl.getParameter(gl.READ_FRAMEBUFFER_BINDING));
    const b={args:a,sourceCalls:t?.calls,sourceSamples:t?.samples,at:now()};
    const v=call();b.end=now();r.blit.push(b);return v;
  });
  wrap('readPixels',(a,call)=>{
    const at=now(),v=call();r.reads.push([a[2],a[3],at,now()]);return v;
  });
  report.begin=now();
  report.seatAt=api.sit();
  try{
    for(const tick of [0,48,120,280]){
      targets=new Map();
      r={tick,blit:[],reads:[]};
      const world=api.step(tick-api.state().tick);
      r.actual=world.tick;r.captions=world.ui.captions.length;r.seated=api.seated();
      r.begin=now();api.still('eyes');r.end=now();
      r.targets=Array.from(targets.values());
      const {calls,triangles,lines,points}=api.stats();
      Object.assign(r,{calls,triangles,lines,points});
      const pixels=new Uint8Array(c.width*c.height*4);
      gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      r.error=gl.getError();r.lost=gl.isContextLost();
      report.rows.push(r);images.push([tick,pixels]);
    }
  } finally {Object.assign(gl,originals)}
  report.end=now();
  for(const [tick,pixels] of images)await send(tick,pixels);
  await send('report',JSON.stringify(report));statusText.textContent='Recorded';
}
f.addEventListener('load',()=>{
  const w=f.contentWindow,d=w.document;
  const obs=new MutationObserver(check);
  function check(){
    const sit=d.querySelector('#sit');
    if(!sit||sit.disabled||d.body.dataset.picture!=='game'||!w.vrPoker?.step)return;
    obs.disconnect();statusText.textContent='Sampling';
    measure(w).catch(e=>{statusText.textContent=String(e);send('error',JSON.stringify({message:String(e),stack:e.stack}))});
  }
  obs.observe(d.documentElement,{subtree:true,attributes:true,childList:true});
  check();
});
```

## resolve-query.js

```js
(()=>{
 const w=frames[0],api=w.vrPoker,gl=w.document.getElementById('view').getContext('webgl2');
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 if(!ext||api.state().tick!==280)return false;
 const before=gl.getParameter(ext.GPU_DISJOINT_EXT);
 const queries=[gl.createQuery(),gl.createQuery(),gl.createQuery()],saved={};
 let active=-1,count=0,mask;
 function phase(i){
   if(active>=0)gl.endQuery(ext.TIME_ELAPSED_EXT);
   active=i;
   if(i>=0)gl.beginQuery(ext.TIME_ELAPSED_EXT,queries[i]);
 }
 function wrap(k,body){
   saved[k]=gl[k];gl[k]=function(...args){return body(args,()=>saved[k].apply(this,args))};
 }
 for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   wrap(name,(args,f)=>{count++;if(active<0&&gl.getParameter(gl.SAMPLES)===4)phase(0);return f()});
 }
 wrap('blitFramebuffer',(args,f)=>{mask=args[8];phase(1);const v=f();phase(2);return v});
 wrap('readPixels',(args,f)=>{if(active===2)phase(-1);return f()});
 try{api.still('eyes')}finally{Object.assign(gl,saved)}
 window.resultQuery=()=>{
   const ready=queries.every(q=>gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE));
   return {before,ready,after:gl.getParameter(ext.GPU_DISJOINT_EXT),tick:api.state().tick,count,mask,error:gl.getError(),
     ns:ready?queries.map(q=>gl.getQueryParameter(q,gl.QUERY_RESULT)):null};
 };
 return [count,mask,before];
})()
```
