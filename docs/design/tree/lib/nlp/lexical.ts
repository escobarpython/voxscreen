import type { Language } from "@/lib/i18n";
export type LexicalFeatures={tokens:string[];ttr:number;mattr:number;wpm:number;repetitionRate:number;repetitionPositions:number[];fillerPositions:number[];contentFunctionRatio:number;fillers:number};
const functionWords:Record<Language,Set<string>>={pt:new Set("a o as os um uma uns umas de do da dos das em no na nos nas por para com e ou mas que se como ao à é está ser ter foi são eu você ele ela eles elas seu sua isso muito mais não sim te me nos também".split(" ")),en:new Set("a an the and or but if to of in on at for with by from is are was were be been being have has had do does did i you he she it we they my your their this that as so very more not yes".split(" ")),es:new Set("a el la los las un una unos unas de del en por para con y o pero que si como al es está ser tener fue son yo tú usted él ella ellos ellas su sus esto muy más no sí me te se también".split(" "))};
const fillers:Record<Language,Set<string>>={pt:new Set(["éé","éh","hã","ahn","hum","tipo","né"]),en:new Set(["um","uh","uhm","er","like"]),es:new Set(["eh","este","pues","em","mmm"])};
const REPEAT_WINDOW=6;
export function analyzeLexical(text:string,lang:Language,durationSec:number):LexicalFeatures{
 const lower=text.toLocaleLowerCase(), matches=[...lower.matchAll(/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu)], tokens=matches.map(m=>m[0]), n=tokens.length, unique=new Set(tokens).size, w=Math.min(20,n), windows=n>=w?Array.from({length:n-w+1},(_,i)=>new Set(tokens.slice(i,i+w)).size/w):[];
 const fillerPositions:number[]=[], used=new Set<number>();let twoWord=0;
 for(let i=0;i<n;i++){
  if(lang==="en"&&tokens[i]==="you"&&tokens[i+1]==="know"){fillerPositions.push(i,i+1);used.add(i);used.add(i+1);twoWord++;i++;continue;}
  if(lang==="es"&&tokens[i]==="o"&&tokens[i+1]==="sea"){fillerPositions.push(i,i+1);used.add(i);used.add(i+1);twoWord++;i++;continue;}
  if(fillers[lang].has(tokens[i])){
   const before=lower.slice(0,matches[i].index),after=lower.slice((matches[i].index??0)+tokens[i].length);
   const markedByPause=/[.…]\s*$/.test(before)||/^\s*(?:[,.!?…]|$)/.test(after);
   if((lang==="en"&&tokens[i]==="like")||(lang==="es"&&tokens[i]==="este")?markedByPause:true)fillerPositions.push(i);
  }
  if(lang==="pt"&&tokens[i]==="é"&&/^\s*(?:…|\.{2,})/.test(lower.slice((matches[i].index??0)+1)))fillerPositions.push(i);
 }
 // Ellipsis and repeated hesitation spellings are retained as lexical markers.
 if(lang==="pt")tokens.forEach((token,i)=>{if(/^é{2,}$/.test(token)||/^éh+$/.test(token)){if(!fillerPositions.includes(i))fillerPositions.push(i);}});
 const repSet=new Set<number>();for(let i=1;i<n;i++){if(tokens[i]===tokens[i-1]&&!functionWords[lang].has(tokens[i]))repSet.add(i);else if(i>=2&&tokens[i]===tokens[i-2]&&!functionWords[lang].has(tokens[i]))repSet.add(i);}for(const size of [2,3]){const seen=new Map<string,number>();for(let i=0;i+size<=n;i++){const gram=tokens.slice(i,i+size),key=gram.join(" ");if(gram.some(token=>!functionWords[lang].has(token))){const at=seen.get(key);if(at!==undefined&&i-at<=REPEAT_WINDOW)for(let j=i;j<i+size;j++)repSet.add(j);seen.set(key,i);}}}const reps=[...repSet].sort((a,b)=>a-b);
 const content=tokens.filter((x,i)=>!functionWords[lang].has(x)&&!fillers[lang].has(x)&&!used.has(i)).length, fun=n-content;
 return {tokens,ttr:n?unique/n:0,mattr:windows.length?windows.reduce((a,b)=>a+b,0)/windows.length:(n?unique/n:0),wpm:durationSec?n/(durationSec/60):0,repetitionRate:n?reps.length/n:0,repetitionPositions:reps,fillerPositions:[...new Set(fillerPositions)].sort((a,b)=>a-b),contentFunctionRatio:content/Math.max(1,fun),fillers:new Set(fillerPositions).size-twoWord};
}
