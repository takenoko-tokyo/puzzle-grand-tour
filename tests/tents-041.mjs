import {writeFile,readFile} from 'node:fs/promises';
const stage=process.argv[2]||'after';
const tabs=await(await fetch('http://127.0.0.1:9237/json')).json();const ws=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){pending.get(m.id)?.(m.result);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params);};const c=(method,params={})=>new Promise(r=>{const i=++id;pending.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});async function ev(expression){const r=await c('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
await c('Runtime.enable');await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:1024,height:768,deviceScaleFactor:1,mobile:false});await c('Page.navigate',{url:'http://127.0.0.1:4188/'});await new Promise(r=>setTimeout(r,700));
await ev(`(async()=>{const {createNew}=await import('./src/new-state.js');const {tentsProblems}=await import('./src/puzzle-bank.js');const {renderNew}=await import('./src/new-ui.js');window.p=tentsProblems[0];window.fixture=createNew('tents',66,p.id);window.host={name:'TENTS',format:()=> '0:00',tick(){},finish(){},save(){},home(){},show(){},restart(){}};window.draw=()=>renderNew(fixture,host);draw();})()`);
await writeFile(`output/tents-041-${stage}-initial.png`,Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
await ev(`fixture.marks[p.n*4]=1;draw()`);
const rendered=await ev(`[...document.querySelectorAll('.tents-count')].map(el=>({text:el.textContent,background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color,align:getComputedStyle(el).justifyContent}))`);
await writeFile(`output/tents-041-${stage}-mixed.png`,Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
const served=await(await fetch('http://127.0.0.1:4188/src/new-ui.js')).text(),local=await readFile('src/new-ui.js','utf8');
if(stage==='after'){
 if(!rendered.some(r=>r.background==='rgb(45, 106, 70)')||!rendered.some(r=>r.background==='rgb(143, 53, 64)')||rendered.some(r=>/[✓!]/.test(r.text)))throw Error('rendered counts incorrect');
 const reasons=await ev(`(async()=>{const m=await import('./src/new-puzzles.js');fixture.marks=p.solution.slice();const a=fixture.marks.findIndex(v=>v===1),b=fixture.marks.findIndex((v,i)=>v===0&&!p.trees.includes(i)&&Math.floor(i/p.n)===Math.floor(a/p.n));fixture.marks[a]=0;fixture.marks[b]=1;draw();return document.querySelector('.status').textContent;})()`);if(!reasons.includes('未クリア'))throw Error('missing explanation');
 await ev(`document.querySelector('#settings').click()`);if(!await ev(`document.querySelector('#dialogBody').textContent.includes('0.4.1')`))throw Error('settings version');
 await writeFile('output/tents-041-settings.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
}
await writeFile(`output/tents-041-${stage}.json`,JSON.stringify({rendered,servedMatchesLocal:served===local,errors},null,2));if(served!==local||errors.length)throw Error('source mismatch or JS exception');await c('Browser.close');console.log(stage+' passed');
