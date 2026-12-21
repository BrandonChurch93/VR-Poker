// Pure offline geometry and prices. Require unchanged bytes of these helpers and config at the candidate commit.
import {config as c} from '../../../src/core/config'
import {getHouseCardLayout} from '../../../src/shop/card'
import {cardPointOfUv,openCardFeltPose,quatOfEulerXYZ} from '../../../src/shop/touch'
const item=c.shop.items.find(i=>i.id==='camera')
if(item.price!==40 || item.category!=='Fun and games')throw Error("Catalog changed")
const grid=getHouseCardLayout({category:item.category,view:'grid',open:true} as any)
const detail=getHouseCardLayout({category:item.category,view:'detail',open:true,selectedItemId:item.id} as any)
const o=openCardFeltPose(),pose={...o,q:quatOfEulerXYZ(...o.rot),how:'open on the felt',heldBy:null} as const
const centers=r=>{
 const [u,v,x,y]=r.uv,mid=(u+x)/2,t=(v+y)/2
 return {press:r.press,uv:r.uv,center:cardPointOfUv(pose,mid,t),adjusted:cardPointOfUv(pose,mid+.08*(x-u),t+.06*(y-v))}
}
console.log(JSON.stringify({item,category:centers(grid.tabs.find(x=>x.id===item.category)),tile:centers(grid.tiles.find(x=>x.id===item.id)),buy:centers(detail.buy)}))
