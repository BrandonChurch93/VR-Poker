// Only a documented player-visible line, never game state or caption commands.
export function parse(parts){
  const h=/^Hand ([0123]), (none|ante|deal|before draw|draw|after draw|showdown|pot)$/.exec(parts[0]);
  const p=/^pot \$(\d+)$/.exec(parts[1]),y=/^you \$(\d+)$/.exec(parts[2]);
  if(!h||!p||!y)return null;
  const face=parts[3]??"";
  const cards=/^(?:[2-9JQKA]|10)[cdhs](?: (?:[2-9JQKA]|10)[cdhs]){4}$/.test(face.replace(/^\[([^\]]+)\]/,"$1"));
  const marked=cards&&face.startsWith("[");
  const turn=/^(You|Sal|Vince|Donnie): (ante|turn|draw|show|push pot|end hand|call for cards|deal|finish deal|name pot|open draw|open round|shuffle|start hand)$/.exec(parts[cards?4:3]);
  return {hand:Number(h[1]),stage:h[2],pot:Number(p[1]),you:Number(y[1]),five:cards,marked,actor:turn?.[1]??"",what:turn?.[2]??""};
}
export function action({stage,what}){
  if(stage==="ante"&&what==="ante")return ["a","ante"];
  if(stage==="before draw"&&what==="turn")return ["b","bet"];
  if(stage==="draw"&&what==="draw")return ["d","keep"];
  if(stage==="after draw"&&what==="turn")return ["b","late"];
  if(stage==="showdown"&&what==="show")return ["s","show"];
  return null;
}
