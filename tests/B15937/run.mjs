// One clean checkout, one deterministic seated hand, one offline audio render. No site or media export.
import {execFileSync} from 'node:child_process';
import {statfsSync, readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
const sha=b=>createHash('sha256').update(b).digest('hex');
const disk=statfsSync('.');
const report={utc:new Date().toISOString(),free:disk.bsize*disk.bavail,observer:git('rev-parse','HEAD'),base:git('rev-parse','HEAD^'),files:{}};
if(report.base!=='6dac2d125d31a215f4a4eb8b8c71c683f4d5cc31'||report.free<5*1024**3||git('status','--porcelain')) throw Error('preflight');
execFileSync('sha256sum',['-c','MANIFEST.sha256'],{cwd:'../out/b15937-copy'});
let browser;
try {
  const js=await build({entryPoints:['tests/B15937/ear.mjs'],bundle:true,write:false,format:'iife',platform:'browser',loader:{'.ttf':'dataurl'}});
  browser=await chromium.launch({args:['--disable-gpu','--disable-background-networking']});
  report.chromium=browser.version();
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error(String(e)));
  await page.exposeFunction('stage',data=>{Object.assign(report,data);console.log(JSON.stringify(data).slice(0,550))});
  await page.route('**/*',route=>{
    const {origin,pathname}=new URL(route.request().url());
    if(origin!=='https://seat.invalid') return route.abort();
    if(pathname==='/') return route.fulfill({contentType:'text/html',body:'<!doctype html><title>VR Poker</title>'});
    if(!/^\/audio\/(manifest\.json|opus\/[\w./-]+\.ogg)$/.test(pathname)||pathname.includes('..')) return route.abort();
    const body=readFileSync('public'+pathname);
    report.files[pathname]=sha(body);
    return route.fulfill({body,contentType:pathname.endsWith('json')?'application/json':'audio/ogg'});
  });
  await page.goto('https://seat.invalid/');
  await page.addScriptTag({content:js.outputFiles[0].text});
  Object.assign(report,await page.evaluate(()=>window.measure()));
  if(!report.integrity||!report.primary||!report.allMeasuredPass) process.exitCode=1;
} catch(e) {
  report.error=String(e.stack??e); console.error(report.error); process.exitCode=1;
} finally {
  await browser?.close();
  report.endUTC=new Date().toISOString();
  writeFileSync('tests/B15937/receipt.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({end:report.endUTC,ok:report.integrity,lines:report.windows,why:report.issues}));
}
