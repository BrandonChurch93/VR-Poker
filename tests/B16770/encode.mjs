// Run from the VR Poker repository. Supply a separate, new external directory.
import {execFileSync as run} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFileSync as save} from 'node:fs';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]),pin='1841d91cc0d1eb01dcb197c038c31f259f23a8c5';
const git=(...args)=>run('git',args,{maxBuffer:5e6});
if(git('status','--porcelain').length||git('rev-parse','HEAD').toString().trim()!==pin)throw Error('not clean on pin');
console.log('clean B16765 inputs',pin);
const sha=b=>createHash('sha256').update(b).digest('hex');
const files=['prior3224.png','prior3236.png','free3224.png','free3236.png','prior.wav','free.wav'];
const track=Buffer.alloc(332800*8);
for(const [i,f] of files.entries()){
  const oid=git('rev-parse',pin+':tests/B16765/'+f).toString().trim();
  const b=git('cat-file','blob',oid);
  console.log(f,oid,b.length,sha(b));
  save(dir+'/'+f,b,{flag:'wx'});
  if(i<4) continue;
  if(b.length!==723256||b.readUInt16LE(20)!==3||b.readUInt16LE(22)!==2||
      b.readUInt32LE(24)!==48000||b.readUInt32LE(52)!==90400*8)throw Error(f);
  b.copy(track,(i===4?48000:188800)*8,56);
}
save(dir+'/reference.f32',track,{flag:'wx'});
console.log('padded f32le',sha(track));
const text=(s,size,y,style='Heavy',color='fff4e3')=>
  "drawtext=fontfile=/usr/share/fonts/truetype/lato/Lato-"+style+".ttf:text='"+s+"':x=990:y="+y+":fontsize="+size+":fontcolor=0x"+color;
const lengths=[44,60,28,76];
const filters=lengths.map((n,i)=>{
  const a=i<2,amber='edb46c';
  const lines=[text(a?'A   /   BUSY':'B   /   FREE',24,60,'Bold',amber),
    text('Vince is',46,210),text(a?'busy':'free',46,262),
    'drawbox=x=990:y=338:w=249:h=2:color=0x5e5044:t=fill',
    text(a?'The dart':'A catch, then',35,374,'Bold'),text(a?'bounces':'the board',35,418,'Bold'),
    text('GAME AUDIO',20,619,'Bold',amber),text('Still comparison',23,650,'Regular')];
  return '['+i+':v]scale=960:720:flags=lanczos:out_color_matrix=bt709,format=yuv420p,setsar=1,pad=1280:720:0:0:color=0x141311,'+
    lines.join(',')+',loop=loop='+(n-1)+':size=1:start=0,trim=end_frame='+n+',setpts=N/(30*TB)[v'+i+']';
});
filters.push('[v0][v1][v2][v3]concat=n=4:v=1:a=0,setpts=N/(30*TB)[vid]');
const args=['-v','warning','-n',...files.slice(0,4).flatMap(f=>['-framerate','30','-i',f]),
  '-f','f32le','-ar','48000','-ac','2','-i','reference.f32','-filter_complex',filters.join(';'),
  '-map','[vid]','-map','4:a','-c:v','libx264','-profile:v','high','-level:v','3.1','-crf','15',
  '-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-r','30','-g','60','-c:a','aac','-b:a','320k','-ar','48000','-ac','2','-movflags','+faststart',
  '-metadata','title=Vince and the dart - stills and game audio','Vince-dart-AB.mp4'];
console.log('ffmpeg',JSON.stringify(args));
run('ffmpeg',args,{cwd:dir,stdio:'inherit'});
