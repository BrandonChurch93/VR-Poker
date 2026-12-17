import { spawn } from "node:child_process";
import { statfsSync,readFileSync } from "node:fs";
const mib=1024**2;
let minDisk=Infinity,minMem=Infinity;
function safe() {
  const fs=statfsSync(".");
  minDisk=Math.min(minDisk,Math.floor(fs.bavail*fs.bsize/mib));
  minMem=Math.min(minMem,Math.floor(Number(readFileSync("/proc/meminfo","utf8").match(/MemAvailable:\s+(\d+)/)[1])/1024));
  return minDisk>5400 && minMem>1600;
}
if(!safe())throw Error("Insufficient reserves");
const child=spawn(process.argv[2],process.argv.slice(3),{stdio:"inherit",detached:true});
const monitor=setInterval(()=>{if(!safe()){console.error("reserve guard");process.kill(-child.pid,"SIGKILL")}},250);
child.on("exit",code=>{clearInterval(monitor);console.log({minDisk,minMem});process.exitCode=code??1});
