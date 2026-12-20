// Read both modules from disk and insert console observations in memory.
// No memo or solve inputs are changed. Run this only on the proof checkout.
import { register } from "node:module";
import { readFileSync } from "node:fs";
import { transformSync } from "esbuild";
const folder = "src/scenes/sal/built/";
const source = name => readFileSync(folder+name+".ts","utf8");
const code = src => transformSync(src,{loader:"ts",format:"esm"}).code;
const q = label => 'console.log("'+label+'",JSON.stringify(arms.filter(b=>/^index_[123]_L$/.test(b.name)).map(b=>b.quaternion.toArray())));';
const man = source("man")
  .replace("const before = arms.map",q("incoming before guards")+"const before = arms.map")
  .replace("serveRig.applyArm(plan, () => wristGuard.apply());","$&"+q("outgoing after applyArm"))
  .replace("const outgoing = arms.map",q("outgoing saved")+"const outgoing = arms.map")
  .replace("finishRelease = () => {","$&"+q("incoming after guards"))
  .replace("arms.forEach((b, i) => b.quaternion.slerp(outgoing[i], 1 - u));","$&"+q("mixed"));
let pass = 0;
const serve = source("serve")
  .replaceAll("applyGripFingers(arm.chains, plan.grip, plan.side, true);", call => {
    const label = ++pass === 1 ? "pre-lift" : "post-lift";
    const log = when => 'console.log("'+label+' '+when+'",JSON.stringify(arm.chains.find(c=>c.name==="index").bones.map(b=>b.quaternion.toArray())));';
    return log("before")+call+log("after");
  })
  .replace("const hit = poseMemo.get(memoKey);",'$& console.log("lookup",memoKey,JSON.stringify([_memoPos.toArray(),_memoQuat.toArray(),hit?.index]));')
  .replace("if (hitOk) return;",'console.log("accepted",hitOk); $&')
  .replace("poseMemo.set(memoKey, memoEntry);",'$& console.log("store",memoKey,JSON.stringify(memoEntry.index));');
const hook = `
let modules;
export function initialize(data) { modules = data; }
export function load(url,context,next) {
  for (const [path,source] of Object.entries(modules))
    if (url.endsWith(path)) return {format:"module",shortCircuit:true,source};
  return next(url,context);
}`;
register("data:text/javascript;base64,"+Buffer.from(hook).toString("base64"),
  {data:{[folder+"man.ts"]:code(man),[folder+"serve.ts"]:code(serve)}});
