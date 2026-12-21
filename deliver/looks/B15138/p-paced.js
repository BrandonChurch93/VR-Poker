(async (mode)=>{
const E=vrPokerEmulator,V=vrPoker;
const seat=V.headset.state().seat;
const {outOfRoom}=await import('/src/core/headset.ts');
const {qNorm,qMul,qAxis}=await import('/src/hands/math.ts');
const {setForGrip,emulatedController}=await import('/tools/emulator/controllers-map.ts');
const offsets={
 left:{p:[-0.003979802131652832,-0.01585787534713745,0.049641883373260476],q:[0.3819696001449764,0.05640149850190611,-0.023362250951463992,0.922156332062144]},
 right:{p:[0.00397983193397522,-0.01585787534713745,0.0496418237686157],q:[0.38196962551886,-0.05640150157329469,0.023362250680609223,0.9221563213709464]}
};
const hand=(side,p,q,down)=>{
 const f=down?.90:.34;
 const a=emulatedController({wrist:{p,q:qNorm(q)},pinch:down?1:0,curl:[.3,.28,f,f,f]});
 E.setController(side,setForGrip(outOfRoom(seat,a.grip),offsets[side]),a.trigger,a.squeeze)
};
const r=[.04993,.04426,-.00221,.99777],l=[.04993,-.04426,.00221,.99777],grip=[.07452,.10406,-.00782,.99174],pay=[.07444,-.11368,.00854,.99069];
const look=(yaw,pitch,z=.9,y=1.2,x=0)=>E.setHead(outOfRoom(seat,{p:[x,y,z],q:qMul(qAxis([0,1,0],yaw),qAxis([1,0,0],pitch))}));
const n=async()=>{await new Promise(done=>setTimeout(done,70));E.pump(1);const w=V.state(),t=w.things.list.find(a=>a.id==='stack.You.14');console.log('XR138'+JSON.stringify({type:'motion',mode,tick:w.tick,held:w.hands.left.holds,p:t.p,where:t.where,seat:V.headset.state().seat,hands:V.headset.state().hands,pending:w.game.pending}))};
const move=async(x,y,z,close=false,q=grip)=>{hand('left',[x,y,z],q,close);await n()};
const path=async(pts,closed,q=grip)=>{for(const p of pts)await move(...p,closed,q)};
if(mode==='rise'){
 for(let i=1;i<=7;i++){
  const u=i/7;
  look(.36*u,-.47-.17*u,.9,.9+.3*u);
  for(const sign of [-1,1])hand(sign<0?'left':'right',[sign*.14,.525+.3*u,.52+.16*Math.sin(Math.PI*u)],sign<0?l:r,false);
  await n();
 }
}else if(mode==='pick'){
 look(.46,-.62,.845,1.19,-.01);
 await move(-.162,.871,.503,false,l);
 await move(-.23,.90,.47);
 look(.49,-.62,.79,1.17,-.018);
 await path([[-.292,.892,.427],[-.332,.85,.395],[-.34056,.82958,.38027],[-.34056,.82958,.38027]],false);
 await path([[-.34056,.82958,.38027],[-.337,.819,.391],[-.337,.817,.398],[-.337,.817,.398]],true);
}else if(mode==='carry'){
 await path([[-.337,.854,.405],[-.35,.902,.43],[-.375,.945,.47]],true);
 look(.61,-.68,.85);
 await path([[-.399,.959,.52],[-.43,.964,.582]],true);
 look(.67,-.74);
 await path([[-.445,.97,.65],[-.46,.966,.71],[-.47,.955,.785]],true);
}else if(mode==='throw'){
 await path([[-.475,.95,.839],[-.478,.944,.903],[-.48,.938,.976],[-.48,.933,1.053],[-.48,.928,1.134]],true);
 await move(-.48,.924,1.219,false);
}else if(mode==='watch'){
 await path([[-.48,.92,1.245],[-.485,.91,1.249],[-.50,.90,1.19],[-.51,.91,1.11],[-.51,.919,1.014],[-.495,.93,.94],[-.46,.933,.873],[-.421,.924,.805],[-.36,.913,.737],[-.3,.892,.675],[-.231,.88,.615],[-.17,.847,.55]],false);
 await move(-.14,.825,.52,false,l);
 for(let i=0;i<16;i++)await n();
}else if(mode==='floor'){
 for(let i=1;i<=10;i++){look(.67+i*.097,-.74-i*.042);await n()}
}else if(mode==='turn'){
 for(let i=1;i<=24;i++){look(1.64-i*.124,-1.16+i*.047);await n()}
}else if(mode==='back'){
 for(let i=1;i<=15;i++){look(-1.336+i*.113,-.032-i*.04);await n()}
}else if(mode==='pay'){
 await path([[-.337,.849,.40],[-.33,.889,.387]],true);
 look(.38,-.62,.736,1.159,-.013);
 await move(-.285,.895,.335,true,[.075,.06,0,.995]);
 look(.26,-.59,.67,1.141);
 await move(-.225,.899,.274,true,[.075,.02,0,.996]);
 look(.15,-.56,.61,1.121,.01);
 await move(-.164,.884,.218,true,[.075,-.04,0,.996]);
 look(.06,-.53,.562,1.109,.026);
 await move(-.097,.841,.168,true,[.075,-.09,0,.993]);
 look(.0,-.54,.548,1.1,.041);
 await path([[-.068,.807,.147],[-.05349,.78,.13922],[-.05349,.77175,.13922],[-.05349,.77175,.13922]],true,pay);
 await path([[-.05349,.77175,.13922],[-.05349,.796,.139],[-.054,.823,.166],[-.07,.869,.22],[-.09,.897,.28]],false,pay);
 look(0,-.52,.653,1.14);
 await move(-.11,.91,.33,false,l);
 await move(-.12,.901,.395,false,l);
 look(0,-.49,.78,1.17);
 await move(-.138,.878,.462,false,l);
 look(0,-.47);
 await move(-.14,.825,.52,false,l);
 for(let i=0;i<20;i++)await n();
}
const w=V.state(),t=w.things.list.find(o=>o.id==='stack.You.14');
return {mode,tick:w.tick,held:w.hands.left.holds,at:t.p,where:t.where,asleep:t.asleep,spot:t.data.spot,pending:w.game.pending,pot:w.game.view.potStacks,cash:w.game.view.seats.You.dollars}
})(MODE)
