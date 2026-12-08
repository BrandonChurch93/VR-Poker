const noChainText = (js) => {
  let n = 0;
  const out = js
    .replace(/=([\w$]+)\(`room\.lamp-chain\.pull`,([\w$]+\[`room\.lamp-chain`\])\)/g, (m, f, g) => { n += 1; return `=(o=>(o.visible=!1,o))(${f}(\`room.lamp-chain.pull\`,${g}))`; })
    .replace(/([\w$]+)\[`room\.lamp-chain`\]\.add\(([\w$]+)\)/g, (m, g, o) => { n += 1; return `${g}[\`room.lamp-chain\`].add(${o}),${o}.visible=!1`; });
  return { out, n };
};
console.log(noChainText("I.add(R,z,B,V);let H=j(`room.lamp-chain.pull`,M[`room.lamp-chain`]),U=new n(.004,.004,1,6);"));
console.log(noChainText("Pe=A(`room.lamp-chain`,ke);Pe.geometry=Yt(t.tier,q),D[`room.lamp-chain`].add(Pe);let Fe=1"));
