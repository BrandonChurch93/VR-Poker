import {statfsSync,appendFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {serveDirs} from '../../../s34/tools/lib/frozen.mjs';
const file = new URL('./host.jsonl',import.meta.url), start=performance.now();
const record = (event,data) => {
  const v={utc:new Date().toISOString(),ms:Math.round(performance.now()-start),event,data};
  appendFileSync(file,JSON.stringify(v)+'\n');
  if(event!=='get') console.log(v);
};
function disk(){
  const {bavail,bsize}=statfsSync('.');
  if(bavail*bsize<5*1024**3+128*1024**2)throw Error('space stop');
  return bavail*bsize;
}
const proof=()=>record('rehash',execFileSync(process.execPath,['../proof34/tests/B16034/seal-S.cjs','rehash'],{encoding:'utf8',timeout:20000}));
record('begin',{free:disk(),pid:process.pid,group:execFileSync('ps',['-o','pgid=','-p',String(process.pid)],{encoding:'utf8'}).trim(),estimate:150,cap:300});
proof();
const host=await serveDirs(['out/work/play/site']);
host.server.on('request',(req,res)=>record('get',[req.method,req.url,res.statusCode]));
record('ready',{url:host.address,free:disk()});
const guard=setInterval(()=>disk(),2000);
const reason=await new Promise(resolve=>{
  const deadline=setTimeout(()=>resolve('deadline'),265000);
  process.once('SIGUSR2',()=>{clearTimeout(deadline);resolve('window closed')});
});
clearInterval(guard);
await host.close();
proof();
record('end',{reason,missing:host.missing,free:disk()});
