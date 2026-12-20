// node tests/stereo-ten-b14944/run.mjs /absolute/new-receipt.json
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createServer } from "vite";
import { launch, closeBrowser } from "../../tools/lib/browser.mjs";
import { freePort } from "../../tools/lib/page.mjs";
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
if (git("status","--porcelain")) throw Error("dirty checkout");
const commit = git("rev-parse","HEAD"), port = await freePort();
const server = await createServer({logLevel:"error",clearScreen:false,
  server:{host:"127.0.0.1",port,strictPort:true,hmr:false,watch:null},
  optimizeDeps:{include:["three","iwer"]}});
await server.listen();
let browser;
try {
  const launched=await launch({width:320,height:240});
  browser=launched.browser;
  const page=launched.page;
  page.on("pageerror", e=>console.error(e.message));
  page.on("console", m=>{if(m.type()==="error" || m.text().startsWith("TEN "))console.log(m.text())});
  await page.goto("http://127.0.0.1:"+port+"/tools/emulator/index.html?points=300&w=320&h=240");
  const result=await page.evaluate(async()=> (await import("/tests/stereo-ten-b14944/visit.mjs")).visit());
  writeFileSync(process.argv[2],JSON.stringify({commit,...result},null,2)+"\n",{flag:"wx"});
  console.log(JSON.stringify({commit,...result,records:result.records.length}));
  if(result.failure)process.exitCode=1;
}finally{
  if(browser)await closeBrowser(browser);
  await server.close();
}
