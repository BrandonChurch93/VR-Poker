// Run at the root with this file and observe.ts in out/work.
import {createServer} from 'vite';
import {launch} from '../../tools/lib/browser.mjs';
import {execFileSync} from 'node:child_process';
import {writeFileSync,mkdirSync,statfsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const git=(...a)=>execFileSync("git",a,{encoding:"utf8"}).trim();
const [name,tier,width,...labels]=process.argv.slice(2);
const W=Number(width),H=W*9/16;
const dest='out/work/'+name+'/';
const head=git('rev-parse','HEAD');
assert.equal(head,"0af3f6419aff512098280419ce3f97e7a6f5c64b");
assert.equal(git("status","--porcelain"),"");
const free=statfsSync(".");
assert(free.bavail*free.bsize>6*1024**3);
mkdirSync(dest);
const server=await createServer({server:{host:"127.0.0.1",port:0,hmr:false},optimizeDeps:{include:['three']},logLevel:'error'});
let browser;
try{
  await server.listen();
  browser=await launch({width:W,height:H});
  const {page}=browser;
  const origin=server.resolvedUrls.local[0];
  const req=[],errors=[];
  page.on("pageerror",e=>{errors.push(String(e));console.error("pageerror",e.message)});
  page.on("response",r=>{if(r.url().includes(".glb"))req.push([r.url().replace(origin,''),r.status()]);});
  page.on("console",m=>{if(!['warning','debug'].includes(m.type()))console.log(new Date(),m.text().slice(0,1600))});
  await page.route('**/*',route=>{
    const url=route.request().url();
    if(url===origin+"observer")return route.fulfill({status:200,contentType:"text/html",body:'<!doctype html><html><body></body></html>'});
    if(!url.startsWith(origin))return route.abort();
    return route.continue();
  });
  await page.exposeFunction('record',(key,value)=>{
    assert(/^[\w-]+\.(png|json)$/.test(key));
    const body=Buffer.from(value,key.endsWith(".png")?"base64":"utf8");
    writeFileSync(dest+key,body,{flag:'wx'});
    console.log(new Date(),key,body.length,createHash("sha256").update(body).digest("hex"));
  });
  console.log('source',head,git("rev-parse","HEAD^{tree}"),browser.browser.version(),tier,W,H);
  await page.goto(origin+"observer");
  await page.evaluate(async args=>(await import('/out/work/observe.ts')).observe(...args),[tier,W,H,labels]);
  writeFileSync(dest+'browser.json',JSON.stringify({head,browser:browser.browser.version(),errors,req},null,2));
}finally{await browser?.close();await server.close()}
