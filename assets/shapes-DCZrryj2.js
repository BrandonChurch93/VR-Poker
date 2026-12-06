import{$i as e,$n as t,Ai as n,Ar as r,Di as i,Ei as a,Gi as o,Gr as s,Hr as c,Ii as l,Ir as u,Ji as d,Jr as f,Ki as p,Lr as m,Mi as h,Nr as g,Pr as _,Ri as v,Rr as y,Rt as b,Ti as x,Ui as S,Ur as C,Wr as w,Yi as T,Yr as E,ai as D,ar as O,at as k,ci as A,cr as j,ct as M,dt as ee,ea as te,ei as N,er as P,et as F,fi as ne,fr as re,ft as ie,gi as ae,hi as I,ht as oe,ii as se,ir as L,it as ce,jr as R,li as z,lr as B,lt as le,mi as ue,mt as de,ni as fe,nr as pe,nt as V,oi as H,or as U,ot as W,pr as G,pt as me,qi as K,ri as he,rr as ge,rt as _e,si as q,sr as J,st as Y,tt as ve,ur as X,ut as ye,wi as be,xi as xe,zr as Se}from"./index-DHrnDnii.js";var Ce=new Set([`eyeball_L`,`eyeball_R`]),we=`#include <lights_pars_begin>`,Te=`#include <lights_fragment_end>`,Ee=(e,t,n=[0,0])=>{if(!e.includes(we)||!e.includes(Te))throw Error(`three.js physical fragment shader anchors missing for B532 eyesPoint`);let r=1-t.cornea,i=r*r,a=t.roughness,o=n[0],s=n[1],c=[we,`uniform vec3 uEyeBulbPos;`,`uniform vec3 uEyeBulbColor;`,`uniform mat3 normalMatrix;`,`uniform mat4 modelViewMatrix;`].join(`
`),l=[Te,`#ifdef STANDARD`,`{`,`  reflectedLight.directSpecular = vec3( 0.0 );`,`  #ifdef USE_CLEARCOAT`,`  clearcoatSpecularDirect = vec3( 0.0 );`,`  #endif`,`  float wEyeLum = max( uEyeBulbColor.r, max( uEyeBulbColor.g, uEyeBulbColor.b ) );`,`  if ( wEyeLum > 0.0 ) {`,`    vec3 wBulbView = ( viewMatrix * vec4( uEyeBulbPos, 1.0 ) ).xyz;`,`    vec3 wLightDir = normalize( wBulbView - geometryPosition );`,`    vec3 wForward = normalize( normalMatrix * vec3( ${o.toFixed(6)}, ${s.toFixed(6)}, 1.0 ) );`,`    vec3 wHalf = normalize( wLightDir + geometryViewDir );`,`    float wLean = dot( wHalf, wForward );`,`    if ( wLean > 0.0 ) {`,`      vec3 wAt = ( sqrt( ${i.toFixed(6)} * ( wLean * wLean - 1.0 ) + 1.0 ) - ${r.toFixed(6)} * wLean ) * wHalf + ${r.toFixed(6)} * wForward;`,`      vec3 wBall = normalize( geometryPosition - modelViewMatrix[ 3 ].xyz );`,`      vec3 wCornea = wBall - wAt + wHalf;`,`      wCornea /= max( length( wCornea ), 0.0001 );`,`      PhysicalMaterial wWet = material;`,`      wWet.roughness = ${a.toFixed(6)};`,`      #ifdef USE_CLEARCOAT`,`      wWet.clearcoatRoughness = ${a.toFixed(6)};`,`      #endif`,`      IncidentLight wEyeLight;`,`      wEyeLight.direction = wLightDir;`,`      wEyeLight.color = uEyeBulbColor;`,`      wEyeLight.visible = true;`,`      vec3 wGiven = reflectedLight.directDiffuse;`,`      RE_Direct( wEyeLight, geometryPosition, wCornea, geometryViewDir, wCornea, wWet, reflectedLight );`,`      reflectedLight.directDiffuse = wGiven;`,`    }`,`  }`,`}`,`#endif`].join(`
`);return e.replace(we,c).replace(Te,l)},De=(e,t,n,r)=>{if(!n)return 0;let i=0,a=e=>{let t=e;for(;t;){if(t.name===`sal.built`)return!0;t=t.parent}return!1},o=(e,a)=>{if(r.has(e)||(r.add(e),!e.isMeshStandardMaterial)||e.defines&&`W_EYE_OWN_POINT`in e.defines)return;let o=e.onBeforeCompile,s=e.customProgramCacheKey,c=`|world.eye-point.${n.cornea.toFixed(3)}.${n.roughness.toFixed(3)}.${a[0].toFixed(3)}.${a[1].toFixed(3)}`;e.onBeforeCompile=(r,i)=>{o&&o.call(e,r,i),r.uniforms.uEyeBulbPos=t.uEyeBulbPos,r.uniforms.uEyeBulbColor=t.uEyeBulbColor,r.fragmentShader=Ee(r.fragmentShader,n,a)},e.customProgramCacheKey=()=>`${s?s.call(e):``}${c}`,e.needsUpdate=!0,i++},s=(e,t)=>{if(e.isMesh&&e.material){if(Array.isArray(e.material))for(let n of e.material)o(n,t);else o(e.material,t)}};return e.traverse(e=>{if(!Ce.has(e.name))return;let t=a(e)?n.salBias:[0,0];e.isMesh?s(e,t):e.traverse(e=>{e.isMesh&&s(e,t)})}),i},Oe=(e,t)=>{let n=te.lightGroups,r=new s(n.lamp.colour),i={uEyeBulbPos:{value:new d},uEyeBulbColor:{value:new d}},a=new WeakSet,o=0,c=0,l=new WeakSet,u=0,f=0,p={value:new d(0,0,0)},m=new Set([`left_hand`,`right_hand`,`left_hand_clay`,`right_hand_clay`]),h=new WeakSet,g=0,y=0,b={value:new d(0,0,0)},S={value:new d(0,0,0)},C=typeof location>`u`?null:new URLSearchParams(location.search),w=C?.get(`mengrade`)===`0`,T=C?.get(`salrim`)===`0`,E=C?.get(`salhand`)===`0`,D=C?.get(`donniewrap`)===`0`,O=C?.get(`donniehair`)===`0`,k=C?.get(`menhands`)===`0`,A={"vince.built.clay":{scale:`vec3(0.720, 0.525, 0.325)`,mask:null},vince_clay_skin:{scale:`vec3(0.720, 0.525, 0.325)`,mask:null},vince_painted:{scale:`vec3(0.790, 0.670, 0.520)`,mask:`smoothstep(0.24, 0.34, diffuseColor.r - diffuseColor.b) * smoothstep(0.10, 0.16, diffuseColor.b)`},"donnie.built.clay":{scale:`vec3(0.760, 0.645, 0.525)`,mask:null},donnie_clay_skin:{scale:`vec3(0.760, 0.645, 0.525)`,mask:null},donnie_painted:{scale:`vec3(0.760, 0.675, 0.605)`,mask:`smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)`}},j=new WeakSet,ee=0,N=0,P={value:0},F={donnie_clay_face:.05},re={value:0},ae={value:0},I=new WeakSet,se=0,L=0,ce=new WeakSet,R=0,z=0,B={value:0},ue={"clay_head.004":{strength:.57,feltLo:-.28,feltHi:.52,shadowHi:.34,shadowLo:.02,downCap:.22,pitchFade:.78},clay_head:{strength:.28,feltLo:-.24,feltHi:.52,shadowHi:.3,shadowLo:.02,downCap:.42,pitchFade:.85},donnie_clay_face:{strength:.22,feltLo:.2,feltHi:.64,shadowHi:.16,shadowLo:.015,downCap:.55,pitchFade:.85}},pe=new fe;pe.name=`world.lights`;let V=ie(n.lamp),H=new v(new s(n.lamp.colour),0,n.lamp.reachM,ne.degToRad(V.angleDegrees),V.softness,2);H.name=`world.light.lamp`,H.castShadow=!0,H.shadow.mapSize.set(n.lamp.shadowMapPx,n.lamp.shadowMapPx),H.shadow.bias=n.lamp.shadowBias,H.shadow.normalBias=n.lamp.shadowNormalBias,H.shadow.focus=V.shadowFocus,H.shadow.radius=n.lamp.shadowRadius,H.shadow.camera.near=.05,H.shadow.camera.far=n.lamp.reachM;let U=new v(new s(n.lamp.colour),0,0,ne.degToRad(n.lamp.wide.angleDegrees),n.lamp.wide.softness,n.lamp.wide.decay);U.name=`world.light.lamp-wide`,U.castShadow=!1;let W=te.lightGroups.lamp.men.top.shadow,G=(e,t,r=!1)=>{let i=new v(new s(n.lamp.colour),0,0,ne.degToRad(t.angleDegrees),t.softness,t.decay);return i.name=e,i.castShadow=!1,r&&W&&(i.shadow.mapSize.set(W.mapPx,W.mapPx),i.shadow.bias=W.bias,i.shadow.normalBias=W.normalBias,i.shadow.radius=W.radius,i.shadow.intensity=W.intensity,i.shadow.camera.near=W.nearM,i.shadow.camera.far=W.farM),pe.add(i,i.target),i},K=de(),ge={sal:{top:G(`world.light.man-top-sal`,K.top,!0),fill:G(`world.light.man-fill-sal`,K.fill)},vince:{top:G(`world.light.man-top-vince`,K.top,!0),fill:G(`world.light.man-fill-vince`,K.fill)},donnie:{top:G(`world.light.man-top-donnie`,K.top,!0),fill:G(`world.light.man-fill-donnie`,K.fill)}},_e=new x(new s(n.neon.colour),0,n.neon.reachM,2);_e.name=`world.light.neon`,_e.position.set(t[0],t[1],t[2]);let q=new he(new s(n.fill.sky),new s(n.fill.ground),0);q.name=`world.light.fill`;let J=new he(new s(n.lamp.bounce.sky),new s(n.lamp.bounce.ground),0);J.name=`world.light.lamp-bounce`,pe.add(H,H.target,_e,q,J),n.lamp.wide.strength>0&&pe.add(U,U.target),e.add(pe);let Y=new d,ve=new d,X=new d,be=(e,t,n,r,i,a,o,s)=>{e.position.set(n+a*t.dr,r+t.dy,i+o*t.dr),e.target.position.set(n+a*t.tr,t.ty,i+o*t.tr),e.angle=ne.degToRad(t.angleDegrees),e.penumbra=t.softness,e.decay=t.decay,e.distance=0,e.intensity=t.strength*s};return{group:pe,lamp:H,wide:U,men:ge,neon:_e,eyePoint:i,set:(t,s)=>{let d=me(t),v=t.bulb[0]-t.pivot[0],x=t.bulb[1]-t.pivot[1],C=t.bulb[2]-t.pivot[2],te=Math.hypot(v,x,C);Y.set(v,x,C).normalize();let ie=s.shutter*Math.PI*2*5,fe=n.lamp.sourceRadiusM*Math.sqrt(s.shutter*7.31%1);ve.set(1,0,0).addScaledVector(Y,-Y.x).normalize(),X.crossVectors(Y,ve),H.position.set(t.bulb[0],t.bulb[1],t.bulb[2]).addScaledVector(ve,Math.cos(ie)*fe).addScaledVector(X,Math.sin(ie)*fe),H.target.position.copy(H.position).add(Y),H.intensity=d.lamp,H.castShadow=d.lamp>0;let V=s.tier===`rough`?1024:n.lamp.shadowMapPx;(H.shadow.mapSize.width!==V||H.shadow.mapSize.height!==V)&&(H.shadow.mapSize.set(V,V),H.shadow.map&&(H.shadow.map.dispose(),H.shadow.map=null)),U.position.copy(H.position),U.target.position.copy(H.target.position),U.intensity=d.wide;let G=t.pivot[0],K=t.pivot[1]-te,he=t.pivot[2],xe=de(),Se=!!W&&s.tier===`film`&&d.lamp>0;for(let e of le){let[n,r]=M[e],i=oe(t.bulb,t.pivot,e,xe.swing),a=t.lamp*xe.seats[e]*i;be(ge[e].top,xe.top,G,K,he,n,r,a),ge[e].top.castShadow=Se,be(ge[e].fill,xe.fill,G,K,he,n,r,a)}let Ce=typeof n.neon.reachWhenLitM==`number`?n.neon.reachWhenLitM:n.neon.reachM;_e.distance=ne.lerp(n.neon.reachM,Ce,Math.min(1,Math.max(0,t.lamp))),_e.intensity=d.neon,q.intensity=d.fill,J.intensity=d.bounce;let we=ye();if(i.uEyeBulbPos.value.set(t.bulb[0],t.bulb[1],t.bulb[2]),we&&(o<6&&(c<4||c%30==0)&&(o+=De(e,i,we,a)),c++),we&&t.lamp>0){let e=t.lamp*we.strength;i.uEyeBulbColor.value.set(r.r*e,r.g*e,r.b*e)}else i.uEyeBulbColor.value.set(0,0,0);if(u<2&&(f<4||f%30==0)){let t=e;for(;t.parent;)t=t.parent;t.traverse(e=>{if(!e.isMesh||!m.has(e.name))return;let t=e,n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){if(!e||l.has(e))continue;l.add(e),u++;let n=!!t.geometry?.attributes?._part,r=e.onBeforeCompile,i=e.customProgramCacheKey?.bind(e);e.customProgramCacheKey=()=>`${i?i():``}|handFillV1${n?`|sleeveV1`:``}`,e.onBeforeCompile=(e,t)=>{r?.(e,t),e.uniforms.uHandFillColor=p,n?(e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float _part;
varying float vHandPart;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vHandPart = _part;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 uHandFillColor;
varying float vHandPart;`).replace(`#include <map_fragment>`,`#include <map_fragment>
if (vHandPart > 0.5 && vHandPart < 1.5 && dot(uHandFillColor, vec3(1.0)) > 0.0001) {
  float cY = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(cY), 0.18) * vec3(1.65, 2.20, 2.00);
}`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
{
  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);
  float hfView = clamp(normal.z, 0.0, 1.0);
  if (vHandPart > 0.5 && vHandPart < 1.5) {
    float lampOn = step(0.0001, dot(uHandFillColor, vec3(1.0)));
    vec3 cuffFill = vec3(0.19, 0.27, 0.38) * lampOn;
    reflectedLight.indirectDiffuse += diffuseColor.rgb * cuffFill * (0.45 + 0.55 * hfShadow) * (0.55 + 0.45 * hfView);
  } else {
    reflectedLight.indirectDiffuse += diffuseColor.rgb * uHandFillColor * (hfShadow * (0.45 + 0.55 * hfView));
  }
}`)):e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 uHandFillColor;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
{
  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);
  float hfView = clamp(normal.z, 0.0, 1.0);
  reflectedLight.indirectDiffuse += diffuseColor.rgb * uHandFillColor * (hfShadow * (0.45 + 0.55 * hfView));
}`)},e.needsUpdate=!0}})}if(f++,t.lamp>0){let e=Math.min(1,t.lamp)*.38;p.value.set(r.r*e,r.g*e,r.b*e)}else p.value.set(0,0,0);if(s.tier===`rough`&&g<3&&(y<4||y%30==0)){let t=typeof performance<`u`?performance.now():0,n=e;for(;n.parent;)n=n.parent;n.traverse(e=>{if(!e.isMesh||e.name!==`head`)return;let t=e,n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){let t=e?ue[e.name]:void 0;if(!e||h.has(e)||!t)continue;h.add(e),g++;let n=!w&&e.name===`clay_head`?`vec3(0.965, 1.008, 1.205)`:null,r=!T&&e.name===`clay_head.004`,i=D?0:F[e.name]??0,a=!O&&e.name===`donnie_clay_face`,o=e.onBeforeCompile,s=e.customProgramCacheKey?.bind(e);e.customProgramCacheKey=()=>`${s?s():``}|headFeltV2:${e.name}${n?`|mg1`:``}${r?`|sr2`:``}${i>0?`|hw:${i}`:``}${a?`|dh2`:``}`,e.onBeforeCompile=(e,s)=>{o?.(e,s),e.uniforms.uHeadFeltLamp=b,r&&(e.uniforms.uSalRimColor=S),i>0&&(e.uniforms.uHeadWrapScale=re),a&&(e.uniforms.uDonnieHairGain=ae),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nvarying vec3 vHeadFeltWorldPos;\nvarying vec3 vHeadFeltWorldNormal;\nvarying float vHeadFeltBackPitch;\nvarying float vHeadFeltObjNormalY;\nvarying float vHeadOriginWorldX;${a?`
varying vec3 vHeadLocalPos;`:``}`).replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>\n{\n  vec4 hfWp = vec4(transformed, 1.0);\n  #ifdef USE_INSTANCING\n    hfWp = instanceMatrix * hfWp;\n  #endif\n  hfWp = modelMatrix * hfWp;\n  vHeadFeltWorldPos = hfWp.xyz;\n  vHeadFeltWorldNormal = normalize(mat3(modelMatrix) * objectNormal);\n  vHeadFeltObjNormalY = normalize(objectNormal).y;\n  vHeadOriginWorldX = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x;\n  vec3 hfHeadUp = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));\n  vec2 hfOutXZ = normalize(hfWp.xz + vec2(1e-5));\n  vHeadFeltBackPitch = smoothstep(0.04, 0.34, dot(hfHeadUp.xz, hfOutXZ));${a?`
  vHeadLocalPos = transformed;`:``}\n}`);let c=n?`\n  if (dot(uHeadFeltLamp, vec3(1.0)) > 0.0001) {\n    reflectedLight.directDiffuse *= ${n};\n    reflectedLight.indirectDiffuse *= ${n};\n  }`:``,l=r?`
  {
    float srDir = smoothstep(0.42, 0.85, dot(hfN, normalize(vec3(0.95, 0.04, 0.22))));
    float srFres = pow(1.0 - clamp(abs(normal.z), 0.0, 1.0), 3.5);
    float srUp = smoothstep(-0.45, 0.10, hfN.y);
    float srSide = smoothstep(0.056, 0.086, vHeadFeltWorldPos.x - vHeadOriginWorldX);
    reflectedLight.indirectDiffuse += uSalRimColor * (srDir * srFres * srUp * srSide * 2.55);
  }`:``,u=a?`
  if (uDonnieHairGain > 0.0001) {
    float dhL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float dhRegion = max(smoothstep(0.050, 0.062, vHeadLocalPos.y), smoothstep(-0.035, -0.055, vHeadLocalPos.z));
    float dhMask = dhRegion * (1.0 - smoothstep(0.08, 0.14, dhL));
    vec3 dhScale = mix(vec3(1.0), vec3(0.560, 0.715, 1.640), uDonnieHairGain * dhMask);
    reflectedLight.directDiffuse *= dhScale;
    reflectedLight.indirectDiffuse *= dhScale;
  }`:``,d=e.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform vec3 uHeadFeltLamp;${r?`
uniform vec3 uSalRimColor;`:``}${i>0?`\nuniform float uHeadWrapScale;\nconst float HEAD_WRAP_W = ${i.toFixed(4)};`:``}${a?`
uniform float uDonnieHairGain;
varying vec3 vHeadLocalPos;`:``}\nvarying vec3 vHeadFeltWorldPos;\nvarying vec3 vHeadFeltWorldNormal;\nvarying float vHeadFeltBackPitch;\nvarying float vHeadFeltObjNormalY;\nvarying float vHeadOriginWorldX;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>\n{\n  vec3 hfN = normalize(vHeadFeltWorldNormal);\n  vec3 hfToFelt = normalize(vec3(0.0, 0.72, 0.0) - vHeadFeltWorldPos);\n  float hfFelt = smoothstep(${t.feltLo.toFixed(3)}, ${t.feltHi.toFixed(3)}, dot(hfN, hfToFelt));\n  float hfDownCap = 1.0 - ${t.downCap.toFixed(3)} * smoothstep(-0.10, -0.70, hfN.y);\n  float hfPitchCap = 1.0 - ${t.pitchFade.toFixed(3)} * vHeadFeltBackPitch * smoothstep(-0.02, -0.42, vHeadFeltObjNormalY);\n  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));\n  float hfShadow = smoothstep(${t.shadowHi.toFixed(3)}, ${t.shadowLo.toFixed(3)}, hfDirectY);\n  reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp * ${t.strength.toFixed(3)}) * (hfShadow * hfFelt * hfDownCap * hfPitchCap);${c}${l}${u}\n}`);i>0&&(d=d.replace(`#include <lights_physical_pars_fragment>`,_.lights_physical_pars_fragment.replace(`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );`,`float hw = HEAD_WRAP_W * uHeadWrapScale;
	float dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * ( 1.0 + hw ) ), 0.0, 1.0 );
	reflectedLight.directDiffuse += ( hw > 0.0 ? ( dotNLWrap * directLight.color ) : irradiance ) * BRDF_Lambert( material.diffuseContribution );`))),e.fragmentShader=d},e.needsUpdate=!0}}),g>0&&pe.userData.headFeltTagMs===void 0&&typeof performance<`u`&&(pe.userData.headFeltTagMs=Number((performance.now()-t).toFixed(3)))}if(y++,s.tier===`rough`&&t.lamp>0){let e=Math.min(1,t.lamp);b.value.set(r.r*e,r.g*e,r.b*e),re.value=D?0:e}else b.value.set(0,0,0),re.value=0;if(s.tier===`rough`&&t.neon>0){let e=Math.min(1,t.neon);S.value.set(.24*e,.05*e,+e)}else S.value.set(0,0,0);if(!E&&R<2&&(z<4||z%30==0)){let t=e;for(;t.parent;)t=t.parent;t.traverse(e=>{if(!e.isMesh)return;let t=e,n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){if(!e||ce.has(e)||e.name!==`sal_clay_skin`)continue;ce.add(e),R++;let t=e.onBeforeCompile,n=e.customProgramCacheKey?.bind(e);e.customProgramCacheKey=()=>`${n?n():``}|salHandV1`,e.onBeforeCompile=(e,n)=>{t?.(e,n),e.uniforms.uSalHandTint=B,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uSalHandTint;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
{
  if (uSalHandTint > 0.0001) {
    vec3 shScale = mix(vec3(1.0), vec3(0.890, 1.020, 1.360), uSalHandTint);
    reflectedLight.directDiffuse *= shScale;
    reflectedLight.indirectDiffuse *= shScale;
  }
}`)},e.needsUpdate=!0}})}if(z++,B.value=!E&&t.lamp>0?Math.min(1,t.lamp):0,!O&&se<2&&(L<4||L%30==0)){let t=e;for(;t.parent;)t=t.parent;t.traverse(e=>{if(!e.isMesh)return;let t=e,n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){if(!e||I.has(e)||e.name!==`donnie_clay_hair`)continue;I.add(e),se++;let t=e.onBeforeCompile,n=e.customProgramCacheKey?.bind(e);e.customProgramCacheKey=()=>`${n?n():``}|donnieHairV2`,e.onBeforeCompile=(e,n)=>{t?.(e,n),e.uniforms.uDonnieHairGain=ae,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vDonnieHairLocalPos;`).replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
vDonnieHairLocalPos = transformed;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uDonnieHairGain;
varying vec3 vDonnieHairLocalPos;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
{
  if (uDonnieHairGain > 0.0001) {
    float dhRegion = max(smoothstep(0.050, 0.062, vDonnieHairLocalPos.y), smoothstep(-0.035, -0.055, vDonnieHairLocalPos.z));
    vec3 dhScale = mix(vec3(1.0), vec3(0.560, 0.715, 1.640), uDonnieHairGain * dhRegion);
    reflectedLight.directDiffuse *= dhScale;
    reflectedLight.indirectDiffuse *= dhScale;
  }
}`)},e.needsUpdate=!0}})}if(L++,ae.value=!O&&t.lamp>0?Math.min(1,t.lamp):0,!k&&ee<4&&(N<4||N%30==0)){let t=e;for(;t.parent;)t=t.parent;t.traverse(e=>{if(!e.isMesh)return;let t=e,n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){if(!e||j.has(e))continue;let t=A[e.name];if(!t)continue;j.add(e),ee++;let n=e.onBeforeCompile,r=e.customProgramCacheKey?.bind(e);e.customProgramCacheKey=()=>`${r?r():``}|menHandV1:${e.name}`,e.onBeforeCompile=(e,r)=>{n?.(e,r),e.uniforms.uMenHandsTint=P;let i=t.mask?`uMenHandsTint * (${t.mask})`:`uMenHandsTint`;e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uMenHandsTint;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>\n{\n  if (uMenHandsTint > 0.0001) {\n    vec3 mhScale = mix(vec3(1.0), ${t.scale}, ${i});\n    reflectedLight.directDiffuse *= mhScale;\n    reflectedLight.indirectDiffuse *= mhScale;\n  }\n}`)},e.needsUpdate=!0}})}N++,P.value=!k&&t.lamp>0?Math.min(1,t.lamp):0}}},ke=[`wool`,`leather`,`satin`,`knit`,`denim`],Ae=e=>{let t=new l(e,96,64),n=t.getAttribute(`uv`);for(let e=0;e<n.count;e++)n.setX(e,n.getX(e)*2);return t},je=(e,t,n)=>{let i=te.bench,a=new fe;a.name=`world.bench`,a.position.set(i.at[0],i.at[1],i.at[2]),e.add(a);let o=e=>(e.castShadow=!0,e.receiveShadow=!0,e),s=!n.includes(`men`);if(s){let e=new I(new be(i.card.wide,i.card.high),Y(`backdrop`,t,{name:`world.bench.card`}));e.position.set(0,0,-i.card.behindM),e.receiveShadow=!0,a.add(e)}if(n.includes(`ball`)){let e=o(new I(Ae(i.ballRadiusM),Y(`clay`,t,{name:`world.bench.clay`})));e.name=`world.bench.ball`,a.add(e)}n.includes(`cloths`)&&ke.forEach((e,n)=>{let r=o(new I(Ae(i.clothRadiusM),Y(e,t,{space:`uv`,uvMetres:Math.PI*i.clothRadiusM,name:`world.bench.${e}`})));r.name=`world.bench.${e}`,r.position.set((n-(ke.length-1)/2)*i.clothGapM,0,0),a.add(r)});let c=0;return{group:a,alone:s,addHead:async(e,n,i=0)=>{let s=await new r().parseAsync(e,``),l=[],d=0,f=Y(`clay`,t,{name:`world.bench.head`}),p=new Map,m=e=>{let t=e.parent??e,n=p.get(t);if(!n){let r=new u;for(let n of t===e?[e]:t.children){let e=n.geometry;e&&(e.computeBoundingBox(),r.union(e.boundingBox))}let i=ce();r.getCenter(i.uniforms.wMiddle.value),n=i,p.set(t,n)}return n};return s.scene.traverse(e=>{let t=e;if(!t.isMesh)return;let n=`${t.name} ${t.parent?.name??``}`;l.push(t.name);let r=t.geometry;d+=(r.index?r.index.count:r.getAttribute(`position`).count)/3,n.includes(`eyeball`)?t.material=m(t):n.includes(`head`)&&(r.getAttribute(`color`)&&(f.vertexColors=!0,f.color.set(0xffffff)),t.material=f),o(t)}),s.scene.name=c===0?`world.bench.sal-head`:`world.bench.sal-head.${c}`,c+=1,n&&(s.scene.position.set(n[0]-a.position.x,n[1]-a.position.y,n[2]-a.position.z),s.scene.rotation.y=i),a.add(s.scene),{meshes:l,triangles:d}}}},Me=e=>{let t=t=>((Math.imul(e|0,0x9e3779b1)^Math.imul(t,0x85ebca6b))>>>0)%4096/4096;return[t(1),t(2),t(3),t(4)]},Z=(e,t)=>Number.isFinite(e)?e:t,Ne=(e,t,n)=>{let r=Number.isFinite(n)&&n>0?n:60,i=(Z(e,0)+Z(t,0))/r;return Number.isFinite(i)?Math.max(-1e9,Math.min(1e9,i)):0},Pe=`
uniform vec3 uColour;
uniform vec3 uBulb;
uniform vec3 uDown;
uniform vec3 uNeonAt;
uniform vec3 uLamp; // colour times strength
uniform vec3 uNeon;
uniform vec3 uFill;
uniform vec4 uSoft; // lamp soft, neon soft, cone cosine, cone softness
uniform float flagged;
uniform vec3 uFlagColour;
vec3 smokeLight(vec3 at) {
  vec3 toBulb = at - uBulb;
  float d2 = dot(toBulb, toBulb);
  vec3 dirBulb = d2 > 1e-8 ? toBulb * inversesqrt(d2) : uDown;
  float cone = smoothstep(uSoft.z - uSoft.w, uSoft.z + uSoft.w, dot(dirBulb, uDown));
  vec3 toNeon = at - uNeonAt;
  return uLamp * (mix(0.08, 1.0, cone) / (d2 + uSoft.x * uSoft.x)) + uNeon / (dot(toNeon, toNeon) + uSoft.y * uSoft.y) + uFill;
}
`,Fe=`
attribute vec3 aSheet; // height, share of the way up, own number
varying vec3 vRoom;
varying vec3 vSheet;
varying vec2 vDisc;
void main() {
  vDisc = position.xz;
  vSheet = aSheet;
  vec4 room = modelMatrix * vec4(position.x, aSheet.x, position.z, 1.0);
  vRoom = room.xyz;
  gl_Position = projectionMatrix * viewMatrix * room;
}`,Ie=`
${Pe}
uniform sampler2D uShapes;
uniform vec4 uSheet; // density, 1 / cell, wisp, half across
uniform vec4 uTime; // drift now, turn now, -, -
uniform vec4 uShift;
varying vec3 vRoom;
varying vec3 vSheet;
varying vec2 vDisc;
void main() {
  float n = vSheet.z;
  float turn = uTime.y * (1.0 + 0.37 * n) + n * 2.4 + uShift.z * 6.2832;
  mat2 spin = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  vec2 p = spin * vDisc * uSheet.y;
  // Two slow pictures sliding over each other: the smoke's shapes come and go, and no sheet shows the same one.
  float a = texture2D(uShapes, p + uShift.xy + vec2(n * 0.173, n * 0.291) + vec2(uTime.x, 0.0)).b;
  float b = texture2D(uShapes, p * 2.3 + uShift.zw - vec2(n * 0.119, n * 0.07) - vec2(0.0, uTime.x * 1.7)).b;
  float thick = smoothstep(uSheet.z * 0.5, uSheet.z * 0.5 + 0.45, a * 0.65 + b * 0.35);
  float edge = 1.0 - smoothstep(0.55, 1.0, length(vDisc) / uSheet.w);
  // Thickest in the middle of the layer, thin at its top and bottom.
  float band = 4.0 * vSheet.y * (1.0 - vSheet.y);
  float alpha = uSheet.x * thick * edge * (0.35 + 0.65 * band);
  vec3 lit = uColour * smokeLight(vRoom);
  gl_FragColor = vec4(mix(lit, uFlagColour, flagged), mix(alpha, 0.5 * edge, flagged));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Le=`
${Pe}
attribute vec4 aStart; // where it starts, and its own number
attribute vec2 aDrift; // gentle horizontal drift (x, z) over the thread's height
uniform vec4 uThread; // high, width at the foot, width at the top, sway
uniform vec4 uWave; // waves a metre, rise now, -, -
uniform vec4 uShift;
varying vec3 vRoom;
varying vec2 vAcross;
varying float vSeed;
void main() {
  float up = uv.y;
  float n = aStart.w + uShift.x * 7.0;
  float y = up * uThread.x;
  // The thread's bends travel up with the smoke: the same bend is higher a moment later.
  float along = (y - uWave.y) * uWave.x;
  float bendGrow = pow(up, 1.15);
  float widthGrow = pow(up, 1.25);
  // Zero at up = 0 (keeps the foot anchored to aStart / builtCigarTip), gently curving outward as it rises.
  float driftGrow = up * (1.65 - 0.65 * up);
  vec2 drift = aDrift * driftGrow;
  vec2 bend = uThread.w * bendGrow * vec2(sin(along + n * 1.7) + 0.5 * sin(along * 2.3 + n * 4.1), cos(along * 0.8 + n * 2.9) + 0.5 * sin(along * 1.9 + n));
  vec3 middle = aStart.xyz + vec3(drift.x + bend.x, y, drift.y + bend.y);
  vec3 rawSide = cross(vec3(0.0, 1.0, 0.0), cameraPosition - middle);
  vec3 side = dot(rawSide, rawSide) > 1e-8 ? normalize(rawSide) : vec3(1.0, 0.0, 0.0);
  vec3 room = middle + side * (uv.x - 0.5) * mix(uThread.y, uThread.z, widthGrow);
  vRoom = room;
  vAcross = uv;
  vSeed = n;
  gl_Position = projectionMatrix * viewMatrix * vec4(room, 1.0);
}`,Re=`
${Pe}
uniform sampler2D uShapes;
uniform vec4 uWave;
uniform vec4 uShift;
uniform float uThick;
varying vec3 vRoom;
varying vec2 vAcross;
varying float vSeed;
void main() {
  float across = 1.0 - abs(vAcross.x * 2.0 - 1.0);
  // Soft curling wisp filaments rising with the plume; cohesive at the ember tip, wispy as it widens.
  vec2 sp = vec2(vAcross.x * 1.15 + sin(vAcross.y * 7.0 - uWave.y * 3.5) * 0.14, vAcross.y * 1.25 - uWave.y * 0.9);
  float wA = texture2D(uShapes, sp + uShift.xy + vec2(vSeed * 0.13, vSeed * 0.21)).b;
  float wB = texture2D(uShapes, sp * 2.2 + uShift.zw + vec2(0.37, -uWave.y * 0.55)).b;
  float wisp = mix(0.30, 1.15, smoothstep(0.26, 0.78, wA * 0.65 + wB * 0.35));
  float body = mix(1.0, wisp, smoothstep(0.06, 0.30, vAcross.y));
  float alpha = uThick * pow(across, 1.85) * body * smoothstep(0.0, 0.05, vAcross.y) * (1.0 - smoothstep(0.55, 1.0, vAcross.y));
  vec3 lit = uColour * smokeLight(vRoom);
  gl_FragColor = vec4(mix(lit, uFlagColour, flagged), mix(alpha, 0.6 * across, flagged));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,ze=(e,t,n,r)=>{let i=new ae({transparent:!0,depthWrite:!1,side:2});return i.name=e,i.uniforms=t,i.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=n,e.fragmentShader=r},i.customProgramCacheKey=()=>e,i},Be=(e,n,r,i,a)=>{let o=te.smoke,c=te.lightGroups,l=new fe;l.name=`world.smoke`,e.add(l);let u={uColour:{value:new s(o.colour)},uBulb:{value:new d},uDown:{value:new d(0,-1,0)},uNeonAt:{value:new d(i[0],i[1],i[2])},uLamp:{value:new s},uNeon:{value:new s},uFill:{value:new s},uSoft:{value:new T(o.light.lampSoftM,o.light.neonSoftM,Math.cos(ne.degToRad(c.lamp.angleDegrees)),.5*c.lamp.softness*(1-Math.cos(ne.degToRad(c.lamp.angleDegrees))))},flagged:{value:0},uFlagColour:{value:new s(t)},uShift:{value:new T}},f=new C(o.sheet.acrossM/2,40);f.rotateX(-Math.PI/2);let p=new D;p.index=f.index,p.setAttribute(`position`,f.getAttribute(`position`)),f.dispose();let m=new Float32Array(o.sheet.sheets*3);for(let e=0;e<o.sheet.sheets;e++){let t=o.sheet.sheets>1?e/(o.sheet.sheets-1):.5;m.set([o.sheet.fromY+(o.sheet.toY-o.sheet.fromY)*t,t,e],e*3)}p.setAttribute(`aSheet`,new se(m,3)),p.instanceCount=o.sheet.sheets;let h={...u,uShapes:{value:W(`smoke`,n).texture},uSheet:{value:new T(o.sheet.density,1/o.sheet.cellM,o.sheet.wisp,o.sheet.acrossM/2)},uTime:{value:new T}},g=new I(p,ze(`world.smoke.sheets`,h,Fe,Ie));g.name=`world.smoke.sheets`,g.position.set(r[0],0,r[2]),g.frustumCulled=!1,g.renderOrder=5,l.add(g);let _=new be(1,1,1,o.thread.segments),v=new D;v.index=_.index,v.setAttribute(`position`,_.getAttribute(`position`)),v.setAttribute(`uv`,_.getAttribute(`uv`)),_.dispose();let y=e=>!!e&&Number.isFinite(e[0])&&Number.isFinite(e[1])&&Number.isFinite(e[2]),b=new Float32Array(o.thread.starts.length*4),x=new Float32Array(o.thread.starts.length*2);o.thread.starts.forEach((e,t)=>{let n=t===0&&y(a)?a:e;b.set([n[0],n[1],n[2],t*1.37],t*4);let r=o.thread.driftM[t];x.set([r?.[0]??0,r?.[1]??0],t*2)});let S=new se(b,4);v.setAttribute(`aStart`,S),v.setAttribute(`aDrift`,new se(x,2)),v.instanceCount=o.thread.starts.length;let w={...u,uShapes:h.uShapes,uThread:{value:new T(o.thread.highM,o.thread.widthM[0],o.thread.widthM[1],o.thread.swayM)},uWave:{value:new T(o.thread.wavesPerM,0,0,0)},uThick:{value:o.thread.density}},E=new I(v,ze(`world.smoke.threads`,w,Le,Re));E.name=`world.smoke.threads`,E.frustumCulled=!1,E.renderOrder=6,l.add(E);let O=new s(c.lamp.colour),k=new s(c.neon.colour),A=new s(c.fill.sky),j=!1;return{group:l,set:(e,t,n,r)=>{if(j)return;let i=Ne(t.tick,t.next?t.shutter:0,n),a=Number.isFinite(e.lamp)&&Number.isFinite(e.neon)&&y(e.bulb)&&y(e.pivot)?e:{lamp:Z(e.lamp,0),neon:Z(e.neon,0),bulb:y(e.bulb)?e.bulb:[0,1.61,0],pivot:y(e.pivot)?e.pivot:[0,2.3,0]},s=me(a),l=Me(t.seed);u.uShift.value.set(l[0],l[1],l[2],l[3]),u.uBulb.value.set(a.bulb[0],a.bulb[1],a.bulb[2]);let d=a.bulb[0]-a.pivot[0],f=a.bulb[1]-a.pivot[1],p=a.bulb[2]-a.pivot[2],m=d*d+f*f+p*p;Number.isFinite(m)&&m>1e-12?u.uDown.value.set(d,f,p).multiplyScalar(1/Math.sqrt(m)):u.uDown.value.set(0,-1,0);let g=Math.min(1e6,Math.max(0,Z(a.lamp,0))*c.lamp.baked*c.lamp.candelaPerBaked*o.light.lamp),_=Math.min(1e6,Math.max(0,Z(s.neon,0))*o.light.neon),v=Math.min(1e6,Math.max(0,Z(s.fill,0))*o.light.fill);u.uLamp.value.copy(O).multiplyScalar(Z(g,0)),u.uNeon.value.copy(k).multiplyScalar(Z(_,0)),u.uFill.value.copy(A).multiplyScalar(Z(v,0)),u.flagged.value=+(t.diagnostic===`standins`);let x=i*o.sheet.driftMPerS/o.sheet.cellM,C=i*o.sheet.turnPerS*Math.PI*2,T=i*o.thread.riseMPerS;if(h.uTime.value.set(Z(x,0),Z(C,0),0,0),w.uWave.value.y=Z(T,0),r!==void 0&&o.thread.starts.length>0){let e=y(r)?r:o.thread.starts[0],t=Math.fround(e[0]),n=Math.fround(e[1]),i=Math.fround(e[2]);(b[0]!==t||b[1]!==n||b[2]!==i)&&(S.setXYZ(0,t,n,i),S.needsUpdate=!0)}},dispose:()=>{j||(j=!0,p.dispose(),v.dispose(),g.material.dispose(),E.material.dispose(),l.parent?.remove(l))}}},Ve=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],He={0:[`01110`,`10001`,`10011`,`10101`,`11001`,`10001`,`01110`],1:[`00100`,`01100`,`00100`,`00100`,`00100`,`00100`,`01110`],2:[`01110`,`10001`,`00001`,`00110`,`01000`,`10000`,`11111`],3:[`11110`,`00001`,`00001`,`01110`,`00001`,`00001`,`11110`],4:[`00010`,`00110`,`01010`,`10010`,`11111`,`00010`,`00010`],5:[`11111`,`10000`,`11110`,`00001`,`00001`,`10001`,`01110`],6:[`01110`,`10000`,`11110`,`10001`,`10001`,`10001`,`01110`],7:[`11111`,`00001`,`00010`,`00100`,`01000`,`01000`,`01000`],8:[`01110`,`10001`,`10001`,`01110`,`10001`,`10001`,`01110`],9:[`01110`,`10001`,`10001`,`01111`,`00001`,`00010`,`01100`]},Ue=-2.4680705*Math.PI/180,We=.755,Ge=.705,Ke=.472,qe=.425,Je=.078,Ye=.034,Xe=(e,t)=>{let n=Math.imul(e|0,668265261)^Math.imul(t|0,374761393)^0x9e3779b9;return n=Math.imul(n^n>>>15,0x85ebca6b),n^=n>>>13,(n>>>0)/4294967296},Ze=[34,30,28],Qe=[212,194,156],$e=[172,42,34],et=[38,84,46],tt=[32,28,27],nt=[56,50,46],rt=[116,110,102],it=[214,204,182],at=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],ot=(e,t)=>{let n=Math.cos(-Ue),r=Math.sin(-Ue),i=e*n-t*r,a=e*r+t*n,o=Math.hypot(i,a);if(o>1)return[tt[0],tt[1],tt[2]];let s=Math.atan2(i,a);s<0&&(s+=Math.PI*2);let c=Math.PI*2/20,l=(s+c/2)%(Math.PI*2),u=Math.floor(l/c)%20,d=u%2==0,f;f=o<Ye?[$e[0],$e[1],$e[2]]:o<Je?[et[0],et[1],et[2]]:o<=We?o>=Ge&&o<=We||o>=qe&&o<=Ke?d?[$e[0],$e[1],$e[2]]:[et[0],et[1],et[2]]:d?[Ze[0],Ze[1],Ze[2]]:[Qe[0],Qe[1],Qe[2]]:o>.965?at(tt,nt,Math.min(1,(o-.965)/.035)):[tt[0],tt[1],tt[2]];let p=.0045;for(let e of[We,Ge,Ke,qe,Je,Ye]){let t=Math.abs(o-e);if(t<p){let e=1-t/p;f=at(f,rt,e*.72)}}if(o>=Je&&o<=We){let e=Math.min(l%c,c-l%c)*o;if(e<p){let t=1-e/p;f=at(f,rt,t*.72)}}let m=Math.abs(o-.972);if(m<.005&&(f=at(f,rt,(1-m/.005)*.45)),o>=.785&&o<=.945){let e=String(Ve[u]),t=u*c,n=s-t;n>Math.PI&&(n-=Math.PI*2),n<-Math.PI&&(n+=Math.PI*2);let r=u>=6&&u<=14,i=(r?-n:n)*.865,a=r?.865-o:o-.865,l=.056,d=.095,p=e.length*l+(e.length-1)*.012,m=i+p/2,h=d/2-a;if(m>=0&&m<p&&h>=0&&h<d){let t=.068,n=Math.floor(m/t),r=m-n*t;if(n>=0&&n<e.length&&r<l){let t=He[e[n]],i=Math.min(4,Math.floor(r/l*5)),a=Math.min(6,Math.floor(h/d*7));t&&t[a]?.[i]===`1`&&(f=at(f,it,.88))}}}return f},st=new Map,ct=e=>{let t=e===`rough`?256:512,r=st.get(t);if(r)return r;let a=new Uint8Array(t*t*4),o=[-.25,.25];for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=0,i=0,s=0;for(let a of o){let c=(e+.5+a)/t*2-1;for(let e of o){let a=ot((n+.5+e)/t*2-1,c);r+=a[0],i+=a[1],s+=a[2]}}let c=(n+.5)/t*2-1,l=(e+.5)/t*2-1,u=Math.hypot(c,l),d=(.94+.12*Xe(n,e))*(1-.12*Math.min(1,u*u))/4,f=(e*t+n)*4;a[f]=Math.max(0,Math.min(255,Math.round(r*d))),a[f+1]=Math.max(0,Math.min(255,Math.round(i*d))),a[f+2]=Math.max(0,Math.min(255,Math.round(s*d))),a[f+3]=255}let s=new E(a,t,t,i,p);return s.name=`room.dartboard.face.${t}`,s.colorSpace=n,s.wrapS=s.wrapT=w,s.generateMipmaps=!0,s.minFilter=z,s.magFilter=A,s.needsUpdate=!0,st.set(t,s),s},lt=(e,t)=>{let n=j.find(e=>e.id===`dartboard`),r=n?n.at[0]:-.465,i=n?n.at[1]:1.75,a=n?n.size[0]/2:.225,o=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});o.side=2;let s={uDartMap:{value:ct(e)},uDartCenter:{value:new d(r,i,a)}},c=o.uniforms;Object.assign(c,s);let l=o.onBeforeCompile;return o.onBeforeCompile=(e,t)=>{l(e,t),Object.assign(e.uniforms,s),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uDartMap;
uniform vec3 uDartCenter;`).replace(`#include <roughnessmap_fragment>`,`  {
    vec2 dPos = (wRoom.xy - uDartCenter.xy) / uDartCenter.z;
    float dR = length(dPos);
    if (wNormal.z > 0.2 && dR <= 1.04) {
      vec2 dUv = clamp(dPos * 0.5 + 0.5, 0.002, 0.998);
      diffuseColor.rgb = texture2D(uDartMap, dUv).rgb;
    } else {
      diffuseColor.rgb = vec3(0.015, 0.013, 0.012);
    }
  }
#include <roughnessmap_fragment>`)},o.customProgramCacheKey=()=>`world.dartboard.baked`,o},ut=_.lights_fragment_begin.replace(`#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )`,`// M167 pt 4: drop world.light.neon (the only PointLight in lights.ts) on fan materials.
#if 0`),dt=(e,t,n)=>{let r=e.index?e.toNonIndexed():e.clone();for(let e of Object.keys(r.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&e!==`aBladeUv`&&r.deleteAttribute(e);r.getAttribute(`normal`)||r.computeVertexNormals();let i=r.getAttribute(`position`).count;r.getAttribute(`uv`)||r.setAttribute(`uv`,new N(new Float32Array(i*2),2)),t===`aFanPart`&&!r.getAttribute(`aBladeUv`)&&r.setAttribute(`aBladeUv`,new N(new Float32Array(i*2),2));let a=new Float32Array(i);return a.fill(n),r.setAttribute(t,new N(a,1)),r},ft=e=>{let t=e===`rough`?14:28,n=O.housing,r=X.ceiling-O.hub[1],i=n.cupAcross/2,a=n.rodRadius,o=[new K(a,r-n.cupHigh),new K(.022,r-n.cupHigh),new K(.038,r-n.cupHigh*.72),new K(.056,r-n.cupHigh*.36),new K(i,r-.01),new K(i,r),new K(.001,r)],s=dt(new q(o,t),`aRodPart`,0),c=r-n.cupHigh+.01,l=n.drumTopY+.012,u=Math.max(.05,c-l),d=new f(a,a,u,t,1,!1);d.translate(0,l+u*.5,0);let p=dt(d,`aRodPart`,1);d.dispose();let m=[new K(.001,n.drumTopY-.002),new K(.03,n.drumTopY-.002),new K(.029,n.drumTopY+.006),new K(.023,n.drumTopY+.014),new K(.018,n.drumTopY+.022),new K(a+.003,n.drumTopY+.026),new K(a,n.drumTopY+.028)],h=dt(new q(m,t),`aRodPart`,2),g=R([s,p,h],!1);if(s.dispose(),p.dispose(),h.dispose(),!g)throw Error(`room: failed to merge fan rod geometry`);if(e===`rough`){let t=g.index?g.toNonIndexed():g.clone();g.dispose(),t.deleteAttribute(`aRodPart`);let n=t.getAttribute(`position`).count,r=new Float32Array(n);r.fill(-1),t.setAttribute(`aTasselPart`,new y(r,1));let i=gt(e),a=i.index?i.toNonIndexed():i;a!==i&&i.dispose();let o=R([t,a],!1);if(t.dispose(),a.dispose(),!o)throw Error(`room: failed to merge rough fan rod + tassel geometry`);return o.computeBoundingBox(),o.computeBoundingSphere(),o}return g.computeBoundingBox(),g.computeBoundingSphere(),g},pt=e=>{let t=e===`rough`?12:20,n=new c([new d(.032,-.024,0),new d(.064,-.0265,0),new d(.092,-.0285,0),new d(.112,-.0235,0),new d(.131,-.0115,0),new d(.146,-.006,0),new d(.163,-.005,0)],!1,`centripetal`),r=e=>{if(e<.72)return .0105-.0012*Math.sin(e/.72*Math.PI);if(e<.9){let t=(e-.72)/.18;return .0105+.0065*(t*t*(3-2*t))}let t=(e-.9)/.1;return .017-.006*(t*t*(3-2*t))},i=e=>e<.75?.0078:.0078-.0032*((e-.75)/.25),a=e===`rough`?8:12,o=[],s=[];for(let e=0;e<=t;e++){let c=e/t,l=n.getPoint(c),u=n.getTangent(c).normalize(),d=-u.y,f=u.x,p=r(c)*.5,m=i(c)*.5,h=[],g=[];for(let e=0;e<a;e++){let t=e/a*Math.PI*2,n=Math.cos(t),r=Math.sin(t),i=r*m,o=n*p;h.push([l.x+d*i,l.y+f*i,o]);let s=r/Math.max(m,1e-4),c=n/Math.max(p,1e-4),u=d*s,_=f*s,v=Math.hypot(u,_,c)||1;g.push([u/v,_/v,c/v])}o.push(h),s.push(g)}let l=[],u=[],f=(e,t)=>{l.push(e[0],e[1],e[2]),u.push(t[0],t[1],t[2])};for(let e=0;e<t;e++){let t=o[e],n=o[e+1],r=s[e],i=s[e+1];for(let e=0;e<a;e++){let o=(e+1)%a;f(t[e],r[e]),f(n[e],i[e]),f(n[o],i[o]),f(t[e],r[e]),f(n[o],i[o]),f(t[o],r[o])}}for(let[e,r]of[[0,!0],[t,!1]]){let i=n.getPoint(e/t),s=n.getTangent(e/t).normalize(),c=r?[-s.x,-s.y,0]:[s.x,s.y,0],l=[i.x,i.y,i.z],u=o[e];for(let e=0;e<a;e++){let t=(e+1)%a;r?(f(l,c),f(u[t],c),f(u[e],c)):(f(l,c),f(u[e],c),f(u[t],c))}}let p=new Se;return p.setAttribute(`position`,new N(l,3)),p.setAttribute(`normal`,new N(u,3)),p},mt=(e,t)=>{let n=.132,r=.044,i=t-r,a=.039,o=.004,s=.0042,c=e===`rough`?5:9,l=e===`rough`?8:14,u=e=>{let t=Math.max(0,Math.min(1,(e-n)/(i-n))),r=Math.sin(t*Math.PI);return .034+.0049999999999999975*t+.008499999999999994*r*.85},d=[];d.push([n,-.034]);for(let e=1;e<=c;e++){let t=e/c,r=n+(i-n)*t;d.push([r,-u(r)])}for(let e=1;e<=l;e++){let t=-Math.PI*.5+Math.PI*e/l,n=i+r*Math.cos(t),o=a*Math.sin(t);d.push([n,o])}for(let e=1;e<=c;e++){let t=e/c,r=i-(i-n)*t;d.push([r,u(r)])}let f=d.length,p=[];for(let e=0;e<f;e++){let t=d[(e-1+f)%f],n=d[(e+1)%f],r=n[0]-t[0],i=n[1]-t[1],a=Math.hypot(r,i)||1;p.push([i/a,-r/a])}let m=(e,t)=>{let n=e<=i?u(e):Math.max(.012,a*Math.sqrt(Math.max(0,1-((e-i)/r)**2)));return[Math.max(-1,Math.min(1,t/n)),e]},h=[[-.004,s,0,-1],[-.004*.72,s*.28,.68,-.73],[0,0,1,0],[o*.72,s*.28,.68,.73],[o,s,0,1]],g=[],_=[],v=[],y=(e,t,n)=>{g.push(e[0],e[1],e[2]),_.push(t[0],t[1],t[2]),v.push(n[0],n[1])},b=(n+t)*.5,x=h.map(([e,t])=>d.map(([n,r],i)=>[n-p[i][0]*t,e,r-p[i][1]*t])),S=h.map(([,,e,t])=>p.map(([n,r])=>[n*e,t,r*e])),C=h.map(([,e])=>d.map(([t,n],r)=>m(t-p[r][0]*e,n-p[r][1]*e))),w=[b,-.004,0],T=[b,o,0],E=[0,-1,0],D=[0,1,0],O=[0,b];for(let e=0;e<f;e++){let t=(e+1)%f;y(w,E,O),y(x[0][e],E,C[0][e]),y(x[0][t],E,C[0][t]),y(T,D,O),y(x[4][t],D,C[4][t]),y(x[4][e],D,C[4][e]);for(let n=0;n<4;n++){let r=x[n][e],i=x[n][t],a=x[n+1][e],o=x[n+1][t],s=S[n][e],c=S[n][t],l=S[n+1][e],u=S[n+1][t],d=C[n][e],f=C[n][t],p=C[n+1][e],m=C[n+1][t];y(r,s,d),y(a,l,p),y(o,u,m),y(r,s,d),y(o,u,m),y(i,c,f)}}let k=ne.degToRad(7),A=new Se;return A.setAttribute(`position`,new N(g,3)),A.setAttribute(`normal`,new N(_,3)),A.setAttribute(`aBladeUv`,new N(v,2)),A.rotateX(k),dt(A,`aFanPart`,3)},ht=e=>{let t=e===`rough`?24:44,n=O.housing,r=n.drumAcross/2,i=n.ventAcross/2,a=n.switchAcross/2,o=O.across/2,s=[],c=[new K(i+.002,n.drumBottomY),new K(r-.002,n.drumBottomY+.0018),new K(r,n.drumBottomY+.0055),new K(r,n.drumTopY-.0075),new K(r-.004,n.drumTopY-.0028),new K(r-.014,n.drumTopY),new K(.001,n.drumTopY)],l=new q(c,t);s.push(dt(l,`aFanPart`,0)),l.dispose();let u=[new K(a-.002,n.ventBottomY),new K(i-.005,n.ventBottomY),new K(i+.001,n.ventBottomY+.0025),new K(i-.001,n.ventBottomY+.0055),new K(i-.001,n.drumBottomY-.0045),new K(i+.002,n.drumBottomY-.0015),new K(i+.002,n.drumBottomY)],d=new q(u,t);s.push(dt(d,`aFanPart`,1)),d.dispose();let f=n.ventBottomY-n.switchBottomY,p=n.switchBottomY+f*.46,m=a*.87,h=p-n.switchBottomY,g=[],_=e===`rough`?5:9;for(let e=0;e<=_;e++){let t=e/_*(Math.PI*.5),n=Math.max(5e-4,m*Math.sin(t)),r=p-h*Math.cos(t);g.push(new K(n,r))}g.push(new K(a*.93,n.switchBottomY+f*.76)),g.push(new K(a,n.ventBottomY-.003)),g.push(new K(a-.002,n.ventBottomY));let v=new q(g,t);s.push(dt(v,`aFanPart`,5)),v.dispose();for(let t=0;t<O.blades;t++){let n=t/O.blades*Math.PI*2,r=t===0?-O.wobble:0,i=pt(e);r!==0&&i.rotateZ(r),i.rotateY(n),s.push(dt(i,`aFanPart`,2)),i.dispose()}for(let t=0;t<O.blades;t++){let n=t/O.blades*Math.PI*2,r=t===0?-O.wobble:0,i=mt(e,o);r!==0&&i.rotateZ(r),i.rotateY(n),s.push(i)}let y=R(s,!1);for(let e of s)e.dispose();if(!y)throw Error(`room: failed to merge fan rotor geometry`);return y.computeBoundingBox(),y.computeBoundingSphere(),y},gt=e=>{let t=e===`rough`?8:16,n=O.housing,[r,i,o]=n.tasselOffset,s=i+n.tasselHigh*.5,c=i-n.tasselHigh*.5,l=n.tasselAcross*.5,u=Math.hypot(r,o)||1,p=r/u,m=o/u,h=new d(0,1,0),g=-.052,_=.036,v=.0034,y=.0325,b=new f(v*.85,v,.006999999999999996,Math.max(8,t),1,!1);b.applyMatrix4(new ue().makeRotationFromQuaternion(new a().setFromUnitVectors(h,new d(p,0,m)))),b.translate(p*y,g,m*y);let x=dt(b,`aTasselPart`,0);b.dispose();let S=new d(p*_,g,m*_),C=new d(r,s,o),w=C.clone().sub(S),T=Math.max(.02,w.length()),E=S.clone().add(C).multiplyScalar(.5),D=new f(.0013,.0013,T,Math.max(6,t>>1),1,!1);D.applyMatrix4(new ue().makeRotationFromQuaternion(new a().setFromUnitVectors(h,w.clone().normalize()))),D.translate(E.x,E.y,E.z);let k=dt(D,`aTasselPart`,0);D.dispose();let A=[new K(0,c),new K(l*.72,c+n.tasselHigh*.06),new K(l,c+n.tasselHigh*.28),new K(l*.92,c+n.tasselHigh*.58),new K(l*.62,c+n.tasselHigh*.84),new K(l*.32,s),new K(0,s)],j=new q(A,t);j.translate(r,0,o);let M=dt(j,`aTasselPart`,1);j.dispose();let ee=R([x,k,M],!1);if(x.dispose(),k.dispose(),M.dispose(),!ee)throw Error(`room: failed to merge fan tassel geometry`);return ee.computeBoundingBox(),ee.computeBoundingSphere(),ee},_t=e=>{let t=Y(`plain`,e,{space:`object`,name:`room.stand-in.plain`});t.side=2,t.color.set(`#b08977`),t.metalness=.62;let n=t.uniforms;n.wColourB.value.set(`#7a5c4e`),n.wRough.value.set(.22,.34),n.wStain.value.y=.04;let r={uFanLampLevel:{value:1}};Object.assign(n,r);let i=t.onBeforeCompile;return t.onBeforeCompile=(t,n)=>{i(t,n),Object.assign(t.uniforms,r),e===`rough`?(t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aTasselPart;
varying float vTasselPart;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vTasselPart = aTasselPart;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uFanLampLevel;
varying float vTasselPart;`).replace(`#include <roughnessmap_fragment>`,`  if (vTasselPart > -0.5) {
    float tId = floor(vTasselPart + 0.5);
    if (tId < 0.5) {
      diffuseColor.rgb = vec3(0.24, 0.16, 0.13);
    } else {
      diffuseColor.rgb = vec3(0.24, 0.115, 0.095);
    }
  }
#include <roughnessmap_fragment>
  if (vTasselPart > -0.5) {
    roughnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.34 : 0.50;
  }`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  if (vTasselPart > -0.5) {
    metalnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.60 : 0.06;
  }`).replace(`#include <lights_fragment_begin>`,ut).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    if (vTasselPart > -0.5) {
      float tIdL = floor(vTasselPart + 0.5);
      vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.58, 0.0, 1.0)).xyz + vViewPosition);
      vec3 halfLamp = normalize(toLampV + toEyeV);
      float wrap = 0.45 + 0.55 * max(dot(nV, toLampV), 0.0);
      if (tIdL < 0.5) {
        reflectedLight.indirectDiffuse += vec3(0.048, 0.032, 0.026) * wrap * uFanLampLevel;
      } else {
        float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.12;
        reflectedLight.indirectDiffuse += vec3(0.088, 0.044, 0.036) * wrap * uFanLampLevel;
        reflectedLight.directSpecular += vec3(0.45, 0.22, 0.18) * spec * uFanLampLevel;
      }
    } else {
      vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.62, 0.0, 1.0)).xyz + vViewPosition);
      vec3 toUpperV = normalize((viewMatrix * vec4(0.25, 2.30, -0.35, 1.0)).xyz + vViewPosition);
      vec3 halfLamp = normalize(toLampV + toEyeV);
      vec3 halfUpper = normalize(toUpperV + toEyeV);
      float ndl = max(dot(nV, toLampV), 0.0);
      float spec = pow(max(dot(nV, halfLamp), 0.0), 18.0) * 0.95 + pow(max(dot(nV, halfUpper), 0.0), 26.0) * 0.55;
      float wrap = 0.38 + 0.62 * max(dot(nV, toLampV), 0.0);
      reflectedLight.indirectDiffuse += vec3(0.11, 0.075, 0.062) * wrap * uFanLampLevel;
      reflectedLight.directSpecular += vec3(1.15, 0.90, 0.76) * (spec + 0.16 * ndl) * uFanLampLevel;
    }
  }`)):t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uFanLampLevel;`).replace(`#include <lights_fragment_begin>`,ut).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    // Lamp-side warm specular highlight matching V1's bright lit edge on the rod (~[221, 185, 164]).
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.62, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toUpperV = normalize((viewMatrix * vec4(0.25, 2.30, -0.35, 1.0)).xyz + vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    vec3 halfUpper = normalize(toUpperV + toEyeV);
    float ndl = max(dot(nV, toLampV), 0.0);
    float spec = pow(max(dot(nV, halfLamp), 0.0), 18.0) * 0.95 + pow(max(dot(nV, halfUpper), 0.0), 26.0) * 0.55;
    float wrap = 0.38 + 0.62 * max(dot(nV, toLampV), 0.0);
    reflectedLight.indirectDiffuse += vec3(0.11, 0.075, 0.062) * wrap * uFanLampLevel;
    reflectedLight.directSpecular += vec3(1.15, 0.90, 0.76) * (spec + 0.16 * ndl) * uFanLampLevel;
  }`)},t.customProgramCacheKey=()=>e===`rough`?`world.room.fan.rod.rough.v6`:`world.room.fan.rod.v5`,t},vt=e=>{let t=Y(`plain`,e,{space:`object`,name:`room.stand-in.plain`});t.side=2,e===`film`&&(t.transparent=!0,t.depthWrite=!0,t.depthTest=!0),t.color.set(`#9e7262`),t.metalness=.45;let n=t.uniforms;n.wColourB.value.set(`#6d4d40`),n.wRough.value.set(.24,.42),n.wStain.value.y=.05;let r={uFanLampLevel:{value:1},uFanBlurArc:{value:0}};Object.assign(n,r);let i=O.housing,a=i.ventBottomY.toFixed(4),o=Math.max(.005,i.drumBottomY-i.ventBottomY).toFixed(4),s=t.onBeforeCompile;return t.onBeforeCompile=(e,t)=>{s(e,t),Object.assign(e.uniforms,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aFanPart;
attribute vec2 aBladeUv;
varying float vFanPart;
varying vec2 vBladeUv;
varying vec3 vFromHubV;
uniform float uFanBlurArc;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vFanPart = aFanPart;
vBladeUv = aBladeUv;
vFromHubV = mat3(modelViewMatrix) * transformed;
if (uFanBlurArc > 0.0001 && aFanPart > 2.5 && aFanPart < 3.5) {
  // Smooth film shutter feathering: slightly widen blade tangent edges so 16 samples overlap seamlessly.
  float rB = length(transformed.xz);
  if (rB > 0.08) {
    float sgn = aBladeUv.x >= 0.0 ? 1.0 : -1.0;
    float edgeW = smoothstep(0.55, 1.0, abs(aBladeUv.x));
    float deltaA = sgn * edgeW * (uFanBlurArc / 11.0);
    float cA = cos(deltaA);
    float sA = sin(deltaA);
    vec2 rotXZ = vec2(transformed.x * cA - transformed.z * sA, transformed.x * sA + transformed.z * cA);
    transformed.xz = rotXZ;
  }
}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uFanLampLevel;
uniform float uFanBlurArc;
varying float vFanPart;
varying vec2 vBladeUv;
varying vec3 vFromHubV;`).replace(`#include <roughnessmap_fragment>`,`  float pId = floor(vFanPart + 0.5);
  {
    float r = length(wAt.xz);
    float ang = atan(wAt.z, wAt.x);
    if (pId < 0.5) {
      // Part 0: Flat drum — warm brushed rose-bronze (V1 luma 135..173).
      float lathe = 0.95 + 0.05 * sin(wAt.y * 170.0);
      diffuseColor.rgb = vec3(0.46, 0.305, 0.258) * lathe;
    } else if (pId < 1.5) {
      // Part 1: Dark vented louver band under the drum (V1 luma 46..60), solid top & bottom rim fillets.
      float bandV = clamp((wAt.y - (${a})) / (${o}), 0.0, 1.0);
      float inLouvers = smoothstep(0.16, 0.28, bandV) * smoothstep(0.84, 0.72, bandV);
      float slotWave = smoothstep(0.24, 0.72, abs(sin(ang * 12.0)));
      float ventShade = mix(1.0, mix(0.36, 0.96, slotWave), inLouvers);
      diffuseColor.rgb = vec3(0.25, 0.168, 0.148) * ventShade;
    } else if (pId < 2.5) {
      // Part 2: Compact curved copper/bronze blade irons catching warm lamp light.
      diffuseColor.rgb = vec3(0.35, 0.20, 0.145);
    } else if (pId < 3.5) {
      // Part 3: Gently tapered satin red-brown mahogany/walnut wood blades (V1 ~[92..95, 58..60, 50..53]).
      float grain = 0.93 + 0.07 * sin(ang * 58.0 + r * 42.0);
      diffuseColor.rgb = vec3(0.35, 0.21, 0.175) * grain;
      if (uFanBlurArc > 0.0001) {
        float edgeDist = clamp(1.0 - abs(vBladeUv.x), 0.0, 1.0);
        float feather = clamp((uFanBlurArc / 7.5) * vBladeUv.y / 0.052, 0.10, 0.62);
        diffuseColor.a = smoothstep(0.0, feather, edgeDist);
      }
    } else {
      // Part 5: Compact cylindrical-to-rounded switch housing — darker than drum, brighter than vented band (V1 luma 76..119).
      float latheS = 0.96 + 0.04 * sin(wAt.y * 220.0);
      diffuseColor.rgb = vec3(0.32, 0.215, 0.185) * latheS;
    }
  }
#include <roughnessmap_fragment>
  if (pId < 0.5) roughnessFactor = 0.25;
  else if (pId < 1.5) roughnessFactor = 0.44;
  else if (pId < 2.5) roughnessFactor = 0.19;
  else if (pId < 3.5) roughnessFactor = 0.34;
  else roughnessFactor = 0.32;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  {
    float pIdM = floor(vFanPart + 0.5);
    if (pIdM < 0.5) metalnessFactor = 0.56;
    else if (pIdM < 1.5) metalnessFactor = 0.42;
    else if (pIdM < 2.5) metalnessFactor = 0.78;
    else if (pIdM < 3.5) metalnessFactor = 0.08;
    else metalnessFactor = 0.50;
  }`).replace(`#include <lights_fragment_begin>`,ut).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Warm lamp-side diffuse lift & directional specular gleam (strictly scaled by uFanLampLevel).
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    float pIdL = floor(vFanPart + 0.5);
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toBounceV = normalize((viewMatrix * vec4(0.05, 1.40, 0.05, 1.0)).xyz + vViewPosition);
    vec3 toUpperV = normalize((viewMatrix * vec4(0.20, 2.25, -0.35, 1.0)).xyz + vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    vec3 halfBounce = normalize(toBounceV + toEyeV);
    vec3 halfUpper = normalize(toUpperV + toEyeV);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float fresnel = pow(1.0 - ndv, 2.6);
    float ndlLamp = max(dot(nV, toLampV), 0.0);
    float wrapLamp = 0.40 + 0.60 * ndlLamp;
    float wrapBounce = 0.55 + 0.45 * max(dot(nV, toBounceV), 0.0);
    if (pIdL < 0.5) {
      // Part 0: Flat drum — warm rose-bronze sheen (V1 luma 135..173).
      float spec = pow(max(dot(nV, halfUpper), 0.0), 18.0) * 0.46 + pow(max(dot(nV, halfLamp), 0.0), 12.0) * 0.34;
      reflectedLight.indirectDiffuse += vec3(0.125, 0.080, 0.066) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.95, 0.68, 0.55) * (spec + 0.08 * fresnel) * uFanLampLevel;
    } else if (pIdL < 1.5) {
      // Part 1: Dark vented metal band — reads as dark pewter band (V1 luma 46..60), not a black hole.
      float spec = pow(max(dot(nV, halfLamp), 0.0), 16.0) * 0.16;
      reflectedLight.indirectDiffuse += vec3(0.064, 0.042, 0.036) * (0.58 + 0.42 * ndlLamp) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.42, 0.29, 0.23) * spec * uFanLampLevel;
    } else if (pIdL < 2.5) {
      // Part 2: Narrow bowed metal blade irons — lamp-side arms catch curved-metal specular from the fan's light;
      // analytic hub/switch-housing ray-sphere shadow keeps far-side (left) arms dark when the hub blocks the lamp.
      float tHub = max(0.0, -dot(vFromHubV, toLampV));
      float dHub = length(vFromHubV + tHub * toLampV);
      float hubShadow = tHub <= 0.0001 ? 1.0 : smoothstep(0.038, 0.088, dHub);
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 1.35 + pow(max(dot(nV, halfBounce), 0.0), 10.0) * 0.35;
      reflectedLight.indirectDiffuse += vec3(0.072, 0.040, 0.028) * mix(0.28, wrapLamp, hubShadow) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.92, 0.54, 0.34) * (spec + 0.14 * fresnel) * hubShadow * uFanLampLevel;
    } else if (pIdL < 3.5) {
      // Part 3: Satin red-brown wood blades — underside warm red-brown (~[92..95, 58..60, 50..53]),
      // and rounded bevel edges naturally catch warm lamp light ONLY where normal faces the lamp!
      float directRim = pow(ndlLamp, 1.6);
      float rimSpec = pow(max(dot(nV, halfLamp), 0.0), 16.0) * smoothstep(0.18, 0.72, ndlLamp);
      float softSpec = pow(max(dot(nV, halfBounce), 0.0), 12.0) * 0.08;
      reflectedLight.indirectDiffuse += vec3(0.124, 0.074, 0.063) * wrapBounce * uFanLampLevel;
      reflectedLight.directDiffuse += vec3(0.78, 0.38, 0.24) * directRim * smoothstep(0.32, 0.85, ndlLamp) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(1.70, 0.90, 0.60) * (rimSpec * 0.92 + softSpec) * uFanLampLevel;
    } else {
      // Part 5: Compact rounded switch housing — noticeably darker than drum, brighter than vented band (V1 luma 76..119).
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.28 + pow(max(dot(nV, halfUpper), 0.0), 18.0) * 0.18;
      reflectedLight.indirectDiffuse += vec3(0.072, 0.048, 0.041) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.70, 0.50, 0.41) * (spec + 0.05 * fresnel) * uFanLampLevel;
    }
  }`)},t.customProgramCacheKey=()=>e===`film`?`world.room.fan.rotor.v5.film`:`world.room.fan.rotor.v5.rough`,t},yt=e=>{let t=Y(`plain`,e,{space:`object`,name:`room.stand-in.plain`});t.side=2,t.color.set(`#722b25`),t.metalness=.12;let n=t.uniforms;n.wColourB.value.set(`#521c18`),n.wRough.value.set(.42,.56),n.wStain.value.y=.03;let r={uFanLampLevel:{value:1}};Object.assign(n,r);let i=t.onBeforeCompile;return t.onBeforeCompile=(e,t)=>{i(e,t),Object.assign(e.uniforms,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aTasselPart;
varying float vTasselPart;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vTasselPart = aTasselPart;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uFanLampLevel;
varying float vTasselPart;`).replace(`#include <roughnessmap_fragment>`,`  float tId = floor(vTasselPart + 0.5);
  if (tId < 0.5) {
    diffuseColor.rgb = vec3(0.24, 0.16, 0.13);
  } else {
    // Dark oxblood-red tassel matching V1 median [113, 61, 50] (M171 pt 6).
    diffuseColor.rgb = vec3(0.24, 0.115, 0.095);
  }
#include <roughnessmap_fragment>
  roughnessFactor = tId < 0.5 ? 0.34 : 0.50;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  metalnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.60 : 0.06;`).replace(`#include <lights_fragment_begin>`,ut).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    float tIdL = floor(vTasselPart + 0.5);
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.58, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toEyeV = normalize(vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    float wrap = 0.45 + 0.55 * max(dot(nV, toLampV), 0.0);
    if (tIdL < 0.5) {
      reflectedLight.indirectDiffuse += vec3(0.048, 0.032, 0.026) * wrap * uFanLampLevel;
    } else {
      // Dark oxblood tassel under lamp (V1 median [113, 61, 50]), strictly dark when lamp is out.
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.12;
      reflectedLight.indirectDiffuse += vec3(0.088, 0.044, 0.036) * wrap * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.45, 0.22, 0.18) * spec * uFanLampLevel;
    }
  }`)},t.customProgramCacheKey=()=>`world.room.fan.tassel.v5`,t},bt=(e,t,n,r=.02)=>{let i=e.index?e.toNonIndexed():e.clone(),a=i.getAttribute(`position`),o=i.getAttribute(`normal`),s=[],c=[];for(let e=0;e<a.count;e+=3){let i=!0;for(let n=0;n<3;n++){let o=a.getX(e+n),s=a.getY(e+n),c=a.getZ(e+n);if(s<t||Math.hypot(o,c)>r){i=!1;break}}if(i)for(let t=0;t<3;t++)s.push(a.getX(e+t),a.getY(e+t)+n,a.getZ(e+t)),o&&c.push(o.getX(e+t),o.getY(e+t),o.getZ(e+t))}if(s.length===0)return null;let l=new Se;return l.setAttribute(`position`,new N(s,3)),c.length===s.length?l.setAttribute(`normal`,new N(c,3)):l.computeVertexNormals(),l},xt=e=>{let t=e.index?e.toNonIndexed():e.clone();for(let e of Object.keys(t.attributes))e!==`position`&&e!==`normal`&&t.deleteAttribute(e);return t.getAttribute(`normal`)||t.computeVertexNormals(),t},St=(e,t,n)=>{let r=Math.max(0,1-Math.max(0,Math.min(1,e))**1.55)**.58;return n+(t-n)*r},Ct=(e,t)=>{let n=t??U.drawn.rimY,r=U.drawn.shadeRadius,i=U.drawn.shadeHigh,a=r-.0085,o=.044,s=.014,c=.0035,l=Math.min(a,Math.max(o,e+c)),u=Math.min(1,Math.max(0,(l-o)/(a-o))),d=Math.max(0,1-u**(1/.58))**(1/1.55);return n+s+(i-s)*d-c*.35},wt=(e,t,n)=>{let r=e===`rough`?40:72,i=e===`rough`?32:72,a=(n??U.drawn.rimY)-U.pivot[1],o=U.drawn.shadeRadius,s=U.drawn.shadeHigh,c=o-.0085,l=.044,u=.014,d=e===`rough`?14:22,f=e===`rough`?10:22,p=[new K(o-.009,.0045),new K(o-.003,-.0018),new K(o+.002,-2e-4),new K(o+.0045,.0042),new K(o+.002,.0092),new K(o-.004,.0124),new K(c,u)];for(let e=1;e<=d;e++){let t=e/d,n=u+(s-u)*t;p.push(new K(St(t,c,l),n))}p.push(new K(.038,s+.008),new K(.036,s+.028),new K(.022,s+.04),new K(.014,s+.056),new K(.001,s+.06));let m=new q(p,r,Math.PI);m.translate(0,a,0),m.computeVertexNormals();let h=U.rimY-U.pivot[1]+U.shadeHigh+.038,g=a+s+.048-h,_=bt(t,h,Math.min(0,g),.02),v=_?R([xt(m),xt(_)],!1)??xt(m):xt(m),y=.0035,b=[new K(.001,s-.007),new K(l-y*.5,s-.005)];for(let e=f-1;e>=0;e--){let t=e/f,n=u+(s-u)*t-y*.35;b.push(new K(Math.max(.002,St(t,c,l)-y),n))}b.push(new K(o-.006,.0075),new K(o-.004,.0015));let x=new q(b,i);x.translate(0,a,0),x.computeVertexNormals();let S=U.drawn.bulbAboveRim,C=U.drawn.bulbRadius*1.12,w=U.drawn.bulbRadius*.86,T=[],E=e===`rough`?12:32,D=-Math.PI/2,O=s-.008;for(let e=0;e<=E;e++){let t=D+(.78-D)*(e/E),n=Math.max(8e-4,C*Math.cos(t)),r=Math.min(O-.004,S+w*Math.sin(t));T.push(new K(n,r))}T.push(new K(C*.48,Math.min(O-.002,S+w*.9)),new K(C*.32,Math.min(O,S+w*1.05)),new K(8e-4,Math.min(O,S+w*1.08)));let k=new q(T,e===`rough`?28:80,Math.PI);return k.translate(0,a,0),k.computeVertexNormals(),{outer:v,inside:x,bulb:k}},Tt=_.lights_fragment_begin.replace(`#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )`,`#if 0`).replace(`#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )`,`#if 0`),Et=(e,t)=>{let n=(t??U.drawn.rimY)-U.pivot[1],r=Y(`enamel`,e,{space:`object`,name:`room.stand-in.plain`});r.side=0,r.roughness=.16,r.clearcoat=.92,r.clearcoatRoughness=.1;let i={uLampLevel:{value:1},uShadeGeom:{value:new d(n,U.drawn.shadeRadius,U.drawn.shadeHigh)}},a=r.uniforms;Object.assign(a,i);let o=r.onBeforeCompile;return r.onBeforeCompile=(e,t)=>{o(e,t),Object.assign(e.uniforms,i),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uLampLevel;
uniform vec3 uShadeGeom;`).replace(`#include <lights_fragment_begin>`,Tt).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
  {
    // Smooth glossy porcelain-enamel finish + broad shoulder sheen + subtle glints + soft warm-lit rolled lip (V1).
    float localY = wAt.y - uShadeGeom.x;
    float rHoriz = length(wAt.xz);
    float ang = atan(wAt.z, wAt.x);
    float isDome = step(-0.01, localY) * step(localY, uShadeGeom.z + 0.012);

    // Very gentle low-frequency glazed-enamel surface undulation (smooth, zero high-frequency stipple/aliasing).
    float glazeWave = sin(ang * 10.0 + localY * 36.0) * cos(ang * 6.0 - localY * 28.0);
    float glazeMask = isDome * smoothstep(0.014, 0.032, localY) * (1.0 - smoothstep(uShadeGeom.z * 0.88, uShadeGeom.z, localY));

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);
    // Overhead & warm room-bounce highlight directions in view space for broad pale shoulder sheen & subtle glints.
    vec3 L_sheenL = normalize((viewMatrix * vec4(-0.56, 0.62, 0.55, 0.0)).xyz);
    vec3 L_sheenR = normalize((viewMatrix * vec4(0.54, 0.62, 0.57, 0.0)).xyz);
    vec3 L_glintL = normalize((viewMatrix * vec4(-0.64, 0.36, 0.68, 0.0)).xyz);
    vec3 L_glintR = normalize((viewMatrix * vec4(0.58, 0.46, 0.67, 0.0)).xyz);

    // Smooth normal with barely perceptible glaze undulation so the shoulder sheen reads as glossy porcelain enamel.
    vec3 Ns = normalize(N + vec3(glazeWave * 0.0045 * glazeMask, -glazeWave * 0.0035 * glazeMask, 0.0));
    float specL = pow(max(dot(Ns, normalize(L_sheenL + V)), 0.0), 24.0);
    float specR = pow(max(dot(Ns, normalize(L_sheenR + V)), 0.0), 28.0);
    float glintL = pow(max(dot(Ns, normalize(L_glintL + V)), 0.0), 130.0);
    float glintR = pow(max(dot(Ns, normalize(L_glintR + V)), 0.0), 160.0);

    // Rich glossy hunter-green enamel dome calibrated to V1 (Lab 38.9, -18.7, 20.7, C 27.0; M163 Point 7) + soft warm-lit rolled lip.
    float litFactor = mix(0.20, 1.0, uLampLevel);
    float isLip = smoothstep(0.014, 0.002, localY) * smoothstep(uShadeGeom.y * 0.85, uShadeGeom.y, rHoriz);
    float lipCrease = smoothstep(0.008, 0.013, localY) * (1.0 - smoothstep(0.013, 0.020, localY)) * smoothstep(uShadeGeom.y * 0.84, uShadeGeom.y * 0.96, rHoriz);
    // Subtle crease shadow right in the concave tuck above the proud rolled bead (no black-ring crush on the lip itself).
    reflectedLight.indirectDiffuse *= mix(1.0, 0.70, lipCrease);

    // Push enamel dome toward V1's olive-hunter green enamel (Lab 38.9, -18.7, 20.7, C 27.0; M163 Point 7).
    float domeBody = isDome * (1.0 - isLip);
    reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(0.60, 1.24, 0.58), domeBody);
    reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(0.60, 1.24, 0.58), domeBody);

    float shoulderLift = domeBody * (0.14 + 0.17 * smoothstep(0.015, 0.095, localY));
    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.50, 1.32, 0.50) * shoulderLift * litFactor;

    // Soft warm bounce on the lower/outer rolled lip so it catches warm incandescent bounce from the mouth like V1.
    float lipUnder = isLip * smoothstep(0.012, -0.001, localY);
    vec3 lipWarmBounce = (diffuseColor.rgb * vec3(0.40, 0.68, 0.38) + vec3(0.044, 0.036, 0.018)) * (0.34 + 0.66 * lipUnder);
    reflectedLight.indirectDiffuse += lipWarmBounce * isLip * litFactor;

    // Smooth broad pale glossy enamel shoulder sheen (green-tinted so it preserves enamel chroma) + subtle crisp glints.
    vec3 sheenCol = vec3(0.26, 0.56, 0.28) * (0.50 * specL + 0.42 * specR);
    float lipGlint = isLip * pow(max(dot(N, normalize(L_glintL + V)), 0.0), 38.0);
    vec3 crispGlint = vec3(0.95, 1.10, 0.92) * (0.44 * glintL + 0.36 * glintR + 0.42 * lipGlint);

    reflectedLight.directSpecular += (sheenCol + crispGlint) * isDome * litFactor;
  }`)},r.customProgramCacheKey=()=>`world.enamel.lamp-shade`,r},Dt=e=>{let n=(e??U.drawn.rimY)-U.pivot[1],r=new s(te.lightGroups.lamp.shadeInside),i=new ae({color:r,side:0});i.name=`room.lamp.inside`;let a={uLampLevel:{value:1},uWhenOff:{value:te.lightGroups.lamp.shadeInsideWhenOff},uBaseColour:{value:r.clone()},uInsideGeom:{value:new d(n,U.drawn.shadeRadius-.0035,U.drawn.shadeHigh)},flagged:{value:0},uFlagColour:{value:new s(t)}};return i.uniforms=a,i.onBeforeCompile=e=>{Object.assign(e.uniforms,a),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vInsidePos;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
  vInsidePos = transformed;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vInsidePos;
uniform float uLampLevel;
uniform float uWhenOff;
uniform vec3 uBaseColour;
uniform vec3 uInsideGeom;
uniform float flagged;
uniform vec3 uFlagColour;`).replace(`#include <opaque_fragment>`,`  if (flagged > 0.5) {
    outgoingLight = uFlagColour;
  } else {
    float rFrac = clamp(length(vInsidePos.xz) / uInsideGeom.y, 0.0, 1.0);
    // ACES-calibrated warm linear glow:
    // - Main bowl: warm creamy gold ~[254, 236, 198] after ACES so the pure white bulb pops cleanly.
    // - Near rim (rFrac 0.80..0.94): warm amber-peach band ~[252, 217, 160].
    // - Inner lip line (rFrac ~0.955..0.975): warm bright line ~[254, 237, 199] inside the lip.
    // - Outer edge (rFrac 0.975..1.0): soft warm fade into the dark rolled green lip (no hard stepped edge).
    vec3 coreMul = vec3(4.15, 2.22, 0.82);
    vec3 midMul = vec3(3.85, 2.02, 0.70);
    vec3 amberMul = vec3(2.80, 1.24, 0.32);
    vec3 lipLineMul = vec3(4.00, 2.15, 0.78);
    vec3 edgeFadeMul = vec3(0.90, 0.42, 0.16);

    vec3 mul = mix(coreMul, midMul, smoothstep(0.15, 0.72, rFrac));
    mul = mix(mul, amberMul, smoothstep(0.76, 0.92, rFrac));
    float lipLine = smoothstep(0.92, 0.955, rFrac) * (1.0 - smoothstep(0.968, 0.992, rFrac));
    mul = mix(mul, lipLineMul, lipLine * 0.92);
    mul = mix(mul, edgeFadeMul, smoothstep(0.968, 1.0, rFrac));

    vec3 litHdr = uBaseColour * mul;
    vec3 offCol = uBaseColour * uWhenOff;
    outgoingLight = mix(offCol, litHdr, uLampLevel);
  }
#include <opaque_fragment>`)},i.customProgramCacheKey=()=>`room.lamp.inside.hdr`,{material:i,uniforms:a}},Ot=(e,t)=>{let n=Y(`plaster`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#c8c0b5`);let r=n.uniforms;r.wColourB.value.set(`#c8c0b5`),r.wBand.value.set(`#7a8272`);let i=r.wStain.value;i.y=0;let a=r.wDetail.value;a.y=0,a.z=0;let o=j.find(e=>e.id===`calendar`),s=j.find(e=>e.id===`phone`),c=j.find(e=>e.id===`phone.cord`),l=j.find(e=>e.id===`shelf.bracket.1`),u=j.find(e=>e.id===`shelf.bracket.2`),d={uWallGeom:{value:new T(G.baseboardHigh,X.ceiling,X.zBack,0)},uWallBounds:{value:new T(X.xLeft,X.xRight,X.zBack,X.zOutside)},uShelfContact:{value:new T(B.z,B.y,B.length*.5,.015)},uShelfBrackets:{value:new T(l?l.at[2]:B.z-.25,u?u.at[2]:B.z+.25,l?l.at[1]:B.y-.08,l?l.size[1]*.5:.07)},uCalContact:{value:new T(o?o.at[2]:-.33,o?o.at[1]:1.15,o?o.size[2]*.5:.13,o?o.size[1]*.5:.21)},uPhoneContact:{value:new T(s?s.at[0]:1.64,s?s.at[1]:1.53,s?s.size[0]*.5:.175,s?s.size[1]*.5:.185)},uPhoneCordContact:{value:new T(c?c.at[0]:1.6,c?c.at[1]:1.11,c?c.size[0]*.5:.015,c?c.size[1]*.5:.24)}};Object.assign(r,d);let f=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{f(e,t),Object.assign(e.uniforms,d),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec4 uWallGeom; // baseboardHigh, ceilingY, zBack, unused
uniform vec4 uWallBounds; // xLeft, xRight, zBack, zOutside
uniform vec4 uShelfContact; // zCenter, yCenter, halfLenZ, halfThickY
uniform vec4 uShelfBrackets; // brk1Z, brk2Z, brkY, brkHalfH
uniform vec4 uCalContact; // zCenter, yCenter, halfW_Z, halfH_Y
uniform vec4 uPhoneContact; // xCenter, yCenter, halfW_X, halfH_Y
uniform vec4 uPhoneCordContact; // xCenter, yCenter, halfW_X, halfH_Y

float wallHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
vec2 wallHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float wallNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = wallHash21(i);
  float b = wallHash21(i + vec2(1.0, 0.0));
  float c = wallHash21(i + vec2(0.0, 1.0));
  float d = wallHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float wallFbm3(vec2 p) {
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * wallNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}
// Sparse scattered chipped plaster SDF for walls outside V1's placed group and V2's clean box.
float wallChipSdf(vec2 uv) {
  float cellSize = 1.15;
  vec2 g = uv / cellSize;
  vec2 id = floor(g);
  vec2 f = fract(g);
  // Each chip center sits in [0.22, 0.78] of its 1.15 m cell, so neighbor cells are >= 0.253 m away
  // and their SDF is >= 0.60*0.253 - 0.052 - 0.037 = 0.0628 m (far past the 0.007 m rim smoothstep).
  // Only cell (0,0) can affect any pixel.
  float keep = wallHash21(id * 1.37 + 9.2);
  if (keep < 0.82) return 1.0;
  vec2 h = wallHash22(id * 2.13 + 4.7);
  vec2 center = 0.22 + 0.56 * h;
  vec2 d = (f - center) * cellSize;
  // Coarse reject before trig/fBm: max rad 0.052, max |jag| 0.5*(0.046+0.020+0.008) = 0.037, min asp 0.60
  // -> |d| > 0.22 m gives sd >= 0.60*0.22 - 0.052 - 0.037 = 0.043 m >> 0.007 m.
  if (dot(d, d) > 0.0484) return 1.0;
  float ang = wallHash21(id + 13.7) * 6.2831;
  float ca = cos(ang), sa = sin(ang);
  vec2 dr = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  float asp = mix(0.60, 1.50, wallHash21(id + 29.1));
  dr.x *= asp;
  float rad = mix(0.026, 0.052, wallHash21(id + 41.3));
  float baseDist = length(dr) - rad;
  // |jag| <= 0.037 -> baseDist > 0.085 gives sd > 0.048 m >> 0.007 m.
  if (baseDist > 0.085) return 1.0;
  float jag = (wallFbm3(uv * 18.0 + id * 3.1) - 0.5) * 0.046
            + (wallFbm3(uv * 40.0 + id * 5.7) - 0.5) * 0.020
            + (wallNoise(uv * 85.0 + id * 7.3) - 0.5) * 0.008;
  return min(1.0, baseDist + jag);
}
// Placed irregular chipped-plaster patch SDF (metres on a wall plane) with tunable raggedness.
float wallPlacedChip(vec2 p, vec2 center, vec2 halfSize, float rot, float seed) {
  vec2 d = p - center;
  float minHalf = min(halfSize.x, halfSize.y);
  float maxH = max(max(halfSize.x, halfSize.y), 0.005);
  // |jag| <= 0.5*(0.54+0.28+0.14) = 0.48 -> sdf >= (length(q) - 1.34)*minHalf.
  // All callers cut at <= 0.008 m, so length(q) > qMax = 1.34 + 0.025/max(minHalf,0.004) guarantees sdf > 0.025 m.
  // Since length(q) >= length(d)/maxH, |d| > qMax*maxH rejects before cos/sin.
  float qMax = 1.34 + 0.025 / max(minHalf, 0.004);
  float rCut = qMax * maxH;
  if (dot(d, d) > rCut * rCut) return 1.0;
  float ca = cos(rot), sa = sin(rot);
  vec2 dr = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  vec2 q = dr / max(halfSize, vec2(0.005));
  if (dot(q, q) > qMax * qMax) return 1.0;
  float jag = (wallFbm3(p * 20.0 + vec2(seed * 3.7, seed * 5.1)) - 0.5) * 0.54
            + (wallFbm3(p * 48.0 + vec2(seed * 7.3, -seed * 2.9)) - 0.5) * 0.28
            + (wallNoise(p * 110.0 + vec2(seed * 11.1, seed * 4.3)) - 0.5) * 0.14;
  return (length(q) - 0.86 + jag) * minHalf;
}
// Ragged angular/torn flake SDF using L-infinity/L2 blend + strong multi-octave tear perturbation.
float wallRaggedFlake(vec2 p, vec2 center, vec2 halfSize, float rot, float seed) {
  vec2 d = p - center;
  float minHalf = min(halfSize.x, halfSize.y);
  float maxH = max(max(halfSize.x, halfSize.y), 0.004);
  // |jag| <= 0.5*(0.68+0.34+0.18) = 0.60 -> sdf >= (baseShape - 1.44)*minHalf.
  // boxMetric >= length(q)/sqrt(2), so baseShape >= (0.58 + 0.42*0.7071)*length(q) > 0.876*length(q) >= 0.876*length(d)/maxH.
  // All callers cut at <= 0.014 m (and shifted-rim checks at <= 0.020 m), so baseShape > 1.44 + 0.025/max(minHalf,0.004)
  // guarantees sdf > 0.025 m; rejecting before cos/sin and before fBm cannot reach any cut.
  float bMax = 1.44 + 0.025 / max(minHalf, 0.004);
  float rCut = (bMax / 0.876) * maxH;
  if (dot(d, d) > rCut * rCut) return 1.0;
  float ca = cos(rot), sa = sin(rot);
  vec2 dr = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  vec2 q = dr / max(halfSize, vec2(0.004));
  float boxMetric = max(abs(q.x), abs(q.y));
  float circMetric = length(q);
  float baseShape = mix(circMetric, boxMetric, 0.42);
  if (baseShape > bMax) return 1.0;
  float jag = (wallFbm3(p * 24.0 + vec2(seed * 4.1, seed * 6.3)) - 0.5) * 0.68
            + (wallFbm3(p * 56.0 + vec2(seed * 8.7, -seed * 3.5)) - 0.5) * 0.34
            + (wallNoise(p * 125.0 + vec2(seed * 13.3, seed * 5.9)) - 0.5) * 0.18;
  return (baseShape - 0.84 + jag) * minHalf;
}
// Placed kinked hairline crack between two room-plane points a and b.
float wallPlacedCrack(vec2 p, vec2 a, vec2 b, float width, float seed, float aa) {
  vec2 ab = b - a;
  float len = max(length(ab), 0.001);
  vec2 dir = ab / len;
  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 ap = p - a;
  float t = dot(ap, dir) / len;
  // endTaper = smoothstep(0.0, 0.10, tc) * (1.0 - smoothstep(0.85, 1.0, tc)) is 0.0 for t <= 0.0 or t >= 1.0.
  if (t <= 0.0 || t >= 1.0) return 0.0;
  float drawW = max(width, aa);
  // |kink * sin(...)| <= 0.5*(0.014 + 0.0045) = 0.00925; smoothstep cuts at perp >= drawW * 1.45.
  if (abs(dot(ap, nrm)) > 0.00925 + drawW * 1.45) return 0.0;
  float tc = clamp(t, 0.0, 1.0);
  float kink = (wallFbm3(p * 32.0 + vec2(seed * 5.3, seed * 2.1)) - 0.5) * 0.014
             + (wallNoise(p * 88.0 + vec2(seed * 9.7, -seed * 4.3)) - 0.5) * 0.0045;
  float perp = abs(dot(ap, nrm) + kink * sin(tc * 3.14159));
  if (perp >= drawW * 1.45) return 0.0;
  float subPx = clamp(width / drawW, 0.25, 1.0);
  float endTaper = smoothstep(0.0, 0.10, tc) * (1.0 - smoothstep(0.85, 1.0, tc));
  float breakMask = 0.55 + 0.45 * smoothstep(0.18, 0.58, wallNoise(p * 52.0 + vec2(seed * 3.1, 7.4)));
  return (1.0 - smoothstep(drawW * 0.35, drawW * 1.45, perp)) * endTaper * subPx * breakMask;
}
// Placed organic curved/tapered plaster scuff stroke between a and b on a wall plane (metres).
float wallPlacedStroke(vec2 p, vec2 a, vec2 b, float width, float bend, float seed, float aa) {
  vec2 ab = b - a;
  float len = max(length(ab), 0.001);
  vec2 dir = ab / len;
  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 ap = p - a;
  float t = dot(ap, dir) / len;
  // End smoothsteps cut at t <= -0.04 and t >= 1.04.
  if (t <= -0.04 || t >= 1.04) return 0.0;
  float tc = clamp(t, 0.0, 1.0);
  float curve = bend * sin(tc * 3.14159);
  float taper = smoothstep(0.0, 0.14, tc) * (1.0 - smoothstep(0.86, 1.0, tc));
  float w = width * (0.45 + 0.55 * taper);
  float drawW = max(w, aa);
  // |wobble| <= 0.5 * width * 1.45 = 0.725 * width; smoothstep cuts at perp >= drawW * 1.55.
  if (abs(dot(ap, nrm) - curve) > 0.725 * width + drawW * 1.55) return 0.0;
  float wobble = (wallFbm3(p * 65.0 + vec2(seed * 4.3, seed * 7.1)) - 0.5) * (width * 1.45);
  float perp = abs(dot(ap, nrm) - curve + wobble);
  if (perp >= drawW * 1.55) return 0.0;
  float subPx = clamp(w / drawW, 0.28, 1.0);
  float breakTex = 0.42 + 0.58 * smoothstep(0.22, 0.68, wallNoise(p * 115.0 + vec2(seed * 5.7, -seed * 3.9)));
  return (1.0 - smoothstep(drawW * 0.30, drawW * 1.55, perp)) * smoothstep(-0.04, 0.06, t) * (1.0 - smoothstep(0.94, 1.04, t)) * subPx * breakTex;
}
// Placed organic spot/fleck on a wall plane (metres).
float wallPlacedDot(vec2 p, vec2 c, float rad, float soft, float seed, float pFw) {
  vec2 d = p - c;
  float aa = max(soft, pFw * 0.65);
  // |jag| <= 0.5 * rad * 0.48 = 0.24 * rad -> dist = length(d) + jag >= length(d) - 0.24 * rad.
  // smoothstep cuts at dist >= rad + aa, so length(d) >= 1.24 * rad + aa returns 0.0 before fBm.
  float rMax = 1.24 * rad + aa;
  if (dot(d, d) >= rMax * rMax) return 0.0;
  float jag = (wallFbm3(p * 95.0 + vec2(seed * 3.1, seed * 6.7)) - 0.5) * (rad * 0.48);
  float dist = length(d) + jag;
  return 1.0 - smoothstep(max(0.0, rad - aa * 0.5), rad + aa, dist);
}
// Aperiodic jittered fine plaster specks & uneven tooth (M187 2(b): zero periodic pitch or lattice).
float wallFineSpecks(vec2 p) {
  // Layer 1: sparse fine irregular dark specks (rotated 23 deg, cell 0.011 m, ~34% populated)
  mat2 rot1 = mat2(0.9205, -0.3907, 0.3907, 0.9205);
  vec2 g1 = (rot1 * p) / 0.011;
  vec2 id1 = floor(g1);
  vec2 f1 = fract(g1);
  float keep1 = step(0.66, wallHash21(id1 * 1.73 + vec2(13.1, 7.7)));
  vec2 h1 = wallHash22(id1 * 2.31 + vec2(5.4, 19.2));
  vec2 c1 = 0.28 + 0.44 * h1;
  float r1 = mix(0.10, 0.20, wallHash21(id1 * 3.19 + vec2(2.1, 11.3)));
  float d1 = length(f1 - c1);
  float speck1 = keep1 * (1.0 - smoothstep(r1 * 0.45, r1 * 1.35, d1))
               * mix(0.45, 1.0, wallHash21(id1 * 4.07 + vec2(8.3, 3.9)));

  // Layer 2: finer pinprick specks at incommensurate scale & angle (rotated 61 deg, cell 0.0067 m, ~28% populated)
  mat2 rot2 = mat2(0.4848, -0.8746, 0.8746, 0.4848);
  vec2 g2 = (rot2 * p + vec2(3.17, -1.93)) / 0.0067;
  vec2 id2 = floor(g2);
  vec2 f2 = fract(g2);
  float keep2 = step(0.72, wallHash21(id2 * 2.11 + vec2(29.3, 14.7)));
  vec2 h2 = wallHash22(id2 * 1.87 + vec2(17.9, 6.1));
  vec2 c2 = 0.28 + 0.44 * h2;
  float r2 = mix(0.10, 0.20, wallHash21(id2 * 3.71 + vec2(9.4, 21.8)));
  float d2 = length(f2 - c2);
  float speck2 = keep2 * (1.0 - smoothstep(r2 * 0.45, r2 * 1.35, d2))
               * mix(0.40, 0.95, wallHash21(id2 * 5.13 + vec2(4.2, 16.5)));

  // Uneven plaster tooth (two incommensurate rotated noise octaves modulated by slow patchiness)
  float patchEnv = 0.45 + 0.55 * wallFbm3(p * 26.0 + vec2(4.1, -6.3));
  float toothA = wallNoise(rot1 * p * 185.0 + vec2(7.3, 12.1)) - 0.5;
  float toothB = wallNoise(rot2 * p * 315.0 + vec2(-11.4, 8.9)) - 0.5;
  float tooth = (0.58 * toothA + 0.42 * toothB) * patchEnv;
  float specks = max(speck1, speck2 * 0.82) * (0.55 + 0.45 * patchEnv);
  return tooth * 0.85 - specks * 1.85;
}
// Fewer, varied-weight, varied-length irregular hairline cracks (M169(d)).
float wallShortCrack(vec2 uv, float aa) {
  float cellSize = 0.72;
  vec2 g = uv / cellSize;
  vec2 id = floor(g);
  vec2 f = fract(g);
  float crack = 0.0;
  // Max |kink| = 0.5*(0.016 + 0.0045) = 0.01025, max w = 0.00165*1.25 = 0.0020625, smoothstep cuts at 1.35*max(w, aa).
  // xReject = 0.011 + max(0.003, aa * 1.4) > 0.01025 + 1.35 * max(0.0020625, aa).
  float xReject = 0.011 + max(0.003, aa * 1.4);
  // Neighbor cell centers lie >= 0.18 cells (0.1296 m) behind the border, and max crack reach is ~0.16 m;
  // only check a neighbor along an axis when within 0.06 cells of that border.
  int iMin = (f.x < 0.06) ? -1 : 0;
  int iMax = (f.x > 0.94) ? 1 : 0;
  int jMin = (f.y < 0.06) ? -1 : 0;
  int jMax = (f.y > 0.94) ? 1 : 0;
  for (int j = jMin; j <= jMax; j++) {
    for (int i = iMin; i <= iMax; i++) {
      vec2 nid = id + vec2(float(i), float(j));
      float keep = wallHash21(nid * 3.17 + 19.4);
      if (keep < 0.66) continue;
      vec2 h = wallHash22(nid * 1.91 + 7.3);
      vec2 center = vec2(float(i), float(j)) + 0.18 + 0.64 * h;
      vec2 d = (f - center) * cellSize;
      // Coarse bounding-circle reject: max halfLen 0.135, xReject -> |d|^2 > 0.16^2 + xReject^2 cannot reach crack.
      if (dot(d, d) > 0.0256 + xReject * xReject) continue;
      // Mostly vertical/diagonal cracks (-38..+38 deg from vertical)
      float ang = (wallHash21(nid + 5.7) - 0.5) * 1.32;
      float ca = cos(ang), sa = sin(ang);
      vec2 p = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
      // Varied length: 4.4 cm up to 27 cm
      float halfLen = mix(0.022, 0.135, pow(wallHash21(nid + 11.3), 1.6));
      if (abs(p.y) >= halfLen || abs(p.x) > xReject) continue;
      float kink = (wallFbm3(uv * 28.0 + nid * 5.1) - 0.5) * 0.016
                 + (wallNoise(uv * 92.0 + nid * 2.3) - 0.5) * 0.0045;
      float along = abs(p.y) / halfLen;
      float endTaper = 1.0 - smoothstep(0.45, 1.0, along);
      // Hairline weight varied per crack and along the crack
      float baseW = mix(0.00055, 0.00165, pow(wallHash21(nid + 23.9), 1.8));
      float alongVar = 0.50 + 0.75 * wallNoise(uv * 26.0 + nid * 4.1);
      float w = baseW * (0.35 + 0.65 * endTaper) * alongVar;
      float drawW = max(w, aa);
      float subPx = clamp(w / drawW, 0.20, 1.0);
      float line = (1.0 - smoothstep(drawW * 0.35, drawW * 1.35, abs(p.x + kink))) * endTaper * subPx;
      float breakMask = smoothstep(0.20, 0.52, wallNoise(uv * 44.0 + nid * 9.7));
      float strength = mix(0.34, 0.80, wallHash21(nid + 31.7));
      crack = max(crack, line * breakMask * strength);
    }
  }
  return crack;
}`).replace(`wTone = dot(w, vec3(sx.a, sy.a, sz.a));`,`wTone = 0.0; // M169(e): zero legacy wLayer peel-island mask so wBand runs whole with no clean-edged cream island`).replace(`#include <roughnessmap_fragment>`,`  float wallBaseboardMask = 0.0;
  float wallBaseboardCap = 0.0;
  float wallCeilBeamMask = 0.0;
  float wallPatchRough = 0.0;
  {
    float bbH = uWallGeom.x;
    float ceilY = uWallGeom.y;
    float zBack = uWallGeom.z;
    // Wall-plane coordinates (metres) with a per-wall offset so walls do not mirror each other
    float isSidePlane = step(0.5, abs(wNormal.x));
    float wallSign = sign(wNormal.x + wNormal.z * 0.5);
    float wallU = mix(wRoom.x, wRoom.z, isSidePlane) + wallSign * 0.73;
    float wallV = wRoom.y;
    vec2 wallUV = vec2(wallU, wallV);
    float isVertWall = 1.0 - smoothstep(0.6, 0.9, abs(wNormal.y));
    float inMainRoom = step(zBack - 0.03, wRoom.z);

    // M163 3(b): Keep cornerAO on the right wall & back-right corner (V2 bears it out);
    // remove it from the left wall & back-left corner (V1 corner at x~870 is soft, not a hard dark line).
    float isRightWall = smoothstep(0.35, 0.65, -wNormal.x);
    float isBackWallFace = smoothstep(0.35, 0.65, wNormal.z);
    float distZ = min(abs(wRoom.z - uWallBounds.z), abs(wRoom.z - uWallBounds.w));
    float distRightX = abs(wRoom.x - uWallBounds.y);
    float cornerDistRight = mix(distRightX, distZ, isRightWall);
    float cornerMask = isVertWall * inMainRoom * clamp(isRightWall + isBackWallFace, 0.0, 1.0);
    float cornerTight = pow(1.0 - smoothstep(0.0, 0.22, cornerDistRight), 1.6);
    float cornerBroadSide = pow(1.0 - smoothstep(0.0, 1.45, cornerDistRight), 1.35);
    float cornerBroadBack = pow(1.0 - smoothstep(0.0, 0.85, cornerDistRight), 1.6);
    float cornerAO = cornerMask * (0.19 * cornerTight + mix(0.045 * cornerBroadBack, 0.26 * cornerBroadSide, isRightWall));

    // --- Wall plaster form & texture (M176 Call 269 Touches 1-5) ---
    // Touch 5 (critical VR/headset fix): Measure from the seat's fixed room-space eye point (0, 1.2, 0.9),
    // NOT live cameraPosition, so nothing on any wall pops, fades, or shifts under 0.3 m head motion or
    // between stereo VR eyes (0.064 m apart). V2's box (2.50..2.64 m) keeps full 1.0 detail; back wall
    // (>=2.90 m everywhere) sits cleanly at 0.0 grain/weave/speckle.
    vec2 rUV = vec2(wRoom.z, wRoom.y);
    vec2 bUV = vec2(wRoom.x, wRoom.y);
    // Keep all screen-space derivatives outside non-uniform branches.
    float wallUvAa = max(0.00045, length(fwidth(wallUV)) * 0.65);
    float bUvFw = length(fwidth(bUV));
    float rUvFw = length(fwidth(rUV));
    float bCrackAa = max(0.0005, bUvFw * 0.60);
    float rCrackAa = max(0.0005, rUvFw * 0.60);
    float rStrokeAa = max(0.00055, rUvFw * 0.65);
    float seatDist = length(vec3(0.0, 1.2, 0.9) - wRoom);
    float grainFade = 1.0 - smoothstep(2.66, 2.86, seatDist);
    float weaveFade = 1.0 - smoothstep(2.62, 2.84, seatDist);
    float speckFade = 1.0 - smoothstep(2.66, 2.86, seatDist);
    // Alcove (wRoom.z < zBack - 0.18) overwrites diffuseColor and wDH below; horizontal faces have isVertWall == 0.
    bool doVertWall = isVertWall > 0.0001 && wRoom.z >= zBack - 0.18;

    // 1. Broad multi-scale organic mottling + Touch 4 soft V1 plaster mottle (zero pepper, zero weave)
    float mottleBroad = 0.0;
    float mottleMed = 0.0;
    float patina = 1.0;
    float broadWash = 0.0;
    float vertStreaks = 0.0;
    float brownStains = 0.0;
    if (doVertWall) {
      mottleBroad = wallFbm3(wallUV * 1.45 + vec2(3.1, 1.7)) - 0.5;
      mottleMed = wallFbm3(wallUV * 4.8 + vec2(11.3, -5.2)) - 0.5;
      float mottleCloud = 0.45 + 0.55 * wallFbm3(wallUV * 2.1 + vec2(-6.4, 4.9));
      float mottleSoft = (wallFbm3(wallUV * 16.5 + vec2(7.3, -9.1)) - 0.5) * mottleCloud;
      float mottlePlaster = (wallFbm3(wallUV * 42.0 + vec2(-13.7, 5.8)) - 0.5) * mottleCloud;
      // Continuous smooth fine plaster mottle (zero-mean bounded fBm, zero thresholding -> 0.00% pepper, 0 weave)
      float mottleFine = 0.0;
      if (isBackWallFace > 0.0001) {
        mottleFine = (wallFbm3(wallUV * 96.0 + vec2(19.2, -11.4)) - 0.5) * mottleCloud;
      }
      float backSoftBoost = mix(1.0, 1.75, isBackWallFace);
      patina = 1.0 + isVertWall * (
        0.20 * mottleBroad
        + 0.12 * mottleMed
        + 0.115 * backSoftBoost * mottleSoft
        + 0.110 * backSoftBoost * mottlePlaster
        + 0.145 * isBackWallFace * mottleFine
      );

      // 2. Gravity-straight soft vertical streaks & soft stains (M184: no brown run right of door; quiet plaster in V2's box)
      float vertTaper = smoothstep(0.22, 1.25, wallV) * (1.0 - 0.10 * smoothstep(ceilY - 0.10, ceilY, wallV));
      if (vertTaper > 0.0001) {
        float dripWarpMed = (wallFbm3(vec2(wallU * 1.8, wallV * 1.1) + vec2(5.4, 2.1)) - 0.5) * 0.028;
        float dripWarpFine = (wallFbm3(vec2(wallU * 4.2, wallV * 1.6) + vec2(-3.1, 7.2)) - 0.5) * 0.011;
        float broadWashCol = wallFbm3(vec2((wallU + dripWarpMed * 1.4) * 2.4, wallV * 0.42 + 2.1));
        float broadWashBlob = wallFbm3(vec2(wallU * 2.2 - 3.7, wallV * 1.65 + 0.8));
        float streakColMed = wallFbm3(vec2((wallU + dripWarpMed) * 5.8, wallV * 0.34 + 1.3));
        float streakColFine = wallFbm3(vec2((wallU + dripWarpFine) * 16.5, wallV * 0.65 - 2.7));
        float streakEnv = smoothstep(0.32, 0.64, wallFbm3(vec2(wallU * 1.25 + 6.7, wallV * 0.50 + 1.8)));
        // Softly calm generic heavy washes over V2's smooth plaster zone and right of the door (V1 has faint mottle there, no run)
        float v2CalmZone = isRightWall * inMainRoom
                         * smoothstep(0.18, 0.44, wRoom.z) * (1.0 - smoothstep(1.36, 1.62, wRoom.z))
                         * smoothstep(0.86, 1.06, wRoom.y);
        float rodCalmZone = isBackWallFace * inMainRoom
                          * smoothstep(1.26, 1.44, wRoom.x) * smoothstep(1.58, 1.86, wRoom.y);
        float washAtten = (1.0 - 0.82 * v2CalmZone) * (1.0 - 0.78 * rodCalmZone);
        broadWash = isVertWall * vertTaper * washAtten * (
          0.56 * pow(smoothstep(0.42, 0.72, broadWashCol), 1.15)
          + 0.44 * pow(smoothstep(0.46, 0.75, broadWashBlob), 1.25)
        );
        vertStreaks = isVertWall * vertTaper * washAtten * (
          0.42 * (0.35 + 0.65 * streakEnv) * pow(smoothstep(0.47, 0.72, streakColMed), 1.30)
          + 0.28 * (0.25 + 0.75 * streakEnv) * pow(smoothstep(0.50, 0.74, streakColFine), 1.45)
        );
        // Soft dappled brown age stains across side walls & back-left (calm right of door & in V2's smooth plaster)
        float brownCluster = smoothstep(0.44, 0.70, wallFbm3(wallUV * vec2(1.8, 1.35) + vec2(-4.2, 2.8)));
        if (brownCluster > 0.0001) {
          float brownDapple = wallFbm3(vec2((wallU + dripWarpMed * 0.8) * 6.5, wallV * 2.5 + 3.1));
          brownStains = isVertWall * vertTaper * washAtten * brownCluster * pow(smoothstep(0.46, 0.74, brownDapple), 1.25);
        }
      }
    }

    // M184 Item 1: V2's own stains and streaks on the right wall (placed by eye against V2, quiet wall between)
    float onRightBack = isRightWall * inMainRoom;
    float rightGate = step(0.5, onRightBack);
    float v2SoftStains = 0.0;
    if (onRightBack > 0.0001) {
      // M187 2(a): Localized organic stain at upper left of V2 (~70 px wide in V2, soft upper end well below ceiling)
      // with drip point near (1905,205) -> rUV (0.643, 1.508)
      float v2UpperLeftStain = 0.0;
      if (rUV.y > 1.450) {
        float v2ULBody = 0.0;
        if (rUV.y > 1.495) {
          vec2 ulD = rUV - vec2(0.642, 1.645);
          float ulDiag = ulD.x * 0.94 - ulD.y * 0.34;
          float ulAlong = ulD.x * 0.34 + ulD.y * 0.94;
          float ulWarpDiag = (wallFbm3(rUV * 8.5 + vec2(1.7, -3.1)) - 0.5) * 0.044;
          float ulWarpAlong = (wallFbm3(rUV * 6.5 + vec2(-2.9, 4.3)) - 0.5) * 0.056;
          float ulDiagW = ulDiag + ulWarpDiag;
          float ulAlongW = ulAlong + ulWarpAlong;
          // Across: ~0.11 m FWHM (~60-70 px in V2) with gentle taper toward upper end; Along: soft upper end fading out by y ~ 1.98 m
          float ulHalfW = mix(0.064, 0.048, smoothstep(-0.08, 0.24, ulAlongW));
          v2ULBody = exp(-pow(ulDiagW / ulHalfW, 2.0))
                   * exp(-pow(max(0.0, -ulAlongW - 0.055) / 0.058, 2.0))
                   * exp(-pow(max(0.0, ulAlongW - 0.095) / 0.125, 2.0))
                   * smoothstep(1.495, 1.560, rUV.y);
        }
        // Narrow soft drip tongue descending through (0.643, 1.508) down to ~1.455
        float dripCenterZ = 0.640 + 0.20 * (1.535 - rUV.y);
        float v2ULDrip = exp(-pow((rUV.x - dripCenterZ) / 0.013, 2.0))
                       * smoothstep(1.450, 1.490, rUV.y) * (1.0 - smoothstep(1.560, 1.615, rUV.y));
        float ulEnv = clamp(max(v2ULBody * 0.94, v2ULDrip * 0.78), 0.0, 1.0);
        if (ulEnv > 0.0001) {
          float ulTex = 0.54 + 0.46 * wallFbm3(rUV * 16.0 + vec2(2.7, -4.3));
          v2UpperLeftStain = onRightBack * ulEnv * ulTex;
        }
      }
      // Two soft vertical streaks on right of V2: x 2270..2280 and x 2300..2330
      float v2Streak1 = 0.0;
      if (rUV.y > 1.02 && rUV.y < 1.82) {
        float v2S1Z = 1.222 - 0.165 * (rUV.y - 1.386) + (wallFbm3(vec2(rUV.x * 6.0, rUV.y * 4.5)) - 0.5) * 0.015;
        float s1Env = onRightBack * exp(-pow((rUV.x - v2S1Z) / 0.016, 2.0))
                    * smoothstep(1.02, 1.18, rUV.y) * (1.0 - smoothstep(1.66, 1.82, rUV.y))
                    * (0.38 + 0.62 * exp(-pow((rUV.y - 1.36) / 0.075, 2.0)) + 0.25 * smoothstep(1.44, 1.64, rUV.y));
        if (s1Env > 0.0001) {
          v2Streak1 = s1Env * (0.48 + 0.52 * wallFbm3(vec2(rUV.x * 26.0, rUV.y * 7.5) + vec2(1.4, -3.2)));
        }
      }
      float v2Streak2 = 0.0;
      if (rUV.y > 1.02 && rUV.y < 1.84) {
        float v2S2Z = 1.278 - 0.140 * (rUV.y - 1.386) + (wallFbm3(vec2(rUV.x * 5.0, rUV.y * 3.8) + vec2(3.1, 1.7)) - 0.5) * 0.018;
        float s2Env = onRightBack * exp(-pow((rUV.x - v2S2Z) / 0.032, 2.0))
                    * smoothstep(1.02, 1.22, rUV.y) * (1.0 - smoothstep(1.68, 1.84, rUV.y))
                    * (0.38 + 0.62 * smoothstep(1.26, 1.56, rUV.y));
        if (s2Env > 0.0001) {
          v2Streak2 = s2Env * (0.52 + 0.48 * wallFbm3(vec2(rUV.x * 20.0, rUV.y * 6.2) + vec2(-2.9, 4.1)));
        }
      }
      v2SoftStains = clamp(v2UpperLeftStain * 0.58 + v2Streak1 * 0.44 + v2Streak2 * 0.64, 0.0, 0.72);
    }

    // 3. Placed V1 chips & marks (M176 Touches 1 & 2, M184 Item 4 soft grey-lilac flakes)
    float aboveBb = smoothstep(bbH + 0.05, bbH + 0.18, wallV);
    float allowScatter = isVertWall * inMainRoom * (1.0 - step(0.15, isRightWall))
                       * (1.0 - step(0.15, isBackWallFace) * step(1.20, wRoom.x))
                       * (1.0 - smoothstep(0.55, 0.85, wNormal.x));
    float scatterSdf = 1.0;
    float scatterSdfShift = 1.0;
    if (allowScatter > 0.0001 && aboveBb > 0.0001) {
      scatterSdf = mix(1.0, wallChipSdf(wallUV), allowScatter);
      // scatterSdfShift only feeds rimInnerDark/rimOuterLight, which cut at rimSdf <= 0.007 m.
      if (scatterSdf < 0.02) {
        scatterSdfShift = mix(1.0, wallChipSdf(wallUV + vec2(-0.0045, 0.0055)), allowScatter);
      }
    }

    float onBackRight = isBackWallFace * inMainRoom;
    float backGate = step(0.5, onBackRight);

    float sdfChip1 = 1.0;
    float maskChip1 = 0.0;
    float maskChip1DarkFlake = 0.0;
    float chip1UnderShadow = 0.0;
    float sdfTopPeel = 1.0;
    float maskTopPeel = 0.0;
    float topPeelUnderShadow = 0.0;
    float sdfCasingPeel = 1.0;
    float maskCasingPeel = 0.0;
    float casingRightEdge = 0.0;
    float maskCasingFleck = 0.0;
    float casingCracks = 0.0;
    float maskMarkMid = 0.0;
    if (backGate > 0.5) {
      // M184 Item 4: chip1 (~x 2137..2178, y 278..312 -> bUV ~(1.996, 1.879))
      // Soft ragged grey-lilac flake (soft feathered edge, NO cut-out step) + soft dark flaking along left/upper-left edge.
      sdfChip1 = min(
        wallRaggedFlake(bUV, vec2(1.994, 1.878), vec2(0.054, 0.035), 0.22, 1.7),
        wallRaggedFlake(bUV, vec2(1.968, 1.868), vec2(0.032, 0.027), -0.15, 2.3)
      );
      maskChip1 = isVertWall * inMainRoom * smoothstep(0.011, -0.008, sdfChip1);
      // Soft dark flaking hugging the left & upper-left edge of chip1 (as in V1, no detached top-right bar)
      float sdfChip1FlakeUL = min(
        wallRaggedFlake(bUV, vec2(1.946, 1.902), vec2(0.022, 0.010), 0.30, 11.4),
        min(
          wallRaggedFlake(bUV, vec2(1.942, 1.880), vec2(0.011, 0.016), -0.08, 12.7),
          wallRaggedFlake(bUV, vec2(1.944, 1.858), vec2(0.010, 0.010), 0.15, 13.9)
        )
      );
      maskChip1DarkFlake = smoothstep(0.009, -0.005, sdfChip1FlakeUL) * (1.0 - maskChip1 * 0.50);
      // Subtle dark torn shadow streak just below-left of chip1 (as in V1)
      if (bUV.y > 1.805 && bUV.y < 1.915) {
        float c1Env = exp(-pow((bUV.x - 1.942) / 0.024, 2.0))
                    * smoothstep(1.805, 1.855, bUV.y) * (1.0 - smoothstep(1.875, 1.915, bUV.y));
        if (c1Env > 0.0001) {
          chip1UnderShadow = c1Env * (0.45 + 0.55 * wallFbm3(bUV * 36.0 + vec2(3.1, 7.2))) * (1.0 - maskChip1 * 0.7);
        }
      }

      // M187 2(c): Top peel — pale V1-toned flake in THREE pieces with ragged readable edges + soft shade under it.
      float sdfTopLobe1 = wallRaggedFlake(bUV, vec2(2.138, 2.468), vec2(0.032, 0.026), -0.25, 4.1);
      float sdfTopBody  = wallRaggedFlake(bUV, vec2(2.118, 2.408), vec2(0.052, 0.030), -0.48, 5.3);
      float sdfTopTongue = wallRaggedFlake(bUV, vec2(2.050, 2.360), vec2(0.022, 0.038), 0.45, 6.7);
      sdfTopPeel = min(min(sdfTopLobe1, sdfTopBody), sdfTopTongue);
      maskTopPeel = isVertWall * inMainRoom * smoothstep(0.0045, -0.0035, sdfTopPeel);
      // Soft underside shade falling just below/lower-right of the torn flake pieces (as in V1, no hard black outline)
      if (maskTopPeel < 0.9999) {
        vec2 bUVTopSh = bUV + vec2(-0.0075, 0.0135);
        float sdfTopPeelSh = min(
          min(
            wallRaggedFlake(bUVTopSh, vec2(2.138, 2.468), vec2(0.032, 0.026), -0.25, 4.1),
            wallRaggedFlake(bUVTopSh, vec2(2.118, 2.408), vec2(0.052, 0.030), -0.48, 5.3)
          ),
          wallRaggedFlake(bUVTopSh, vec2(2.050, 2.360), vec2(0.022, 0.038), 0.45, 6.7)
        );
        if (sdfTopPeelSh < 0.014) {
          topPeelUnderShadow = (1.0 - maskTopPeel)
                             * smoothstep(0.014, -0.005, sdfTopPeelSh)
                             * (0.65 + 0.35 * wallFbm3(bUV * 48.0 + vec2(4.3, -2.7)));
        }
      }

      // Touch 1c: Casing peel — ONE ragged grey-lilac patch hugging the casing's right edge down beside
      // the jamb (~x 1897..1927, y 155..250 -> bUV x 1.305..1.380, y 1.98..2.20), widening above the
      // corner (~x 1865..1925, y 118..160 -> bUV x 1.235..1.380, y 2.19..2.29); NO clean round disc,
      // NO near-black strip; small white fleck around (1905,212) -> bUV (1.356, 2.065); TWO cracks
      // leaving top right ~(1918,118) -> bUV (1.361, 2.286) up to (1.377, 2.426) and left to (1.243, 2.300).
      float casingJambPart = wallRaggedFlake(bUV, vec2(1.344, 2.095), vec2(0.044, 0.108), 0.03, 7.3);
      float casingCornerPart = wallPlacedChip(bUV, vec2(1.318, 2.235), vec2(0.072, 0.048), -0.22, 8.9);
      float casingTopTip = wallRaggedFlake(bUV, vec2(1.348, 2.264), vec2(0.030, 0.026), 0.14, 9.5);
      sdfCasingPeel = min(min(casingJambPart, casingCornerPart), casingTopTip);
      maskCasingPeel = isVertWall * inMainRoom * smoothstep(0.008, -0.006, sdfCasingPeel);
      // Subtle thin dark outer peel line along the jagged right border of the casing peel (NOT a black strip)
      casingRightEdge = (1.0 - maskCasingPeel) * smoothstep(0.0065, 0.0005, sdfCasingPeel)
                      * smoothstep(1.342, 1.368, bUV.x);
      // Small white fleck inside casing peel around (1905, 212) -> bUV (1.356, 2.065)
      float sdfCasingFleck = wallRaggedFlake(bUV, vec2(1.356, 2.065), vec2(0.009, 0.022), -0.08, 10.2);
      maskCasingFleck = smoothstep(0.0035, -0.0020, sdfCasingFleck);
      // Two hairline cracks leaving casing peel top-right (1.361, 2.286)
      float casingCrackUp = wallPlacedCrack(bUV, vec2(1.361, 2.282), vec2(1.377, 2.432), 0.0014, 15.1, bCrackAa);
      float casingCrackLeft = wallPlacedCrack(bUV, vec2(1.361, 2.286), vec2(1.240, 2.302), 0.0013, 16.3, bCrackAa);
      casingCracks = clamp(casingCrackUp + casingCrackLeft, 0.0, 1.0);

      // Touch 2: Additional V1 dark ragged marks + ragged chips 2 & 3 on right wall
      // Mark B: small dark ragged crescent/arch mark at ~(1975,105)..(1990,115) -> back wall bUV (1.515, 2.304)
      float sdfMarkMid = min(
        wallRaggedFlake(bUV, vec2(1.515, 2.309), vec2(0.018, 0.006), -0.18, 17.4),
        wallRaggedFlake(bUV, vec2(1.528, 2.300), vec2(0.007, 0.011), 0.35, 18.2)
      );
      maskMarkMid = smoothstep(0.0060, -0.0025, sdfMarkMid);
    }

    // Right wall V1 group (projected past back-right corner onto right wall, >1.5 m from V2's box):
    // chip2 tall grey-lilac (2389,220..2429,307), chip3 large patch (2568,367..down past y 480),
    // and Mark A: far-right dark ragged patch ~(2550,80)..(2605,125) -> rUV (-1.548, 2.147)
    float sdfChip2 = 1.0;
    float sdfChip2Sh = 1.0;
    float sdfChip3 = 1.0;
    float sdfChip3Sh = 1.0;
    float maskMarkFar = 0.0;
    float markFarArch = 0.0;
    float markFarDot = 0.0;
    if (rightGate > 0.5) {
      if (aboveBb > 0.0001) {
        vec2 rUVSh = rUV + vec2(-0.0045, 0.0055);
        sdfChip2 = wallRaggedFlake(rUV, vec2(-1.873, 1.920), vec2(0.068, 0.114), -0.06, 2.9);
        // Shifted SDFs only feed rimInnerDark/rimOuterLight, which cut at rimSdf <= 0.007 m.
        if (sdfChip2 < 0.02) {
          sdfChip2Sh = wallRaggedFlake(rUVSh, vec2(-1.873, 1.920), vec2(0.068, 0.114), -0.06, 2.9);
        }
        sdfChip3 = wallRaggedFlake(rUV, vec2(-1.365, 1.445), vec2(0.102, 0.165), 0.08, 6.2);
        if (sdfChip3 < 0.02) {
          sdfChip3Sh = wallRaggedFlake(rUVSh, vec2(-1.365, 1.445), vec2(0.102, 0.165), 0.08, 6.2);
        }
      }
      float sdfMarkFar = min(
        wallRaggedFlake(rUV, vec2(-1.548, 2.140), vec2(0.058, 0.018), 0.34, 19.7),
        wallRaggedFlake(rUV, vec2(-1.572, 2.152), vec2(0.026, 0.014), -0.15, 20.3)
      );
      maskMarkFar = smoothstep(0.006, -0.003, sdfMarkFar);
      markFarArch = clamp(
        wallPlacedCrack(rUV, vec2(-1.590, 2.148), vec2(-1.572, 2.212), 0.0016, 21.1, rCrackAa)
        + wallPlacedCrack(rUV, vec2(-1.572, 2.212), vec2(-1.515, 2.192), 0.0015, 22.4, rCrackAa),
        0.0, 1.0
      );
      markFarDot = smoothstep(0.003, -0.0015, wallRaggedFlake(rUV, vec2(-1.536, 2.060), vec2(0.005, 0.009), 0.1, 23.6));
    }

    // Combine scattered chips (if any) + darker right-wall V1 patches (chip2 + chip3)
    float darkChipSdf = min(sdfChip2, sdfChip3);
    float darkChipSdfSh = min(sdfChip2Sh, sdfChip3Sh);
    float rimSdf = min(scatterSdf, darkChipSdf);
    float rimSdfShift = min(scatterSdfShift, darkChipSdfSh);

    float maskScatterChip = isVertWall * inMainRoom * smoothstep(0.002, -0.003, scatterSdf) * aboveBb;
    float maskDarkChip = isVertWall * inMainRoom * smoothstep(0.002, -0.003, darkChipSdf) * aboveBb;
    float maskLightChip = clamp(max(maskChip1, maskTopPeel), 0.0, 1.0) * aboveBb;
    float patchMask = clamp(max(max(maskScatterChip, maskDarkChip), max(maskLightChip, maskCasingPeel)), 0.0, 1.0);

    // Directional relief rims ONLY on scattered chips and chip2/chip3 (NOT on chip1, top peel, or casing peel!)
    float rimActive = clamp(max(maskScatterChip, maskDarkChip), 0.0, 1.0);
    float rimInnerDark = rimActive * smoothstep(-0.009, 0.001, rimSdf) * smoothstep(-0.001, 0.005, rimSdfShift - rimSdf);
    float rimOuterLight = isVertWall * inMainRoom * (1.0 - patchMask) * (1.0 - smoothstep(0.0, 0.007, rimSdf))
                        * smoothstep(-0.001, 0.005, rimSdf - rimSdfShift) * aboveBb;
    float patchInnerTex = 1.0;
    if (patchMask > 0.0001) {
      patchInnerTex = 0.94 + 0.12 * wallFbm3(wallUV * 38.0 + vec2(4.2, 8.9));
    }
    wallPatchRough = patchMask;

    // 4. Fewer, varied-weight, varied-length irregular hairline cracks (M169(d))
    float crackEnv = isVertWall * inMainRoom * smoothstep(bbH + 0.04, bbH + 0.15, wallV);
    float shortCrack = 0.0;
    if (crackEnv > 0.0001) {
      shortCrack = crackEnv * wallShortCrack(wallUV, wallUvAa);
    }

    // 5. M184 Items 1 & 2: V2's own sharp marks placed on the right wall at V2's exact places; ZERO random dabs on any wall!
    float v2MarksDark = 0.0;
    float v2MarksSoft = 0.0;
    if (rightGate > 0.5 && rUV.x > 0.35 && rUV.x < 1.38 && rUV.y > 1.04 && rUV.y < 1.76) {
      // (a) Spatter and hooked scuff at (2092,175,2115,265) -> rUV z 0.952..0.982, y 1.390..1.528
      float sp1 = wallPlacedStroke(rUV, vec2(0.957, 1.524), vec2(0.954, 1.506), 0.0020, 0.0018, 31.1, rStrokeAa);
      float sp2 = wallPlacedStroke(rUV, vec2(0.958, 1.522), vec2(0.973, 1.494), 0.0022, -0.0024, 32.3, rStrokeAa);
      if (sp1 > 0.0 || sp2 > 0.0) {
        float spBreak = smoothstep(0.24, 0.62, wallNoise(rUV * 170.0 + vec2(9.2, -4.1)));
        sp1 *= (0.45 + 0.55 * spBreak);
        sp2 *= (0.40 + 0.60 * spBreak);
      }
      float spDots = max(
        max(wallPlacedDot(rUV, vec2(0.962, 1.514), 0.0025, 0.0011, 33.1, rUvFw),
            wallPlacedDot(rUV, vec2(0.969, 1.501), 0.0022, 0.0010, 33.7, rUvFw)),
        max(wallPlacedDot(rUV, vec2(0.975, 1.490), 0.0019, 0.0009, 34.2, rUvFw),
            max(wallPlacedDot(rUV, vec2(0.957, 1.505), 0.0022, 0.0010, 34.8, rUvFw),
                wallPlacedDot(rUV, vec2(0.966, 1.509), 0.0017, 0.0009, 35.1, rUvFw)))
      );
      float hkTop = wallPlacedStroke(rUV, vec2(0.970, 1.451), vec2(0.973, 1.441), 0.0025, -0.0012, 35.4, rStrokeAa);
      float hkMid = wallPlacedStroke(rUV, vec2(0.972, 1.438), vec2(0.962, 1.425), 0.0020, 0.0020, 36.1, rStrokeAa);
      float hkBot = wallPlacedStroke(rUV, vec2(0.962, 1.425), vec2(0.977, 1.395), 0.0029, -0.0072, 36.9, rStrokeAa);
      float hkDots = max(
        wallPlacedDot(rUV, vec2(0.959, 1.429), 0.0020, 0.0010, 37.3, rUvFw),
        max(wallPlacedDot(rUV, vec2(0.965, 1.404), 0.0028, 0.0011, 37.9, rUvFw),
            wallPlacedDot(rUV, vec2(0.980, 1.394), 0.0019, 0.0009, 38.4, rUvFw))
      );
      float markSpatterHook = clamp(max(max(sp1, sp2), spDots) * 0.96 + max(max(hkTop, hkMid), max(hkBot, hkDots)) * 0.98, 0.0, 1.0);

      // (b) Scuff of two or three thin leaning strokes at (1858,248,1885,302) -> rUV z 0.580..0.620, y 1.344..1.434
      float ln1 = wallPlacedStroke(rUV, vec2(0.594, 1.348), vec2(0.616, 1.428), 0.0028, -0.0028, 41.2, rStrokeAa);
      float ln2 = wallPlacedStroke(rUV, vec2(0.588, 1.362), vec2(0.606, 1.418), 0.0023, 0.0022, 42.5, rStrokeAa);
      float ln3 = wallPlacedStroke(rUV, vec2(0.583, 1.382), vec2(0.592, 1.404), 0.0024, 0.0010, 43.1, rStrokeAa);
      float lnSmudge = wallPlacedDot(rUV, vec2(0.598, 1.385), 0.010, 0.008, 43.8, rUvFw) * 0.28;
      float lnRaw = max(max(ln1 * 0.78, ln2 * 0.60), max(ln3 * 0.56, lnSmudge));
      float markLeanScuff = 0.0;
      if (lnRaw > 0.0001) {
        float lnBreak = 0.35 + 0.65 * smoothstep(0.22, 0.68, wallFbm3(rUV * 85.0 + vec2(-3.1, 6.4)));
        markLeanScuff = clamp(lnRaw * lnBreak, 0.0, 0.82);
      }

      // (c) One thin hooked stroke at (2015,383,2022,413) -> rUV z 0.885..0.896, y 1.138..1.192
      float markThinHook = wallPlacedStroke(rUV, vec2(0.889, 1.140), vec2(0.888, 1.190), 0.0017, 0.0040, 44.7, rStrokeAa) * 0.72;

      // (d) Small strokes at (2033,234,2050,269) -> rUV z 0.872..0.892, y 1.390..1.445
      float sm1 = wallPlacedStroke(rUV, vec2(0.881, 1.424), vec2(0.888, 1.442), 0.0025, 0.0010, 45.3, rStrokeAa);
      float sm2 = wallPlacedStroke(rUV, vec2(0.874, 1.392), vec2(0.879, 1.407), 0.0026, -0.0008, 46.1, rStrokeAa);
      float smDot = wallPlacedDot(rUV, vec2(0.880, 1.414), 0.0016, 0.0010, 46.8, rUvFw);
      float markSmallStrokes = clamp(max(sm1 * 0.76, max(sm2 * 0.80, smDot * 0.48)), 0.0, 0.84);

      // (e) Thin faint stroke at (2051,138,2059,183) -> rUV z 0.864..0.886, y 1.528..1.598
      float fnStr = wallPlacedStroke(rUV, vec2(0.866, 1.597), vec2(0.884, 1.530), 0.0015, -0.0014, 47.4, rStrokeAa) * 0.44;
      float fnTip = wallPlacedDot(rUV, vec2(0.884, 1.531), 0.0023, 0.0012, 48.2, rUvFw) * 0.68;
      float markFaintStroke = max(fnStr, fnTip);

      // (f) Small round spot at (2139,122,2151,134) -> rUV (1.000, 1.601)
      float spotDot = wallPlacedDot(rUV, vec2(1.000, 1.601), 0.0088, 0.0042, 49.6, rUvFw);
      float markRoundSpot = 0.0;
      if (spotDot > 0.0001) {
        float spotTex = 0.72 + 0.28 * wallFbm3(rUV * 140.0 + vec2(3.3, -5.1));
        markRoundSpot = spotDot * 0.44 * spotTex;
      }

      // (g) Thin dashes at (1827,120,1832,152) -> rUV z 0.486..0.498, y 1.610..1.664
      float dsh1 = wallPlacedStroke(rUV, vec2(0.488, 1.662), vec2(0.491, 1.645), 0.0017, 0.0006, 50.3, rStrokeAa);
      float dsh2 = wallPlacedStroke(rUV, vec2(0.494, 1.631), vec2(0.497, 1.612), 0.0017, -0.0005, 51.1, rStrokeAa);
      float markThinDashes = max(dsh1, dsh2) * 0.42;

      v2MarksDark = clamp(max(markSpatterHook, max(markSmallStrokes, markThinHook)), 0.0, 1.0);
      v2MarksSoft = clamp(max(max(markLeanScuff, markFaintStroke), max(markRoundSpot, markThinDashes)), 0.0, 0.85);
    }

    // 6. M184 Item 1: Quiet smooth plaster in V2's box + fine dotted grain at lower right of V2
    float microGrain = 0.0;
    float finePore = 0.0;
    float fineSpeckGrain = 0.0;
    float v2LowerRightEnv = onRightBack
                          * smoothstep(0.90, 1.16, rUV.x) * (1.0 - smoothstep(1.40, 1.58, rUV.x))
                          * smoothstep(0.94, 1.10, rUV.y) * (1.0 - smoothstep(1.30, 1.50, rUV.y));
    if (doVertWall) {
      if (grainFade > 0.0001) {
        microGrain = (wallNoise(wallUV * 220.0 + vec2(5.1, 13.7)) - 0.5) * 2.0;
        finePore = (wallNoise(wallUV * 410.0 + vec2(19.3, 7.2)) - 0.5) * 2.0;
      }
      // M187 2(b): Aperiodic uneven plaster tooth & fine irregular specks at lower right of V2 (zero fixed pitch / lattice)
      if (v2LowerRightEnv > 0.0001 && weaveFade > 0.0001) {
        fineSpeckGrain = wallFineSpecks(rUV);
      }
    }
    float localGrain = 0.008 * microGrain * grainFade
                     + 0.006 * finePore * grainFade
                     + 0.055 * fineSpeckGrain * v2LowerRightEnv * weaveFade;
    float weaveFactor = 1.0 + isVertWall * localGrain;

    // Soft lower-wall scuffing & warm age patina rising gently above baseboard molding (bbH..0.95 m)
    float mainVertMask = isVertWall * inMainRoom;
    float lowerZone = mainVertMask * smoothstep(bbH - 0.005, bbH + 0.018, wallV) * (1.0 - smoothstep(bbH + 0.06, 0.95, wallV));
    float lowerScuff = 0.0;
    if (lowerZone > 0.0001) {
      float scuffBroad = wallFbm3(wallUV * vec2(4.2, 5.1) + vec2(2.3, 7.1));
      float scuffFine = wallNoise(wallUV * vec2(24.0, 16.0) + vec2(9.1, 3.7));
      lowerScuff = lowerZone * (0.48 * smoothstep(0.35, 0.82, scuffBroad) + 0.52 * smoothstep(0.50, 0.88, scuffFine));
    }
    float lowerPatinaGrad = mainVertMask * smoothstep(bbH - 0.005, bbH + 0.015, wallV) * pow(1.0 - smoothstep(bbH, 0.72, wallV), 1.5);

    // Subtle contact shadow immediately above baseboard & crown shadow at ceiling junction (y > ceilY - 0.075)
    float aboveBbShadow = smoothstep(bbH - 0.002, bbH + 0.008, wallV) * (1.0 - smoothstep(bbH + 0.008, bbH + 0.042, wallV)) * step(zBack - 0.015, wRoom.z);
    float crownShadow = smoothstep(ceilY - 0.075, ceilY - 0.004, wallV) * (1.0 - smoothstep(0.50, 0.80, abs(wNormal.y)));

    // Apply albedo modulations (strictly multiplicative, zero centerLift, zero self-emission at ?lamp=0)
    diffuseColor.rgb *= patina * weaveFactor * (1.0 - 0.085 * lowerScuff - 0.14 * aboveBbShadow - 0.16 * crownShadow);
    // Soft plaster washes, gentle vertical streaks, & V2's placed upper-left stain + right vertical streaks
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.54, 0.46, 0.37), clamp(broadWash * 0.46 + vertStreaks * 0.42 + v2SoftStains, 0.0, 0.62));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.46, 0.38, 0.29), clamp(brownStains * 0.44, 0.0, 0.42));

    // Placed & sparse chipped-rim patches (strictly multiplicative in wall luminance -> zero at ?lamp=0):
    float wallLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    // M184 Item 4: Cool grey-lilac plaster flake for chip1; M187 2(c): paler V1 warm-grey flake for Top Peel
    vec3 lightPatchCol = vec3(wallLuma * 1.23, wallLuma * 1.35, wallLuma * 1.86) * patchInnerTex;
    vec3 topPeelCol = vec3(wallLuma * 1.34, wallLuma * 1.40, wallLuma * 1.54) * patchInnerTex;
    // Casing peel: cool grey-lilac of the disc's tone (~7-11 L darker than wall, NO black strip)
    vec3 casingPatchCol = mix(diffuseColor.rgb, vec3(wallLuma * 0.84, wallLuma * 0.87, wallLuma * 1.02), 0.78) * patchInnerTex;
    vec3 midPatchCol = diffuseColor.rgb * vec3(0.92, 0.96, 1.24) * patchInnerTex;
    vec3 darkPatchCol = diffuseColor.rgb * vec3(0.58, 0.62, 0.90) * patchInnerTex;

    diffuseColor.rgb = mix(diffuseColor.rgb, midPatchCol, maskScatterChip * 0.92);
    diffuseColor.rgb = mix(diffuseColor.rgb, casingPatchCol, maskCasingPeel * 0.90);
    diffuseColor.rgb = mix(diffuseColor.rgb, darkPatchCol, maskDarkChip * 0.94);
    diffuseColor.rgb = mix(diffuseColor.rgb, lightPatchCol, maskChip1 * aboveBb * 0.90);
    diffuseColor.rgb = mix(diffuseColor.rgb, topPeelCol, maskTopPeel * aboveBb * 0.80);
    diffuseColor.rgb *= (1.0 - 0.28 * topPeelUnderShadow * aboveBb);
    // Small white plaster fleck inside casing peel around (1905, 212)
    vec3 fleckCol = mix(diffuseColor.rgb, vec3(wallLuma * 1.62, wallLuma * 1.66, wallLuma * 1.74), 0.88);
    diffuseColor.rgb = mix(diffuseColor.rgb, fleckCol, maskCasingFleck * 0.94);

    // Directional relief rims on scattered & chip2/chip3 only; NO rim or outline on chip1 or top peel
    diffuseColor.rgb *= (1.0 - 0.42 * rimInnerDark);
    diffuseColor.rgb *= (1.0 + 0.14 * rimOuterLight);
    // Chip1 soft upper-left dark flaking & soft under-left shadow
    float flakeTex = 1.0;
    if ((maskChip1DarkFlake + maskMarkFar + markFarArch + markFarDot + maskMarkMid) > 0.0001) {
      flakeTex = 0.68 + 0.32 * wallFbm3(wallUV * 72.0 + vec2(2.4, -4.1));
    }
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.32, 0.25, 0.21), clamp(maskChip1DarkFlake * 0.72 * flakeTex + chip1UnderShadow * 0.24, 0.0, 0.76));
    // Casing peel subtle thin dark right border & two hairline cracks
    diffuseColor.rgb *= (1.0 - 0.24 * casingRightEdge);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.34, 0.28, 0.23), casingCracks * 0.68);
    // Touch 2: additional V1 dark ragged marks (far-right patch + arch/dot, mid-upper mark)
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.28, 0.22), clamp((maskMarkFar * 0.58 + markFarArch * 0.46 + markFarDot * 0.54 + maskMarkMid * 0.56) * flakeTex, 0.0, 0.74));

    // Varied-weight hairline cracks & V2's placed sharp/soft marks (zero random dabs on any wall)
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.30, 0.25), shortCrack * 0.68);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.24, 0.17, 0.13), v2MarksDark * 0.84);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.34, 0.28), v2MarksSoft * 0.68);

    // Architectural corner AO (right wall / back-right corner only) & lower-wall patina
    diffuseColor.rgb *= vec3(1.0 - cornerAO * 0.95, 1.0 - cornerAO * 1.00, 1.0 - cornerAO * 1.06);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.89, 0.86, 0.81), lowerPatinaGrad);

    // Procedural plaster relief normal gradient (exclude soft light flakes from sharp height step)
    float hardPatchMask = clamp(max(maskScatterChip, maskDarkChip), 0.0, 1.0);
    float procH = (0.0014 * mottleMed - 0.0026 * hardPatchMask - 0.0012 * shortCrack) * isVertWall;
    wDH += vec2(dFdx(procH), dFdy(procH));

    // Pass 8 / M163 3(c): Soft, purely albedo-modulated contact AO behind shelf, calendar, and wall phone (+ cord).
    // Calendar AO is gated to behind/right/under the calendar so it does not darken box (12,610,52,690) left of it.
    float propAO = 0.0;
    float isLeftWall = smoothstep(0.55, 0.85, wNormal.x) * (1.0 - smoothstep(0.03, 0.12, abs(wRoom.x - uWallBounds.x)));
    if (isLeftWall > 0.001) {
      vec2 dBoard = max(abs(vec2(wRoom.z - uShelfContact.x, wRoom.y - uShelfContact.y)) - uShelfContact.zw, 0.0);
      float boardTight = exp(-pow(length(dBoard) / 0.038, 1.5)) * 0.24;
      float underZ = 1.0 - smoothstep(uShelfContact.z - 0.02, uShelfContact.z + 0.06, abs(wRoom.z - uShelfContact.x));
      float belowBoard = uShelfContact.y - uShelfContact.w - wRoom.y;
      float boardUnder = underZ * smoothstep(-0.015, 0.012, belowBoard) * exp(-pow(max(belowBoard, 0.0) / 0.115, 1.45)) * 0.22;
      vec2 dB1 = max(abs(vec2(wRoom.z - uShelfBrackets.x, wRoom.y - uShelfBrackets.z)) - vec2(0.018, uShelfBrackets.w), 0.0);
      vec2 dB2 = max(abs(vec2(wRoom.z - uShelfBrackets.y, wRoom.y - uShelfBrackets.z)) - vec2(0.018, uShelfBrackets.w), 0.0);
      float brkAO = (exp(-pow(length(dB1) / 0.042, 1.5)) + exp(-pow(length(dB2) / 0.042, 1.5))) * 0.18;
      vec2 dBot = max(abs(vec2(wRoom.z - uShelfContact.x, wRoom.y - (uShelfContact.y + 0.135))) - vec2(uShelfContact.z - 0.04, 0.11), 0.0);
      float bottlesAO = exp(-pow(length(dBot) / 0.075, 1.6)) * 0.085;
      float calNotLeft = 1.0 - smoothstep(uCalContact.x + uCalContact.z - 0.004, uCalContact.x + uCalContact.z + 0.002, wRoom.z);
      vec2 dCal = max(abs(vec2(wRoom.z - uCalContact.x, wRoom.y - uCalContact.y)) - uCalContact.zw, 0.0);
      float calTight = calNotLeft * exp(-pow(length(dCal) / 0.020, 1.6)) * 0.18;
      vec2 dCalDrop = max(abs(vec2(wRoom.z - (uCalContact.x - 0.012), wRoom.y - (uCalContact.y - 0.016))) - uCalContact.zw, 0.0);
      float calDrop = calNotLeft * exp(-pow(length(dCalDrop) / 0.036, 1.5)) * 0.11;
      propAO = max(propAO, isLeftWall * clamp(boardTight + boardUnder + brkAO + bottlesAO + calTight + calDrop, 0.0, 0.40));
    }
    float isBackWall = smoothstep(0.55, 0.85, wNormal.z) * (1.0 - smoothstep(0.03, 0.12, abs(wRoom.z - uWallBounds.z)));
    if (isBackWall > 0.001) {
      // M163 Point 5 / M168 Call 260(a): Directional drop shadow falling to the RIGHT (+x) and UNDER (-y) the phone
      // (above & left stay clean near V1; right is lighter toward V1 L* 53.6; under is deeper toward V1 L* 35.7).
      float px = wRoom.x - uPhoneContact.x;
      float py = wRoom.y - uPhoneContact.y;
      float hw = uPhoneContact.z;
      float hh = uPhoneContact.w;
      float below = -hh - py;
      float right = px - hw;
      float underX = smoothstep(-hw - 0.004, -hw + 0.020, px) * (1.0 - smoothstep(hw + 0.016, hw + 0.105, px));
      float underY = smoothstep(-0.010, 0.004, below) * exp(-pow(max(below - 0.032, 0.0) / 0.078, 1.45));
      float phoneUnder = underX * underY * 0.80;
      float rightY = (1.0 - smoothstep(hh - 0.024, hh + 0.006, py)) * smoothstep(-hh - 0.090, -hh - 0.012, py);
      float rightX = smoothstep(-0.010, 0.004, right) * exp(-pow(max(right - 0.004, 0.0) / 0.032, 1.45));
      float phoneRight = rightY * rightX * 0.04;
      float phoneAO = max(phoneUnder, phoneRight) + 0.10 * min(phoneUnder, phoneRight);
      float cordCx = uPhoneContact.x - hw * 0.34 + 0.018;
      float cordCy = uPhoneCordContact.y + 0.04;
      vec2 dCord = max(abs(vec2(wRoom.x - cordCx, wRoom.y - cordCy)) - vec2(0.042, 0.21), 0.0);
      float cordAO = exp(-pow(length(dCord) / 0.036, 1.5)) * 0.20;
      propAO = max(propAO, isBackWall * clamp(max(phoneAO, cordAO) + 0.18 * min(phoneAO, cordAO), 0.0, 0.82));
    }
    diffuseColor.rgb *= vec3(1.0 - propAO * 0.94, 1.0 - propAO * 1.00, 1.0 - propAO * 1.08);

    // M168 Call 258(d) / M178 Call 271: Strip wall peel, dado band, and stain blotches from the alcove behind the doorway
    // (wRoom.z < zBack - 0.18) in the room's own material while keeping config/look.json and main walls untouched.
    if (wRoom.z < zBack - 0.18) {
      float alcoveMottle = (wallFbm3(wallUV * 3.1 + vec2(4.2, -1.7)) - 0.5) * 2.0;
      diffuseColor.rgb = diffuse * (1.0 + 0.015 * alcoveMottle);
      wDH = vec2(0.0);
    }

    // Baseboard molding along back & side walls (weathered dark walnut trim with ogee cap & shoe molding)
    wallBaseboardMask = (1.0 - smoothstep(bbH - 0.002, bbH + 0.007, wallV)) * step(zBack - 0.015, wRoom.z);
    if (wallBaseboardMask > 0.001) {
      float bbV = clamp(wallV / max(bbH, 0.05), 0.0, 1.0);
      float segIdx = floor((wallU + 4.0) / 1.18);
      float segHash = fract(sin(segIdx * 73.1 + 19.7) * 43758.5453);
      float grain = 0.88 + 0.12 * sin(bbV * 58.0 + sin(wallU * 3.8 + segHash * 6.28) * 1.5);
      float fineGrain = 0.95 + 0.05 * sin(bbV * 145.0 + wallU * 7.0);
      // Moulded baseboard profile: upper ogee cap lip (0.86..0.97), shadow cove (0.76..0.85), shoe molding (0.04..0.18)
      float topCrevice = smoothstep(0.94, 1.0, bbV);
      float capLip = exp(-pow((bbV - 0.90) / 0.055, 2.0));
      float capCove = exp(-pow((bbV - 0.79) / 0.042, 2.0));
      float shoeRidge = exp(-pow((bbV - 0.13) / 0.048, 2.0));
      float floorAO = 1.0 - smoothstep(0.0, 0.075, bbV);
      // Subtle vertical miter/butt joint seam between baseboard lengths
      float jointU = fract((wallU + 4.0) / 1.18);
      float jointEdge = min(jointU, 1.0 - jointU);
      float jointSeam = 1.0 - smoothstep(0.003, 0.011, jointEdge);
      float profile = 1.0 + 0.22 * capLip + 0.12 * shoeRidge - 0.34 * capCove - 0.30 * topCrevice - 0.32 * floorAO - 0.26 * jointSeam;
      float scuff = smoothstep(0.55, 0.95, sin(wallU * 19.0 + bbV * 11.0) * cos(wallU * 6.5 - bbV * 14.0)) * (1.0 - smoothstep(0.18, 0.55, bbV));
      vec3 bbWood = vec3(0.145, 0.092, 0.060) * mix(0.88, 1.10, segHash) * grain * fineGrain * profile;
      bbWood = mix(bbWood, bbWood * 1.18 + vec3(0.012, 0.008, 0.004), scuff * 0.28);
      diffuseColor.rgb = mix(diffuseColor.rgb, bbWood, wallBaseboardMask);
      wallBaseboardCap = wallBaseboardMask * clamp(capLip + 0.7 * shoeRidge, 0.0, 1.0);
    }

    // Ceiling plaster patina & weathered timber cross-beams (ceiling faces down: wNormal.y < -0.55)
    float ceilMask = smoothstep(-0.55, -0.82, wNormal.y) * smoothstep(ceilY - 0.18, ceilY - 0.05, wallV) * step(zBack - 0.05, wRoom.z);
    if (ceilMask > 0.001) {
      float cMottle1 = sin(wRoom.x * 3.9 + sin(wRoom.z * 3.3) * 1.5) * cos(wRoom.z * 4.5 - wRoom.x * 2.1);
      float cMottle2 = sin(wRoom.x * 15.7 - wRoom.z * 12.3) * cos(wRoom.z * 17.1 + wRoom.x * 9.7);
      float cPatina = 1.0 + 0.045 * cMottle1 + 0.025 * cMottle2;
      // Subtle hairline ceiling plaster crack & water-ring stain
      float ringD = length(wRoom.xz - vec2(0.55, -1.05));
      float waterRing = exp(-pow((ringD - 0.42) / 0.045, 2.0)) * 0.08;
      vec3 ceilPlaster = diffuseColor.rgb * cPatina * (1.0 - waterRing);
      // Weathered dark-timber cross-beams spanning x at z = -1.65, -0.55, 0.55, 1.65 (pitch 1.10 m)
      float beamDist = abs(fract((wRoom.z + 2.20) / 1.10) - 0.5) * 1.10;
      float beamMask = 1.0 - smoothstep(0.058, 0.072, beamDist);
      float beamEdgeGroove = exp(-pow((beamDist - 0.068) / 0.010, 2.0));
      float beamAO = smoothstep(0.068, 0.095, beamDist) * (1.0 - smoothstep(0.095, 0.19, beamDist));
      float bGrain = 0.88 + 0.12 * sin(beamDist * 190.0 + sin(wRoom.x * 4.2) * 1.6);
      vec3 beamWood = vec3(0.15, 0.10, 0.068) * bGrain * (1.0 - 0.25 * beamEdgeGroove);
      vec3 ceilCol = mix(ceilPlaster * (1.0 - 0.18 * beamAO), beamWood, beamMask);
      diffuseColor.rgb = mix(diffuseColor.rgb, ceilCol, ceilMask);
      wallCeilBeamMask = ceilMask * beamMask;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + 0.05 * wallPatchRough, 0.0, 1.0);
  roughnessFactor = mix(roughnessFactor, 0.44, wallBaseboardMask);
  roughnessFactor = mix(roughnessFactor, 0.62, wallCeilBeamMask);`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Subtle satin wood sheen on baseboard cap/shoe molding strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && wallBaseboardMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float bbSpec = (pow(ndh, 20.0) * 0.085 + pow(ndh, 6.0) * 0.03) * (0.35 + 0.65 * wallBaseboardCap);
    float fresnel = pow(1.0 - ndv, 3.0) * 0.025 * wallBaseboardCap;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.66, 0.45, 0.28) * wallBaseboardMask * (bbSpec + fresnel);
  }
  // M174 Point 2 / M182 Point 6: Soft mauve-pink bounce floor on the underside of wall.back.lintel so dark slivers under the head = 0 px
  // (strictly scaled by lampLevel, zero at ?lamp=0; right-wall white wedge stays 0 px).
  if (flagged < 0.5 && lampLevel > 0.001 && wNormal.y < -0.4 && wRoom.y > 2.01 && wRoom.y < 2.07 && wRoom.z < uWallBounds.z + 0.02 && wRoom.z > uWallBounds.z - 0.22 && wRoom.x > 0.25 && wRoom.x < 1.38) {
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, vec3(0.155, 0.062, 0.098) * lampLevel);
  }`)},n.customProgramCacheKey=()=>`world.room.walls.baked.v7`,n},kt=(e,t)=>{let n=Y(`floor`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.envMapIntensity=.06,n.color.set(`#685d5a`);let r=n.uniforms;r.wColourB.value.set(`#443c3a`),r.wRough.value.set(.88,.96),r.wStain.value.y=.08,r.wDetail.value.z=.22;let i=e=>{let t=j.find(t=>t.id===e);if(!t)throw Error(`room: missing layout place "${e}" for floor crate footprint`);return new T(t.at[0],t.at[2],t.size[0]*.5,t.size[2]*.5)},a=e=>{let t=j.find(t=>t.id===e);if(!t)throw Error(`room: missing layout place "${e}" for floor keg footprint`);return new T(t.at[0],t.at[2],t.size[0]*.5,0)},o={uFloorBounds:{value:new T(X.xLeft,X.xRight,X.zBack,X.zOutside)},uFloorDoor:{value:new T(L.x,L.width*.5,X.zBack,0)},uCrateBack1:{value:i(`crates.back.1.1`)},uCrateBack2:{value:i(`crates.back.2.1`)},uCrateBack3:{value:i(`crates.back.3.1`)},uCrateRight1:{value:i(`crates.right.1.1`)},uCrateRight2:{value:i(`crates.right.2.1`)},uKegBackLeft:{value:a(`kegs.back.left.1`)},uKegBackRight:{value:a(`kegs.back.right.1`)},uKegRight:{value:a(`kegs.right.1`)}};Object.assign(r,o);let s=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{s(e,t),Object.assign(e.uniforms,o),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec4 uFloorBounds; // xLeft, xRight, zBack, zOutside
uniform vec4 uFloorDoor; // doorX, doorHalfW, zBack, unused
uniform vec4 uCrateBack1; // cx, cz, hx, hz
uniform vec4 uCrateBack2;
uniform vec4 uCrateBack3;
uniform vec4 uCrateRight1;
uniform vec4 uCrateRight2;
uniform vec4 uKegBackLeft; // cx, cz, radius, unused
uniform vec4 uKegBackRight;
uniform vec4 uKegRight;
float flHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float flNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(flHash21(i), flHash21(i + vec2(1.0, 0.0)), u.x),
    mix(flHash21(i + vec2(0.0, 1.0)), flHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float flFbm(vec2 p) {
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * flNoise(p);
    p = rot * p * 2.03 + vec2(13.7, 29.3);
    a *= 0.5;
  }
  return v;
}`).replace(`#include <roughnessmap_fragment>`,`  float floorGrooveMask = 0.0;
  float floorVarnishMask = 0.0;
  float floorContactAO = 0.0;
  {
    // Wide worn planks running along z (parallel to left/right walls in V3/V2), ~0.285 m nominal width
    float plankPitch = 0.285;
    float roughIdx = floor(wRoom.x / plankPitch);
    // Ragged organic seam meander & chipped plank edges along z (V3 torn wood, M182 Point 5)
    float seamWobble =
      (flNoise(vec2(wRoom.z * 1.1, roughIdx * 3.7 + 1.3)) - 0.5) * 0.024 +
      (flNoise(vec2(wRoom.z * 4.6, roughIdx * 7.1 + 5.1)) - 0.5) * 0.011 +
      (flNoise(vec2(wRoom.z * 17.5, roughIdx * 11.3 + 2.7)) - 0.5) * 0.0052 +
      (flNoise(vec2(wRoom.z * 48.0, roughIdx * 19.1 + 4.3)) - 0.5) * 0.0022;
    float warpedX = wRoom.x + 0.016 * sin(roughIdx * 12.9898) + seamWobble;
    float plankIdx = floor(warpedX / plankPitch);
    float plankU = fract(warpedX / plankPitch);
    // Deterministic per-plank hashes
    float h1 = fract(sin(plankIdx * 127.1 + 31.7) * 43758.5453);
    float h2 = fract(sin(plankIdx * 269.5 + 183.3) * 43758.5453);
    // Uneven chipped longitudinal plank seams along x edges
    float edgeX = min(plankU, 1.0 - plankU);
    float seamVar = flNoise(vec2(wRoom.z * 2.6, plankIdx * 5.3 + 2.1));
    float seamChip = smoothstep(0.60, 0.88, flNoise(vec2(wRoom.z * 16.0 + plankIdx * 3.9, plankIdx * 9.1)))
                   * flNoise(vec2(wRoom.z * 42.0, plankIdx * 13.7));
    float gxInner = mix(0.0022, 0.0085, seamVar) + seamChip * 0.0125;
    float gxOuter = mix(0.0085, 0.0195, seamVar) + seamChip * 0.0185;
    float grooveX = (1.0 - smoothstep(gxInner, gxOuter, edgeX)) * mix(0.62, 1.0, flNoise(vec2(wRoom.z * 5.2, plankIdx * 11.1)));
    // Staggered cross-board end-joints along z as ragged uneven cracks
    float jointPitch = 1.45;
    float baseZShift = wRoom.z + h1 * jointPitch;
    float roughSeg = floor(baseZShift / jointPitch);
    float crackJag =
      (flNoise(vec2(plankU * 12.0 + plankIdx * 3.1, roughSeg * 7.7)) - 0.5) * 0.0042 +
      (flNoise(vec2(plankU * 38.0 + plankIdx * 9.3, roughSeg * 13.1)) - 0.5) * 0.0018;
    float zShift = baseZShift + crackJag * jointPitch;
    float boardSeg = floor(zShift / jointPitch);
    float jointU = fract(zShift / jointPitch);
    float edgeZ = min(jointU, 1.0 - jointU);
    float gzVar = flNoise(vec2(plankU * 9.5 + plankIdx * 4.1, boardSeg * 5.9));
    float gzInner = mix(0.00045, 0.00105, gzVar);
    float gzOuter = mix(0.00145, 0.00270, gzVar);
    float grooveZ = (1.0 - smoothstep(gzInner, gzOuter, edgeZ)) * mix(0.75, 1.0, gzVar);
    floorGrooveMask = clamp(max(grooveX, grooveZ), 0.0, 1.0);
    // Per-board weathered dark wood tone variation (balanced to keep V3 box overall tone)
    float segHash = fract(sin((plankIdx * 19.3 + boardSeg * 73.1) * 12.9898) * 43758.5453);
    float plankTone = mix(0.82, 1.14, segHash);
    vec3 warmShift = mix(vec3(0.95, 0.96, 0.98), vec3(1.04, 1.02, 0.99), h2);
    // Coarse dark wood grain fibers & long lengthwise splits/cracks matching V3 torn wood (M182 Point 5)
    float fiberWarp = (flNoise(vec2(plankU * 6.5 + h1 * 9.0, wRoom.z * 1.6 + h2 * 4.0)) - 0.5) * 0.085;
    float uFib = plankU + fiberWarp;
    float grainWave = sin((uFib * 32.0 + h1 * 11.0) + sin(wRoom.z * 2.0 + h2 * 6.28) * 2.2);
    float fineGrain = sin(uFib * 110.0 + wRoom.z * 3.8 + h2 * 15.0 + sin(wRoom.z * 1.4 + h1 * 5.0) * 1.4);
    float grain = 0.89 + 0.075 * grainWave + 0.035 * fineGrain;
    // Bold coarse dark grain bands running strongly along z
    float coarseStreak = smoothstep(0.46, 0.80, flFbm(vec2(uFib * 15.0 + plankIdx * 4.7, wRoom.z * 0.95 + h1 * 5.0)))
                       * smoothstep(0.32, 0.72, flNoise(vec2(uFib * 34.0 + h2 * 8.0, wRoom.z * 1.25)));
    // Long ragged dark cracks / wood checks running lengthwise along each plank
    float crackField1 = abs(flNoise(vec2(uFib * 16.0 + plankIdx * 6.3, wRoom.z * 0.65 + boardSeg * 3.1)) - 0.5);
    float crackEnv1 = smoothstep(0.50, 0.78, flNoise(vec2(plankU * 4.2 + h1 * 7.0, wRoom.z * 0.55 + 2.1)));
    float longCrack = (1.0 - smoothstep(0.008, 0.034, crackField1)) * crackEnv1 * (1.0 - floorGrooveMask);
    float crackField2 = abs(flNoise(vec2(uFib * 29.0 + plankIdx * 11.1, wRoom.z * 1.05 + h2 * 5.3)) - 0.5);
    float crackEnv2 = smoothstep(0.58, 0.84, flNoise(vec2(plankU * 7.5 + h2 * 3.0, wRoom.z * 0.85 + 6.7)));
    float fineCrack = (1.0 - smoothstep(0.006, 0.024, crackField2)) * crackEnv2 * (1.0 - floorGrooveMask);
    float woodSplit = clamp(max(longCrack, fineCrack * 0.75), 0.0, 1.0);
    float edgeWear = smoothstep(0.11, 0.015, edgeX) * (1.0 - grooveX);
    float endWear = smoothstep(0.020, 0.002, edgeZ) * (1.0 - grooveZ);
    // Ragged splintered pale wood gouges strictly torn along the plank grain (NO smooth spilled-paint blobs or round dots)
    float wearPatch = smoothstep(0.50, 0.78, flFbm(vec2(uFib * 5.0 + h1 * 4.0, wRoom.z * 1.1 + h2 * 4.0)));
    float gougeZone = smoothstep(0.60, 0.82, flNoise(vec2(plankU * 3.8 + plankIdx * 5.1, wRoom.z * 1.25 + 3.1)));
    float splinterRibs = smoothstep(0.42, 0.74, flFbm(vec2(uFib * 38.0 + plankIdx * 9.3, wRoom.z * 2.4 + h1 * 7.0)));
    float splinterTear = smoothstep(0.48, 0.80, flNoise(vec2(uFib * 72.0 + h2 * 13.0, wRoom.z * 6.5 + 1.7)));
    float gougeMask = gougeZone * splinterRibs * (0.45 + 0.55 * splinterTear) * (1.0 - floorGrooveMask);
    // Thin ragged lengthwise pale scrapes / splinters along grain
    float scrapeLine = smoothstep(0.66, 0.86, flNoise(vec2(uFib * 46.0 + 1.7, wRoom.z * 1.9 + h1 * 4.0)))
                     * smoothstep(0.54, 0.78, flNoise(vec2(plankU * 6.0 + 9.2, wRoom.z * 1.4 + 4.1)))
                     * (1.0 - floorGrooveMask);
    float grimePatch = smoothstep(0.46, 0.78, flFbm(vec2(wRoom.x * 2.0 - 5.3, wRoom.z * 1.6 + 2.9)));
    float scuff = clamp(0.35 + 0.40 * wearPatch + 0.45 * gougeMask - 0.25 * grimePatch, 0.0, 1.0);
    floorVarnishMask = (1.0 - floorGrooveMask) * mix(0.25, 0.75, scuff);
    vec3 woodCol = diffuseColor.rgb * vec3(0.92, 0.90, 0.92) * plankTone * warmShift * grain;
    woodCol *= (1.0 - 0.42 * coarseStreak) * (1.0 - 0.62 * woodSplit);
    woodCol = mix(woodCol, woodCol * 1.14 + vec3(0.004, 0.003, 0.003), wearPatch * 0.28);
    // Exposed splintered raw pale wood inside ragged gouges & scrapes (modulated by fine grain, no smooth paint blobs)
    vec3 paleWood = woodCol * 1.58 + vec3(0.015, 0.012, 0.010);
    woodCol = mix(woodCol, paleWood, clamp(gougeMask * 0.72 + scrapeLine * 0.50, 0.0, 0.78));
    woodCol *= mix(1.0, 0.76, grimePatch * 0.62);
    woodCol = mix(woodCol, woodCol * 1.12 + vec3(0.004, 0.003, 0.003), edgeWear * 0.24);
    woodCol *= mix(1.0, 0.82, endWear * 0.58);
    // Subtle elongated weathered iron-stain nail slits near board ends (NO round dark dots)
    float zDistM = edgeZ * jointPitch;
    float zNailEnd = 0.036 + 0.010 * (h2 - 0.5);
    float uN1 = 0.20 + 0.035 * (segHash - 0.5);
    float uN2 = 0.80 - 0.035 * (h1 - 0.5);
    float dN1 = length(vec2((plankU - uN1) * plankPitch * 2.2, (zDistM - zNailEnd) * 0.65));
    float dN2 = length(vec2((plankU - uN2) * plankPitch * 2.2, (zDistM - zNailEnd) * 0.65));
    float dNail = min(dN1, dN2);
    float nailSlit = (1.0 - smoothstep(0.0020, 0.0048, dNail)) * (1.0 - floorGrooveMask);
    woodCol *= mix(1.0, 0.52, nailSlit * 0.70);
    // Deepen recessed plank seams and thin end-joint cracks
    diffuseColor.rgb = mix(woodCol, woodCol * 0.20, floorGrooveMask * 0.92);
    // Pass 9: Soft, strictly albedo-modulated floor contact AO along wall/baseboard perimeter & under standing crates/kegs
    float isFloorTop = smoothstep(0.5, 0.85, wNormal.y);
    if (isFloorTop > 0.001) {
      float inRoomZ = smoothstep(uFloorBounds.z - 0.04, uFloorBounds.z + 0.04, wRoom.z);
      float dLeft = max(wRoom.x - uFloorBounds.x, 0.0);
      float dRight = max(uFloorBounds.y - wRoom.x, 0.0);
      float dBack = max(wRoom.z - uFloorBounds.z, 0.0);
      float dOutside = max(uFloorBounds.w - wRoom.z, 0.0);
      float notDoorway = smoothstep(uFloorDoor.y - 0.03, uFloorDoor.y + 0.05, abs(wRoom.x - uFloorDoor.x));
      float aoLeft = inRoomZ * (exp(-pow(dLeft / 0.062, 1.45)) * 0.25 + exp(-pow(dLeft / 0.175, 1.5)) * 0.10);
      float aoRight = inRoomZ * (exp(-pow(dRight / 0.062, 1.45)) * 0.25 + exp(-pow(dRight / 0.175, 1.5)) * 0.10);
      float aoBack = inRoomZ * notDoorway * (exp(-pow(dBack / 0.062, 1.45)) * 0.24 + exp(-pow(dBack / 0.175, 1.5)) * 0.09);
      float aoOutside = inRoomZ * (exp(-pow(dOutside / 0.062, 1.45)) * 0.22 + exp(-pow(dOutside / 0.175, 1.5)) * 0.08);
      float perimAO = clamp(1.0 - (1.0 - aoLeft) * (1.0 - aoRight) * (1.0 - aoBack) * (1.0 - aoOutside), 0.0, 0.42);

      float crateAO = 0.0;
      vec2 dC;
      float distC;
      dC = max(abs(wRoom.xz - uCrateBack1.xy) - uCrateBack1.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateBack2.xy) - uCrateBack2.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateBack3.xy) - uCrateBack3.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateRight1.xy) - uCrateRight1.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.058, 1.45)) * 0.36 + exp(-pow(distC / 0.175, 1.5)) * 0.15);
      dC = max(abs(wRoom.xz - uCrateRight2.xy) - uCrateRight2.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);

      float kegAO = 0.0;
      float distK;
      distK = max(length(wRoom.xz - uKegBackLeft.xy) - uKegBackLeft.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.052, 1.45)) * 0.32 + exp(-pow(distK / 0.155, 1.5)) * 0.13);
      distK = max(length(wRoom.xz - uKegBackRight.xy) - uKegBackRight.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.052, 1.45)) * 0.32 + exp(-pow(distK / 0.155, 1.5)) * 0.13);
      distK = max(length(wRoom.xz - uKegRight.xy) - uKegRight.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.055, 1.45)) * 0.34 + exp(-pow(distK / 0.165, 1.5)) * 0.14);

      float propFloorAO = clamp(1.0 - (1.0 - clamp(crateAO, 0.0, 0.48)) * (1.0 - clamp(kegAO, 0.0, 0.45)), 0.0, 0.50);
      floorContactAO = isFloorTop * clamp(1.0 - (1.0 - perimAO) * (1.0 - propFloorAO), 0.0, 0.58);
    }
    diffuseColor.rgb *= vec3(1.0 - floorContactAO * 0.94, 1.0 - floorContactAO * 1.00, 1.0 - floorContactAO * 1.08);
    floorVarnishMask *= (1.0 - floorContactAO * 0.85);
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(clamp(roughnessFactor - 0.04 * floorVarnishMask + 0.05 * floorContactAO, 0.86, 0.96), 0.97, floorGrooveMask);`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Minimal matte dust-sheen under lamp (strictly multiplied by lampLevel: zero at ?lamp=0; no glossy varnish).
  if (flagged < 0.5 && lampLevel > 0.001 && floorVarnishMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float varnishSpec = pow(ndh, 6.0) * 0.003;
    float fresnel = pow(1.0 - ndv, 3.0) * 0.002;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.55, 0.55, 0.55) * floorVarnishMask * (varnishSpec + fresnel);
  }`)},n.customProgramCacheKey=()=>`world.room.floor.baked.v2`,n},At=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#cca690`);let r=n.uniforms;r.wColourB.value.set(`#a3826e`),r.wRough.value.set(.64,.86),r.wStain.value.y=.05,r.wDetail.value.z=.08;let i=j.filter(e=>e.id.startsWith(`crates.`)).map(e=>{let[t,n,r]=e.at,[i,a,o]=e.size,s=(i*.5-.032).toFixed(4),c=(a*.5-.019).toFixed(4),l=(o*.5-.032).toFixed(4);return`  if (abs(p.x - (${t.toFixed(4)})) < ${s} && abs(p.y - (${n.toFixed(4)})) < ${c} && abs(p.z - (${r.toFixed(4)})) < ${l}) return 1.0;`}).join(`
`),a=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{a(e,t),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
float isCrateInnerGap(vec3 p) {
${i}
  return 0.0;
}`).replace(`#include <roughnessmap_fragment>`,`  float crateSeamMask = 0.0;
  vec3 crateBaseAlbedo = diffuseColor.rgb;
  if (isCrateInnerGap(wRoom) > 0.5) {
    // Recessed crate inner backing visible through the 8 mm slat gaps (M181 2b / M182):
    // soft dark shadow (~0.65-0.72 sRGB of the crate's own front plank) on every crate, never paler than planks.
    diffuseColor.rgb *= 0.44;
    crateSeamMask = 0.85;
  } else {
    bool isTopFace = abs(wNormal.y) > 0.55;
    if (isTopFace) {
      float lidPitch = 0.112;
      float lidIdx = floor(wRoom.z / lidPitch);
      float lidU = fract(wRoom.z / lidPitch);
      float edge = min(lidU, 1.0 - lidU);
      crateSeamMask = 1.0 - smoothstep(0.006, 0.036, edge);
      float h = fract(sin(lidIdx * 91.7 + 17.3) * 43758.5453);
      float grain = 0.94 + 0.06 * sin(lidU * 26.0 + sin(wRoom.x * 4.5 + h * 6.28) * 1.5);
      float plankTone = mix(0.90, 1.07, h);
      diffuseColor.rgb = mix(diffuseColor.rgb * plankTone * grain, diffuseColor.rgb * 0.72, crateSeamMask * 0.55);
    } else {
      // Side face of stacked crates: outer corner framing slats + horizontal infill planks with soft thin gaps (M173.5 / M181)
      float along = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
      float crateW = 0.445;
      float crateH = (wRoom.x < -0.75 && wRoom.z > -1.35) ? 0.37 : 0.56;
      float uCrate = fract((along + 2.0) / crateW);
      float vCrate = fract(max(wRoom.y, 0.0) / crateH);
      float cRow = floor(max(wRoom.y, 0.0) / crateH);
      float cCol = floor((along + 2.0) / crateW);

      float edgeU = min(uCrate, 1.0 - uCrate);
      float edgeV = min(vCrate, 1.0 - vCrate);
      bool isVertSlat = edgeU < 0.12;
      bool isHorizRail = !isVertSlat && edgeV < 0.10;
      float innerFrameGroove =
        (exp(-pow((edgeU - 0.12) / 0.016, 2.0)) * step(0.09, edgeV) * 0.50) +
        (exp(-pow((edgeV - 0.10) / 0.016, 2.0)) * step(0.11, edgeU) * 0.50);
      float stackSeam = 1.0 - smoothstep(0.004, 0.022, edgeV);

      if (isVertSlat) {
        float h = fract(sin((cCol * 37.1 + cRow * 11.7) * 12.9898) * 43758.5453);
        float vGrain = 0.95 + 0.05 * sin(uCrate * 90.0 + sin(wRoom.y * 5.0 + h * 6.28) * 1.4);
        float outerWear = smoothstep(0.045, 0.006, edgeU);
        vec3 slatCol = diffuseColor.rgb * mix(0.94, 1.06, h) * vGrain;
        slatCol = mix(slatCol, slatCol * 1.10 + vec3(0.008, 0.006, 0.005), outerWear * 0.25);
        diffuseColor.rgb = mix(slatCol, slatCol * 0.70, stackSeam * 0.55);
        crateSeamMask = stackSeam * 0.6;
      } else if (isHorizRail) {
        float h = fract(sin((cCol * 53.3 + cRow * 29.1) * 12.9898) * 43758.5453);
        float hGrain = 0.95 + 0.05 * sin(vCrate * 90.0 + sin(along * 5.5 + h * 6.28) * 1.5);
        vec3 railCol = diffuseColor.rgb * mix(0.93, 1.06, h) * hGrain;
        diffuseColor.rgb = mix(railCol, railCol * 0.70, stackSeam * 0.55);
        crateSeamMask = stackSeam * 0.6;
      } else {
        // Horizontal infill planks with soft thin shadow lines and horizontal wood grain
        float innerV = (vCrate - 0.10) / 0.80;
        float plankF = innerV * 3.0;
        float pIdx = floor(plankF);
        float pU = fract(plankF);
        float pEdge = min(pU, 1.0 - pU);
        float plankSeam = 1.0 - smoothstep(0.008, 0.048, pEdge);
        float h = fract(sin((pIdx * 41.7 + cRow * 17.3 + cCol * 67.9) * 12.9898) * 43758.5453);
        float pTone = mix(0.92, 1.06, h);
        float pGrain = 0.94 + 0.06 * sin(pU * 26.0 + sin(along * 5.8 + h * 6.28) * 1.6);
        float bevel = mix(0.96, 1.04, smoothstep(0.15, 0.85, pU));
        vec3 plankCol = diffuseColor.rgb * pTone * pGrain * bevel;
        crateSeamMask = clamp(max(plankSeam * 0.60, innerFrameGroove * 0.55), 0.0, 1.0);
        diffuseColor.rgb = mix(plankCol, plankCol * 0.70, crateSeamMask * 0.52);
      }
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.88, crateSeamMask);`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // M165 Point 6 / M186 Point 2(a): soft warm-wood bounce floor inside recessed plank gaps & keg-crate shadow slot
  // (strictly scaled by lampLevel, zero at ?lamp=0; leaves lit right-crate 0.53 gaps unchanged).
  if (flagged < 0.5 && lampLevel > 0.001) {
    vec3 softGapFloor = crateBaseAlbedo * vec3(0.105, 0.070, 0.048) * lampLevel;
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, softGapFloor);
  }`)},n.customProgramCacheKey=()=>`world.room.crates.baked.v8`,n},jt=e=>{let t=e.index?e.toNonIndexed():e.clone(),n=t.getAttribute(`position`),r=t.getAttribute(`uv`),i=j.filter(e=>e.id.startsWith(`crates.`));for(let e of i){let[t,i,a]=e.at,[o,s,c]=e.size,l=e.id.startsWith(`crates.right.`),u=1/0,d=.5,f=.5;if(r)for(let e=0;e<n.count;e++){let p=n.getX(e),m=n.getY(e),h=n.getZ(e);if(Math.abs(p-t)<=o*.54&&Math.abs(m-i)<=s*.42&&Math.abs(h-a)<=c*.54){if(!(l?p<t-o*.5+.026&&Math.abs(h-a)<c*.36:h>a+c*.5-.026&&Math.abs(p-t)<o*.36))continue;let n=Math.hypot(l?h-a:p-t,m-i);n<u&&(u=n,d=r.getX(e),f=r.getY(e))}}let p=o*.5-.033,m=c*.5-.033,h=s*.5-.02;for(let e=0;e<n.count;e+=3){let l=(n.getX(e)+n.getX(e+1)+n.getX(e+2))/3,g=(n.getY(e)+n.getY(e+1)+n.getY(e+2))/3,_=(n.getZ(e)+n.getZ(e+1)+n.getZ(e+2))/3;if(Math.abs(l-t)>o*.55||Math.abs(g-i)>s*.52||Math.abs(_-a)>c*.55)continue;let v=!0;for(let r=0;r<3;r++)if(Math.abs(n.getX(e+r)-t)>=p||Math.abs(n.getZ(e+r)-a)>=m||Math.abs(n.getY(e+r)-i)>=h){v=!1;break}if(v&&r&&u<1/0)for(let t=0;t<3;t++)r.setXY(e+t,d,f)}}r&&(r.needsUpdate=!0);for(let e of Object.keys(t.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&t.deleteAttribute(e);if(t.getAttribute(`normal`)||t.computeVertexNormals(),e.getIndex()){let e=n.count,r=e>65535?new Uint32Array(e):new Uint16Array(e);for(let t=0;t<e;t++)r[t]=t;t.setIndex(new y(r,1))}return t.computeBoundingBox(),t.computeBoundingSphere(),t},Mt=.112,Nt=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#95818f`);let r=n.uniforms;r.wColourB.value.set(`#7b6976`),r.wRough.value.set(.68,.86),r.wStain.value.y=.06;let i=L.x-L.width/2,a=L.x+L.width/2,o={uDoorFrame:{value:new T(i,a,L.height,L.frame)},uDoorHead:{value:new d(Mt,X.zBack,L.x)}};Object.assign(r,o);let s=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{s(e,t),Object.assign(e.uniforms,o),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec4 uDoorFrame; // doorLeft, doorRight, doorHeight, frameWidth
uniform vec3 uDoorHead;  // headHigh, zBack, doorX`).replace(`#include <roughnessmap_fragment>`,`  float doorRidgeMask = 0.0;
  float doorBrassMask = 0.0;
  {
    float dLeft = uDoorFrame.x;
    float dRight = uDoorFrame.y;
    float dH = uDoorFrame.z;
    float fW = uDoorFrame.w;
    float hH = uDoorHead.x;
    float zBack = uDoorHead.y;
    float dX = uDoorHead.z;
    bool isThreshold = wRoom.y < 0.04;
    if (isThreshold) {
      // Worn doorway threshold under the beaded curtain with center foot-traffic wear & brass scuff lip
      float centerWear = exp(-pow((wRoom.x - dX) / 0.28, 2.0));
      float tGrain = 0.88 + 0.12 * sin(wRoom.z * 95.0 + sin(wRoom.x * 5.0) * 1.4);
      vec3 oakBase = diffuseColor.rgb * 0.55 * mix(0.76, 1.08, centerWear) * tGrain;
      doorBrassMask = smoothstep(zBack - 0.025, zBack - 0.008, wRoom.z) * (1.0 - smoothstep(zBack + 0.018, zBack + 0.032, wRoom.z)) * smoothstep(0.45, 0.85, wNormal.y);
      float brassScuff = 0.86 + 0.14 * sin(wRoom.x * 38.0 + wRoom.z * 55.0);
      vec3 brassCol = vec3(0.42, 0.30, 0.14) * brassScuff;
      diffuseColor.rgb = mix(oakBase, brassCol, doorBrassMask * 0.90);
      doorRidgeMask = centerWear * 0.4;
    } else {
      bool isHead = wRoom.y >= dH - 0.005;
      float u;
      float along;
      if (isHead) {
        u = clamp((wRoom.y - dH) / hH, 0.0, 1.0);
        along = wRoom.x;
      } else if (wRoom.x < 0.5 * (dLeft + dRight)) {
        u = clamp((dLeft - wRoom.x) / fW, 0.0, 1.0);
        along = wRoom.y;
      } else {
        u = clamp((wRoom.x - dRight) / fW, 0.0, 1.0);
        along = wRoom.y;
      }
      // Plain, flat casing boards (M163 Point 2): subtle inner opening shade & faint miter join, no flutes/grooves.
      float innerShade = 1.0 - 0.08 * smoothstep(0.08, 0.0, u);
      float outerShade = 1.0 - 0.06 * smoothstep(0.92, 1.0, u);
      float miterLine = 0.0;
      if (wRoom.y >= dH - 0.012 && wRoom.y <= dH + hH + 0.012) {
        float dy = wRoom.y - dH;
        float dxL = dLeft - wRoom.x;
        float dxR = wRoom.x - dRight;
        if (dxL > -0.005 && dxL < fW + 0.005) {
          miterLine = max(miterLine, exp(-pow((dy - dxL * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        }
        if (dxR > -0.005 && dxR < fW + 0.005) {
          miterLine = max(miterLine, exp(-pow((dy - dxR * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        }
      }
      // Fine subtle wood grain along board length (flat matte finish)
      float grain1 = sin(u * 42.0 + sin(along * 5.0) * 1.2);
      float grain2 = sin(u * 105.0 + along * 8.0);
      float grain = 0.96 + 0.028 * grain1 + 0.012 * grain2;
      // Gentle recess darkening on the inner door stop behind the jamb plane
      float recess = wRoom.z < zBack + 0.005 ? 0.78 : 1.0;
      diffuseColor.rgb = diffuseColor.rgb * innerShade * outerShade * grain * recess * (1.0 - 0.16 * miterLine);
      doorRidgeMask = 0.0;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(0.80, 0.30, doorBrassMask);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.78, doorBrassMask);`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Subtle brass threshold glint strictly scaled by lampLevel (zero at ?lamp=0); casing stays matte flat.
  if (flagged < 0.5 && lampLevel > 0.001 && doorBrassMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float brassSpec = (pow(ndh, 28.0) * 0.24 + pow(1.0 - ndv, 3.0) * 0.06) * doorBrassMask;
    reflectedLight.directSpecular += lampLevel * uLampColour * (vec3(0.85, 0.66, 0.34) * brassSpec);
  }
  // M174 Point 2: Soft mauve-pink bounce floor on the underside soffit of door.head so dark slivers under the head = 0 px
  // (strictly scaled by lampLevel, zero at ?lamp=0; right-wall white wedge stays 0 px).
  if (flagged < 0.5 && lampLevel > 0.001 && wNormal.y < -0.4 && wRoom.y >= uDoorFrame.z - 0.012 && wRoom.y <= uDoorFrame.z + 0.015 && wRoom.x >= uDoorFrame.x - 0.02 && wRoom.x <= uDoorFrame.y + 0.02) {
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, vec3(0.085, 0.032, 0.052) * lampLevel);
  }`)},n.customProgramCacheKey=()=>`world.room.door.baked.v4`,n},Pt=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#826764`),n.metalness=.48;let r=n.uniforms;r.wColourB.value.set(`#6c5451`),r.wRough.value.set(.24,.36),r.wStain.value.y=.04,r.wDetail.value.y=1e-4,r.wDetail.value.z=.04;let i=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{i(e,t),e.fragmentShader=e.fragmentShader.replace(`#include <roughnessmap_fragment>`,`  float kegBandMask = 0.0;
  float kegRibCrevice = 0.0;
  float kegChime = 0.0;
  float kegSlotCutout = 0.0;
  float kegSlotRim = 0.0;
  float kegBrush = 1.0;
  {
    // Left/back stacks use 0.45 m tall kegs; right keg uses 0.60 m.
    float kegH = wRoom.x < 0.0 ? 0.45 : 0.60;
    float h = fract(max(wRoom.y, 0.0) / kegH);
    // Smooth steel body (M173 Point 1: no periodic horizontal striping/stacked rings)
    kegBrush = 1.0;
    // Two clean rolled ribs at h = 1/3 and 2/3 + stepped chimes
    float ribShadow = exp(-pow((h - 0.312) / 0.017, 2.0)) + exp(-pow((h - 0.646) / 0.017, 2.0));
    float ribCrest = exp(-pow((h - 0.338) / 0.017, 2.0)) + exp(-pow((h - 0.672) / 0.017, 2.0));
    kegRibCrevice = clamp(ribShadow, 0.0, 1.0);
    float chimeStep = exp(-pow((h - 0.105) / 0.016, 2.0)) + exp(-pow((h - 0.895) / 0.016, 2.0));
    float chimeLip = smoothstep(0.065, 0.0, h) + smoothstep(0.935, 1.0, h);
    kegChime = clamp(chimeStep * 0.85 + chimeLip * 0.70, 0.0, 1.0);

    // Camera-facing upper-chime stadium hand slot (V1 detail, h around 0.922)
    float sideFace = 1.0 - smoothstep(0.45, 0.85, abs(wNormal.y));
    vec2 nHoriz = normalize(vec2(wNormal.x, wNormal.z) + vec2(1e-5));
    vec2 slotFace = normalize(vec2(0.24, 0.97));
    float azSin = nHoriz.x * slotFace.y - nHoriz.y * slotFace.x;
    float azCos = dot(nHoriz, slotFace);
    if (sideFace > 0.35 && azCos > 0.65 && h > 0.82 && h < 0.985) {
      // Stadium SDF in (angular offset, vertical h offset)
      vec2 sp = vec2(azSin, (h - 0.918) * 3.8);
      vec2 q = abs(sp) - vec2(0.18, 0.045);
      float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.055;
      kegSlotCutout = 1.0 - smoothstep(-0.012, 0.012, sd);
      kegSlotRim = smoothstep(-0.010, 0.014, sd) * (1.0 - smoothstep(0.014, 0.058, sd));
    }

    float steelMod = kegBrush * (1.0 - 0.32 * kegRibCrevice - 0.16 * kegChime + 0.22 * ribCrest + 0.30 * kegSlotRim);
    // Balance vertical lamp-cone falloff across stacked kegs so lower kegs stay as dark as V1 (L 31-38 across stack)
    // while upper kegs retain V1's smooth pewter highlight.
    float stackShade = mix(0.28, 1.24, smoothstep(0.68, 1.22, wRoom.y));
    // Painted aged ochre-yellow identification band between the two rolling ribs (narrower like V1: h in 0.40..0.58)
    kegBandMask = sideFace * smoothstep(0.39, 0.415, h) * (1.0 - smoothstep(0.565, 0.59, h));
    // Subtle aged scuff wear on the muted ochre-yellow paint (no periodic horizontal banding)
    float wear = clamp(0.88 + 0.12 * sin(wRoom.x * 19.0 + wRoom.z * 17.0 + h * 11.0), 0.76, 1.0);
    vec3 ochrePaint = vec3(0.215, 0.145, 0.036) * wear * stackShade * (1.0 - 0.20 * kegRibCrevice);
    vec3 steelBase = diffuseColor.rgb * steelMod * stackShade;
    steelBase = mix(steelBase, steelBase * 0.42, kegSlotCutout * 0.88);
    diffuseColor.rgb = mix(steelBase, ochrePaint, kegBandMask * 0.78);
  }
#include <roughnessmap_fragment>
  // Steel is smooth-brushed (0.24..0.36); painted ochre band, recessed slot & crevices are rougher.
  roughnessFactor = mix(clamp(roughnessFactor + 0.18 * kegRibCrevice + 0.10 * kegChime - 0.08 * kegSlotRim, 0.20, 0.68), 0.62, kegBandMask);
  roughnessFactor = mix(roughnessFactor, 0.82, kegSlotCutout);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  // Brushed warm pewter steel; low metalness on painted ochre band, slot recess, and crevices.
  metalnessFactor = mix(0.50 * (1.0 - 0.35 * kegRibCrevice), 0.08, max(kegBandMask, kegSlotCutout));`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Anisotropic brushed warm steel cylindrical vertical sheen & metallic roll-off under lamp.
  if (flagged < 0.5) {
    vec2 nH = vec2(wNormal.x, wNormal.z);
    float nHLen = length(nH);
    if (nHLen > 0.05) {
      nH /= nHLen;
      vec3 toCamW = normalize(cameraPosition - wRoom);
      vec2 vH = normalize(vec2(toCamW.x, toCamW.z) + vec2(1e-5));
      vec2 lH = normalize(vec2(uBulb.x - wRoom.x, uBulb.z - wRoom.z) + vec2(1e-5));
      vec2 hH = normalize(lH + vH);
      float ndh = max(dot(nH, hH), 0.0);
      float ndv = max(dot(normalize(wNormal), toCamW), 0.0);
      // Cylindrical roll-off: darken shadow flanks so the steel cylinder reads metallic, not flat.
      float flank = mix(0.60, 1.04, smoothstep(0.12, 0.86, ndh));
      reflectedLight.indirectDiffuse *= mix(flank, mix(0.76, 1.02, smoothstep(0.15, 0.85, ndh)), kegBandMask);
      // Anisotropic vertical specular stripe + broad brushed metallic sheen + grazing Fresnel (Pass 10: zero at ?lamp=0).
      if (lampLevel > 0.001) {
        float stackSpec = mix(0.45, 1.0, smoothstep(0.32, 1.28, wRoom.y));
        float anisoTight = pow(ndh, 20.0);
        float anisoBroad = pow(ndh, 4.2);
        float fresnel = pow(1.0 - ndv, 3.0);
        float steelFactor = (1.0 - kegBandMask) * (1.0 - 0.55 * kegSlotCutout) * (1.0 - 0.50 * kegRibCrevice) * (1.0 - 0.22 * kegChime) * stackSpec;
        vec3 warmSteelTint = vec3(0.88, 0.66, 0.63) * kegBrush;
        vec3 lampTint = mix(warmSteelTint, uLampColour * warmSteelTint, 0.36);
        vec3 anisoSpec = lampTint * lampLevel * steelFactor * (0.18 * anisoTight + 0.058 * anisoBroad + 0.042 * fresnel + 0.14 * kegSlotRim * anisoBroad);
        // Subtle satin specular on the painted ochre band so it curves with the keg.
        vec3 bandSpec = vec3(0.24, 0.17, 0.07) * lampLevel * kegBandMask * stackSpec * (0.045 * pow(ndh, 8.0));
        reflectedLight.directSpecular += anisoSpec + bandSpec;
      }
    }
  }`)},n.customProgramCacheKey=()=>`world.room.kegs.baked.v6`,n},Ft=e=>{let t=j.find(e=>e.id===`phone`),n=t?t.at[0]:1.64,r=t?t.at[1]:1.53,i=t?t.at[2]:-1.965,a=t?t.size[1]:.37,o=t?t.size[2]:.07,s=a*.5,c=i+o*.5,l=e.getAttribute(`position`),u=e.getAttribute(`normal`),d=e.getAttribute(`uv`);if(!l||!d)return[.5,.5];let f=e.getIndex(),p=Math.floor(f?f.count/3:l.count/3),m=n+.11,h=r+.13,g=1/0,_=[.5,.5];for(let e=0;e<p;e++){let t=f?f.getX(e*3):e*3,n=f?f.getX(e*3+1):e*3+1,i=f?f.getX(e*3+2):e*3+2,a=Math.max(l.getZ(t),l.getZ(n),l.getZ(i)),o=Math.min(l.getZ(t),l.getZ(n),l.getZ(i)),p=Math.min(l.getY(t),l.getY(n),l.getY(i));if(a>c+.0018||o<c-.003||p<r-s-.005||u&&(u.getZ(t)+u.getZ(n)+u.getZ(i))/3<.92)continue;let v=(l.getX(t)+l.getX(n)+l.getX(i))/3,y=(l.getY(t)+l.getY(n)+l.getY(i))/3,b=Math.hypot(v-m,y-h);b<g&&(g=b,_=[(d.getX(t)+d.getX(n)+d.getX(i))/3,(d.getY(t)+d.getY(n)+d.getY(i))/3])}return _},It=(e,t)=>{let n=e.index?e.toNonIndexed():e.clone();n.getAttribute(`normal`)||n.computeVertexNormals();let r=n.getAttribute(`position`).count,i=new Float32Array(r*2);for(let e=0;e<r;e++)i[e*2]=t[0],i[e*2+1]=t[1];n.setAttribute(`uv`,new y(i,2));for(let e of Object.keys(n.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&n.deleteAttribute(e);return n},Lt=(e,t)=>{let n=j.find(e=>e.id===`phone`),r=j.find(e=>e.id===`phone.cord`),i=n?n.at[0]:1.64,a=n?n.at[1]:1.53,s=n?n.at[2]:-1.965,l=n?n.size[0]:.35,u=n?n.size[1]:.37,p=n?n.size[2]:.07,h=u*.5,g=s+p*.5,_=Ft(t),v=[],b=t.getAttribute(`position`),x=t.getAttribute(`normal`),S=t.getAttribute(`uv`),C=t.getIndex(),w=Math.floor(C?C.count/3:b.count/3),T=[],E=[],D=[];for(let e=0;e<w;e++){let t=C?C.getX(e*3):e*3,n=C?C.getX(e*3+1):e*3+1,r=C?C.getX(e*3+2):e*3+2,i=Math.max(b.getZ(t),b.getZ(n),b.getZ(r)),o=Math.min(b.getY(t),b.getY(n),b.getY(r));if(!(i>g+.0018||o<a-h-.005))for(let e of[t,n,r])T.push(b.getX(e),b.getY(e),b.getZ(e)),x&&E.push(x.getX(e),x.getY(e),x.getZ(e)),S?D.push(S.getX(e),S.getY(e)):D.push(_[0],_[1])}let O=new Se;O.setAttribute(`position`,new N(T,3)),E.length===T.length?O.setAttribute(`normal`,new N(E,3)):O.computeVertexNormals(),O.setAttribute(`uv`,new N(D,2)),v.push(O);let k=new m(l-.022,u-.022,.0018);k.translate(i,a,g+4e-4),v.push(It(k,_)),k.dispose();let A=i-l*.295,M=e===`rough`?8:14,ee=e===`rough`?10:18,te=new c([new d(0,u*.33,.026),new d(-.002,u*.16,.04),new d(-.003,0,.044),new d(-.002,-u*.16,.04),new d(0,-u*.33,.026)]),P=new o(te,e===`rough`?12:20,.035,M,!1),F=P.getAttribute(`position`);for(let e=0;e<F.count;e++){let t=F.getZ(e);F.setZ(e,.036+(t-.036)*.72)}P.computeVertexNormals(),P.translate(A,a,g),v.push(It(P,_)),P.dispose();let ne=[new K(0,0),new K(.038,0),new K(.043,.008),new K(.044,.022),new K(.04,.036),new K(.03,.046),new K(.015,.052),new K(0,.054)];for(let e of[1,-1]){let t=new q(ne,ee);t.rotateX(Math.PI/2),t.translate(A+.004,a+e*u*.325,g+.004),v.push(It(t,_)),t.dispose()}let re=e===`rough`?8:14,ie=i+l*.14,ae=a-u*.035;for(let e=0;e<4;e++)for(let t=0;t<3;t++){let n=new f(.0108,.012,.009,re);n.rotateX(Math.PI/2),n.translate(ie+(t-1)*.042,ae+(1.5-e)*.034,g+.0045),v.push(It(n,_)),n.dispose()}let I=new m(.032,.009,.005);I.translate(ie,ae-.102,g+.003),v.push(It(I,_)),I.dispose();let oe=(r?r.at[1]-r.size[1]*.5:.87)+.022,se=A+.005,L=i-l*.015,ce=a-u*.43,z=a-h,B=Math.max(.026,.5*(L+.004-(se-.006))),le=.5*(se-.006+(L+.004)),ue=oe+B,de=[];for(let e=0;e<=6;e++){let t=e/6,n=se-.006*t-.004*Math.sin(Math.PI*t),r=ce+(ue-ce)*t,i=g+.019-.004*t;de.push(new d(n,r,i))}for(let e=1;e<=10;e++){let t=Math.PI+Math.PI*e/11;de.push(new d(le+B*Math.cos(t),ue+B*Math.sin(t),g+.015))}for(let e=0;e<=6;e++){let t=e/6,n=L+.004*(1-t),r=ue+(z-ue)*t,i=g+.015-.017*t;de.push(new d(n,r,i))}let fe=new c(de),pe=e===`rough`?18:37,V=pe*(e===`rough`?5:7),H=fe.getSpacedPoints(V),U=Math.max(.05,Math.max(ce,z)-oe),W=e=>1.48-.88*Math.max(0,Math.min(1,(e-oe)/U))**.72,G=new Float64Array(V+1);for(let e=1;e<=V;e++){let t=.5*(H[e-1].y+H[e].y);G[e]=G[e-1]+W(t)}let me=pe*Math.PI*2/(G[V]||1),he=[],ge=new d(0,0,1),_e=new d,J=new d,Y=new d;for(let e=0;e<=V;e++){let t=H[Math.max(0,e-1)],n=H[Math.min(V,e+1)];_e.subVectors(n,t).normalize(),J.crossVectors(_e,ge),J.lengthSq()<1e-6?J.set(1,0,0):J.normalize(),Y.crossVectors(J,_e).normalize();let r=e/V,i=.0142*(.28+.72*Math.min(1,r/.025,(1-r)/.025)),a=G[e]*me,o=H[e].clone().addScaledVector(J,i*Math.cos(a)).addScaledVector(Y,i*Math.sin(a));he.push(o)}let ve=new c(he),X=new o(ve,V,.0066,e===`rough`?4:6,!1);if(v.push(It(X,_)),X.dispose(),e===`rough`){for(let e of v){let t=e.getAttribute(`position`).count;e.setAttribute(`aPhoneCradle`,new y(new Float32Array(t),1))}let t=zt(e,_);t.translate(i,a,s);let n=It(t,_);t.dispose();let r=n.getAttribute(`position`).count,o=new Float32Array(r);o.fill(1),n.setAttribute(`aPhoneCradle`,new y(o,1)),v.push(n)}let ye=R(v,!1);for(let e of v)e.dispose();if(!ye)throw Error(`room: failed to merge phone geometry`);if(t.getIndex()){let e=ye.getAttribute(`position`).count,t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;ye.setIndex(new y(t,1))}return ye.computeBoundingBox(),ye.computeBoundingSphere(),ye},Rt=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#cac3bc`);let r=n.uniforms;r.wColourB.value.set(`#b0aaa4`),r.wRough.value.set(.42,.58),r.wStain.value.y=.05;let i=j.find(e=>e.id===`phone`),a=i?i.at[0]:1.64,o=i?i.at[1]:1.53,s=i?i.at[2]:-1.965,c=i?i.size[0]:.35,l=i?i.size[1]:.37,u=i?i.size[2]:.07,f={uPhonePos:{value:new d(a,o,s)},uPhoneSize:{value:new d(c,l,u)}};Object.assign(r,f);let p=n.onBeforeCompile;return n.onBeforeCompile=(t,n)=>{p(t,n),Object.assign(t.uniforms,f),e===`rough`&&(t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aPhoneCradle;
varying float vPhoneCradle;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vPhoneCradle = aPhoneCradle;`)),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 uPhonePos;
uniform vec3 uPhoneSize;${e===`rough`?`
varying float vPhoneCradle;`:``}`).replace(`#include <roughnessmap_fragment>`,`  float phoneSpecMask = 0.0;
  float phoneMetalMask = 0.0;
  float phoneCordMask = 0.0;
  float phoneCradleMask = ${e===`rough`?`step(0.5, vPhoneCradle)`:`0.0`};
  if (phoneCradleMask > 0.5) {
    // Brushed dark-steel cradle hooks & cord grommet (matches phoneCradleMaterial #5e6064).
    diffuseColor.rgb = vec3(0.112, 0.116, 0.126);
  } else {
    vec3 lp = wRoom - uPhonePos;
    float hw = uPhoneSize.x * 0.5;
    float hh = uPhoneSize.y * 0.5;
    float hd = uPhoneSize.z * 0.5;
    // Coiled cord hangs below body (y < -hh + 0.006)
    bool isCord = lp.y < -hh + 0.006;
    // Chunky handset & ear/mouthpiece cups protrude in front of body face (z > hd + 0.002) on left side
    bool isHandset = !isCord && lp.x < -0.020 && lp.z > hd + 0.002;
    // Small round push-buttons & lower accent bar protrude from front face (z > hd + 0.0022) on right side
    bool isKeys = !isCord && !isHandset && lp.x > -0.015 && lp.z > hd + 0.0022;

    if (isCord) {
      // M175 Touch 2: Warmer dark brown-black rubber coiled cord matching V1 ([61, 31, 28] in darkest fifth, less red)
      float coilFacing = clamp(0.58 + 0.42 * wNormal.z, 0.46, 1.0);
      float coilTop = clamp(0.74 + 0.26 * wNormal.y, 0.58, 1.0);
      diffuseColor.rgb = vec3(0.185, 0.145, 0.165) * coilFacing * coilTop;
      phoneCordMask = 1.0;
      phoneSpecMask = 0.56;
    } else if (isHandset) {
      // Chunky dark charcoal/bakelite handset with smooth rounded grip highlight and cup rim detail
      vec3 bakelite = vec3(0.068, 0.064, 0.070);
      float cupDist = min(
        length(vec2(lp.x + uPhoneSize.x * 0.275, lp.y - uPhoneSize.y * 0.325)),
        length(vec2(lp.x + uPhoneSize.x * 0.275, lp.y + uPhoneSize.y * 0.325))
      );
      float cupRim = exp(-pow((cupDist - 0.036) / 0.0045, 2.0));
      float handleSheen = 0.76 + 0.28 * pow(clamp(wNormal.z, 0.0, 1.0), 1.4);
      diffuseColor.rgb = bakelite * handleSheen * (1.0 + 0.22 * cupRim);
      phoneSpecMask = 0.88;
    } else if (isKeys) {
      // Small round warm-ivory pushbuttons with dark cylindrical side recess (restored to c3a74d3d per M175)
      bool isKeyFace = wNormal.z > 0.65;
      if (isKeyFace) {
        diffuseColor.rgb = vec3(0.62, 0.59, 0.53);
        phoneSpecMask = 0.70;
      } else {
        diffuseColor.rgb = vec3(0.14, 0.13, 0.12);
        phoneSpecMask = 0.20;
      }
    } else {
      // Weathered warm grey-brown matte vintage housing body (M174 Point 3: restore right-rim darkening to L ~30.0
      // while keeping face under keys and top strip unchanged).
      float edgeX = abs(lp.x) / max(hw, 0.01);
      float edgeY = abs(lp.y) / max(hh, 0.01);
      float chamfer = smoothstep(0.86, 0.99, max(edgeX, edgeY));
      float rightRim = smoothstep(0.76, 0.96, lp.x / max(hw, 0.01));
      float rightSideFace = smoothstep(0.12, 0.60, wNormal.x);
      float topGrad = 0.90 + 0.22 * clamp(lp.y / max(hh, 0.01), -1.0, 1.0);
      vec3 bodyCol = diffuseColor.rgb * topGrad * (1.0 - 0.20 * chamfer) * (1.0 - 0.64 * max(rightRim, rightSideFace));
      // Soft recessed cast shadow under the chunky handset on the left side of the front face
      if (lp.z > hd - 0.008 && lp.x < -0.010) {
        float bayMask = smoothstep(-0.010, -0.042, lp.x) * (1.0 - smoothstep(0.88, 0.96, edgeY));
        bodyCol *= mix(1.0, 0.52, bayMask);
      }
      // Upper vintage number-card / label plate above the round buttons on the right upper face (matches V1)
      if (lp.z > hd - 0.008 && lp.x > -0.004 && lp.x < hw - 0.024 && lp.y > 0.068 && lp.y < 0.108) {
        float lx = (lp.x - (-0.004)) / max((hw - 0.024) - (-0.004), 0.01);
        float ly = (lp.y - 0.068) / (0.108 - 0.068);
        float lEdge = max(abs(lx - 0.5) * 2.0, abs(ly - 0.5) * 2.0);
        if (lEdge > 0.86) {
          bodyCol = vec3(0.24, 0.23, 0.21);
          phoneMetalMask = 0.55;
        } else {
          float textLine = smoothstep(0.30, 0.75, sin(ly * 24.0)) * smoothstep(0.12, 0.24, lx) * (1.0 - smoothstep(0.76, 0.88, lx));
          bodyCol = mix(vec3(0.60, 0.56, 0.48), vec3(0.28, 0.26, 0.24), textLine * 0.36);
        }
      }
      // Subtle top recessed speaker/logo slot above the number card (matches V1)
      if (lp.z > hd - 0.008 && lp.x > 0.004 && lp.x < hw - 0.032 && lp.y > 0.132 && lp.y < 0.148) {
        bodyCol *= 0.62;
      }
      // Subtle molded housing seam & corner mounting screw recesses
      float wallShadow = smoothstep(0.0, -hd, lp.z);
      diffuseColor.rgb = bodyCol * (1.0 - 0.25 * wallShadow);
      phoneSpecMask = 0.38;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(mix(0.52, 0.34, phoneSpecMask), 0.28, phoneMetalMask);
  roughnessFactor = mix(roughnessFactor, 0.44, phoneCordMask);
  roughnessFactor = mix(roughnessFactor, 0.42, phoneCradleMask);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.80, phoneMetalMask);
  metalnessFactor = mix(metalnessFactor, 0.52, phoneCradleMask);`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Brushed-steel cradle specular glint strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && phoneCradleMask > 0.5) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
    vec3 halfV = normalize(toLampV + toEyeV);
    float ndh = max(dot(nV, halfV), 0.0);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float chromeSpec = pow(ndh, 32.0) * 0.28 + pow(ndh, 8.0) * 0.07 + pow(1.0 - ndv, 3.0) * 0.06;
    reflectedLight.directSpecular += lampLevel * vec3(0.88, 0.84, 0.78) * chromeSpec;
  }
  // Matte dark housing, bakelite handset, metallic bezel & coiled cord specular strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && phoneSpecMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float tight = pow(ndh, 28.0) * 0.16;
    float broad = pow(ndh, 7.0) * 0.045;
    float fresnel = pow(1.0 - ndv, 3.0) * 0.045;
    vec3 specTint = mix(vec3(0.62, 0.58, 0.54), vec3(0.82, 0.80, 0.78), phoneMetalMask);
    reflectedLight.directSpecular += lampLevel * uLampColour * specTint * phoneSpecMask * (tight + broad + fresnel);
  }`)},n.customProgramCacheKey=()=>e===`rough`?`world.room.phone.baked.rough.v4`:`world.room.phone.baked.v3`,n},zt=(e,t=[.5,.5])=>{let n=j.find(e=>e.id===`phone`),r=n?n.size[0]:.35,i=n?n.size[1]:.37,a=n?n.size[2]:.07,o=-r*.295,s=a*.5,c=e===`rough`?6:10,l=[];for(let e of[1,-1]){let t=e*i*.2,n=new m(.058,.024,.006);n.translate(o,t,s+.002),l.push(n);for(let n of[-1,1]){let r=new m(.007,.011,.028);r.translate(o+n*.035,t,s+.016),l.push(r);let i=new m(.007,.013,.006);i.translate(o+n*.035,t+e*.004,s+.029),l.push(i)}}let u=new f(.0085,.0072,.007,c);u.translate(-r*.015,-i*.5-.002,a*.44),l.push(u);let d=R(l,!1);for(let e of l)e.dispose();if(!d)throw Error(`room: failed to merge phone cradle geometry`);let p=d.getAttribute(`position`).count,h=new Float32Array(p*2);for(let e=0;e<p;e++)h[e*2]=t[0],h[e*2+1]=t[1];return d.setAttribute(`uv`,new y(h,2)),d.computeBoundingBox(),d.computeBoundingSphere(),d},Bt=(e,t)=>{let n=Y(`steel`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#5e6064`),n.metalness=.52;let r=n.uniforms;r.wColourB.value.set(`#3e4044`),r.wRough.value.set(.36,.48),r.wStain.value.y=.05;let i={uCradleLampLevel:{value:1}};Object.assign(r,i);let a=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{a(e,t),Object.assign(e.uniforms,i),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uCradleLampLevel;`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Brushed-steel specular glint strictly scaled by uCradleLampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && uCradleLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
    vec3 halfV = normalize(toLampV + toEyeV);
    float ndh = max(dot(nV, halfV), 0.0);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float chromeSpec = pow(ndh, 32.0) * 0.28 + pow(ndh, 8.0) * 0.07 + pow(1.0 - ndv, 3.0) * 0.06;
    reflectedLight.directSpecular += uCradleLampLevel * vec3(0.88, 0.84, 0.78) * chromeSpec;
  }`)},n.customProgramCacheKey=()=>`world.room.phone.cradle.baked.v2`,n},Vt=e=>{let t=e===`rough`?5:8,n=L.width,r=[],i=new m(n-.02,.006,.044);i.translate(0,.007,.012),r.push(i);let a=new f(.0015,.0015,n-.02,t);a.rotateZ(Math.PI/2),a.translate(0,.0055,.004),r.push(a);let o=R(r,!1);for(let e of r)e.dispose();if(!o)throw Error(`room: failed to merge beads rail geometry`);return o.computeBoundingBox(),o.computeBoundingSphere(),o},Ht=e=>{let t=Y(`plain`,e,{space:`object`,name:`room.stand-in.plain`});t.side=2,t.color.set(`#8b5a6d`),t.metalness=0,t.roughness=.92,t.envMapIntensity=0;let n=t.uniforms;n.wColourB.value.set(`#72485a`),n.wRough.value.set(.9,.96),n.wStain.value.y=.04;let r={uRailHalfW:{value:L.width*.5},uRailLampLevel:{value:1}};Object.assign(n,r);let i=t.onBeforeCompile;return t.onBeforeCompile=(e,t)=>{i(e,t),Object.assign(e.uniforms,r),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uRailHalfW;
uniform float uRailLampLevel;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
  roughnessFactor = 0.94;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  metalnessFactor = 0.0;`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Keep underside of header rail soft matte mauve (no neon specular blowout, no dark slivers < 40).
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.0;
    reflectedLight.directDiffuse *= mix(0.28, 1.0, uRailLampLevel);
    reflectedLight.indirectDiffuse += vec3(0.22, 0.075, 0.135) * mix(0.35, 1.0, uRailLampLevel);
  }`)},t.customProgramCacheKey=()=>`world.room.beads.rail.v4`,t},Ut=e=>{let t=e===`rough`?5:8,n=L.height*.99,r=[],i=new f(.0058,.0058,n,t,1,!0);i.translate(0,-n*.5,0),r.push(i);let a=e===`rough`?24:42,o=(n-.01)/a,s=o*.96,c=e===`rough`;for(let e=0;e<a;e++){let n=-.008-(e+.5)*o,i=.0068*(.95+.08*(e*7%3)*.5),a=new f(i*.94,i*.94,s,t,1,c);a.translate(0,n,0),r.push(a)}let l=R(r,!1);for(let e of r)e.dispose();if(!l)throw Error(`room: failed to merge bead strand geometry`);return l.computeBoundingBox(),l.computeBoundingSphere(),l},Wt=e=>{let t=Y(`plain`,e,{space:`object`,name:`room.stand-in.plain`});t.side=2,t.color.set(`#7c4a62`),t.metalness=0,t.roughness=.86,t.envMapIntensity=.06;let n=t.uniforms;n.wColourB.value.set(`#5e344a`),n.wRough.value.set(.86,.95),n.wStain.value.y=.04;let r=e===`rough`?24:42,i={lampLevel:{value:1},uNeonLevel:{value:1},uBeadPitch:{value:(L.height*.99-.01)/r}};Object.assign(n,i);let a=t.onBeforeCompile;return t.onBeforeCompile=(e,t)=>{a(e,t),Object.assign(e.uniforms,i),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float lampLevel;
uniform float uNeonLevel;
uniform float uBeadPitch;`).replace(`#include <roughnessmap_fragment>`,`  float beadJointMask = 0.0;
  {
    // Very faint occasional joints along object-space y matching V1 (spread ~8-11, smooth lines at 1x, M182 Point 2)
    float localY = max(0.0, -wAt.y - 0.008);
    float beadIdx = floor(localY / max(uBeadPitch, 0.01));
    float phase = fract(localY / max(uBeadPitch, 0.01));
    float dJoint = min(phase, 1.0 - phase);
    float jointVar = fract(sin(beadIdx * 43.17 + floor(wRoom.x * 28.0) * 19.73) * 43758.5453);
    float faintGate = mix(0.22, 1.0, smoothstep(0.35, 0.85, jointVar));
    beadJointMask = (1.0 - smoothstep(0.018, 0.068, dJoint)) * faintGate;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.31, 0.43), beadJointMask * 0.18);
  }
#include <roughnessmap_fragment>`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.05 * lampLevel;
    // Soft mauve translucency/rim scatter from the pink neon alcove directly behind the beads (zero when neon is off).
    float hProx = exp(-pow((wAt.y + 0.28) / 0.95, 2.0));
    float neonWrap = 0.26 + 0.74 * hProx;
    // M186 Point 2(e): bring joint scatter part of the way back so strand texture is just seen at 2x (follows uNeonLevel).
    vec3 beadScatter = mix(vec3(0.145, 0.044, 0.088), vec3(0.26, 0.10, 0.175), beadJointMask * 0.62);
    reflectedLight.indirectDiffuse += uNeonLevel * neonWrap * beadScatter;
  }`)},t.customProgramCacheKey=()=>`world.room.beads.strand.v6`,t},Gt=e=>{let[t,n,r]=J.at,i=J.size[0],a=J.size[1],s=a*.36,l=e===`rough`?4:8,u=e===`rough`?8:14,f=[],p=[[i*.5-s,-a*.5+s,-90],[i*.5-s,a*.5-s,0],[-i*.5+s,a*.5-s,90],[-i*.5+s,-a*.5+s,180]];for(let[e,i,a]of p)for(let o=0;o<=l;o++){let c=ne.degToRad(a+90*o/l);f.push(new d(t+e+s*Math.cos(c),n+i+s*Math.sin(c),r+.012))}let m=new c(f,!0,`centripetal`,.25),h=new o(m,e===`rough`?44:88,.022,u,!0);return h.computeBoundingBox(),h.computeBoundingSphere(),h},Kt=e=>{let t=new s(e),n=new ae({color:t.clone(),name:`room.stand-in.glow`}),r={uNeonLevel:{value:1},uFlagged:{value:0}};return n.onBeforeCompile=e=>{Object.assign(e.uniforms,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vNeonNormal;
varying vec3 vNeonViewDir;`).replace(`#include <project_vertex>`,`#include <project_vertex>
  vNeonNormal = normalize(normalMatrix * normal);
  vNeonViewDir = normalize(-mvPosition.xyz);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uNeonLevel;
uniform float uFlagged;
varying vec3 vNeonNormal;
varying vec3 vNeonViewDir;`).replace(`#include <opaque_fragment>`,`  if (uFlagged < 0.5 && uNeonLevel > 0.001) {
    float facing = abs(dot(normalize(vNeonNormal), normalize(vNeonViewDir)));
    float core = smoothstep(0.16, 0.58, facing);
    vec3 edgePink = vec3(2.10, 0.28, 0.95);
    vec3 coreWhitePink = vec3(3.85, 3.20, 3.55);
    vec3 litTube = mix(edgePink, coreWhitePink, core);
    outgoingLight = mix(outgoingLight, litTube, uNeonLevel);
  }
#include <opaque_fragment>`)},n.customProgramCacheKey=()=>`world.room.neon.tube.v2`,{material:n,base:t,uniforms:r}},qt=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2,n.color.set(`#2c1824`),n.metalness=0,n.roughness=.96,n.envMapIntensity=0;let r=n.uniforms;r.wColourB.value.set(`#20101a`),r.wRough.value.set(.94,.99),r.wStain.value.y=.02;let i=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{i(e,t),e.fragmentShader=e.fragmentShader.replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.0;
    reflectedLight.indirectSpecular *= 0.0;
  }`)},n.customProgramCacheKey=()=>`world.room.neon.backing.v1`,n},Jt=e=>{let t=Ct(Math.hypot(U.pull.x,U.pull.z)+.005,e),n=U.rimY-U.pull.below;return Math.max(U.pull.handleHigh*.5+.05,t-n)},Yt=(e,t)=>{let n=e===`rough`?10:18,r=U.pull.handleHigh,i=Jt(t),a=(e,t)=>{let n=e.index?e.toNonIndexed():e.clone();n.getAttribute(`normal`)||n.computeVertexNormals();let r=n.getAttribute(`position`).count;n.getAttribute(`uv`)||n.setAttribute(`uv`,new N(new Float32Array(r*2),2));let i=new Float32Array(r);return i.fill(t),n.setAttribute(`aPullPart`,new N(i,1)),n},o=[new K(0,-r*.5),new K(.0085,-r*.5),new K(.0115,-r*.42),new K(.0102,-r*.18),new K(.0072,r*.15),new K(.0046,r*.42),new K(.0038,r*.5),new K(0,r*.5)],s=new q(o,n),c=a(s,0);s.dispose();let l=i-r*.5,u=new f(.0031,.0031,l,n,e===`rough`?20:48,!1);u.translate(0,r*.5+l*.5,0);let d=u.getAttribute(`position`);for(let e=0;e<d.count;e++){let t=d.getX(e),n=d.getY(e),r=d.getZ(e);if(Math.hypot(t,r)>1e-5){let i=1+.14*Math.sin(Math.atan2(r,t)*2+n*240);d.setX(e,t*i),d.setZ(e,r*i)}}d.needsUpdate=!0,u.computeVertexNormals();let p=a(u,1);u.dispose();let m=.022,h=[new K(0,i-m),new K(.0035,i-m),new K(.0044,i-m*.65),new K(.0068,i-m*.12),new K(.007,i),new K(0,i)],g=new q(h,n),_=a(g,2);g.dispose();let v=R([c,p,_],!1);if(c.dispose(),p.dispose(),_.dispose(),!v)throw Error(`room: failed to merge pull cord geometry`);return v.computeBoundingBox(),v.computeBoundingSphere(),v},Xt=(e,t)=>{let n=Y(`plain`,e,{space:`object`,name:`room.stand-in.plain`});n.side=2,n.color.set(`#442824`);let r=n.uniforms;r.wRough.value.set(.55,.78),r.wStain.value.y=.04;let i=U.pull.handleHigh*.5,a=Jt(t),o=Math.max(.05,a-i),s={uHandleTop:{value:i},uBaseCordLen:{value:o},uCordTarget:{value:new d(0,a,0)}};Object.assign(r,s);let c=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{c(e,t),Object.assign(e.uniforms,s),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aPullPart;
varying float vPullPart;
uniform float uHandleTop;
uniform float uBaseCordLen;
uniform vec3 uCordTarget;`).replace(`  wAt = transformed;`,`  vPullPart = aPullPart;
  if (aPullPart > 0.5 && aPullPart < 1.5) {
    float t = clamp((transformed.y - uHandleTop) / max(uBaseCordLen, 0.001), 0.0, 1.0);
    vec3 startPos = vec3(0.0, uHandleTop, 0.0);
    vec3 span = uCordTarget - startPos;
    transformed = startPos + span * t + vec3(transformed.x, 0.0, transformed.z);
  } else if (aPullPart >= 1.5) {
    float dy = transformed.y - (uHandleTop + uBaseCordLen);
    transformed = uCordTarget + vec3(transformed.x, dy, transformed.z);
  }
  wAt = transformed;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vPullPart;
uniform float uHandleTop;`).replace(`#include <roughnessmap_fragment>`,`  {
    if (vPullPart < 0.5) {
      // Dark bronze/espresso cone handle
      diffuseColor.rgb = vec3(0.032, 0.022, 0.019);
    } else if (vPullPart < 1.5) {
      // Twisted dark-red and warm-cream cord strands
      float ang = atan(wAt.z, wAt.x);
      float spiral = smoothstep(-0.25, 0.25, sin(ang * 2.0 + wAt.y * 240.0));
      vec3 darkRed = vec3(0.13, 0.022, 0.020);
      vec3 cream = vec3(0.54, 0.46, 0.30);
      diffuseColor.rgb = mix(darkRed, cream, spiral);
    } else {
      // Tan cone ferrule at the dome's inside wall (V1)
      diffuseColor.rgb = vec3(0.46, 0.36, 0.22);
    }
  }
#include <roughnessmap_fragment>`)},n.customProgramCacheKey=()=>`world.room.pull.cord.v2`,n},Zt=(e,t)=>{let n=Math.imul(e|0,668265261)^Math.imul(t|0,374761393)^0x9e3779b9;return n=Math.imul(n^n>>>15,0x85ebca6b),n^=n>>>13,(n>>>0)/4294967296},Qt=e=>e<0?0:e>1?1:e,Q=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],$=(e,t,n,r,i,a)=>{let o=i-n,s=a-r,c=o*o+s*s,l=c>1e-8?Qt(((e-n)*o+(t-r)*s)/c):0;return Math.hypot(e-(n+o*l),t-(r+s*l))},$t={0:[`01110`,`10001`,`10011`,`10101`,`11001`,`10001`,`01110`],1:[`00100`,`01100`,`00100`,`00100`,`00100`,`00100`,`01110`],2:[`01110`,`10001`,`00001`,`00110`,`01000`,`10000`,`11111`],3:[`11110`,`00001`,`00001`,`01110`,`00001`,`00001`,`11110`],4:[`00010`,`00110`,`01010`,`10010`,`11111`,`00010`,`00010`],5:[`11111`,`10000`,`11110`,`00001`,`00001`,`10001`,`01110`],6:[`01110`,`10000`,`11110`,`10001`,`10001`,`10001`,`01110`],7:[`11111`,`00001`,`00010`,`00100`,`01000`,`01000`,`01000`],8:[`01110`,`10001`,`10001`,`01110`,`10001`,`10001`,`01110`],9:[`01110`,`10001`,`10001`,`01111`,`00001`,`00010`,`01100`],O:[`01110`,`10001`,`10001`,`10001`,`10001`,`10001`,`01110`],C:[`01110`,`10001`,`10000`,`10000`,`10000`,`10001`,`01110`],T:[`11111`,`00100`,`00100`,`00100`,`00100`,`00100`,`00100`],B:[`11110`,`10001`,`10001`,`11110`,`10001`,`10001`,`11110`],E:[`11111`,`10000`,`10000`,`11110`,`10000`,`10000`,`11111`],R:[`11110`,`10001`,`10001`,`11110`,`10100`,`10010`,`10001`],S:[`01111`,`10000`,`10000`,`01110`,`00001`,`00001`,`11110`],M:[`10001`,`11011`,`10101`,`10101`,`10001`,`10001`,`10001`],W:[`10001`,`10001`,`10001`,`10101`,`10101`,`11011`,`10001`],F:[`11111`,`10000`,`10000`,`11110`,`10000`,`10000`,`10000`]},en=(e,t,n,r,i,a,o,s)=>{if(n<i||n>=i+o)return!1;let c=a+s,l=t-r;if(l<0)return!1;let u=Math.floor(l/c);if(u<0||u>=e.length)return!1;let d=l-u*c;if(d>=a)return!1;let f=$t[e[u]];if(!f)return!1;let p=Math.min(4,Math.floor(d/a*5));return f[Math.min(6,Math.floor((n-i)/o*7))]?.[p]===`1`},tn=(e,t,n)=>{let r=t*2-1,i=1-n*2;if(e===0){let e=r>=-.34&&r<=.02&&i>=-.3&&i<=.46&&i<=.46-.06*Math.cos((r+.16)/.18*Math.PI),t=r>=-.34&&r<=.48&&i>=-.46&&i<=-.14&&(r<=.08||i<=-.14-.54*((r-.08)/.4)**1.3),n=Math.hypot((r-.4)*2.3,(i+.37)*3.1)<.24;return(e||t||n)&&!(r>-.14&&r<.01&&i<-.39)?1:0}if(e===1){let e=Math.atan2(i,r),t=Math.hypot(r,i),n=((e-Math.PI/2)%(Math.PI*2/5)+Math.PI*2/5)%(Math.PI*2/5),a=Math.PI/5,o=Math.abs(n-a),s=.54,c=.22,l=o/a;return+(t<=c*s*Math.sin(a)/(c*Math.sin(a*l)+s*Math.sin(a*(1-l))+1e-6))}if(e===2){let e=(e=>{if(e>.44||e<-.52)return-1;if(e>=.08)return .44;let t=(.08-e)/.6;return .44*Math.max(0,1-t*t)**.72})(i),t=e>0&&Math.abs(r)<=e;if(e>0){let t=i>=.37&&i<=.44&&Math.abs(r)<=.44,n=Math.abs(Math.abs(r)-e)<.048&&i<=.44&&i>=-.52,a=Math.hypot(r,i+.5)<.055;if(t||n||a)return .95}if(t){let e=i-.02,t=Math.atan2(e,r),n=Math.hypot(r,e),a=((t-Math.PI/2)%(Math.PI*2/5)+Math.PI*2/5)%(Math.PI*2/5),o=Math.PI/5,s=Math.abs(a-o),c=.28,l=.12,u=s/o;if(n<=l*c*Math.sin(o)/(l*Math.sin(o*u)+c*Math.sin(o*(1-u))+1e-6))return .95}return 0}if(e===3){let e=Math.abs(Math.hypot(r,i-.48)-.09)<.034,t=$(r,i,0,.39,0,-.46)<.044,n=$(r,i,-.26,.25,.26,.25)<.038,a=Math.hypot(r,i+.06),o=Math.abs(a-.42)<.048&&i<-.1&&Math.abs(r)<.46,s=$(r,i,-.4,-.14,-.48,-.04)<.04,c=$(r,i,.4,-.14,.48,-.04)<.04;return e||t||n||o||s||c?1:0}if(e===4){let e=$(r,i,-.42,-.34,.42,-.34)<.035,t=$(r,i,-.45,-.18,.45,-.18)<.032,n=$(r,i,-.42,-.34,-.52,.18)<.034||$(r,i,.42,-.34,.52,.18)<.034,a=Math.hypot(r,i+.26)<.042||Math.hypot(r+.22,i+.26)<.036||Math.hypot(r-.22,i+.26)<.036,o=$(r,i,-.52,.18,-.32,-.04)<.03||$(r,i,-.32,-.04,-.24,.28)<.03,s=$(r,i,-.24,.28,-.12,-.02)<.03||$(r,i,-.12,-.02,0,.36)<.032||$(r,i,0,.36,.12,-.02)<.032||$(r,i,.12,-.02,.24,.28)<.03,c=$(r,i,.24,.28,.32,-.04)<.03||$(r,i,.32,-.04,.52,.18)<.03,l=Math.hypot(r+.52,i-.22)<.048||Math.hypot(r+.24,i-.32)<.05||Math.hypot(r,i-.41)<.056||Math.hypot(r-.24,i-.32)<.05||Math.hypot(r-.52,i-.22)<.048,u=$(r,i,0,.44,0,.58)<.024||$(r,i,-.06,.52,.06,.52)<.022;return e||t||n||a||o||s||c||l||u?.95:0}let a=Math.hypot((r+.04)*1.6,(i+.02)*2)<.38,o=$(r,i,-.14,.05,-.2,.36)<.085,s=Math.hypot((r+.21)*1.8,(i-.38)*1.8)<.13,c=$(r,i,-.28,.38,-.4,.35)<.034,l=Math.hypot((r+.18)*2,(i-.48)*2.4)<.1,u=$(r,i,.14,.06,.42,.28)<.072,d=$(r,i,.18,.01,.46,.14)<.062,f=$(r,i,.16,-.04,.42,-.02)<.052,p=$(r,i,-.05,-.18,-.08,-.44)<.03,m=$(r,i,.07,-.18,.09,-.44)<.03,h=$(r,i,-.15,-.44,.17,-.44)<.026;return a||o||s||c||l||u||d||f||p||m||h?1:0},nn=new Map,rn=e=>{let t=e===`rough`?64:128,r=e===`rough`?80:160,a=nn.get(t);if(a)return a;let o=t*6,s=r,c=new Uint8Array(o*s*4),l=[218,198,166],u=[184,160,128],d=[44,36,30];for(let e=0;e<6;e++)for(let n=0;n<r;n++)for(let i=0;i<t;i++){let a=(i+.5)/t,s=(n+.5)/r,f=!0,p=!1;if(e===0){let e=.05+.08*((a-.5)*2)**2;f=a>=.05&&a<=.95&&s>=e&&s<=.95,p=f&&(a>=.08&&a<=.1||a>=.9&&a<=.92||s>=e+.025&&s<=e+.045||s>=.905&&s<=.925)}else f=a>=.05&&a<=.95&&s>=.05&&s<=.95,p=f&&(a>=.08&&a<=.1||a>=.9&&a<=.92||s>=.075&&s<=.095||s>=.905&&s<=.925);let m=(n*o+(e*t+i))*4;if(!f){c[m]=0,c[m+1]=0,c[m+2]=0,c[m+3]=0;continue}let h=Qt(1-Math.min(a,1-a,s,1-s)*4)*.38,g=.95+.09*Zt(i+e*197,n),_=Q(l,u,h);_=[_[0]*g,_[1]*g,_[2]*g],p&&(_=Q(_,d,.34));let v=0;for(let a of[-.25,.25])for(let o of[-.25,.25])v+=tn(e,(i+.5+o)/t,(n+.5+a)/r);v*=.25,v>0&&(_=Q(_,d,v*.86)),c[m]=Math.max(0,Math.min(255,Math.round(_[0]))),c[m+1]=Math.max(0,Math.min(255,Math.round(_[1]))),c[m+2]=Math.max(0,Math.min(255,Math.round(_[2]))),c[m+3]=255}let f=new E(c,o,s,i,p);return f.name=`room.shelf.bottle-labels.${t}`,f.colorSpace=n,f.wrapS=f.wrapT=w,f.generateMipmaps=!0,f.minFilter=z,f.magFilter=A,f.needsUpdate=!0,nn.set(t,f),f},an=e=>{let t=e.index?e.toNonIndexed():e.clone(),n=t.getAttribute(`position`),r=t.getAttribute(`uv`),i=[.192,.198,.208,.222,.244,.252],a=[.031,.03,.031,.032,.0345,.0375],o=[.011,.0105,.0105,.0105,.0105,.0108],s=Array.from({length:6},()=>({sx:0,sz:0,n:0,bestScore:-1/0,bestU:.5,bestV:.5})),c=[],l=[];for(let e=0;e<n.count;e+=3){let t=(n.getY(e)+n.getY(e+1)+n.getY(e+2))/3;if(t<=1.488)for(let t=0;t<3;t++)c.push(n.getX(e+t),n.getY(e+t),n.getZ(e+t)),r&&l.push(r.getX(e+t),r.getY(e+t));else{let i=(n.getZ(e)+n.getZ(e+1)+n.getZ(e+2))/3,a=i<-.618?0:i<-.5305?1:i<-.428?2:i<-.338?3:i<-.232?4:5,o=(n.getX(e)+n.getX(e+1)+n.getX(e+2))/3*2-Math.abs(t-1.57);r&&o>s[a].bestScore&&(s[a].bestScore=o,s[a].bestU=(r.getX(e)+r.getX(e+1)+r.getX(e+2))/3,s[a].bestV=(r.getY(e)+r.getY(e+1)+r.getY(e+2))/3);for(let t=0;t<3;t++)s[a].sx+=n.getX(e+t),s[a].sz+=n.getZ(e+t),s[a].n+=1}}t.dispose();let u=new Se;u.setAttribute(`position`,new N(c,3)),r&&l.length===c.length/3*2&&u.setAttribute(`uv`,new N(l,2)),u.computeVertexNormals();let d=[-.671,-.567,-.482,-.385,-.288,-.185],f=[u];for(let e=0;e<6;e++){let t=s[e],n=t.n>0?t.sx/t.n:-1.19,c=t.n>0?t.sz/t.n:d[e],l=t.bestScore>-1/0?t.bestU:.5,u=t.bestScore>-1/0?t.bestV:.5,p=i[e],m=a[e],h=o[e],g=e>=4?.56:.52,_=e>=4?.72:.7,v=e>=4?[new K(.001,0),new K(m*.94,0),new K(m,p*.03),new K(m,p*g),new K(m*.95,p*(g+(_-g)*.3)),new K(m*.72,p*(g+(_-g)*.65)),new K(h*1.18,p*_),new K(h,p*.88),new K(h*1.18,p*.9),new K(h*1.12,p*.915),new K(h*1.18,p*.92),new K(h*1.24,p*.985),new K(h*1.05,p),new K(.001,p)]:[new K(.001,0),new K(m*.94,0),new K(m,p*.03),new K(m,p*g),new K(m*.88,p*(g+(_-g)*.38)),new K(m*.56,p*(g+(_-g)*.76)),new K(h*1.12,p*_),new K(h,p*.87),new K(h*1.16,p*.895),new K(h*1.14,p*.975),new K(h*.96,p),new K(.001,p)],b=new q(v,18);b.computeVertexNormals();let x=b.index?b.toNonIndexed():b;if(x!==b&&b.dispose(),x.translate(n,1.49,c),r){let e=x.getAttribute(`position`),t=new Float32Array(e.count*2);for(let n=0;n<e.count;n++)t[n*2]=l,t[n*2+1]=u;x.setAttribute(`uv`,new y(t,2))}else x.getAttribute(`uv`)&&x.deleteAttribute(`uv`);f.push(x)}let p=R(f,!1);for(let e of f)e.dispose();if(!p)throw Error(`room: failed to merge shelf geometry`);if(e.index){let e=p.getAttribute(`position`).count,t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;p.setIndex(new y(t,1))}return p.computeBoundingBox(),p.computeBoundingSphere(),p},on=(e,t)=>{let n=Y(`wood`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=0,n.transparent=!0,n.depthWrite=!0;let r={uBottleLabels:{value:rn(e)},uShelfTopY:{value:B.y+.017}},i=n.uniforms;Object.assign(i,r);let a=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{a(e,t),Object.assign(e.uniforms,r),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uBottleLabels;
uniform float uShelfTopY;`).replace(`#include <roughnessmap_fragment>`,`  float bottleGlassMask = 0.0;
  float bottleLiquidMask = 0.0;
  float bottleClearGlass = 0.0;
  float bottleClearVioletRim = 0.0;
  vec3 bottleGlassTint = vec3(1.0);
  {
    if (wRoom.y < uShelfTopY) {
      // Dark weathered walnut shelf board and brackets (V1/V3)
      float isBracket = smoothstep(uShelfTopY - 0.025, uShelfTopY - 0.04, wRoom.y);
      diffuseColor.rgb *= mix(vec3(0.66, 0.50, 0.38), vec3(0.46, 0.34, 0.26), isBracket);
      diffuseColor.a = 1.0;
    } else {
      // Six bottles ordered along z from back wall (-0.67, right in V1) toward player (-0.18, left in V1)
      float z = wRoom.z;
      int bi = 5;
      float midZ = -0.185;
      float botH = 0.252;
      float labelHalfW = 0.032;
      float labelY0 = 0.16;
      float labelY1 = 0.45;
      float capY0 = 0.915;
      // Default bi=5 (leftmost in V1): broad-shouldered clear glass bottle with rooster label, cork cap, violet pool at foot
      vec3 glassCol = vec3(0.24, 0.24, 0.23);
      vec3 liquidCol = vec3(0.26, 0.11, 0.38);
      vec3 meniscusCol = vec3(0.48, 0.24, 0.66);
      float liquidFill = 0.11;
      float isClear = 1.0;
      vec3 capCol = vec3(0.56, 0.38, 0.21);

      if (z < -0.618) {
        // Bottle 0 (rightmost in V1): cobalt-blue glass bottle with tan cap & cowboy boot label
        bi = 0; midZ = -0.671; botH = 0.192; labelHalfW = 0.030; labelY0 = 0.11; labelY1 = 0.49; capY0 = 0.88;
        glassCol = vec3(0.06, 0.21, 0.56); liquidCol = vec3(0.035, 0.12, 0.38); meniscusCol = vec3(0.24, 0.44, 0.80);
        liquidFill = 0.52; isClear = 0.0; capCol = vec3(0.50, 0.34, 0.18);
      } else if (z < -0.5305) {
        // Bottle 1: golden-yellow / honey amber bottle with dark cap & 5-pointed star label
        bi = 1; midZ = -0.567; botH = 0.198; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.49; capY0 = 0.89;
        glassCol = vec3(0.48, 0.32, 0.055); liquidCol = vec3(0.62, 0.38, 0.045); meniscusCol = vec3(0.86, 0.66, 0.22);
        liquidFill = 0.66; isClear = 0.15; capCol = vec3(0.07, 0.06, 0.055);
      } else if (z < -0.428) {
        // Bottle 2: amber-brown whiskey bottle with dark cap & star-on-shield label
        bi = 2; midZ = -0.482; botH = 0.208; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.49; capY0 = 0.89;
        glassCol = vec3(0.32, 0.15, 0.032); liquidCol = vec3(0.54, 0.21, 0.024); meniscusCol = vec3(0.80, 0.46, 0.12);
        liquidFill = 0.70; isClear = 0.15; capCol = vec3(0.06, 0.05, 0.048);
      } else if (z < -0.338) {
        // Bottle 3: emerald-green glass bottle with dark cap & nautical anchor label
        bi = 3; midZ = -0.385; botH = 0.222; labelHalfW = 0.032; labelY0 = 0.12; labelY1 = 0.50; capY0 = 0.90;
        glassCol = vec3(0.05, 0.30, 0.068); liquidCol = vec3(0.025, 0.18, 0.034); meniscusCol = vec3(0.18, 0.50, 0.16);
        liquidFill = 0.62; isClear = 0.0; capCol = vec3(0.07, 0.08, 0.06);
      } else if (z < -0.232) {
        // Bottle 4: broad-shouldered clear glass bottle with cork cap, royal crown label, violet pool at foot
        bi = 4; midZ = -0.288; botH = 0.244; labelHalfW = 0.030; labelY0 = 0.16; labelY1 = 0.46; capY0 = 0.915;
        glassCol = vec3(0.24, 0.24, 0.23); liquidCol = vec3(0.28, 0.12, 0.40); meniscusCol = vec3(0.50, 0.25, 0.68);
        liquidFill = 0.11; isClear = 1.0; capCol = vec3(0.58, 0.40, 0.22);
      }

      float yRel = clamp((wRoom.y - 1.490) / botH, 0.0, 1.0);
      if (yRel >= capY0) {
        // Natural matte cork texture on the two clear bottles (bi 4, 5), smooth cap on tinted bottles
        float corkGrain = isClear > 0.5 ? (0.86 + 0.16 * sin(yRel * 260.0) * cos(wRoom.z * 210.0) + 0.08 * sin(wRoom.y * 420.0)) : 1.0;
        diffuseColor.rgb = capCol * corkGrain;
        diffuseColor.a = 1.0;
      } else {
        vec3 nW = normalize(wNormal);
        vec3 toCamW = normalize(cameraPosition - wRoom);
        float ndv = clamp(abs(dot(nW, toCamW)), 0.0, 1.0);
        float glassEdge = pow(1.0 - ndv, 2.0);

        // Liquid fill below liquidFill with crisp meniscus rim & thick glass base punt
        float liqMask = 1.0 - smoothstep(liquidFill - 0.020, liquidFill + 0.018, yRel);
        float meniscus = exp(-pow((yRel - liquidFill) / 0.014, 2.0));
        float basePunt = smoothstep(0.095, 0.024, yRel) * (1.0 - smoothstep(0.020, 0.0, yRel));
        float baseShadow = smoothstep(0.035, 0.0, yRel);

        vec3 col;
        float alpha = 1.0;
        if (isClear > 0.5) {
          // M182 Point 4: Genuine clear glass with wall showing cleanly through, dark/clear base (NO white feet),
          // violet pool at the foot, and subtle violet right-side (-z, neon-facing) rim/contour line matching V1.
          float rightRim = smoothstep(-0.04, -0.58, nW.z) * pow(1.0 - ndv, 1.8);
          float lowerWeight = mix(0.28, 1.0, 1.0 - smoothstep(0.08, 0.56, yRel));
          float footPool = (1.0 - smoothstep(0.035, 0.135, yRel)) * smoothstep(0.0, 0.028, yRel);
          bottleClearVioletRim = clamp(rightRim * lowerWeight + footPool * 0.48 * smoothstep(-0.25, -0.60, nW.z - 0.25), 0.0, 1.0);

          vec3 clearCenter = vec3(0.14, 0.14, 0.14);
          vec3 clearRimCol = vec3(0.56, 0.56, 0.58);
          col = mix(clearCenter, clearRimCol, glassEdge * 0.88);
          // Subtle violet liquid pool at foot resting on dark glass base (no bright white punt!)
          col = mix(col, vec3(0.24, 0.11, 0.36), footPool * 0.62);
          col = mix(col, vec3(0.46, 0.22, 0.68), clamp(rightRim * lowerWeight * 0.92, 0.0, 0.88));
          // Dark contact reflection at the very bottom where glass meets walnut shelf
          col *= (1.0 - 0.58 * baseShadow);
          alpha = clamp(0.10 + 0.56 * glassEdge + 0.22 * footPool + 0.28 * baseShadow + 0.38 * rightRim * lowerWeight, 0.10, 0.84);
        } else {
          vec3 tintedEmpty = mix(glassCol * 0.78, glassCol * 1.55, glassEdge * 0.82);
          vec3 filledLiquid = liquidCol * mix(0.62, 1.24, ndv) * mix(0.82, 1.08, smoothstep(0.0, liquidFill, yRel));
          col = mix(tintedEmpty, filledLiquid, liqMask * 0.94);
          col = mix(col, meniscusCol, meniscus * 0.68);
          col = mix(col, mix(glassCol, meniscusCol, 0.55) * 1.28, basePunt * 0.42);
          col *= (1.0 - 0.25 * baseShadow);
          alpha = 1.0;
        }

        bottleGlassMask = 1.0;
        bottleLiquidMask = liqMask;
        bottleClearGlass = isClear;
        bottleGlassTint = mix(mix(vec3(1.0), mix(glassCol, liquidCol, liqMask) * 1.65 + vec3(0.22), 0.50), vec3(0.95, 0.96, 0.98), isClear * 0.85);

        // Room-facing fine parchment label panel (opaque paper on glass)
        if (wNormal.x > 0.18 && yRel >= labelY0 && yRel <= labelY1) {
          float lu = 0.5 - (z - midZ) / (labelHalfW * 2.0);
          float lv = 1.0 - (yRel - labelY0) / (labelY1 - labelY0);
          if (lu >= 0.0 && lu <= 1.0 && lv >= 0.0 && lv <= 1.0) {
            float stripU = (float(bi) + clamp(lu, 0.01, 0.99)) / 6.0;
            vec4 lbl = texture2D(uBottleLabels, vec2(stripU, clamp(lv, 0.01, 0.99)));
            if (lbl.a > 0.5) {
              col = lbl.rgb;
              alpha = 1.0;
              bottleGlassMask = 0.0;
              bottleLiquidMask = 0.0;
              bottleClearVioletRim = 0.0;
            }
          }
        }
        diffuseColor.rgb = col;
        diffuseColor.a = alpha;
      }
    }
  }
#include <roughnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    roughnessFactor = mix(0.78, mix(0.09, 0.04, bottleClearGlass), bottleGlassMask);
  }`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    metalnessFactor = mix(0.0, mix(0.10, 0.08, bottleClearGlass), bottleGlassMask);
  }`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Crisp glass bottle specular & V1 violet rim glint on clear bottles (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && bottleGlassMask > 0.5 && lampLevel > 0.001) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    if (bottleClearGlass > 0.5) {
      // M186 Point 2(d): Clear glass outline seen all round at 1x + one soft cohesive highlight + violet foot rim (all scaled by lampLevel).
      float specCore = pow(ndh, 96.0);
      float specSoft = pow(ndh, 28.0);
      float rimAllRound = pow(1.0 - ndv, 2.3);
      reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.96, 0.96, 0.98) * (0.52 * specCore + 0.22 * specSoft + 0.30 * rimAllRound);
      reflectedLight.directSpecular += lampLevel * vec3(0.42, 0.16, 0.72) * bottleClearVioletRim * 0.55;
    } else {
      float specTight = pow(ndh, 72.0);
      float specBroad = pow(ndh, 16.0);
      float fresnel = pow(1.0 - ndv, 2.2);
      reflectedLight.directSpecular += lampLevel * uLampColour * bottleGlassTint * (0.56 * specTight + 0.11 * specBroad + 0.22 * fresnel);
    }
  }`)},n.customProgramCacheKey=()=>`world.room.shelf.bottles.v6`,n},sn=new Map,cn=e=>{let t=e===`rough`?128:256,r=e===`rough`?208:416,a=sn.get(t);if(a)return a;let o=new Uint8Array(t*r*4),s=[234,226,212],c=[44,38,34],l=[168,52,42],u=[118,108,96],d=[`S`,`M`,`T`,`W`,`T`,`F`,`S`];for(let e=0;e<r;e++)for(let n=0;n<t;n++){let i=(n+.5)/t,a=(e+.5)/r,f=.95+.09*Zt(n,e),p;if(a<.474){let t=a/.474,r=Qt(1-(i*1.15+t*.72));if(p=Q(Q([152,150,138],[104,108,96],t*.55),[96,108,76],r*.8),t>.64){let e=Math.hypot((i-.5)*2.4,(t-.8)*4.8),n=Math.hypot((i-.65)*2.9,(t-.88)*5.8),r=Math.hypot((i-.32)*3,(t-.89)*5.2),a=Math.max(Qt(1-e),Qt(1-n)*.9,Qt(1-r)*.85);p=Q(p,[206,196,180],a*.85)}let o=Qt((.14-t)*4)*.32;p=Q(p,[58,64,50],o);let s=(i-.51)/.36,c=(t-.48)/.165,l=s>-.68&&s<1?Math.sqrt(Math.max(0,1-((s-.08)/.92)**2))*(s<-.35?.55+.45*((s+.68)/.33):1):0,u=l>.02&&Math.abs(c)<l,d=s>=-1.14&&s<=-.62?.3+.72*((-.62-s)/.52):0,f=s<-.96?.42*((-.96-s)/.18):0,m=d>0&&Math.abs(c)<d&&Math.abs(c)>=f,h=s>-.22&&s<.18&&c<-l+.08&&c>-1.52+1.15*Math.abs(s+.04),g=Math.hypot((s+.38)*3.8,(c-.96)*2.6)<.52,_=Math.hypot((s-.02)*4.4,(c-1.02)*2.5)<.46;if(m||h?p=Q([146,102,72],[98,74,54],Qt((Math.abs(c)+.2)*.7)):(g||_)&&(p=[196,86,56]),u){let t=c/(l+1e-4),r=[88,92,66],i=[192,176,148];p=t<0?Q(i,r,Qt(-t*1.15)):Q(i,[226,216,196],Qt(t*1.15));let a=Math.exp(-(((t-.02)/.3)**2));p=Q(p,[208,122,100],a*.65),t<.05&&Zt(Math.floor(n/2),Math.floor(e/2))>.86&&(p=Q(p,[42,40,34],.55)),Math.abs(Math.hypot((s-.56)*2.4,(c-.04)*1.4)-.42)<.055&&s<.58&&(p=Q(p,[84,62,48],.65));let o=Math.hypot((s-.78)*3.8,(c+.14)*3.8);o<.22&&(p=o<.11?[28,24,22]:[214,196,158])}(i<.02||i>.98||t<.02)&&(p=Q(p,[44,40,34],.48))}else if(a<.488)p=[96,88,78];else{p=[s[0],s[1],s[2]],a<.505&&(p=Q(p,[152,142,128],(.505-a)/.017*.45)),en(`OCTOBER`,i,a,.276,.512,.052,.038,.014)&&(p=[c[0],c[1],c[2]]);let e=.065,t=.602,n=.1242857142857143,r=.06799999999999999;if(a>=.564&&a<=.588&&i>=e&&i<=.935){let t=Math.min(6,Math.floor((i-e)/n)),r=e+(t+.5)*n;en(d[t],i,a,r-.013,.566,.026,.019,.004)&&(p=t===0?[l[0],l[1],l[2]]:[c[0],c[1],c[2]])}if(i>=.061&&i<=.9390000000000001&&a>=.598&&a<=.946){let o=(i-e)/n,s=(a-t)/r,d=Math.abs(o-Math.round(o))<.045,f=Math.abs(s-Math.round(s))<.055;if(d||f)p=Q(p,u,.78);else if(o>=0&&o<7&&s>=0&&s<5){let u=Math.floor(o),d=Math.floor(s),f=d*7+u-3+1;if(f>=1&&f<=31){let o=String(f),s=.025,m=.005,h=o.length*s+(o.length-1)*m,g=e+(u+1)*n-.014,_=t+d*r+.011;en(o,i,a,g-h,_,s,.026,m)&&(p=u===0?[l[0],l[1],l[2]]:[c[0],c[1],c[2]])}}}if(i<.022){let e=Math.sin(i*420)>.2?.82:.94;p=[p[0]*e,p[1]*e,p[2]*e]}if(a>.976){let e=Math.sin(a*520)>.2?.8:.92;p=[p[0]*e,p[1]*e,p[2]*e]}if(i>.74&&a>.79){let e=1.725-.035*((i-.88)/.14)**2,t=i+a*.84,n=1.635+.028*((i-.86)/.15)**2;if(t>e)p=Q([122,110,94],[166,152,134],Qt((t-e)/.12)*.72);else if(t>n){let r=Qt((t-n)/(e-n));p=Q([208,196,176],[244,236,222],Math.sin(r*Math.PI)*.85),r<.12&&(p=Q(p,[118,106,92],(.12-r)/.12*.65))}else if(t>n-.045){let e=Qt(1-(n-t)/.045);p=Q(p,[126,114,98],e*e*.42)}}}let m=(e*t+n)*4;o[m]=Math.max(0,Math.min(255,Math.round(p[0]*f))),o[m+1]=Math.max(0,Math.min(255,Math.round(p[1]*f))),o[m+2]=Math.max(0,Math.min(255,Math.round(p[2]*f))),o[m+3]=255}let f=new E(o,t,r,i,p);return f.name=`room.calendar.sheet.${t}x${r}`,f.colorSpace=n,f.wrapS=f.wrapT=w,f.generateMipmaps=!0,f.minFilter=z,f.magFilter=A,f.needsUpdate=!0,sn.set(t,f),f},ln=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2;let r=cn(e),i=j.find(e=>e.id===`calendar`),a=i?i.at[1]:1.15,o=i?i.at[2]:-.33,s=i?i.size[1]:.42,c=i?i.size[2]:.26,l={uCalMap:{value:r},uCalBounds:{value:new T(o-c*.5,o+c*.5,a-s*.5,a+s*.5)}},u=n.uniforms;Object.assign(u,l);let d=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{d(e,t),Object.assign(e.uniforms,l),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uCalMap;
uniform vec4 uCalBounds; // zMin, zMax, yMin, yMax`).replace(`#include <roughnessmap_fragment>`,`  {
    if (wNormal.x > 0.2) {
      // Viewing left wall from inside room (+x -> -x): +z is left, -z is right; +y is top.
      float cu = clamp((uCalBounds.y - wRoom.z) / (uCalBounds.y - uCalBounds.x), 0.002, 0.998);
      float cv = clamp((uCalBounds.w - wRoom.y) / (uCalBounds.w - uCalBounds.z), 0.002, 0.998);
      // Small metallic nail/tack at top center
      float nailD = length(vec2(cu - 0.5, (cv - 0.03) * 1.6));
      if (nailD < 0.032) {
        diffuseColor.rgb = vec3(0.28, 0.26, 0.24);
      } else {
        diffuseColor.rgb = texture2D(uCalMap, vec2(cu, cv)).rgb;
      }
    } else {
      diffuseColor.rgb = vec3(0.66, 0.62, 0.56);
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = 0.82;`)},n.customProgramCacheKey=()=>`world.room.calendar.baked.v1`,n},un=(e,t)=>{let n=Y(`plain`,e,{space:`room`,baked:t,name:`room.stand-in.baked`});n.side=2;let r=j.find(e=>e.id===`radio`),i=r?r.at[0]:-.902,a=r?r.at[1]:.958,o=r?r.at[2]:-.89,s=r?r.size[0]:.202,c=r?r.size[1]:.144,l=r?r.size[2]:.068,u={uRadioPos:{value:new d(i,a,o)},uRadioSize:{value:new d(s,c,l)},uRadioRot:{value:new K(1,0)}},f=n.uniforms;Object.assign(f,u);let p=n.onBeforeCompile;return n.onBeforeCompile=(e,t)=>{p(e,t),Object.assign(e.uniforms,u),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 uRadioPos;
uniform vec3 uRadioSize;
uniform vec2 uRadioRot; // cos(yaw), sin(yaw)`).replace(`#include <roughnessmap_fragment>`,`  float radioMetalMask = 0.0;
  float radioRough = 0.56;
  {
    vec3 dp = wRoom - uRadioPos;
    // Rotate into radio-local frame (-yaw around Y)
    float lx = dp.x * uRadioRot.x - dp.z * uRadioRot.y;
    float lz = dp.x * uRadioRot.y + dp.z * uRadioRot.x;
    float ly = dp.y;
    float hw = uRadioSize.x * 0.5;
    float hh = uRadioSize.y * 0.5;
    float hd = uRadioSize.z * 0.5;

    bool isAerial = ly > hh + 0.002;
    bool isFront = !isAerial && lz > hd - 0.005;

    if (isAerial) {
      // Brushed silver telescoping aerial (from top-right, leaning up-left, V1)
      diffuseColor.rgb = vec3(0.66, 0.64, 0.60);
      radioMetalMask = 0.72;
      radioRough = 0.26;
    } else if (isFront) {
      // M173 Point 3: Pale warm cream-beige vintage faceplate matching V1 (soft dark-taupe dial strip,
      // faint horizontal grille lines, soft round dial, no pitch-black strip or red needle).
      float nx = lx / hw;
      float ny = ly / hh;
      float brush = 0.96 + 0.04 * sin(ly * 280.0 + lx * 18.0);
      bool inDialBox = nx >= -0.84 && nx <= 0.84 && ny >= 0.34 && ny <= 0.78;
      bool inGrilleBox = nx >= -0.84 && nx <= 0.14 && ny >= -0.76 && ny <= 0.16;
      // M186 Point 2(b): Shift dial disc center right toward V1 (~x 846-848) without clipping right face edge.
      vec2 ringOffset = vec2(lx - hw * 0.67, ly + hh * 0.30);
      float ringR = length(ringOffset);
      float ringOuter = min(hw, hh) * 0.42;

      if (inDialBox) {
        float du = (nx + 0.84) / 1.68;
        float dv = (ny - 0.34) / 0.44;
        bool bezel = du < 0.025 || du > 0.975 || dv < 0.10 || dv > 0.90;
        if (bezel) {
          diffuseColor.rgb = vec3(0.54, 0.42, 0.40) * brush;
          radioMetalMask = 0.18;
          radioRough = 0.44;
        } else {
          // Dim soft dark-taupe tuning strip with faint warm scale markings (no red needle, no pitch-black strip)
          vec3 dialCol = vec3(0.15, 0.13, 0.115);
          float majorTicks = smoothstep(0.76, 0.95, sin(du * 76.0)) * smoothstep(0.26, 0.36, dv) * (1.0 - smoothstep(0.66, 0.76, dv));
          float bandLine = exp(-pow((dv - 0.50) / 0.055, 2.0));
          dialCol = mix(dialCol, vec3(0.50, 0.46, 0.40), clamp(majorTicks * 0.46 + bandLine * 0.28, 0.0, 1.0));
          diffuseColor.rgb = dialCol;
          radioMetalMask = 0.06;
          radioRough = 0.36;
        }
      } else if (inGrilleBox) {
        // M182 Point 3 & M186 Point 2(c): 12 fine horizontal speaker grille lines in V1 warm rose-brown (~122 lum)
        float gv = (ny + 0.76) / 0.92;
        float slatPhase = fract(gv * 12.0);
        float slatBar = smoothstep(0.12, 0.30, slatPhase) * (1.0 - smoothstep(0.70, 0.88, slatPhase));
        vec3 slotCol = vec3(0.54, 0.42, 0.40);
        vec3 barCol = vec3(0.66, 0.52, 0.50) * brush;
        diffuseColor.rgb = mix(slotCol, barCol, slatBar);
        radioMetalMask = 0.08;
        radioRough = mix(0.56, 0.48, slatBar);
      } else if (ringR < ringOuter) {
        // M186 Point 2(b): Round dial disc back to V1 tone (~56 lum) with upper-left & lower-right bevel glints
        if (ringR > ringOuter * 0.78) {
          vec2 rd = ringOffset / (ringR + 1e-4);
          float glintUL = smoothstep(0.35, 0.96, dot(rd, normalize(vec2(-0.55, 0.84))));
          float glintLR = smoothstep(0.45, 0.96, dot(rd, normalize(vec2(0.65, -0.76))));
          float glint = clamp(glintUL + glintLR * 0.85, 0.0, 1.0);
          vec3 rimBase = vec3(0.15, 0.115, 0.135);
          vec3 rimHi = vec3(0.86, 0.72, 0.64);
          diffuseColor.rgb = mix(rimBase, rimHi, glint * 0.88);
          radioMetalMask = mix(0.14, 0.38, glint);
          radioRough = mix(0.50, 0.26, glint);
        } else {
          float radial = ringR / (ringOuter * 0.78);
          float dome = 0.88 + 0.18 * (1.0 - radial * radial);
          diffuseColor.rgb = vec3(0.215, 0.165, 0.195) * dome;
          radioMetalMask = 0.16;
          radioRough = 0.40;
        }
      } else {
        float edgeTrim = smoothstep(0.006, 0.0, min(hw - abs(lx), hh - abs(ly)));
        vec3 faceCol = vec3(0.65, 0.51, 0.49) * brush;
        diffuseColor.rgb = mix(faceCol, vec3(0.38, 0.31, 0.28), edgeTrim * 0.55);
        radioMetalMask = 0.12;
        radioRough = 0.50;
      }
    } else {
      float woodGrain = 0.92 + 0.08 * sin(lz * 180.0 + ly * 45.0);
      diffuseColor.rgb = vec3(0.32, 0.27, 0.22) * woodGrain;
      radioMetalMask = 0.06;
      radioRough = 0.60;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = radioRough;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
  metalnessFactor = radioMetalMask;`).replace(`#include <lights_fragment_end>
#endif`,`#include <lights_fragment_end>
#endif
  // Gentle matte sheen under lamp (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && radioMetalMask > 0.10 && lampLevel > 0.001) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float spec = pow(ndh, 20.0) * 0.16 + pow(ndh, 6.0) * 0.05;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.76, 0.74, 0.72) * radioMetalMask * spec;
  }`)},n.customProgramCacheKey=()=>`world.room.radio.baked.v7`,n},dn=()=>{for(let e of nn.values())e.dispose();nn.clear();for(let e of sn.values())e.dispose();sn.clear()},fn=e=>e===`rough`?`rough`:`film`,pn=e=>`models/room/room.${e}.glb`,mn={"room.walls":`room.walls`,"room.floor":`room.floor`,"room.door":`room.door`,"room.kegs":`room.kegs`,"room.crates":`room.crates`,"room.shelf":`room.shelf`,"room.lamp":`room.lamp`,"room.lamp.bulb":`room.lamp`,"room.lamp-chain":`room.lamp-chain`,"room.fan":`room.fan`,"room.fan.rotor":`room.fan`,"room.beads.strand":`room.beads`,"room.neon-sign":`room.neon-sign`,"room.neon-sign.tube":`room.neon-sign`,"room.dartboard":`room.dartboard`,"room.radio":`room.radio`,"room.phone":`room.phone`,"room.calendar":`room.calendar`},hn=Object.keys(mn),gn=e=>`models/room/room.${e}.light.png`,_n=e=>`models/room/room.${e}.light.json`,vn=[`room.walls`,`room.floor`,`room.door`,`room.kegs`,`room.crates`,`room.shelf`,`room.neon-sign`,`room.dartboard`,`room.radio`,`room.phone`,`room.calendar`],yn=async(e,t)=>{try{let n=await fetch(`${e}${_n(t)}`);if(!n.ok)throw Error(`${_n(t)}: ${n.status}`);let r=await n.json(),i=await new S().loadAsync(`${e}${gn(t)}`);return i.colorSpace=``,i.flipY=!1,i.generateMipmaps=!1,i.minFilter=A,i.magFilter=A,i.needsUpdate=!0,{record:r,map:i}}catch(e){return console.warn(`room: the light map could not be read; the plain stand-in light is drawn instead.`,e),null}};ee();var bn={"room.walls":`plaster`,"room.floor":`floor`,"room.door":`wood`,"room.kegs":`steel`,"room.crates":`wood`,"room.shelf":`wood`},xn=async(e,t)=>{let n=new r,i=typeof e==`string`?await n.loadAsync(e):await n.parseAsync(e,``),a=new Map,o={},s=0;i.scene.updateMatrixWorld(!0),i.scene.traverse(e=>{let t=e;if(!t.isMesh)return;let n=t.userData.name??t.name;a.set(n,t);let r=t.geometry,i=(r.index?r.index.count:r.getAttribute(`position`).count)/3;o[n]=i,s+=i});for(let e of hn)if(!a.has(e))throw Error(`room: ${pn(t)} holds no object named ${e}`);return{set:t,meshes:a,triangles:o,total:s}},Sn={colour:0x9a968c,fill:.2,fillFromAbove:.35,lamp:2.6,lampFall:1,lampSpill:.05,bounce:1.1,bounceFall:.35,neon:.5,neonFall:1.4},Cn=`
varying vec3 vAt;
varying vec3 vNormal;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  vAt = mvPosition.xyz;
  vNormal = transformedNormal;
}`,wn=`
uniform vec3 colour;
uniform vec3 lampAt;
uniform vec3 lampDown;
uniform float lampCos;
uniform float lampLevel;
uniform vec3 neonAt;
uniform vec3 neonColour;
uniform float neonLevel;
uniform vec4 light; // fill, fill from above, lamp, lamp spill
uniform vec3 fall; // lamp, neon, bounce
uniform vec3 bounceAt;
uniform float bounce;
uniform float flagged;
varying vec3 vAt;
varying vec3 vNormal;
float lambert(vec3 n, vec3 to) { return max(dot(n, normalize(to)), 0.0); }
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  vec3 toLamp = (viewMatrix * vec4(lampAt, 1.0)).xyz - vAt;
  vec3 down = normalize((viewMatrix * vec4(lampDown, 0.0)).xyz);
  float inCone = smoothstep(lampCos - 0.12, lampCos + 0.06, dot(-normalize(toLamp), down));
  float fromLamp = lampLevel * light.z * mix(light.w, 1.0, inCone) * lambert(n, toLamp) / (1.0 + fall.x * dot(toLamp, toLamp));
  vec3 toNeon = (viewMatrix * vec4(neonAt, 1.0)).xyz - vAt;
  float fromNeon = neonLevel * lambert(n, toNeon) / (1.0 + fall.y * dot(toNeon, toNeon));
  vec3 toBounce = (viewMatrix * vec4(bounceAt, 1.0)).xyz - vAt;
  float wrapped = 0.5 + 0.5 * dot(n, normalize(toBounce));
  float fromBounce = lampLevel * bounce * wrapped * wrapped / (1.0 + fall.z * dot(toBounce, toBounce));
  float fill = light.x * (1.0 + light.y * dot(n, up));
  vec3 lit = colour * (fill + fromLamp + fromBounce) + colour * neonColour * fromNeon;
  gl_FragColor = vec4(mix(lit, colour, flagged), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Tn=(e,t,n)=>e+(t-e)*n,En=(e,t)=>Number.isFinite(e)?e:t,Dn=(e,t,n,r=t)=>Number.isNaN(e)?r:Math.min(n,Math.max(t,e)),On=e=>Number.isFinite(e)?Dn(e,-1e12,1e12,0):0,kn=(n,r,i,a=null)=>{let o=r.clock.tickHz,c=new s(Sn.colour),l=new s(t),u={colour:{value:c.clone()},lampAt:{value:new d},lampDown:{value:new d(0,-1,0)},lampCos:{value:Math.cos(Math.atan2(U.shadeAcross/2,U.bulbAboveRim))},lampLevel:{value:1},neonAt:{value:new d(J.at[0],J.at[1],J.at[2])},neonColour:{value:new s(J.colour)},neonLevel:{value:1},light:{value:new T(Sn.fill,Sn.fillFromAbove,Sn.lamp,Sn.lampSpill)},fall:{value:new d(Sn.lampFall,Sn.neonFall,Sn.bounceFall)},bounceAt:{value:new d(U.pivot[0],e.seat.tableHeightM,U.pivot[2])},bounce:{value:Sn.bounce},flagged:{value:0}},f=new h({name:`room.stand-in.plain`,uniforms:u,vertexShader:Cn,fragmentShader:wn,side:2}),p=_e(a?.map??null,a?[a.record.groups.lamp.top,a.record.groups.neon.top,a.record.groups.fill.top]:[1,1,1]),m=new Map,_=e=>{if(e===`room.dartboard`){let e=m.get(`dartboard`);return e||(e=lt(n.tier,p),m.set(`dartboard`,e)),e}if(e===`room.walls`||e===`room.floor`||e===`room.crates`||e===`room.door`||e===`room.kegs`||e===`room.phone`||e===`room.shelf`||e===`room.calendar`||e===`room.neon-sign`||e===`room.radio`){let t=m.get(e);return t||(t=e===`room.walls`?Ot(n.tier,p):e===`room.floor`?kt(n.tier,p):e===`room.crates`?At(n.tier,p):e===`room.door`?Nt(n.tier,p):e===`room.kegs`?Pt(n.tier,p):e===`room.phone`?Rt(n.tier,p):e===`room.shelf`?on(n.tier,p):e===`room.calendar`?ln(n.tier,p):e===`room.neon-sign`?qt(n.tier,p):un(n.tier,p),m.set(e,t)),t}let t=bn[e]??`plain`,r=m.get(t);return r||(r=Y(t,n.tier,{space:`room`,baked:p,name:`room.stand-in.baked`}),r.side=2,m.set(t,r)),r};p.uTube.value.set(J.at[0],J.at[1],J.at[2]);let v=a!==null,y=Oe(n.scene,[J.at[0],J.at[1],J.at[2]]);V(y);let x=F(),S=x.things.length>0?je(n.root,n.tier,x.things):null;S&&ve(S);let C=(e=>({material:new ae({color:e}),base:new s(e)}))(new s(te.lightGroups.lamp.bulb).getHex()),w=Kt(new s(te.lightGroups.neon.tube).getHex()),E=(e,t=n.root)=>{let r=new fe;return r.name=e,t.add(r),r},D={};for(let e of new Set([...Object.values(mn),`room.smoke-in-the-room`,`room.light-bake`]))D[e]=E(e);let A=(e,t)=>{let r=i.meshes.get(e),a=v&&vn.includes(e)&&r.geometry.getAttribute(`uv`)!==void 0,o=e===`room.crates`?jt(r.geometry):e===`room.shelf`?an(r.geometry):e===`room.phone`?Lt(n.tier,r.geometry):e===`room.neon-sign.tube`?Gt(n.tier):r.geometry,s=new I(o,t??(a?_(e):f));return s.receiveShadow=a,s.name=e,r.getWorldPosition(s.position),s},M=new Map;for(let e of[`room.walls`,`room.floor`,`room.door`,`room.kegs`,`room.crates`,`room.shelf`,`room.neon-sign`,`room.dartboard`,`room.radio`,`room.phone`,`room.calendar`]){let t=A(e),n=M.get(t.material)??[];n.push(t),M.set(t.material,n)}for(let e of M.values()){let t=e.length>1&&e.every(t=>t.position.lengthSq()===0&&t.receiveShadow===e[0].receiveShadow),n=t?e.map(e=>{if(!e.geometry.getAttribute(`aPhoneCradle`))return e.geometry;let t=e.geometry.clone();return t.deleteAttribute(`aPhoneCradle`),t}):[],r=t?R(n,!1):null;for(let t=0;t<n.length;t++)n[t]!==e[t].geometry&&n[t].dispose();if(!r){for(let t of e)D[mn[t.name]].add(t);continue}for(let t of e)t.geometry!==i.meshes.get(t.name)?.geometry&&t.geometry.dispose();let a=new I(r,e[0].material);a.receiveShadow=e[0].receiveShadow,a.name=e.map(e=>e.name).join(`+`),D[mn[e[0].name]].add(a)}D[`room.neon-sign`].add(A(`room.neon-sign.tube`,w.material));let ee=_t(n.tier),N=ee.uniforms,ie=new I(ft(n.tier),ee);ie.name=`room.fan`,ie.position.set(O.hub[0],O.hub[1],O.hub[2]),D[`room.fan`].add(ie);let oe=vt(n.tier),se=oe.uniforms,ce=new I(ht(n.tier),oe);ce.name=`room.fan.rotor`,ce.position.set(O.hub[0],O.hub[1],O.hub[2]),D[`room.fan`].add(ce);let z=n.tier===`rough`?null:yt(n.tier),B=z?z.uniforms:null,le=z?new I(gt(n.tier),z):null;le&&(le.name=`room.fan.tassel`,le.position.set(O.hub[0],O.hub[1],O.hub[2]),D[`room.fan`].add(le));let ue=typeof location<`u`?new URLSearchParams(location.search):null,de=ue?.get(`fanAngle`),W=de!=null&&de!==``?Number(de):NaN,G=ue?.get(`lampSwing`),me=ue?.get(`lampSwingZ`),K=G!=null&&G!==``?Number(G):NaN,he=me!=null&&me!==``?Number(me):NaN,q=E(`room.lamp.swinging`,D[`room.lamp`]);q.position.set(U.pivot[0],U.pivot[1],U.pivot[2]),q.rotation.order=`XYZ`;let X=typeof location<`u`?Number(new URLSearchParams(location.search).get(`lampRimY`)):NaN,ye=Number.isFinite(X)&&X>=1.3&&X<=1.7?X:U.drawn.rimY,be=wt(n.tier,i.meshes.get(`room.lamp`).geometry,ye),Se=Et(n.tier,ye),Ce=Se.uniforms,we=Dt(ye),Te=A(`room.lamp`,Se);Te.geometry=be.outer;let Ee=A(`room.lamp`,we.material);Ee.name=`room.lamp.inside`,Ee.geometry=be.inside;let De=A(`room.lamp.bulb`,C.material);De.geometry=be.bulb;for(let e of[Te,Ee,De])e.position.set(0,0,0),q.add(e);let ke=Xt(n.tier,ye),Ae=ke.uniforms,Me=Math.hypot(U.pull.x,U.pull.z),Z=new d(U.pull.x,Ct(Me+.005,ye)-U.pivot[1],U.pull.z),Ne=new d,Pe=A(`room.lamp-chain`,ke);Pe.geometry=Yt(n.tier,ye),D[`room.lamp-chain`].add(Pe);let Fe=j.find(e=>e.id===`phone`),Ie=i.meshes.get(`room.phone`)?.geometry,Le=Ie?Ft(Ie):[.5,.5],Re=n.tier===`rough`?null:Bt(n.tier,p),ze=Re?Re.uniforms:null,Ve=Re?new I(zt(n.tier,Le),Re):null;Ve&&(Ve.name=`room.phone.cradle`,Fe&&Ve.position.set(Fe.at[0],Fe.at[1],Fe.at[2]),D[`room.phone`].add(Ve));let He=Ut(n.tier),Ue=Wt(n.tier),We=Ue.uniforms,Ge=new H(He,Ue,ge.strands);Ge.name=`room.beads.strands`,Ge.frustumCulled=!1,D[`room.beads`].add(Ge);let Ke=j.find(e=>e.id===`beads`),qe=Ht(n.tier),Je=qe.uniforms,Ye=new I(Vt(n.tier),qe);Ye.name=`room.beads.rail`,Ye.position.set(L.x,L.height,Ke.at[2]),D[`room.beads`].add(Ye);let Xe=Array.from({length:ge.strands},(e,t)=>({x:L.x-L.width/2+(t+.5)/ge.strands*L.width+(g(0,0x62656167,t)-.5)*.008,share:.7+.6*g(0,0x62656164,t),skew:(g(0,0x62656165,t)-.5)*.5,long:.95+.05*g(0,0x62656166,t),turn:g(0,0x62656168,t)*Math.PI*2})),Ze=new xe;Ze.rotation.order=`XZY`;let Qe=Be(D[`room.smoke-in-the-room`],n.tier,[U.pivot[0],0,U.pivot[2]],[J.at[0],J.at[1],J.at[2]],b());n.standIn(`room.walls`,D[`room.walls`]),n.standIn(`room.floor`,D[`room.floor`]),n.standIn(`room.door`,D[`room.door`]),n.standIn(`room.beads`,D[`room.beads`]),n.standIn(`room.neon-sign`,D[`room.neon-sign`]),n.standIn(`room.fan`,D[`room.fan`]),n.standIn(`room.lamp`,D[`room.lamp`]),n.standIn(`room.lamp-chain`,D[`room.lamp-chain`]),n.standIn(`room.shelf`,D[`room.shelf`]),n.standIn(`room.crates`,D[`room.crates`]),n.standIn(`room.kegs`,D[`room.kegs`]),n.standIn(`room.radio`,D[`room.radio`]),n.standIn(`room.phone`,D[`room.phone`]),n.standIn(`room.calendar`,D[`room.calendar`]),n.standIn(`room.dartboard`,D[`room.dartboard`]),n.standIn(`room.smoke-in-the-room`,D[`room.smoke-in-the-room`]),P(`room.light-bake`);for(let e of Object.values(D))e.traverse(e=>{let t=e;t.isMesh&&t.geometry&&(t.geometry.boundingBox||t.geometry.computeBoundingBox(),t.geometry.boundingSphere||t.geometry.computeBoundingSphere())});let $e=(e,t)=>{let r=e.room,i=t.next?.room??null,a=Dn(t.shutter,0,1,0),s=On(t.tick),d=Number.isFinite(t.seed)?t.seed:0,f=a===t.shutter&&s===t.tick&&d===t.seed?t:{...t,shutter:a,tick:s,seed:d},m=i?a:0,h=(e,t,n=0)=>{let r=En(e,n);return t===void 0?r:Tn(r,En(t,r),m)},g=(e,t,n,r,i=n)=>{let a=Dn(e,n,r,i);return t===void 0?a:Dn(Tn(a,Dn(t,n,r,a),m),n,r,i)},_=En(r.fan.angle,0),v=En(r.fan.speed,0);ce.rotation.y=Number.isFinite(W)?ne.degToRad(W):_+(r.fan.on?v*m/o:0),se.uFanBlurArc.value=n.tier===`film`&&i!==null&&r.fan.on&&v>0&&!Number.isFinite(W)?Math.min(.25,v/o):0;let T=Number.isFinite(K)?K:h(r.lamp.swing,i?.lamp.swing,0),E=Number.isFinite(he)?he:h(r.lamp.swingZ,i?.lamp.swingZ,0);if(Number.isFinite(K)||Number.isFinite(he)){let e=Math.hypot(T,E);e>re.lamp.maxSwing&&(T=T/e*re.lamp.maxSwing,E=E/e*re.lamp.maxSwing)}let O=h(r.lamp.chainPull,i?.lamp.chainPull,0);q.rotation.set(-E,0,T),q.updateMatrix();let A=pe({lamp:{...r.lamp,swing:T,swingZ:E,chainPull:O}});Pe.position.set(A.handle[0],A.handle[1],A.handle[2]),Ne.copy(Z).applyMatrix4(q.matrix),Ae.uCordTarget.value.set(Ne.x-A.handle[0],Ne.y-A.handle[1],Ne.z-A.handle[2]);let j=h(r.beads.swing,i?.beads.swing,0);if(Xe.forEach((e,t)=>{Ze.position.set(e.x,L.height,Ke.at[2]),Ze.rotation.set(j*e.share,e.turn,j*e.skew),Ze.scale.set(1,e.long,1),Ze.updateMatrix(),Ge.setMatrixAt(t,Ze.matrix)}),Ge.instanceMatrix.needsUpdate=!0,S?.alone)for(let e of n.root.children)e!==S.group&&!(e.name in D)&&(e.visible=!1);S?.alone&&(D[`room.smoke-in-the-room`].visible=!1);let M=x.lamp==null?g(r.lamp.level,i?.lamp.level,0,1,0):Dn(x.lamp,0,1,0),P=x.neon==null?g(r.neon.level,i?.neon.level,0,1,0):Dn(x.neon,0,1,0),F=f.diagnostic===`standins`;u.lampAt.value.set(A.bulb[0],A.bulb[1],A.bulb[2]),u.lampDown.value.set(A.bulb[0]-A.pivot[0],A.bulb[1]-A.pivot[1],A.bulb[2]-A.pivot[2]),u.lampDown.value.lengthSq()>0?u.lampDown.value.normalize():u.lampDown.value.set(0,-1,0),u.lampLevel.value=M,u.neonLevel.value=P,u.flagged.value=+!!F,u.colour.value.copy(F?l:c),p.lampLevel.value=M,p.neonLevel.value=P,p.flagged.value=+!!F,k(Se,F),k(ee,F),k(oe,F),z&&k(z,F),k(ke,F),Re&&k(Re,F),k(qe,F),k(Ue,F),Ce.uLampLevel.value=M,N.uFanLampLevel.value=M,se.uFanLampLevel.value=M,B&&(B.uFanLampLevel.value=M),ze&&(ze.uCradleLampLevel.value=M),Je.uRailLampLevel.value=M,We.lampLevel.value=M,We.uNeonLevel.value=P,p.uBulb.value.set(A.bulb[0],A.bulb[1],A.bulb[2]),y.set({lamp:M,neon:P,bulb:A.bulb,pivot:A.pivot},f),C.material.color.copy(F?l:C.base).multiplyScalar(F?1:Tn(te.lightGroups.lamp.bulbWhenOff,45,M)),we.uniforms.uLampLevel.value=M,we.uniforms.flagged.value=+!!F,w.material.color.copy(F?l:w.base).multiplyScalar(F?1:Tn(te.lightGroups.neon.tubeWhenOff,1,P)),w.uniforms.uNeonLevel.value=P,w.uniforms.uFlagged.value=+!!F,Qe.set({lamp:M,neon:P,bulb:A.bulb,pivot:A.pivot},f,o,b())},et=!1;return{draw:$e,dispose:()=>{if(et)return;et=!0;let e=new Set([be.outer,be.inside,be.bulb,ie.geometry,ce.geometry,...le?[le.geometry]:[],Pe.geometry,...Ve?[Ve.geometry]:[],Ye.geometry,He]),t=new Set([f,C.material,w.material,ee,oe,...z?[z]:[],Se,we.material,ke,...Re?[Re]:[],qe,Ue,...m.values()]),n=n=>{n.traverse(n=>{let r=n;if(r.geometry&&e.add(r.geometry),r.material)for(let e of Array.isArray(r.material)?r.material:[r.material])t.add(e)})};for(let e of Object.values(D))n(e),e.removeFromParent();S&&(n(S.group),S.group.removeFromParent());for(let n of i.meshes.values())if(n.geometry&&e.add(n.geometry),n.material)for(let e of Array.isArray(n.material)?n.material:[n.material])t.add(e);Ge.dispose();for(let t of e)t.dispose();for(let e of t)e.dispose();a?.map.dispose(),dn(),y.group.traverse(e=>{let t=e;t.isLight&&(t.shadow?.map?.dispose(),t.dispose())}),y.wide.dispose(),y.group.removeFromParent()},parts:D}};export{kn as buildRoomShapes,yn as loadLight,xn as loadShapes,pn as shapeFile,fn as shapeSetOf};