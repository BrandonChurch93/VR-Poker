import { spawn } from 'node:child_process';
import http from 'node:http';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/workspace/VR-Poker/package.json')('playwright');
import fs from 'node:fs';
import path from 'node:path';

const TIERS = (process.argv[2] || 'rough,film').split(',');
const RAW_DIR = '/tmp/b1180_raw';
const VITE_PORT = 4191;
const STATIC_PORT = 4192;

const staticSrv = http.createServer((req, res) => {
  const fn = path.basename(req.url.split('?')[0]);
  const fp = path.join(RAW_DIR, fn);
  if (!fs.existsSync(fp)) { res.writeHead(404); res.end('not found'); return; }
  const st = fs.statSync(fp);
  res.writeHead(200, {
    'Content-Type': 'model/gltf-binary',
    'Content-Length': st.size,
    'Access-Control-Allow-Origin': '*',
  });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => staticSrv.listen(STATIC_PORT, '127.0.0.1', r));

const srv = spawn('npx', ['vite', '--port', String(VITE_PORT), '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});

// Exact built-head GLB local-space bbox height & center (measured from public/assets/men/*-head.film.glb)
// so each untouched raw Tripo GLB stands at the exact scale and place of the built head.
const RAW_FILES = {
  sal:    { file: 'sal_head_tripo_d1bfb1bd.glb',    builtH: 0.3056, builtCenter: [-0.0020, -0.0522, -0.0715] },
  vince:  { file: 'vince_head_tripo_e754451b.glb',  builtH: 0.4319, builtCenter: [ 0.0000, -0.0290, -0.0638] },
  donnie: { file: 'donnie_head_tripo_5b6fceb5.glb', builtH: 0.4006, builtCenter: [ 0.0009, -0.0197, -0.0990] },
};

try {
  for (const tier of TIERS) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.error(`[pageerror ${tier}]`, e.message));

    await page.route('**/src/world/lights.ts*', async (route) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replace(
        'while (rootObj.parent) rootObj = rootObj.parent;',
        'while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;'
      );
      return route.fulfill({ response: resp, body });
    });

    await page.goto(`http://127.0.0.1:${VITE_PORT}/?mode=capture&tier=${tier}&preset=hand.before-draw`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), { timeout: 120000 });
    await page.evaluate(() => window.vrPoker.ready);

    // 1. Capture BUILT heads at rest (hand.before-draw seed 1987 f33, no speech banner)
    const t0 = Date.now();
    const builtUrl = await page.evaluate(async () => {
      const t = await window.vrPoker.makeTake({ preset: 'hand.before-draw', seed: 1987 });
      await window.vrPoker.loadTake(t.text);
      return window.vrPoker.still('room.v1', 33);
    });
    fs.writeFileSync(`/tmp/b1180_${tier}_built.png`, Buffer.from(builtUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
    console.log(JSON.stringify({ tier, stage: 'built', ms: Date.now() - t0 }));

    // 2. Load untouched RAW Tripo GLBs and place at each built head's exact local bbox
    const t1 = Date.now();
    const loadRes = await page.evaluate(async ({ staticPort, rawFiles }) => {
      const THREE = window.__THREE_REF;
      const root = window.__WORLD_ROOT;
      const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
      const loader = new GLTFLoader();
      const info = {};

      for (const [man, cfg] of Object.entries(rawFiles)) {
        const mount = root.getObjectByName(`${man}_head_mount`);
        if (!mount) throw new Error(`Missing ${man}_head_mount`);

        // Hide built head children
        for (const ch of mount.children) ch.visible = false;

        // Load untouched raw Tripo GLB (zero changes to points, pictures, or materials)
        const gltf = await loader.loadAsync(`http://127.0.0.1:${staticPort}/${cfg.file}`);
        const raw = gltf.scene;
        raw.name = `raw_tripo_${man}`;
        raw.traverse((o) => {
          if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
        });

        const rawBox = new THREE.Box3().setFromObject(raw);
        const rawSize = new THREE.Vector3();
        const rawCenter = new THREE.Vector3();
        rawBox.getSize(rawSize);
        rawBox.getCenter(rawCenter);

        const s = cfg.builtH / rawSize.y;
        raw.scale.setScalar(s);
        raw.position.set(
          cfg.builtCenter[0] - rawCenter.x * s,
          cfg.builtCenter[1] - rawCenter.y * s,
          cfg.builtCenter[2] - rawCenter.z * s
        );
        mount.add(raw);
        info[man] = { s: +s.toFixed(4), pos: raw.position.toArray().map((v) => +v.toFixed(4)) };
      }
      return info;
    }, { staticPort: STATIC_PORT, rawFiles: RAW_FILES });
    console.log(JSON.stringify({ tier, stage: 'loaded_raw', ms: Date.now() - t1, info: loadRes }));

    // 3. Render RAW Tripo heads under game's room lamp
    const t2 = Date.now();
    const rawLampUrl = await page.evaluate(async () => window.vrPoker.still('room.v1', 33));
    fs.writeFileSync(`/tmp/b1180_${tier}_raw_lamp.png`, Buffer.from(rawLampUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
    console.log(JSON.stringify({ tier, stage: 'raw_lamp', ms: Date.now() - t2 }));

    // 4. Render RAW Tripo heads under EVEN LIGHT (all room lights off, uniform white AmbientLight(1.0), env off)
    const t3 = Date.now();
    const rawEvenUrl = await page.evaluate(async () => {
      const THREE = window.__THREE_REF;
      const root = window.__WORLD_ROOT;
      root.traverse((o) => { if (o.isLight) o.visible = false; });
      const even = new THREE.AmbientLight(0xffffff, 1.0);
      root.add(even);
      const prevEnv = root.environment;
      root.environment = null;
      const url = await window.vrPoker.still('room.v1', 33);
      root.environment = prevEnv;
      root.remove(even);
      return url;
    });
    fs.writeFileSync(`/tmp/b1180_${tier}_raw_even.png`, Buffer.from(rawEvenUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
    console.log(JSON.stringify({ tier, stage: 'raw_even', ms: Date.now() - t3 }));

    await ctx.close();
  }
} finally {
  await browser.close();
  srv.kill('SIGTERM');
  staticSrv.close();
}
console.log('DONE_B1180');
