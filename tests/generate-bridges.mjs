import {bridgeEdges,countBridge,bridgeComplete} from '../src/logic.js';
import {writeFileSync} from 'node:fs';
let rng=74531;const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);const out=[];
for(let attempt=0;attempt<10000&&out.length<4;attempt++){const islands=Array.from({length:13},(_,i)=>({x:(i%4)*2,y:Math.floor(i/4)*2,n:0})),edges=bridgeEdges(islands),solution=edges.map(()=>random()<.70?1+(random()<.4?1:0):0);edges.forEach(([a,b],i)=>{islands[a].n+=solution[i];islands[b].n+=solution[i];});const p={id:'bridge-original-'+(out.length+1),n:7,islands,edges,solution};if(bridgeComplete(p,solution)&&countBridge(p).count===1)out.push(p);}
if(out.length!==4)throw Error('insufficient unique puzzles');writeFileSync('src/bridge-data.js','// Independently generated and exhaustively uniqueness-checked.\nexport default '+JSON.stringify(out,null,2)+';\n');console.log(out.map(p=>countBridge(p)));
