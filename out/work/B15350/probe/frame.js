async ({view,frame,width,height,tier,tick})=>{
 const v=window.vrPoker,c=document.querySelector('#view'),gl=c.getContext('webgl2')
 const d=gl.getExtension('WEBGL_debug_renderer_info')
 if(!d||gl.isContextLost())throw Error('Missing live hardware context')
 const renderer=gl.getParameter(d.UNMASKED_RENDERER_WEBGL)
 if(!/NVIDIA.*T4/i.test(renderer)||/swiftshader|llvmpipe|software/i.test(renderer))throw Error(renderer)
 if(view!=='eyes'&&!v.info().views.includes(view))throw Error('Unsupported view '+view)
 const size=v.setFormat(width,height)
 if(size.width!==width||size.height!==height)throw Error('Rejected format')
 if(view==='sal.sheet'||view==='sal.faces')await v.prepareStudy(view)
 const start=performance.now(),data=v.still(view,frame)
 gl.finish()
 const read=performance.now(),pixel=new Uint8Array(4)
 gl.readPixels(width>>1,height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 const end=performance.now(),error=gl.getError()
 const info=v.info(),w=v.state(),s=w.men.Sal
 if(w.tick!==tick||info.tier!==tier||info.sceneTier!==tier||info.mode!=='capture'||info.diagnostic!=='none')
  throw Error('Wrong frame or tier: '+JSON.stringify([tick,w.tick,tier,info.sceneTier,info.mode,info.diagnostic]))
 const keys=['mode','seed','preset','take','format','tier','samples','sceneTier','versions','hashes','assets',
  'men','standIns','standInUnits','standInStatus','diagnostic','captions','plates','plateBoxes','mouths']
 return {data,view,frame,tick,renderer,glsl:gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
  info:Object.fromEntries(keys.map(k=>[k,info[k]])),stats:v.stats(),center:Array.from(pixel),
  error,lost:gl.isContextLost(),drawAndPngMs:read-start,readOnePixelMs:end-read,
  lamp:{on:w.room.lamp.on,level:w.room.lamp.level},stage:w.game.view?.stage,hand:w.game.view?.handNumber,
  sal:{action:s.action,variant:s.variant,since:s.actionSince,until:s.actionUntil,
   line:s.lineId,lineSince:s.lineSince,faceLine:s.faceLineId,faceLineUntil:s.faceLineUntil,
   tells:s.tells,temper:s.temper,cut:s.cut,busyUntil:s.busyUntil,carried:s.carried,lookAt:s.lookAt}}
}
