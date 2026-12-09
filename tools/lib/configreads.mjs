// B3427 (5): WHICH VALUES OF config/showcase.json A SET OF FILES READS, ASKED OF THE TYPE CHECKER ITSELF.
//
// The checker (TypeScript's own programming interface, typescript/unstable/sync) knows of every name in a file
// which key of the config it stands for, and of every expression whether its type is an object of the config,
// by the place of that key or object in config/showcase.json. So:
//   NAMED: a place names a key of the config (`c.clock.note`, `const { note } = c.clock`, `c.clock["note"]`):
//     the value under that key is read. Asked twice: of the name itself (which key is it), and of the object the
//     name is read from (which objects of the config may it be: the key is read of each of them).
//   FOLLOWED: an expression is an object of the config and what is done with it on the spot reads no value: a key
//     is read from it, it gets a plain name, it is tested, looped over, returned or passed on as the same type.
//     The walk goes on wherever that name, parameter or result stands next; the checker carries the type there.
//   HANDED ON: the object goes to something whose type is no longer the config's own. To a written shape
//     (an interface, `{ a: number }`): the keys that shape names are read, and so on down. To a type that holds
//     anything (any, unknown, a type left open <T>, Record<string, ...>), a spread into a call, a `for ... in`,
//     a text, or a use this file has no rule for: EVERYTHING under the object counts as read, and the place is
//     kept with its reason.
//   MERGED: two objects of the config of one shape put side by side (`[...radio, tape]`, `a ? x : y`, `x ?? y`, a
//     function that answers with either) get ONE type from the checker, the first one's. What is read of the one
//     whose type stays is counted as read of the other.
//   HELD: JSON.stringify, structuredClone, Object.values/entries/assign, postMessage, console.* and every cast to
//     any, unknown or a type with any key are looked at whatever they are given: an object of the config within
//     three keys of the thing handed over, or one that went to the written shape now cast on, counts as handed
//     on whole.
// What it cannot see (so the row that uses it says so): a key put together at run time on an object of the config
// reads only that object's own values in this count (`c.seat[name]`), not values further down; an object that
// HOLDS the config (a world, a bag of options) handed to a function that takes anything, other than the ones named
// under HELD; a file the caller does not name.
import fs from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const DIGITS = /^\d+$/;
/** `shop.items.3.name` -> `shop.items.*.name`: the objects of a list are one type to the checker. */
export const norm = (dotted) => dotted.split(".").map((part) => (DIGITS.test(part) ? "*" : part)).join(".");

export async function configReads({ root, files, config = "config/showcase.json", pathReaders = ["src/core/validate.ts"] }) {
  const require = createRequire(root + "/package.json");
  const { API, TypeFlags } = await import(pathToFileURL(require.resolve("typescript/unstable/sync")).href);
  const ast = await import(pathToFileURL(require.resolve("typescript/unstable/ast")).href);
  const K = ast.SyntaxKind; const CONFIG = root + "/" + config;
  const api = new API({ cwd: root });
  try {
    const project = api.updateSnapshot({ openProject: root + "/tsconfig.json" }).getProjects()[0]; const { program, checker } = project;
    const disk = JSON.parse(fs.readFileSync(CONFIG, "utf8"));
    const at = (p) => (p === "" ? disk : p.split(".").reduce((v, k) => (v !== null && typeof v === "object" ? v[k] : undefined), disk));
    const isLeaf = (v) => v === null || typeof v !== "object" || (Array.isArray(v) && !v.some((x) => x !== null && typeof x === "object"));
    // where each object and each key of the config stands in its file
    const objAt = new Map(); const propAt = new Map();
    const walkJson = (n, p) => {
      if (n.kind === K.ObjectLiteralExpression) { objAt.set(n.pos, p); for (const pr of n.properties) { const c = p === "" ? pr.name.text : p + "." + pr.name.text; propAt.set(pr.pos, c); walkJson(pr.initializer, c); } }
      else if (n.kind === K.ArrayLiteralExpression) n.elements.forEach((e, i) => walkJson(e, p + "." + i));
    };
    const json = program.getSourceFile(CONFIG); if (!json) throw new Error(`${config} is not a file of the project`);
    walkJson(json.statements[0].expression, "");
    const lower = (s) => s.replace(/\\/g, "/").toLowerCase(); const configLower = lower(CONFIG);
    const inConfig = (d) => lower(d.path) === configLower;
    const posOf = new Map(); const pos = (d) => { const k = d.path + "#" + d.index + "#" + d.kind; if (!posOf.has(k)) posOf.set(k, d.resolve(project)?.pos); return posOf.get(k); };
    const keysOfSymbol = (s) => (s ? (s.declarations ?? []).filter((d) => d.kind === K.PropertyAssignment && inConfig(d)).map((d) => propAt.get(pos(d))).filter((x) => x !== undefined) : []);
    const derived = new Map(); // an object written in a file with an object of the config spread into it: file:pos -> the config's objects
    let cfgMemo = new Map();
    const cfg = (type) => { // the objects of the config this type is
      if (!type) return []; if (cfgMemo.has(type.id)) return cfgMemo.get(type.id); cfgMemo.set(type.id, []);
      let out = [];
      if (type.isUnionType() || type.isIntersectionType()) out = type.getTypes().flatMap((t) => cfg(t));
      else if (type.flags & TypeFlags.Object) {
        if (checker.isArrayType(type) || checker.isTupleType(type)) out = checker.getTypeArguments(type).flatMap((t) => cfg(t));
        else for (const d of type.getSymbol()?.declarations ?? []) { if (d.kind !== K.ObjectLiteralExpression) continue; if (inConfig(d)) { const o = objAt.get(pos(d)); if (o !== undefined) out.push(o); } else if (derived.size) out.push(...(derived.get(lower(d.path) + ":" + pos(d)) ?? [])); }
      }
      out = [...new Set(out)]; cfgMemo.set(type.id, out); return out;
    };
    const WEAK = TypeFlags.Any | TypeFlags.Unknown | TypeFlags.TypeParameter | TypeFlags.NonPrimitive;
    const NOTHING = TypeFlags.Undefined | TypeFlags.Null | TypeFlags.Void | TypeFlags.Never;
    const named = new Map(); const handed = new Map(); const sites = new Set(); const twins = []; /* [the object whose type stays, the object of the same shape the checker merges into it, where] */ const noRule = new Map(); const counts = { files: 0, places: 0, objects: 0 };
    const mark = (m, p, site) => { const k = norm(p); if (!m.has(k)) m.set(k, []); const l = m.get(k); if (l.length < 4 && !l.includes(site)) l.push(site); };
    const show = (tt) => checker.typeToString(tt).replace(/\s+/g, " ").slice(0, 60);
    /** The object `o` of the config goes to the type `tt`: what of it is read there. */
    const handOn = (o, tt, site, why, depth = 0) => {
      if (!tt) return mark(handed, o, `${site} ${why}, to a type the checker does not give`);
      if (cfg(tt).some((x) => norm(x) === norm(o))) return;
      if (tt.flags & NOTHING) return;
      if (tt.flags & WEAK) return mark(handed, o, `${site} ${why}, to a type that holds anything (${show(tt)})`);
      if (tt.isUnionType() || tt.isIntersectionType()) { for (const m of tt.getTypes()) handOn(o, m, site, why, depth); return; }
      const v = at(o);
      if ((tt.flags & TypeFlags.Object) && !Array.isArray(v) && (checker.isArrayType(tt) || checker.isTupleType(tt))) { for (const el of checker.getTypeArguments(tt)) handOn(o, el, site, why, depth + 1); return; } // one of a list's objects, the list goes to a list
      if (!(tt.flags & TypeFlags.Object) || depth > 8) return mark(handed, o, `${site} ${why}, to ${show(tt)}`);
      if (Array.isArray(v)) {
        if (!checker.isArrayType(tt) && !checker.isTupleType(tt)) return mark(handed, o, `${site} ${why}, to ${show(tt)}`);
        const el = checker.getTypeArguments(tt)[0]; v.forEach((x, i) => { if (x !== null && typeof x === "object") handOn(o + "." + i, el, site, why, depth + 1); }); return;
      }
      if (checker.getIndexInfosOfType(tt).length) return mark(handed, o, `${site} ${why}, to a type with any key (${show(tt)})`);
      into.set(tt.id, [...new Set([...(into.get(tt.id) ?? []), o])]);
      for (const prop of checker.getPropertiesOfType(tt)) {
        const child = v?.[prop.name]; if (child === undefined) continue; const c = o === "" ? prop.name : o + "." + prop.name;
        if (isLeaf(child)) { mark(named, c, `${site} ${why}, to ${show(tt)}, which names the key`); continue; }
        const pt = checker.getTypeOfSymbol(prop);
        if (Array.isArray(child)) { const el = pt && (checker.isArrayType(pt) || checker.isTupleType(pt)) ? checker.getTypeArguments(pt)[0] : undefined; child.forEach((x, i) => { if (x !== null && typeof x === "object") handOn(c + "." + i, el ?? pt, site, why, depth + 1); }); }
        else handOn(c, pt, site, why, depth + 1);
      }
    };
    const into = new Map(); // a written shape an object of the config went to: the shape's type -> the objects
    const holdsMemo = new Map();
    const holds = (type, depth) => { // the objects of the config within `depth` keys of this type
      if (!type) return []; const own = [...cfg(type), ...(into.get(type.id) ?? [])]; if (own.length || depth === 0) return own;
      const k = type.id + ":" + depth; if (holdsMemo.has(k)) return holdsMemo.get(k); holdsMemo.set(k, []);
      let out = [];
      if (type.isUnionType() || type.isIntersectionType()) out = type.getTypes().flatMap((t) => holds(t, depth));
      else if (type.flags & TypeFlags.Object) {
        if (checker.isArrayType(type) || checker.isTupleType(type)) out = checker.getTypeArguments(type).flatMap((t) => holds(t, depth));
        else { const props = checker.getPropertiesOfType(type); if (props.length <= 80) { const ts = props.length ? checker.getTypeOfSymbol(props) : []; out = ts.flatMap((t) => holds(t, depth - 1)); } }
      }
      out = [...new Set(out)]; holdsMemo.set(k, out); return out;
    };
    const EXPR = new Set([K.Identifier, K.PropertyAccessExpression, K.ElementAccessExpression, K.CallExpression, K.NewExpression, K.ParenthesizedExpression, K.NonNullExpression, K.AsExpression, K.SatisfiesExpression, K.TypeAssertionExpression, K.ConditionalExpression, K.BinaryExpression, K.AwaitExpression, K.ArrayLiteralExpression, K.ObjectLiteralExpression, K.ThisKeyword, K.YieldExpression]);
    const FOLLOWED = new Set([K.NonNullExpression, K.ParenthesizedExpression, K.SatisfiesExpression, K.AwaitExpression, K.ConditionalExpression, K.IfStatement, K.WhileStatement, K.DoStatement, K.ForStatement, K.PrefixUnaryExpression, K.TypeOfExpression, K.VoidExpression, K.ExpressionStatement, K.ArrayLiteralExpression, K.ExportAssignment, K.ExportSpecifier, K.ImportSpecifier, K.ImportClause, K.NamespaceImport, K.TypeQuery, K.QualifiedName, K.BindingElement, K.ForOfStatement, K.CaseClause, K.SwitchStatement, K.TypeReference, K.TypeAliasDeclaration, K.ExpressionWithTypeArguments, K.YieldExpression]);
    const QUIET = new Set([K.QuestionQuestionToken, K.BarBarToken, K.AmpersandAmpersandToken, K.CommaToken, K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken, K.EqualsEqualsToken, K.ExclamationEqualsToken, K.InstanceOfKeyword, K.QuestionQuestionEqualsToken, K.BarBarEqualsToken, K.AmpersandAmpersandEqualsToken]);
    const HELD = /^(JSON\.stringify|structuredClone|Object\.(values|entries|assign|fromEntries)|console\.\w+|(\w+\.)*postMessage)$/;
    // each file once: its places
    const read = [];
    for (const rel of files) {
      const sf = program.getSourceFile(root + "/" + rel); if (!sf) continue; counts.files++;
      const text = sf.text; const starts = [0]; for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
      const lineOf = (n) => { let p = n.pos; while (p < n.end && /\s/.test(text[p])) p++; let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= p) lo = mid; else hi = mid - 1; } return lo + 1; };
      const f = { rel, text, site: (n) => `${rel}:${lineOf(n)}`, ids: [], cands: [], patterns: [], spreads: [], held: [], casts: [] };
      const castOn = (n) => { let up = n.parent; while (up.kind === K.ParenthesizedExpression) up = up.parent; return (up.kind === K.AsExpression || up.kind === K.TypeAssertionExpression) && up.type.kind !== K.AnyKeyword && up.type.kind !== K.UnknownKeyword; }; // `x as unknown as Shape`: judged by Shape
      const visit = (n) => {
        if (n.kind === K.Identifier || ((n.kind === K.StringLiteral || n.kind === K.NoSubstitutionTemplateLiteral) && n.parent.kind === K.ElementAccessExpression && n.parent.argumentExpression === n)) f.ids.push(n);
        if (EXPR.has(n.kind)) f.cands.push(n);
        if (n.kind === K.ObjectBindingPattern) f.patterns.push(n);
        if (n.kind === K.SpreadAssignment) f.spreads.push(n);
        if (n.kind === K.CallExpression && HELD.test(text.slice(n.expression.pos, n.expression.end).trim())) for (const a of n.arguments) f.held.push([a.kind === K.SpreadElement ? a.expression : a, text.slice(n.expression.pos, n.expression.end).trim()]);
        if ((n.kind === K.AsExpression || n.kind === K.TypeAssertionExpression) && !castOn(n)) { let inner = n.expression; while (inner.kind === K.ParenthesizedExpression || inner.kind === K.AsExpression || inner.kind === K.TypeAssertionExpression) inner = inner.expression; f.casts.push([inner, n.type]); }
        n.forEachChild(visit);
      };
      sf.forEachChild(visit); counts.places += f.cands.length;
      f.types = f.cands.length ? checker.getTypeAtLocation(f.cands) : [];
      read.push(f);
    }
    // an object of the config spread into a new object: the new object is followed as that object
    for (let round = 0; round < 6; round++) {
      let grew = false;
      for (const f of read) {
        if (!f.spreads.length) continue; const ts = checker.getTypeAtLocation(f.spreads.map((s) => s.expression));
        f.spreads.forEach((s, i) => { const ps = cfg(ts[i]); if (!ps.length) return; const k = lower(root + "/" + f.rel) + ":" + s.parent.pos; const had = derived.get(k) ?? []; const now = [...new Set([...had, ...ps])]; if (now.length > had.length) { derived.set(k, now); grew = true; } });
      }
      if (!grew) break; cfgMemo = new Map(); holdsMemo.clear();
    }
    for (const f of read) {
      const { rel, text, site } = f; const reader = pathReaders.includes(rel);
      // NAMED
      const syms = f.ids.length ? checker.getSymbolAtLocation(f.ids) : [];
      f.ids.forEach((n, i) => { for (const p of keysOfSymbol(syms[i])) { mark(named, p, `${site(n)} names the key`); sites.add(`${site(n)}:${p.split(".").pop()}`); } });
      if (f.patterns.length) {
        const ts = checker.getTypeAtLocation(f.patterns);
        f.patterns.forEach((pat, i) => { for (const el of pat.elements) { if (el.dotDotDotToken || !ts[i]) continue; const key = (el.propertyName ?? el.name).text; if (typeof key !== "string") continue; for (const p of keysOfSymbol(checker.getPropertyOfType(ts[i], key))) { mark(named, p, `${site(el)} takes the key out by name`); sites.add(`${site(el)}:${key}`); } } });
      }
      if (reader) continue; // the startup check takes the whole config and reads by the paths it writes in quotes: the caller counts those
      // FOLLOWED or HANDED ON
      const byName = (objects, key, n) => { for (const o of objects) { const v = at(o); if (v !== null && typeof v === "object" && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, key)) { mark(named, o === "" ? key : o + "." + key, `${site(n)} names the key`); sites.add(`${site(n)}:${key}`); } } };
      if (f.patterns.length) { const ts = checker.getTypeAtLocation(f.patterns); f.patterns.forEach((pat, i) => { const ps = cfg(ts[i]); if (ps.length) for (const el of pat.elements) { const key = el.dotDotDotToken ? undefined : (el.propertyName ?? el.name).text; if (typeof key === "string") byName(ps, key, el); } }); }
      const typeOf = new Map(f.cands.map((c, i) => [c, f.types[i]]));
      // Two objects of the config of one shape, put side by side (a list, a choice, a function's answers): the checker keeps one type for both. What is read of the one that stays is read of the other.
      const merged = (ps, tt, n) => { const kept = cfg(tt); const keptN = kept.map(norm); for (const o of ps) if (kept.length && !keptN.includes(norm(o))) for (const k of kept) twins.push([norm(k), norm(o), site(n)]); };
      const answerOf = (n) => { let fn = n.parent; while (fn && ![K.ArrowFunction, K.FunctionDeclaration, K.FunctionExpression, K.MethodDeclaration, K.GetAccessor].includes(fn.kind)) fn = fn.parent; const sig = fn ? checker.getSignatureFromDeclaration(fn) : undefined; return sig ? checker.getReturnTypeOfSignature(sig) : undefined; };
      f.cands.forEach((n, i) => {
        const ps = cfg(f.types[i]); if (!ps.length) return; counts.objects++;
        const p = n.parent; if (p.name === n) return;
        const all = (why) => { for (const o of ps) mark(handed, o, `${site(n)} ${why}`); };
        const sink = (tt, why) => { for (const o of ps) handOn(o, tt, site(n), why); };
        switch (p.kind) {
          case K.PropertyAccessExpression: return byName(ps, p.name.text, p.name); // the key read from it, of every object of the config this may be (`[...radio, tape].map((t) => t.title)`)
          case K.ElementAccessExpression: {
            if (p.expression !== n) return all("is used as a key");
            const a = p.argumentExpression; if (a.kind === K.StringLiteral || a.kind === K.NumericLiteral || a.kind === K.NoSubstitutionTemplateLiteral) return byName(ps, a.text, a);
            for (const o of ps) { const v = at(o); if (v !== null && typeof v === "object" && !Array.isArray(v)) for (const k of Object.keys(v)) if (isLeaf(v[k])) mark(named, o === "" ? k : o + "." + k, `${site(n)} reads a key worked out at run time`); }
            return;
          }
          case K.VariableDeclaration: case K.Parameter: case K.PropertyDeclaration: {
            if (p.initializer !== n) return;
            if (p.name.kind === K.ObjectBindingPattern && p.name.elements.some((e) => e.dotDotDotToken)) return all("gives the rest of its keys to a name (...)");
            return p.type ? sink(checker.getTypeFromTypeNode(p.type), "is given to a name of a written type") : undefined;
          }
          case K.CallExpression: case K.NewExpression: {
            if (p.expression === n) return;
            const callee = text.slice(p.expression.pos, p.expression.end).trim().replace(/\s+/g, " ").slice(0, 40);
            if (callee === "Object.keys") return; // the keys' names, no value
            const sig = checker.getResolvedSignature(p);
            if (sig?.declaration && pathReaders.some((r) => lower(sig.declaration.path) === lower(root + "/" + r))) return;
            const decl = sig?.declaration?.resolve(project); const open = (decl?.typeParameters ?? []).map((t) => t.name.text);
            if (decl && open.length) {
              const idx = (p.arguments ?? []).indexOf(n); const par = decl.parameters[Math.min(idx, decl.parameters.length - 1)];
              const src = program.getSourceFile(sig.declaration.path)?.text ?? ""; const written = par?.type ? src.slice(par.type.pos, par.type.end) : "";
              if (!par?.type || open.some((name) => new RegExp(`\\b${name}\\b`).test(written))) return all(`is an argument of ${callee}, whose parameter is of a type left open (<${open.join(", ")}>)`);
            }
            return sink(checker.getContextualType(n), `is an argument of ${callee}`);
          }
          case K.AsExpression: case K.TypeAssertionExpression: {
            let outer = p; while ((outer.parent.kind === K.AsExpression || outer.parent.kind === K.TypeAssertionExpression || outer.parent.kind === K.ParenthesizedExpression) && (outer.kind === K.ParenthesizedExpression || outer.type.kind === K.UnknownKeyword || outer.type.kind === K.AnyKeyword)) outer = outer.parent;
            return outer.type ? sink(checker.getTypeFromTypeNode(outer.type), "is cast") : all("is cast to a type that holds anything");
          }
          case K.ReturnStatement: case K.ArrowFunction: { if (p.kind === K.ArrowFunction && p.body !== n) return; const c = checker.getContextualType(n); return c ? sink(c, "is returned") : merged(ps, answerOf(n), n); }
          case K.PropertyAssignment: case K.ShorthandPropertyAssignment: { const c = checker.getContextualType(n); return c ? sink(c, "is put into a new object") : undefined; }
          case K.BinaryExpression: {
            const op = p.operatorToken.kind;
            if (op === K.EqualsToken) return p.right === n ? sink(checker.getTypeAtLocation(p.left), "is assigned") : undefined;
            if (QUIET.has(op)) return merged(ps, typeOf.get(p), n);
            if (op === K.InKeyword) return; // `"key" in object`: a key's name, no value
            return all(`stands beside ${K[op]}`);
          }
          case K.SpreadAssignment: return; // followed: the new object is taken as this one (above)
          case K.SpreadElement: return p.parent.kind === K.ArrayLiteralExpression ? merged(ps, typeOf.get(p.parent), n) : all("is spread into a call (...)");
          case K.ArrayLiteralExpression: case K.ConditionalExpression: return merged(ps, typeOf.get(p), n);
          case K.ForInStatement: return p.expression === n ? all("has its keys walked (for ... in)") : undefined;
          case K.TemplateSpan: return all("is written into a text");
          default: if (FOLLOWED.has(p.kind)) return; noRule.set(K[p.kind], (noRule.get(K[p.kind]) ?? 0) + 1); return all(`is used in a way the row has no rule for (${K[p.kind]})`);
        }
      });
    }
    // What is read of an object is read of the object of the same shape the checker merged into it.
    for (let round = 0, grew = true; grew && round < 8; round++) {
      grew = false;
      for (const [kept, other, where] of twins) for (const m of [named, handed]) for (const [q, places] of [...m]) {
        if (q !== kept && !q.startsWith(kept + ".")) continue; const twin = other + q.slice(kept.length); if (m.has(twin)) continue;
        m.set(twin, [`${places[0]} (of ${kept}; ${other} is of the same shape and the checker keeps one type for both, at ${where})`]); grew = true;
      }
    }
    // HELD: after every object is followed, so that a written shape an object went to is known wherever it is cast on or handed over
    const anyKey = (tt) => !tt || (tt.flags & WEAK) !== 0 || (tt.isUnionType() || tt.isIntersectionType() ? tt.getTypes().some(anyKey) : (tt.flags & TypeFlags.Object) !== 0 && !checker.isArrayType(tt) && !checker.isTupleType(tt) && checker.getIndexInfosOfType(tt).length > 0);
    for (const f of read) {
      if (pathReaders.includes(f.rel)) continue;
      if (f.held.length) { const ts = checker.getTypeAtLocation(f.held.map((h) => h[0])); f.held.forEach(([n, how], i) => { for (const o of holds(ts[i], 3)) mark(handed, o, `${f.site(n)} is handed to ${how}`); }); }
      if (f.casts.length) {
        const ts = checker.getTypeAtLocation(f.casts.map((c) => c[0]));
        f.casts.forEach(([n, typeNode], i) => {
          if (!ts[i] || cfg(ts[i]).length) return; // an object of the config itself: judged where it is followed
          const got = holds(ts[i], 3); if (!got.length) return;
          const tt = checker.getTypeFromTypeNode(typeNode); if (!anyKey(tt)) return;
          for (const o of got) mark(handed, o, `${f.site(n)} holds it, or is a shape it went to, and is cast to a type with any key (${f.text.slice(typeNode.pos, typeNode.end).trim().replace(/\s+/g, " ").slice(0, 50)})`);
        });
      }
    }
    return { named, handed, sites, noRule: [...noRule], counts: { ...counts, spreadObjects: derived.size, twins: new Set(twins.map((t) => t[0] + " " + t[1])).size } };
  } finally { api.close(); }
}
