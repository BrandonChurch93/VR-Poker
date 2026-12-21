async ({view,frame,tick,width,height,tier,preset})=>{
  // Browser expression for the operator's runner. No navigation, take mutation or retry.
  const aa='07f220cea07dc2136fb13d8bb90f7c05d52e7718'
  const v=window.vrPoker,c=document.querySelector('#view')
  await v.ready
  const before=v.info(),shop=view==='shop.things'
  if(!['sal.seat','room.v1','table.top','hands.seat','vince.seat','donnie.seat','shop.things'].includes(view)
     ||!before.views.includes(view))throw Error('No requested fixed view: '+view)
  if(frame!==(shop?4:0)||preset!==(shop?'show.things':'hand.before-draw')
     ||width!==2720||height!==1530||tier!=='film')throw Error('Unexpected capture request')
  const check=i=>{
    const h=i.hashes
    if(!/^[a-f0-9]{7,40}$/.test(h.commit)||!aa.startsWith(h.commit)
       ||h.config!=='3d02c4f1ecc29e5f5b276bf289e4aaa58d3cf542f89f97a8852d39cd8080f591'
       ||h.look!=='e592d9238f788de881a9e7deccc53e2bde2441c5f9ffaea37f42d15e94382a50')
      throw Error('Game is not pinned AA: '+JSON.stringify(h))
    if(i.mode!=='capture'||i.diagnostic!=='none'||i.tier!==tier||i.sceneTier!==tier
       ||i.samples!==16||i.seed!==1987||i.preset!==preset||i.tickHz!==60||i.captureFps!==30
       ||!Number.isInteger(i.take?.startTick)||i.take.frames<=frame||tick!==i.take.startTick+2*frame)
      throw Error('Unexpected game take, timing or tier: '+JSON.stringify([i.take,i.preset,i.seed,i.tier,i.sceneTier,tick]))
  }
  check(before)
  const gl=c.getContext('webgl2'),d=gl?.getExtension('WEBGL_debug_renderer_info')
  if(!d||gl.isContextLost())throw Error('Missing live hardware context')
  const renderer=gl.getParameter(d.UNMASKED_RENDERER_WEBGL)
  if(!/NVIDIA.*T4/i.test(renderer)||/swiftshader|llvmpipe|software/i.test(renderer))throw Error(renderer)
  if(before.format.width!==width||before.format.height!==height) v.setFormat(width,height)
  if(c.width!==width||c.height!==height||gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)
    throw Error('Wrong drawing buffer')
  const start=performance.now(),data=v.still(view,frame)
  gl.finish()
  const read=performance.now(),pixel=new Uint8Array(4)
  gl.readPixels(width>>1,height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  const end=performance.now(),error=gl.getError(),lost=gl.isContextLost()
  const info=v.info(),stats=v.stats(),w=v.state(),s=w.men.Sal
  check(info)
  if(w.tick!==tick||info.format.width!==width||info.format.height!==height
     ||stats.samples!==16||!(stats.calls>0)||!data.startsWith('data:image/png;base64,'))
    throw Error('Invalid still: '+JSON.stringify([tick,w.tick,stats,info.format]))
  const keys=['mode','seed','preset','take','format','tier','samples','sceneTier','versions','hashes','assets',
    'men','standIns','standInUnits','standInStatus','diagnostic','captions','plates','plateBoxes','mouths',
    'views','tickHz','captureFps','renderer','page']
  return {data,view,frame,tick,renderer,glsl:gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
    info:Object.fromEntries(keys.map(k=>[k,info[k]])),stats,center:Array.from(pixel),drawn:v.drawn(),
    error,lost,drawAndPngMs:read-start,readOnePixelMs:end-read,
    lamp:{on:w.room.lamp.on,level:w.room.lamp.level},stage:w.game.view?.stage,hand:w.game.view?.handNumber,
    sal:{action:s.action,variant:s.variant,since:s.actionSince,until:s.actionUntil,
      line:s.lineId,lineSince:s.lineSince,faceLine:s.faceLineId,faceLineUntil:s.faceLineUntil,
      tells:s.tells,temper:s.temper,cut:s.cut,busyUntil:s.busyUntil,carried:s.carried,lookAt:s.lookAt}}
}
