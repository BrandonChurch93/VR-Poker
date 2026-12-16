// THE SHOP'S HOOKS, read from the code (the lead's B8034, Dec 15, 2026). The shop writes no sound row itself:
// its code pushes a hook { id, tick, source } to a list named `sounds`, and ShopEngine hands every hook of
// `this.sounds` to `addSound` (ROAD_END). Read by both tables: the game's own (played.mjs) and the shop's and
// the music's (playedshop.mjs). Pure functions; nothing here reads a file.
export const SHOP_DIR = "src/shop/";
export const ROAD_END = { file: "src/shop/engine.ts", from: "const s = this.sounds[i]", needs: "addSound(world, {", why: "ShopEngine hands every hook of `this.sounds` to `addSound`" };
export const PAGE_SYSTEMS = { file: "src/core/systems.ts", needs: /\bshopSystem\(/, why: "the shop's system is one of the page's systems" };

export const lineAt = (text, index) => text.slice(0, index).split("\n").length;
export const noComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, a) => a + " ".repeat(m.length - a.length));
/** The text from an opening bracket to the one that closes it. */
const span = (text, open, a, b) => {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === a) depth++;
    else if (text[i] === b && --depth === 0) return text.slice(open, i + 1);
  }
  return text.slice(open);
};
export const STRING = /["'`]([^"'`\n]+)["'`]/g;
const TAPE_ID = /\b(?:\w+\.)*music\.tape\.id\b/;

/**
 * A hook `{ id, ... }` pushed inside a method `NAME(id, ...)`: the id is whatever a caller hands the method. Read:
 * the method that holds the hook; each `for (const X of FN(...)) <...>.NAME(X.id` of the shop's files; the body of
 * `export const FN = ` to its closing `};`; the ids of the list that body holds as strings. Null when the hook
 * stands in no such method; `found` empty when no caller or no id is read (the hook is then told as unread).
 * `shop`: [[path, text without comments]] of the shop's files. Pure.
 */
const handedRoad = (shop, path, text, hookIndex, ids) => {
  const head = [...text.slice(0, hookIndex).matchAll(/\n[ \t]+(?:(?:public|private|protected)\s+)?([A-Za-z_$][\w$]*)\(id\b[^)]*\)[^{;\n]*\{/g)].pop();
  if (!head) return null;
  let depth = 0;
  for (const c of text.slice(head.index + head[0].length, hookIndex)) {
    if (c === "{") depth++;
    else if (c === "}" && --depth < 0) return null;
  }
  const method = head[1];
  const found = [];
  let how = "";
  for (const [callerPath, callerText] of shop)
    for (const m of callerText.matchAll(/\bfor\s*\(\s*const\s+([A-Za-z_$][\w$]*)\s+of\s+([A-Za-z_$][\w$]*)\(/g)) {
      const open = m.index + m[0].indexOf("(");
      const after = callerText.slice(open + span(callerText, open, "(", ")").length, open + span(callerText, open, "(", ")").length + 200);
      if (!new RegExp(`^\\s*\\{?\\s*(?:[\\w$]+\\.)*${method}\\(\\s*${m[1]}\\.id\\b`).test(after)) continue;
      for (const [fnPath, fnText] of shop) {
        const at = fnText.search(new RegExp(`\\bexport\\s+const\\s+${m[2]}\\s*=`));
        if (at < 0) continue;
        const end = fnText.indexOf("\n};", at);
        const body = fnText.slice(at, end < 0 ? fnText.length : end);
        how = `returned by \`${m[2]}\`; ${callerPath}:${lineAt(callerText, m.index)} hands each to \`${method}\`, a hook pushed to the shop's \`sounds\` (${path}:${lineAt(text, hookIndex)})`;
        for (const s of body.matchAll(STRING)) if (ids.has(s[1])) found.push({ id: s[1], file: fnPath, line: lineAt(fnText, at + s.index) });
      }
    }
  return { found, how };
};

/**
 * The hooks of the shop's code. Pure. `files`: [[path, text]]; `ids`: a Set of the ids looked for; `tapeId`:
 * the id `music.tape.id` stands for. Returns { plays: Map id -> [{ file, line, how }], stops: the same,
 * relays: [{ file, line, text }] }.
 */
export const shopHooks = (files, ids, tapeId = null) => {
  const plays = new Map();
  const stops = new Map();
  const relays = [];
  const put = (map, id, at) => {
    const list = map.get(id) ?? [];
    if (!list.some((p) => p.file === at.file && p.line === at.line)) list.push(at);
    map.set(id, list);
  };
  const shop = files.filter(([path]) => path.startsWith(SHOP_DIR)).map(([path, raw]) => [path, noComments(raw)]);
  for (const [path, text] of shop) {
    const hooks = [];
    for (const m of text.matchAll(/(?<![\w$])(?:this\.)?sounds\.push\(/g)) hooks.push({ index: m.index, at: m.index + m[0].length - 1, body: span(text, m.index + m[0].length - 1, "(", ")"), how: "a hook pushed to the shop's `sounds`" });
    for (const m of text.matchAll(/(?<![\w$.])sounds(?::\s*[\w$.<>[\]]+)?\s*[:=]\s*\[/g)) hooks.push({ index: m.index, at: m.index + m[0].length - 1, body: span(text, m.index + m[0].length - 1, "[", "]"), how: "a hook in a list `sounds` of the shop" });
    for (const h of hooks) {
      const stop = /\baction:\s*["'`]stop["'`]/.test(h.body);
      const found = [];
      for (const s of h.body.matchAll(STRING)) if (ids.has(s[1])) found.push([s[1], h.at + s.index]);
      if (tapeId && ids.has(tapeId) && TAPE_ID.test(h.body)) found.push([tapeId, h.at + h.body.search(TAPE_ID)]);
      // `{ id, ...}` or `id: NAME`: the name's own `const` just above the hook, read to its end.
      const name = /\{\s*id\s*[,}]/.test(h.body) ? "id" : (/\bid:\s*([A-Za-z_$][\w$]*)\s*[,}]/.exec(h.body)?.[1] ?? null);
      if (name && !found.length) {
        const before = text.slice(Math.max(0, h.index - 400), h.index);
        const at = before.search(new RegExp(`\\bconst\\s+${name}\\s*(?::[^=\\n]+)?=(?![\\s\\S]*\\bconst\\s+${name}\\s*(?::[^=\\n]+)?=)`));
        if (at >= 0) {
          const from = Math.max(0, h.index - 400) + at;
          const stmt = text.slice(from, text.indexOf(";", from) + 1);
          for (const s of stmt.matchAll(STRING)) if (ids.has(s[1])) found.push([s[1], from + s.index]);
        }
      }
      // `{ id, ...}` where `id` is what the hook's own method is handed (the shop's `heardNoise`, Dec 15, 2026): the
      // callers that hand it `X.id` for each X a function of the shop returns, and the ids that function holds.
      let how = h.how;
      if (name === "id" && !found.length) {
        const road = handedRoad(shop, path, text, h.index, ids);
        if (road) {
          how = road.how;
          for (const f of road.found) put(stop ? stops : plays, f.id, { file: f.file, line: f.line, how });
          if (road.found.length) continue;
        }
      }
      if (!found.length) {
        // An empty list is no hook; anything else the tool read no id from is told.
        if (!/^[[(]\s*[\])]$/.test(h.body)) relays.push({ file: path, line: lineAt(text, h.index), text: text.slice(h.index, h.index + 90).split("\n")[0].trim() });
        continue;
      }
      for (const [id, index] of found) put(stop ? stops : plays, id, { file: path, line: lineAt(text, index), how: h.how });
    }
  }
  return { plays, stops, relays };
};

/** The line of `needle` (a string or a regular expression) in a file of `files`, or 0. */
export const lineOf = (files, file, needle, after = null) => {
  const f = files.find(([p]) => p === file);
  if (!f) return 0;
  const text = noComments(f[1]);
  const start = after ? text.indexOf(after) : 0;
  if (start < 0) return 0;
  const at = typeof needle === "string" ? text.indexOf(needle, start) : text.slice(start).search(needle) + (text.slice(start).search(needle) < 0 ? 0 : start);
  return at < 0 || (typeof needle !== "string" && text.slice(start).search(needle) < 0) ? 0 : lineAt(text, at);
};

/**
 * The plays of the shop's hooks for these ids, each with the road's end in its words, and whether the road
 * stands: `broken` names what is not found when a hook plays an id and the road's end or the page's system is
 * missing (then nothing is counted). Pure.
 */
export const shopRoad = (files, ids, tapeId = null) => {
  const hooks = shopHooks(files, ids, tapeId);
  const endLine = lineOf(files, ROAD_END.file, ROAD_END.needs, ROAD_END.from);
  const pageLine = lineOf(files, PAGE_SYSTEMS.file, PAGE_SYSTEMS.needs);
  const broken = [];
  if (hooks.plays.size && !endLine) broken.push({ file: ROAD_END.file, from: ROAD_END.from });
  if (hooks.plays.size && !pageLine) broken.push({ file: PAGE_SYSTEMS.file, from: "shopSystem(" });
  const plays = new Map();
  if (!broken.length) for (const [id, list] of hooks.plays) plays.set(id, list.map((p) => ({ ...p, how: `${p.how}; ${ROAD_END.why} (${ROAD_END.file}:${endLine})` })));
  return { plays, stops: hooks.stops, relays: hooks.relays, endLine, pageLine, broken };
};
