import {writeFile} from 'node:fs/promises';
const tabs=await (await fetch('http://127.0.0.1:9237/json')).json(),ws=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pending=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);};
function c(method,params={}){return new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}));});}
const wait=ms=>new Promise(r=>setTimeout(r,ms));async function evaluate(expression){const r=await c('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
await c('Runtime.enable');await c('Page.enable');const originalMessage=ws.onmessage;ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Page.javascriptDialogOpening')c('Page.handleJavaScriptDialog',{accept:true});originalMessage(e);};await c('Page.navigate',{url:'http://127.0.0.1:4188/'});await wait(800);await evaluate('window.confirm=()=>true');const results=[];
for(const [size,width,height] of [['pc',1440,1000],['ipad',1024,768],['portrait',768,1024]]){await c('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});for(const game of ['sudoku','same','number','three','mines','loop','bridge','rectangle','tents']){await evaluate(`document.querySelector('#home').click();document.querySelector('[data-start="${game}"]').click()`);await wait(60);const geometry=await evaluate(`({horizontal:document.documentElement.scrollWidth>innerWidth,vertical:document.documentElement.scrollHeight>innerHeight,board:document.querySelector('.board').getBoundingClientRect().toJSON()})`);if(geometry.horizontal)throw Error('horizontal overflow '+game+size);if(size!=='portrait'&&geometry.vertical)throw Error('vertical overflow '+game+size);const shot=await c('Page.captureScreenshot',{format:'png'});await writeFile(`output/${game}-${size}.png`,Buffer.from(shot.data,'base64'));results.push({game,size,...geometry});}}
// A deterministic SAME GAME move: erase a column, fall a tile, then shift columns.
await evaluate(`(()=>{const s=JSON.parse(localStorage.getItem('pgt-v1'));s.game='same';s.board=Array.from({length:10},()=>Array(15).fill(0));s.board[9][0]=1;s.board[8][0]=1;s.board[8][1]=2;s.board[9][2]=3;s.board[9][3]=3;s.score=0;s.moves=0;s.ended=null;localStorage.setItem('pgt-v1',JSON.stringify(s));document.querySelector('#home').click();localStorage.setItem('pgt-v1',JSON.stringify(s));document.querySelector('#resume').click();document.querySelector('[data-x="0"][data-y="9"]').click();document.querySelector('[data-x="0"][data-y="9"]').click();document.querySelector('#pause').click();})()`);await wait(1500);let state=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(state.moves!==1||state.board[9][0]!==2||state.board[9][1]!==3)throw Error('animation double input/collapse');
await c('Page.reload');await wait(400);await evaluate(`document.querySelector('#resume').click()`);const resumed=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(JSON.stringify(state.board)!==JSON.stringify(resumed.board)||state.rng!==resumed.rng)throw Error('restore');
await evaluate(`document.querySelector('[data-x="1"][data-y="9"]').click()`);await wait(1500);const end=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(!end.ended)throw Error('end missing');await wait(1100);const frozen=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(end.elapsed!==frozen.elapsed||JSON.stringify(end.board)!==JSON.stringify(frozen.board))throw Error('end not frozen');
// Logic controls, actual mouse/touch inputs, persistence and terminal freeze.
for(const game of ['mines','loop','bridge']){
 await evaluate(`document.querySelector('#home').click();document.querySelector('[data-start="${game}"]').click()`);
 if(game==='mines'){
  await evaluate(`document.querySelector('#logic-mode').click();document.querySelector('[data-mine="0"]').click()`);
  if(!(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).flags[0]`)))throw Error('flag');
  await evaluate(`document.querySelector('[data-mine="0"]').click();document.querySelector('#logic-mode').click();document.querySelector('[data-mine="0"]').click()`);
  if(!(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).numbers?.length===144`)))throw Error('mine generation');
 }else if(game==='loop'){
  const point=await evaluate(`(()=>{const r=document.querySelector('[data-edge="0"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await c('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await c('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
  if(!(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).moves===1`)))throw Error('loop mouse');
  await evaluate(`document.querySelector('#logic-undo').click();document.querySelector('#logic-mode').click()`);
  const pt=await evaluate(`(()=>{const r=document.querySelector('[data-edge="1"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(100);
  if(!(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).values[1]===-1`)))throw Error('loop touch');
 }else{
  await evaluate(`document.querySelector('[data-island="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('[data-island="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));`);
  if(!(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).moves===1`)))throw Error('bridge selection');
 }
 const before=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);await c('Page.reload');await wait(300);await evaluate(`window.confirm=()=>true;document.querySelector('#resume').click()`);const resumed=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(before.rng!==resumed.rng||JSON.stringify(before.values)!==JSON.stringify(resumed.values)||JSON.stringify(before.open)!==JSON.stringify(resumed.open))throw Error('logic restore');
 await evaluate(`document.querySelector('#giveup').click()`);const ended=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);await wait(1500);const frozen=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(!ended.ended||ended.elapsed!==frozen.elapsed)throw Error('logic end time');await evaluate(`document.querySelector('#solution').click();document.querySelector('#solution').click()`);
}
// Large numbers must remain inside their cells.
await evaluate(`document.querySelector('#home').click();document.querySelector('[data-start="number"]').click();document.querySelector('#home').click();const data=JSON.parse(localStorage.getItem('pgt-v1'));data.board[0]=[1024,16384,131072,1048576];localStorage.setItem('pgt-v1',JSON.stringify(data));document.querySelector('#resume').click()`);
if(await evaluate(`[...document.querySelectorAll('.number-cell')].some(el=>el.scrollWidth>el.clientWidth)`))throw Error('digit overflow '+JSON.stringify(await evaluate(`[...document.querySelectorAll('.number-cell')].map(el=>({n:el.textContent,w:el.clientWidth,sw:el.scrollWidth,font:getComputedStyle(el).fontSize}))`)));
// Held game remains resumable from an old save, without being in the normal list.
await evaluate(`document.querySelector('#home').click()`);
if(await evaluate(`document.querySelectorAll('[data-start]').length!==9||!!document.querySelector('[data-start="grid"]')`))throw Error('active catalog');
await evaluate(`(()=>{const d=JSON.parse(localStorage.getItem('pgt-v1'));d.game='grid';d.board=Array.from({length:10},()=>Array(10).fill(0));d.hand=[[[0,0]],[[0,0]],[[0,0]]];d.next=[[[0,0]],[[0,0]]];d.ended=null;localStorage.setItem('pgt-v1',JSON.stringify(d));document.querySelector('#resume').click();})()`);
if(!await evaluate(`document.querySelector('.game-title').textContent==='BLOCK GRID'`))throw Error('held resume');
async function pos(i){return evaluate(`(()=>{const r=document.querySelector('[data-index="${i}"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);}
async function tap(i,touch=false){const p=await pos(i);if(touch){await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await c('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await c('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});}await wait(50);}
for(const game of ['rectangle','tents']){
 await evaluate(`document.querySelector('#home').click();document.querySelector('[data-start="${game}"]').click()`);
 if(game==='rectangle'){
  await tap(0);await tap(9,true);if(!await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).rects.length===1`))throw Error('rectangle taps');
  await evaluate(`document.querySelector('#new-undo').click()`);
  const a=await pos(0),b=await pos(9);await c('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...a});await c('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,...b});
  if(!await evaluate(`document.querySelector('.status').textContent.includes('面積 4')`))throw Error('area preview');
  await c('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...b});
 }else{
  await evaluate(`document.querySelector('#new-mode').click()`);
  const indices=await evaluate(`(()=>{const d=JSON.parse(localStorage.getItem('pgt-v1'));return import('./src/puzzle-bank.js').then(m=>{const p=m.tentsProblems.find(p=>p.id===d.problemId);return Array.from({length:p.n*p.n},(_,i)=>i).filter(i=>!p.trees.includes(i)).slice(0,3);});})()`);
  const pts=await Promise.all(indices.map(pos));await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pts[0]]});for(const p of [pts[1],pts[0],pts[2]])await c('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(100);
  if(!await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).moves===1&&${JSON.stringify(indices)}.every(i=>JSON.parse(localStorage.getItem('pgt-v1')).marks[i]===-1)`))throw Error('grass drag');
 }
 const before=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);await c('Page.reload');await wait(300);await evaluate(`document.querySelector('#resume').click()`);const restored=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(JSON.stringify(before.rects)!==JSON.stringify(restored.rects)||JSON.stringify(before.marks)!==JSON.stringify(restored.marks)||before.problemId!==restored.problemId)throw Error('new resume');
 await evaluate(`document.querySelector('#rules').click()`);if(!await evaluate(`document.querySelector('.rule-example')!==null`))throw Error('diagram');await evaluate(`document.querySelector('#close').click();document.querySelector('#giveup').click()`);
 const end=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);await wait(1500);if(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).elapsed!==${end.elapsed}`))throw Error('new frozen');
 if(await evaluate(`!!document.querySelector('#result')||document.querySelector('#pause').textContent!=='ホームに戻る'`))throw Error('end actions');
 await evaluate(`document.querySelector('#solution').click()`);if(await evaluate(`!!JSON.parse(localStorage.getItem('pgt-v1')).cleared`))throw Error('answer changed result');
 await evaluate(`(()=>{const b=document.querySelector('#again');b.click();b.click();})()`);const retry=await evaluate(`JSON.parse(localStorage.getItem('pgt-v1'))`);if(retry.id===end.id||retry.problemId!==end.problemId||retry.mode!=='practice'||!retry.answerViewed||retry.moves!==0)throw Error('retry guard');
 await evaluate(`document.querySelector('#giveup').click()`);await wait(1400);await evaluate(`document.querySelector('#next').click()`);if(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).problemId===${JSON.stringify(end.problemId)}`))throw Error('next problem');
 // Clear from the last legitimate move and ensure the completed board stays visible.
 await evaluate(`(async()=>{document.querySelector('#home').click();const d=JSON.parse(localStorage.getItem('pgt-v1'));const m=await import('./src/puzzle-bank.js');const p=(d.game==='rectangle'?m.rectangleProblems:m.tentsProblems).find(p=>p.id===d.problemId);d.ended=null;d.cleared=false;if(d.game==='rectangle'){d.rects=p.solution.slice(0,-1);window.finalRect=p.solution.at(-1);}else{d.marks=p.solution.slice();window.finalTent=d.marks.findIndex(v=>v===1);d.marks[window.finalTent]=0;}localStorage.setItem('pgt-v1',JSON.stringify(d));document.querySelector('#resume').click();})()`);
 if(game==='rectangle'){const [a,b]=await evaluate(`(()=>{const d=JSON.parse(localStorage.getItem('pgt-v1')),n=d.board.length,r=window.finalRect;return [r.y*n+r.x,(r.y+r.h-1)*n+r.x+r.w-1]})()`);await tap(a);await tap(b);}else await tap(await evaluate('window.finalTent'));
 if(!await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).cleared===true&&!document.querySelector('#solution')`))throw Error('completion');await wait(1400);
}
// Verify every selectable size renders without horizontal overflow.
for(const [game,sizes]of [['rectangle',[6,8,10]],['tents',[8,10]]])for(const n of sizes){await evaluate(`document.querySelector('#home').click();document.querySelector('#size-${game}').value=${n};document.querySelector('[data-start="${game}"]').click()`);if(await evaluate(`JSON.parse(localStorage.getItem('pgt-v1')).board.length!==${n}||document.documentElement.scrollWidth>innerWidth`))throw Error('size selector');const shot=await c('Page.captureScreenshot',{format:'png'});await writeFile(`output/${game}-${n}-phase3d.png`,Buffer.from(shot.data,'base64'));}
await writeFile('output/browser-final.json',JSON.stringify({results,checks:['27 screenshots','no horizontal overflow','desktop and landscape fit viewport','same-game double input blocked','fall and column shift','resume board and RNG','end board and time frozen','9 active games and held-game resume','rectangle mouse drag and touch corners','tents grass drag no duplicate toggles','new puzzle save/restore','retry practice flag and double-click guard','new clear and no answer button','all size selectors'],errors},null,2));if(errors.length)throw Error(JSON.stringify(errors));await c('Browser.close');console.log('Headless browser tests passed');




