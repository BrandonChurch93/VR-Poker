// Opens the live address in a fresh browser with no account, as a visitor would, keeps a still, and
// reports what was served (kit/05-ARCHITECTURE.md, Hosting and the live address): whether the game is
// there or a wall, whether the game is the top page or sits in a frame, and whether the page that holds
// the game is allowed the browser feature named in host.xrCheck.
//
//   node tools/signedout.mjs                 the address on the "- Live address:" line of kit/PROGRESS.md
//   node tools/signedout.mjs --url <address> another address
//   --wait <ms>   how long to let the page settle (default 9000)
//
// Exit code 0: the game's page was served. 2: a wall or an error was served. 1: the check itself failed.
import fs from "node:fs";
import path from "node:path";
import { launch, browserVersion } from "./lib/browser.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const feature = config.host.xrCheck;
const progress = fs.readFileSync(path.join(root, "kit/PROGRESS.md"), "utf8");
const fromProgress = (progress.match(/^- Live address:\s*(https:\/\/\S+)/m) || [])[1];
const url = arg("url", fromProgress);
const waitMs = Number(arg("wait", "9000"));
if (!url) {
  console.error('No address: none given with --url and none on the "- Live address:" line of kit/PROGRESS.md.');
  process.exit(1);
}

const mt = () =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  }).format(new Date()) + " MT";
const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 13);

const probe = (featureName) => {
  const policy = document.featurePolicy || document.permissionsPolicy;
  let allowed = "UNKNOWN (the browser gives no policy to read)";
  try {
    if (policy && typeof policy.allowsFeature === "function") allowed = policy.allowsFeature(featureName) ? "allowed" : "not allowed";
  } catch (e) {
    allowed = `UNKNOWN (${e.message})`;
  }
  const canvas = document.querySelector("canvas");
  const text = (document.body ? document.body.innerText : "").replace(/\s+/g, " ").trim();
  return {
    href: location.href,
    title: document.title,
    top: window.top === window,
    feature: allowed,
    xr: "xr" in navigator,
    secure: window.isSecureContext,
    canvas: canvas ? `${canvas.width}x${canvas.height}` : "none",
    game: Boolean(document.querySelector("#note")) || Boolean(window.__vrPoker),
    text: text.slice(0, 400),
    frames: [...document.querySelectorAll("iframe")].map((f) => ({ src: (f.src || "").slice(0, 160), allow: f.getAttribute("allow") || "", sandbox: f.getAttribute("sandbox") || "" })),
  };
};

const { browser, page, consoleLines } = await launch({ width: 1280, height: 720 });
let code = 1;
try {
  const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(waitMs);
  const status = response ? response.status() : 0;
  const seen = [];
  for (const frame of page.frames()) {
    try {
      seen.push(await frame.evaluate(probe, feature));
    } catch (e) {
      seen.push({ href: frame.url(), error: e.message.split("\n")[0] });
    }
  }
  const top = seen[0] || {};
  const gameFrame = seen.find((f) => f.game && f.canvas && f.canvas !== "none");
  // The still of the game served signed out is the one the kit keeps (out/host/, in the repo); a still of a
  // wall or of a bot check is a working record only (out/work/host/, not in the repo).
  const outDir = path.join(root, gameFrame ? "out/host" : "out/work/host");
  fs.mkdirSync(outDir, { recursive: true });
  const still = path.join(outDir, `signedout.${stamp}.1280x720.png`);
  await page.screenshot({ path: still });
  const wallWords = /auth_required|sign in|log in|private|not found|404|unauthorized|access denied/i;
  const wall = !gameFrame && (status >= 400 || wallWords.test(`${top.title} ${top.text}`));
  const report = {
    when: mt(),
    browser: browserVersion().version,
    asked: url,
    httpStatus: status,
    landed: page.url(),
    served: gameFrame ? "the game's page" : wall ? "a wall or an error, not the game" : "a page with no game canvas found",
    gameIsTopPage: gameFrame ? gameFrame.top : null,
    gameFrameAddress: gameFrame ? gameFrame.href : null,
    feature,
    featureWhereTheGameIs: gameFrame ? gameFrame.feature : "UNKNOWN (the game was not served)",
    navigatorXrWhereTheGameIs: gameFrame ? gameFrame.xr : null,
    still: path.relative(root, still),
    frames: seen,
    console: consoleLines.slice(0, 12),
  };
  fs.writeFileSync(path.join(outDir, `signedout.${stamp}.json`), JSON.stringify(report, null, 1) + "\n");
  console.log(`Signed-out check, ${report.when}, ${report.browser}`);
  console.log(`  asked:  ${url}`);
  console.log(`  landed: ${report.landed} (HTTP ${status})`);
  console.log(`  served: ${report.served}`);
  if (gameFrame) {
    console.log(`  the game is ${gameFrame.top ? "the top page" : "inside a frame"}: ${gameFrame.href}`);
    console.log(`  ${feature} where the game is: ${gameFrame.feature}; navigator.xr present: ${gameFrame.xr}; canvas ${gameFrame.canvas}`);
  } else {
    console.log(`  title: ${JSON.stringify(top.title || "")}`);
    console.log(`  text:  ${JSON.stringify((top.text || "").slice(0, 240))}`);
  }
  for (const f of seen.slice(0, 6)) {
    if (f.frames && f.frames.length) for (const x of f.frames) console.log(`  frame in ${f.top ? "the top page" : "a frame"}: allow="${x.allow}" sandbox="${x.sandbox}" src=${x.src}`);
  }
  console.log(`  still:  ${report.still}`);
  code = gameFrame ? 0 : 2;
} catch (e) {
  console.error(`The check could not run: ${e.message.split("\n")[0]}`);
  code = 1;
} finally {
  await browser.close();
}
process.exit(code);
