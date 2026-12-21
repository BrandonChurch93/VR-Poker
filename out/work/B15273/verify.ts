// Only observed data: compare exact T presented watch glass and solved right index.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname,join} from 'node:path'
import {watchButton,watchWrist} from './n/src/hands/watch-seat'
import {config} from '../../../src/core/config'
import {handPoints} from '../../../src/hands/skeleton'
import {dist,toRoom} from '../../../src/hands/math'
const file=process.argv[2], report=JSON.parse(readFileSync(file,'utf8'))
let photos=0
for(const f of report.frames)for(const p of f.files){
 const data=readFileSync(join(dirname(file),p.file))
 if(data.length!==p.bytes||createHash('sha256').update(data).digest('hex')!==p.sha256||Math.max(...p.size)>1280)throw Error(p.file)
 photos++
}
const geometry=report.milestones.filter(s=>['dial','approach','contact','help'].includes(s.label)).map(s=>{
 const {left,right,head,body}=s
 const wrist=watchWrist({hands:{left,right,head,more:{bodyWithHead:body,left:{shown:left.shown}}}},config)
 const dial=toRoom(wrist,watchButton(wrist,config).at)
 const tip=handPoints('right',right.wrist,right.pinch,right.curl).tips[1]
 return {label:s.label,tick:s.tick,dial,tip,distanceMm:1000*dist(dial,tip)}
})
console.log(JSON.stringify({photos,geometry},null,2))
