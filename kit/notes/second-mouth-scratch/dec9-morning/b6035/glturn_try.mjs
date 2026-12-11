// SCRATCH glturn_try.mjs <way s|g> <far-dots file> (B6035 (5)): the print's own strip, taken out of the far-dots file as it lies (the text between "const GL_TURN = `"
// and its closing "`;"), run on a blank page of the browser on one GL. No game's page, no draw of a head. Prints the three counts.
import fs from "node:fs"; import { createRequire } from "node:module";
const require = createRequire("/tmp/wtJ/package.json"); const { chromium } = require("playwright");
const way = process.argv[2] ?? "s"; const src = fs.readFileSync(process.argv[3], "utf8"); const a = src.indexOf("const GL_TURN = `") + "const GL_TURN = `".length; const b = src.indexOf("}`;", a) + 1;
const GL_TURN = new Function("return `" + src.slice(a, b) + "`")();
const args = (way === "g" ? ["--use-gl=angle", "--use-angle=gl"] : ["--use-gl=angle", "--use-angle=swiftshader"]).concat(["--enable-webgl", "--ignore-gpu-blocklist"]);
const browser = await chromium.launch({ args });
try { const page = await browser.newPage(); const behind = await page.evaluate(`(${GL_TURN})(false)`); const front = await page.evaluate(`(${GL_TURN})(true)`);
  console.log(`[glturn_try] way ${way}: behind ${JSON.stringify(behind)}; before ${JSON.stringify(front)}`);
} finally { await browser.close(); }
