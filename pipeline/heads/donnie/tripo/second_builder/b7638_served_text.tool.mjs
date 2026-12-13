// B7638 3, step one: ONE read of the served text. Vite up alone (the join's tree, read only), NO browser, ONE fetch of
// the one module's address (/src/world/lights.ts), the text saved WHOLE in /dev/shm, Vite stopped. No still. No file
// of the tree is changed. Run as: timeout 40 node b7638_served_text.tool.mjs /tmp/w/j3 /dev/shm/s1/b7638
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
const [tree, out] = process.argv.slice(2);
if (!tree || !out) { console.error("usage: node b7638_served_text.tool.mjs <tree> <out folder>"); process.exit(2); }
mkdirSync(out, { recursive: true });
const t0 = Date.now();
let server;
let code = 0;
const rec = { what: "B7638 3: one read of the served text of /src/world/lights.ts; Vite alone, no browser, one fetch", tree };
try {
  const { createServer } = await import(join(tree, "node_modules/vite/dist/node/index.js"));
  server = await createServer({ root: tree, server: { port: 0, host: "127.0.0.1", watch: null }, logLevel: "silent" });
  await server.listen();
  const port = server.httpServer.address().port;
  const res = await fetch(`http://127.0.0.1:${port}/src/world/lights.ts`);
  const text = await res.text();
  writeFileSync(join(out, "served.lights.ts.txt"), text);
  rec.status = res.status;
  rec.contentType = res.headers.get("content-type");
  rec.characters = text.length;
  rec.bytes = Buffer.byteLength(text);
  rec.sha256 = createHash("sha256").update(text).digest("hex");
  rec.kept = join(out, "served.lights.ts.txt");
} catch (e) {
  code = 1;
  rec.failed = String(e && e.stack ? e.stack : e).slice(0, 1500);
} finally {
  if (server) await server.close().catch(() => {});
}
rec.seconds = Number(((Date.now() - t0) / 1000).toFixed(1));
rec.exit = code;
writeFileSync(join(out, "read.record.json"), JSON.stringify(rec, null, 1) + "\n");
console.log(JSON.stringify(rec));
process.exit(code);
