// Before submission, verify a clean detached X and the complete independently supplied site.tsv.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync,statfsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(dirname(fileURLToPath(import.meta.url)))
const sha=data=>createHash('sha256').update(data).digest('hex')
const expected=readFileSync('meta/site.tsv')
assert.equal(sha(expected),'8f65df5299f037418c3605d81b38d52ad0123eb2dc9cbdeb50a586bf9f220e9a')
const stamp=JSON.parse(readFileSync('X7/dist.stamp.json'))
const commit='39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb',tree='b43211cc19dd5d9dfa30b6544a0f7c2d03e57933'
assert.equal(stamp.commit,commit)
assert.equal(stamp.changes,'')
assert.equal(stamp.embedded,true)
assert.equal(stamp.lobbyStill,true)
assert.equal(stamp.index,sha(readFileSync('X7/site/index.html')))
const hc=JSON.parse(readFileSync('X7/hostcheck.json'))
assert(hc.pass && hc.lines.length===14 && hc.lines.every(l=>l.pass) && hc.commit===commit.slice(0,7))
assert.equal(hc.totalBytes,143851401)
assert.equal(sha(readFileSync('probe/iwer.min.js')),'954dbf377dd0dd192392cc891e6431b481c637c00cc0f12b7620ad07bfb6e844')
assert.equal(execFileSync('git',['rev-parse',commit+'^{tree}'],{encoding:'utf8'}).trim(),tree)
const digest=createHash('sha256')
process.chdir('X7/site')
const names=readdirSync('.',{recursive:true}).filter(f=>statSync(f).isFile()).sort()
let bytes=0
const manifest=names.map(f=>{
 const data=readFileSync(f)
 bytes+=data.length
 digest.update(f+'\n').update(data)
 return [f,data.length,sha(data)].join('\t')+'\n'
}).join('')
assert.equal(sha(manifest),sha(expected))
const siteHash=digest.digest('hex')
assert.equal(siteHash,'ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266')
assert.equal(names.length,127)
assert.equal(bytes,143851401)
const disk=statfsSync('.')
assert(disk.bavail*disk.bsize>5*2**30)
console.log(JSON.stringify({commit,tree,siteHash,manifestSha256:sha(manifest),files:names.length,bytes,index:stamp.index}))
