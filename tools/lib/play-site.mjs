// Used only on Vite's disposable --play output, never on public/ or the
// standalone recording build. Validate every pair before unlinking anything.
import { lstatSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { createHash } from "node:crypto";

const check = (ok, path) => {
  if (!ok) throw new Error("Incomplete player release: " + path);
};

// Verify the complete receipts before discarding them. Only the two
// [item, voice] digests cross the wire; neither is an approval.
const pair = [
  ["F1.10", "cdd24c528a075ab706830e0d99d9c3d90f4a5a1739f152f1783d4dfa101d285f"],
  ["F1.43", "0d4d819b05a01a78bbd969f8d633edeeb2eb39ec494d7deef87d481a37b8ecb3"],
];
const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
function projectPair(player, record) {
  check(!Object.hasOwn(player, "privatePair"), "unexpected privatePair in source");
  if (!pair.some(([id]) => Object.hasOwn(player.items, id))) return;
  check(Array.isArray(record?.voice) &&
    digest(player.sets) === "6891fe1cd7b79087941018fc50b7cd4c10cd33b9145ad1823c2b9c1449cf65f1", "private pair sets or record");
  player.privatePair = pair.map(([id, expected]) => {
    const rows = record.voice.filter(v => v.id === id || v.piece === id);
    const item = player.items[id];
    check(rows.length === 1 && digest([item, rows[0]]) === expected, id + " voice receipt");
    check(!Object.entries(player.items).some(([key, other]) => key !== id &&
      other.pieces.some(p => p.file === item.pieces[0].file)), id + " reused voice");
    return expected;
  });
}

// The player waits for this list before choosing a decoder. Keep production
// notes off the wire but retain the full list for the build's pack audit.
export function playerAudioList(dir, readManifest) {
  const path = join(dir, "audio/manifest.json");
  check(lstatSync(path).isFile(), path);
  const source = JSON.parse(readFileSync(path, "utf8"));
  const { manifest, problems } = readManifest(source);
  check(!problems.length, problems[0]);
  check(manifest.version > 0 && Object.keys(manifest.items).length, "audio items");
  for (const set of ["first", "second"]) {
    const row = manifest.sets[set];
    check(row?.dir && row.ext && row.probe, "audio set " + set);
  }
  const { record, listenFirst, ...player } = source;
  projectPair(player, record);
  const bytes = JSON.stringify(player);
  const reread = readManifest(JSON.parse(bytes));
  check(!reread.problems.length && isDeepStrictEqual(manifest, reread.manifest), "changed audio or timing");
  // Replace the directory entry, never write through a hard link to public/.
  const temp = path + ".player";
  writeFileSync(temp, bytes, { flag: "wx" });
  renameSync(temp, path);
  return source;
}

export function playerAssets(dir, { glbs, pixels }) {
  const omit = new Set();
  const keep = new Set();
  const verify = (file) => {
    check(/^[a-zA-Z0-9_./-]+$/.test(file) && !file.split("/").some((p) => !p || p === "." || p === ".."), file);
    const stat = lstatSync(join(dir, file));
    check(stat.isFile() && stat.size > 0, file);
  };
  check(new Set(glbs).size === 11 && glbs.length === 11, "live models");
  for (const path of [...glbs, "models/test/test-head.rough.glb", "models/hands/build.rough.json",
    "models/room/room.rough.light.png", "models/room/room.rough.light.json"]) {
    check(path.includes(".rough."), path);
    keep.add(path);
    omit.add(path.replace(".rough.", ".film."));
  }
  const manifest = join(dir, "baked/manifest.json");
  const baked = JSON.parse(readFileSync(manifest, "utf8"));
  // Same resolutions as preloadBakedPictures("rough"). A film-sized backing
  // and the live version need not have the same aspect ratio or name.
  for (const [family, accept] of [
    ["layers", (row) => row.px === pixels],
    ["dartboard", (row) => row.size === 256],
    ["backings", (row) => row.capPx <= 80],
  ]) {
    for (const [key, row] of Object.entries(baked[family])) {
      check(/^[\w.-]+\.webp$/.test(row.file), row.file);
      if (accept(row)) keep.add("baked/" + row.file);
      else {
        omit.add("baked/" + row.file);
        delete baked[family][key];
      }
    }
    check(Object.keys(baked[family]).length > 0, family);
  }
  for (const path of [...keep, ...omit]) verify(path);
  for (const path of omit) check(!keep.has(path), path);
  // Break a possible hard link rather than writing through it.
  unlinkSync(manifest);
  writeFileSync(manifest, JSON.stringify(baked, null, 2) + "\n", { flag: "wx" });
  for (const path of omit) unlinkSync(join(dir, path));
  return omit.size;
}

const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

// A normal, parser-discovered module tag: no storage, worker or generated
// script element has to succeed for the browser to request the game. Give a
// visitor a real picture while that module is still in flight, and a retry if
// the module or one of its imports never arrives. Never auto-reload a game.
export function playerOpening(html, copy) {
  const tag = html.match(/<script type="module"[^>]* src="\.\/assets\/index-[^"]+\.js"><\/script>/)?.[0];
  check(tag && html.includes("</body>") && html.includes("</head>"), "entry module");
  const style = '<style>#opening{position:fixed;inset:0;z-index:1;display:grid;grid-template-rows:minmax(0,1fr) auto;background:var(--room)}#opening img{width:100%;height:100%;object-fit:contain}#opening div{display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:center;background:var(--wall);padding:16px;border-top:1px solid var(--edge)}#opening button{border:0;border-radius:6px;background:var(--brass);color:var(--brass-ink);padding:8px 16px}body[data-page] #opening{display:none}</style>';
  const opening = '<section id="opening" hidden><img id="opening-img" alt="' + escape(copy.page.pictureName) + '"><div role="status"><span id="opening-text">' + escape(copy.page.opening) + '</span><button type="button" hidden id="opening-retry">' + escape(copy.page.retry) + '</button></div></section>';
  const script = '<script>(function(){' +
    'const box=document.getElementById("opening"),mode=new URLSearchParams(location.search).get("mode");' +
    'if(mode&&mode!=="live"&&mode!=="probe"){box.remove();return}' +
    'const retry=document.getElementById("opening-retry"),label=document.getElementById("opening-text");' +
    'box.hidden=false;document.getElementById("opening-img").src="./lobby-still.png";' +
    'retry.addEventListener("click",()=>location.reload());' +
    'function failed(e){if(document.body.dataset.page||e.target!==window&&e.target.tagName!=="SCRIPT")return;' +
    'label.textContent=' + JSON.stringify(copy.page.interrupted).replaceAll("<","\\u003c") + ';retry.hidden=false}' +
    'window.addEventListener("error",failed,true);' +
    'const late=setTimeout(()=>{retry.hidden=false},15000);' +
    'window.addEventListener("vr-poker-lobby",()=>{clearTimeout(late);window.removeEventListener("error",failed,true);box.remove()},{once:true});' +
    '})();</script>';
  return html.replace(tag, "").replace("</head>", style + "</head>").replace("</body>", opening + script + tag + "</body>");
}
