// No engine. Verify returned evidence against X's geometric definitions, the actual shown poses and consented payment.
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {dirname,join} from 'node:path'
import {watchButton,watchWrist,cuffRide,watchSeat} from '../../../../X7/src/hands/watch-seat'
import {watchSpots,farFromSpot} from '../../../../X7/src/hands/watch'
import {config} from '../../../../X7/src/core/config'
import {HAND,handPoints} from '../../../../X7/src/hands/skeleton'
import {dist,toRoom,toLocal,sub,dot} from '../../../../X7/src/hands/math'
const file=process.argv[2],report=JSON.parse(readFileSync(file,'utf8')),root=dirname(file)
const sha=data=>createHash('sha256').update(data).digest('hex')
const images=[]
for(const f of report.frames)for(const p of f.files){
 const data=readFileSync(join(root,p.file))
 assert(data.length===p.bytes&&sha(data)===p.sha256&&Math.max(...p.size)<=1280,p.file)
 images.push(p.file)
}
for(const name of readdirSync(root))assert(readFileSync(join(root,name)).length<2097152,name)
assert.equal(report.siteHash,'ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266')
assert.equal(report.manifestSha256,'8f65df5299f037418c3605d81b38d52ad0123eb2dc9cbdeb50a586bf9f220e9a')
const samples=report.milestones.map(s=>{
 const {label,tick,left,right,head,body}=s
 const wrist=watchWrist({hands:{left,right,head,more:{bodyWithHead:body,left:{shown:left.shown}}}},config)
 const dial=toRoom(wrist,watchButton(wrist,config).at)
 const tip=handPoints('right',right.wrist,right.pinch,right.curl).tips[1]
 const card=label.startsWith('contact-')?report.geometry.card[label.slice(8)]:null
 const contact=card?{gapMm:1e3*(dot(sub(tip,card.point),card.normal)-HAND.tipRadius),tip,
    expected:card.press,face:s.face,cardOpen:s.shop}:null
 const raised=label==='dial'||s.watch
 const wristInfo=raised?{buttonMm:1e3*dist(dial,tip),seatErrorMm:1e3*dist(watchSeat(wrist,config).p,report.geometry.seat.p),
    leaveMm:1e3*farFromSpot(toLocal(left.wrist,tip),watchSpots(config,wrist).leave),
    cuffRideMm:1e3*cuffRide(wrist,config),touch:s.touch,help:s.help,given:s.watchState?.given,touchingSince:s.watchState?.touchingSince}:null
 return {label,tick,cash:s.cash,sum:s.sum,reason:s.reason,...contact,...wristInfo}
})
const transitions=report.observer?.rows.filter((r,i,a)=>!i||r.help!==a[i-1].help||r.touch!==a[i-1].touch||
 r.watchState?.given!==a[i-1].watchState?.given||r.cash!==a[i-1].cash||r.reason!==a[i-1].reason)
 .map(({tick,help,touch,watchState,cash,reason})=>({tick,help,touch,given:watchState?.given,since:watchState?.touchingSince,cash,reason}))
// Observer collection ends with the last stereo frame. This predicts only the nominal
// approach, not samples of all XR frames, collisions, or the actual disputed tick.
const raised=report.milestones.find(s=>s.label==='help')
const next=report.milestones.find(s=>s.label==='above-leave')
const nominal=[]
if(raised&&next){
 const a=raised.command.right,b=next.command.right
 const sign=dot(a.q,b.q)+a.q[3]*b.q[3]<0?-1:1
 const dial=report.geometry.center
 for(let n=0;n<=30;n++){
  const u=n/30
  const p=a.p.map((x,i)=>x*(1-u)+u*b.p[i])
  const raw=a.q.map((x,i)=>x*(1-u)+u*b.q[i]*sign)
  const q=raw.map(x=>x/Math.hypot(...raw))
  const tip=handPoints('right',{p,q},raised.right.pinch,raised.right.curl).tips[1]
  nominal.push({n,mm:1000*dist(tip,dial)})
 }
}
console.log(JSON.stringify({images,samples,transitions,nominal},null,2))
