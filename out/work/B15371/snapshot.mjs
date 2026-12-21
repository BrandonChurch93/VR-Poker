// Check the PLAYER site and clean source; publish no player files from this harness.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync,statfsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const commit="07f220cea07dc2136fb13d8bb90f7c05d52e7718",tree="29cef47b8e8cccb4b92c3454cac92ef1de6abac2"
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const read=path=>JSON.parse(readFileSync(path))
const sha=data=>createHash('sha256').update(data).digest('hex')
assert.equal(git('rev-parse','HEAD'),commit)
assert.equal(git('rev-parse','HEAD^{tree}'),tree)
assert.equal(git('status','--porcelain'),'')
assert.equal(git('rev-parse','HEAD:references/approved'),'4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798')
const stamp=read('out/work/play/dist.stamp.json'),build=read('out/work/play/build.json')
assert.equal(stamp.commit,commit)
assert.equal(stamp.changes,'')
assert(stamp.embedded && build.embedded && build.play && build.fails.length===0 && stamp.lobbyStill)
assert.equal(stamp.index,sha(readFileSync('out/work/play/site/index.html')))
const hashes={commit:git('rev-parse','--short','HEAD'),config:sha(readFileSync('config/showcase.json')),
  look:sha(readFileSync(read('config/showcase.json').look.file))}
const disk=statfsSync('.'),free=disk.bavail*disk.bsize
assert(free>5*2**30)
process.chdir('out/work/play/site')
const names=readdirSync('.',{recursive:true}).filter(f=>statSync(f).isFile()).sort()
let bytes=0
const h=createHash('sha256')
const manifest=names.map(name=>{
 const b=readFileSync(name)
 h.update(name+'\n').update(b); bytes+=b.length
 return [name,b.length,sha(b)].join('\t')+'\n'
}).join('')
assert.equal(names.length,build.files)
assert.equal(bytes,build.totalBytes)
console.log(JSON.stringify({commit,tree,index:stamp.index,hashes,bytes,device:"ed2ef785e79ca9104719ae0828cc4ee5a7ba2d03e9d59dc15c75c9879ee22c78",files:names.length,free,node:process.version,
  siteHash:h.digest('hex'),manifestSha256:sha(manifest)},null,2))
