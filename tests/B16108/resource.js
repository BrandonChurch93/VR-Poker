// Browser tool client only, not evaluated in the page. Digest CDP's retained text or Base64.
function bodyHash(content,base64Encoded) {
 const bytes=base64Encoded?atob(content):unescape(encodeURIComponent(content));
 const n=bytes.length;
 const b=new Uint8Array(Math.ceil((n+9)/64)*64);
 for(let i=0;i<n;i++)b[i]=bytes.charCodeAt(i);
 b[n]=128;
 const v=new DataView(b.buffer);
 v.setUint32(b.length-4,n*8);
 const k=[],s=[];
 for(let p=2;k.length<64;p++){
   let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0)prime=false;
   if(prime){k.push((Math.cbrt(p)%1*4294967296)|0);if(s.length<8)s.push((Math.sqrt(p)%1*4294967296)|0)}
 }
 const w=new Int32Array(64);
 for(let j=0;j<b.length;j+=64){
  let [a,c,d,e,f,g,h,i]=s;
  for(let t=0;t<64;t++){
   if(t<16)w[t]=v.getInt32(j+t*4);
   else{
    const x=w[t-15],y=w[t-2];
    w[t]=w[t-16]+((x>>>7|x<<25)^(x>>>18|x<<14)^(x>>>3))+w[t-7]+((y>>>17|y<<15)^(y>>>19|y<<13)^(y>>>10));
   }
   const u=i+((f>>>6|f<<26)^(f>>>11|f<<21)^(f>>>25|f<<7))+((f&g)^(~f&h))+k[t]+w[t];
   const r=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+((a&c)^(a&d)^(c&d));
   i=h;h=g;g=f;f=(e+u)|0;e=d;d=c;c=a;a=(u+r)|0;
  }
  [a,c,d,e,f,g,h,i].forEach((x,t)=>s[t]=(s[t]+x)|0);
 }
 return {n,sha:s.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')};
}
