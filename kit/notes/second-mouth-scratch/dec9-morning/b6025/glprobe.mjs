// SCRATCH glprobe.mjs <way>: B6025 (3)(a), first step: which GL the browser of the far-dots run reports. No page of the game is opened; nothing is drawn of it.
// way s: the far-dots file's own launch (swiftshader), the control. way g: ANGLE on the desktop GL (Mesa's, by LIBGL_ALWAYS_SOFTWARE=1 and a DISPLAY given by the caller), headless.
// way h: as g, with a window (headless false) on the caller's DISPLAY. way e: ANGLE on GL through EGL, headless.
import { createRequire } from "node:module";
const require = createRequire("/tmp/wtJ/package.json"); const { chromium } = require("playwright");
const way = process.argv[2] ?? "s";
const args = { s: ["--use-gl=angle", "--use-angle=swiftshader"], g: ["--use-gl=angle", "--use-angle=gl"], h: ["--use-gl=angle", "--use-angle=gl"], e: ["--use-gl=angle", "--use-angle=gl-egl"] }[way].concat(["--enable-webgl", "--ignore-gpu-blocklist"]);
const browser = await chromium.launch({ args, headless: way !== "h" });
try {
  const page = await browser.newPage();
  const r = await page.evaluate(() => {
    const c = document.createElement("canvas"); const gl = c.getContext("webgl2", { antialias: true });
    if (!gl) return { webgl2: false };
    const e = gl.getExtension("WEBGL_debug_renderer_info");
    return { webgl2: true, vendor: e ? gl.getParameter(e.UNMASKED_VENDOR_WEBGL) : null, renderer: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : null, version: gl.getParameter(gl.VERSION), maxSamples: gl.getParameter(gl.MAX_SAMPLES), samples: gl.getParameter(gl.SAMPLES) };
  });
  console.log(`[glprobe] way ${way}, args ${args.join(" ")}, headless ${way !== "h"}, browser ${browser.version()}: ${JSON.stringify(r)}`);
} finally { await browser.close(); }
