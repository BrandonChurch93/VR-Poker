// One authorized invocation only. Stock project in a separate detached worktree.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync, statfsSync, openSync, writeSync, closeSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { dirname, resolve, relative, isAbsolute } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const root=realpathSync(process.argv[2]);
const head="a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed";
const tree="6a36c12f6ec0e412e5b52c7efd7543e567f5788b";
const base="d8a7906215f926f64056f2ef6f153a3d72aac60a";
const roots=["src/hands/moves.ts","src/hands/sources/mouse.ts","src/hands/state.ts","src/hands/system.ts",
  "src/main.ts","src/scenes/table/index.ts","src/shop/engine.ts","src/shop/hears.ts","src/shop/items.ts","src/shop/system.ts"];
const facts="src/core/facts.d.ts";
const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:16<<20,
  env:{...process.env,GIT_NO_LAZY_FETCH:"1"}}).trimEnd();
const file=f=>resolve(root,f);
const read=f=>readFileSync(file(f));
const json=f=>JSON.parse(read(f));
const free=()=>{const s=statfsSync(root);return s.bavail*s.bsize;};
const fd=openSync(new URL("./audit.jsonl",import.meta.url),"wx");
const record=entry=>writeSync(fd,JSON.stringify(entry)+"\n");
const t0=performance.now();
const now=()=>new Date().toISOString();
const paths=["src","tools","tests","vite.config.ts","tsconfig.json","package.json","package-lock.json",
  "config","script","sound/sounds.json","audio/FORMAT.json","public/faces/G5.15.json","public/audio/manifest.json",
  "parts/PARTS.json","kit/notes/third_reader/backed22.ts","pipeline"];
let diagnostics=0, api;
try {
  record({utc:now(),root,head,tree,base,roots,node:process.version,free:free()});
  assert.equal(git("rev-parse","HEAD"),head);
  assert.equal(git("rev-parse","HEAD^{tree}"),tree);
  assert.deepEqual(git("diff","--name-only",base,head,"--","src").split("\n"),roots);
  assert.equal(git("status","--porcelain","--untracked-files=all"),"?? node_modules");
  const expected=new Set(), verified=new Set();
  for(const row of git("ls-files","-t","-s","--",...paths).split("\n")){
    const [meta,f]=row.split("\t");
    const [flag,,blob]=meta.split(" ");
    if(/^(src|tests|tools)\/.*\.[cm]?tsx?$|^vite\.config\.ts$/.test(f)) expected.add(f);
    if(flag!=="H") continue;
    const bytes=read(f);
    assert.equal(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),blob,f);
    verified.add(f);
  }
  assert.equal(expected.size,2607);
  for(const f of expected) assert(verified.has(f),f);
  const lock=json("package-lock.json").packages;
  const deps=json("node_modules/.package-lock.json").packages;
  for(const [k,v] of Object.entries(deps)){
    assert.equal(v.version,lock[k].version,k);
    assert.equal(v.integrity,lock[k].integrity,k);
    assert.equal(json(k+"/package.json").version,v.version,k);
  }
  for(const [k,v] of Object.entries(lock)) if(k && !v.optional) assert(deps[k],k);
  for(const k of ["typescript","@typescript/typescript-linux-x64"]) assert.equal(deps["node_modules/"+k].version,"7.0.2");
  record({verified:verified.size,stockSources:expected.size,installed:Object.keys(deps).length,
    dependencies:realpathSync(file("node_modules")),ts:"7.0.2",config:json("tsconfig.json"),
    lock:git("rev-parse","HEAD:package-lock.json"),package:git("rev-parse","HEAD:package.json"),free:free(),utc:now()});
  assert(free()>=5*2**30);
  const req=createRequire(file("package.json"));
  const {API}=await import(pathToFileURL(req.resolve("typescript/unstable/sync")).href);
  api=new API({cwd:root});
  const projects=api.updateSnapshot({openProject:file("tsconfig.json")}).getProjects();
  assert.equal(projects.length,1);
  const [{program:p,checker:c,configFileName,rootFiles}]=projects;
  assert.equal(configFileName,file("tsconfig.json"));
  const options=p.getCompilerOptions(), names=p.getSourceFileNames();
  record({configFileName,roots:rootFiles.length,programFiles:names.length,options});
  const note=(stage,rows,source=null)=>{
    record({stage,source,rows});
    diagnostics+=rows.length;
  };
  note("config",p.getConfigFileParsingDiagnostics());
  note("program",p.getProgramDiagnostics());
  note("global",p.getGlobalDiagnostics());
  assert.deepEqual(new Set(rootFiles.map(n=>relative(root,file(n)))),expected);
  const library = n=>n.includes("/node_modules/");
  for(const name of names) if(!library(name)) assert(verified.has(relative(root,file(name))),name);
  for(const suffix of ["/node_modules/vite/client.d.ts","/node_modules/@types/node/index.d.ts"]){
    const found=names.find(n=>n.endsWith(suffix));
    assert(found && p.getSourceFile(found),suffix);
    record({context:found});
  }
  const todo=new Set([...roots,facts].map(file));
  let imports=0, external=0, ambient=0, local=0, refs=0;
  for(const f of todo){
    assert(isAbsolute(f) && verified.has(relative(root,f)),f);
    const sf=p.getSourceFile(f);
    assert(sf && sf.fileName===f,f);
    const source=relative(root,f);
    const nodes=sf.imports;
    const symbols=nodes.length?c.getSymbolAtLocation(nodes):[];
    assert.equal(symbols.length,nodes.length);
    for(const [i,node] of nodes.entries()){
      const specifier=node.text ?? node.getText(sf);
      const paths=[...new Set((symbols[i]?.declarations??[]).map(d=>d.path))];
      const edge={source,specifier,paths};
      if(!paths.length){record({...edge,kind:"unresolved"});throw Error(JSON.stringify(edge));}
      const classes=new Set();
      for(const path of paths){
        const dest=p.getSourceFile(path);
        if(!dest){record({...edge,kind:"missing"});throw Error(path);}
        const target=dest.fileName;
        if(library(target)){
          classes.add(specifier.endsWith("?url")?"Vite wildcard":"external declaration");
        }else{
          assert(verified.has(relative(root,target)),target);
          classes.add(dest.isDeclarationFile?"local ambient":target.endsWith(".json")?"local JSON":"local source");
          todo.add(target);
        }
      }
      imports++;
      if(classes.has("external declaration")) external++;
      if(classes.has("local ambient")||classes.has("Vite wildcard")) ambient++;
      if(classes.has("local source")||classes.has("local JSON")) local++;
      record({...edge,kind:[...classes]});
    }
    for(const ref of sf.referencedFiles){
      const dep=p.getSourceFile(resolve(dirname(f),ref.fileName));
      assert(dep,ref.fileName);
      record({source,ref,target:dep.fileName});
      if(!library(dep.fileName)) todo.add(dep.fileName);
      refs++;
    }
    record({source,imports:nodes.length,types:sf.typeReferenceDirectives,libs:sf.libReferenceDirectives});
  }
  const closure={imports,external,ambient,local,refs,checked:todo.size,
    json:[...todo].filter(f=>f.endsWith(".json")).length};
  record(closure);
  console.log(closure);
  for(const f of todo){
    const source=relative(root,f);
    note("syntax",p.getSyntacticDiagnostics(f),source);
    note("bind",p.getBindDiagnostics(f),source);
    note("semantic",p.getSemanticDiagnostics(f),source);
  }
  api.close();
  api=null;
  const result={complete:true,diagnostics,utc:now(),ms:performance.now()-t0,free:free()};
  record(result);
  console.log(result);
  if(diagnostics) process.exitCode=1;
} catch(e){
  record({complete:false,error:String(e),stack:e.stack,diagnostics,ms:performance.now()-t0,utc:now(),free:free()});
  console.error(e);
  process.exitCode=2;
} finally {
  api?.close();
  closeSync(fd);
}
