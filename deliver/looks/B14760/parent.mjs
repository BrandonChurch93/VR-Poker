// Product and parent differ under src/ only at man.ts. Substitute that one
// source in memory so both runs use the same inputs and the same disk assets.
import { register } from "node:module";
import { execFileSync } from "node:child_process";
import { transformSync } from "esbuild";
const parent = "d4e5056a85843ca90501faa62fc2bcd97a036522";
const path = "src/scenes/sal/built/man.ts";
const git = (...args) => execFileSync("git",args,{encoding:"utf8"});
if (git("diff","--name-only",parent,"HEAD","--","src").trim() !== path)
  throw Error("Use the B14760 proof checkout, not an integration tree");
const source = transformSync(git("show",parent+":"+path),{loader:"ts",format:"esm"}).code;
const hook = `
let source;
export function initialize(code) { source = code; }
export function load(url,context,next) {
  if (url.endsWith("/src/scenes/sal/built/man.ts")) return {format:"module",shortCircuit:true,source};
  return next(url,context);
}`;
register("data:text/javascript;base64,"+Buffer.from(hook).toString("base64"),{data:source});
