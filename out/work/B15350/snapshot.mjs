// Check the complete regular dist and clean source; publish no player files from this harness.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync,statfsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [commit,tree]=process.argv.slice(2)
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const read=path=>JSON.parse(readFileSync(path))
const sha=data=>createHash('sha256').update(data).digest('hex')
assert.equal(git('rev-parse','HEAD'),commit)
assert.equal(git('rev-parse','HEAD^{tree}'),tree)
assert.equal(git('status','--porcelain'),'')
assert.equal(git('rev-parse','HEAD:references/approved'),'4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798')
const stamp=read('dist.stamp.json'),build=read('out/work/build/build.json')
assert.equal(stamp.commit,commit)
assert.equal(stamp.changes,'')
assert(!stamp.embedded && !build.embedded && !build.play && stamp.lobbyStill)
assert.equal(stamp.index,sha(readFileSync('dist/index.html')))
const hashes={commit:git('rev-parse','--short','HEAD'),config:sha(readFileSync('config/showcase.json')),
  look:sha(readFileSync(read('config/showcase.json').look.file))}
const disk=statfsSync('.'),free=disk.bavail*disk.bsize
assert(free>5*2**30)
process.chdir('dist')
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
console.log(JSON.stringify({commit,tree,stamp,hashes,bytes,files:names.length,free,node:process.version,
  siteHash:h.digest('hex'),manifestSha256:sha(manifest)},null,2))
