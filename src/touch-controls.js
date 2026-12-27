export const MINE_HOLD_MS=400;
let lastMineTouchAt=-Infinity;
export function mineTouch(cell,{open,flag,enabled=()=>true,canOpen=()=>true}){
 let gesture=null,lastInput=null;const doc=cell.ownerDocument;
 const stop=e=>{if(e.cancelable)e.preventDefault();};
 const cancel=()=>{const g=gesture;gesture=null;if(g){clearTimeout(g.timer);g.ring.remove();}cell.classList.remove('mine-holding');doc.removeEventListener('pointerdown',otherPointer,true);doc.removeEventListener('visibilitychange',cancel);};
 const otherPointer=e=>{if(gesture&&e.pointerId!==gesture.id)cancel();};
 const usable=()=>cell.isConnected&&enabled();
 const isTouchEvent=e=>e.pointerType?e.pointerType!=='mouse':!!e.sourceCapabilities?.firesTouchEvents||(lastInput!=='mouse'&&performance.now()-lastMineTouchAt<2000);
 cell.onpointerdown=e=>{
  if(e.pointerType==='mouse'){lastInput='mouse';return;}
  if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
  lastInput='touch';lastMineTouchAt=performance.now();stop(e);cancel();
  if(e.isPrimary===false||!usable())return;
  const ring=doc.createElement('span');ring.className='mine-press-progress';ring.setAttribute('aria-hidden','true');ring.innerHTML='<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" pathLength="100"/></svg>';
  const g=gesture={id:e.pointerId,x:e.clientX,y:e.clientY,fired:false,ring};
  cell.style.setProperty('--mine-hold-ms',MINE_HOLD_MS+'ms');cell.classList.add('mine-holding');cell.append(ring);cell.setPointerCapture(e.pointerId);
  doc.addEventListener('pointerdown',otherPointer,true);doc.addEventListener('visibilitychange',cancel);
  g.timer=setTimeout(()=>{if(gesture!==g)return;if(!usable()){cancel();return;}const openNow=canOpen();g.fired=true;cancel();if(openNow)open();},MINE_HOLD_MS);
 };
 cell.onpointermove=e=>{if(gesture?.id!==e.pointerId)return;stop(e);if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10)cancel();};
 cell.onpointerup=e=>{if(gesture?.id!==e.pointerId)return;stop(e);const g=gesture,short=!g.fired&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<=10&&usable();cancel();if(cell.hasPointerCapture(e.pointerId))cell.releasePointerCapture(e.pointerId);if(short)flag();};
 cell.onpointercancel=cell.onlostpointercapture=cancel;
 return {isTouchEvent};
}
export function pieceTouch(piece,shape,{select,preview,clear,place,allowed}){let drag=null;function cleanup(){const d=drag;drag=null;d?.ghost?.remove();clear();}piece.onpointerdown=e=>{if(e.pointerType==='mouse'||!allowed())return;if(e.isPrimary===false){cleanup();return;}e.preventDefault();cleanup();select();drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:null,moved:false};piece.setPointerCapture(e.pointerId);};piece.onpointermove=e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();const d=drag;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;d.moved=true;const board=document.querySelector('.board'),first=board.children[0].getBoundingClientRect(),second=board.children[1].getBoundingClientRect(),step=second.left-first.left,w=Math.max(...shape.map(p=>p[0]))+1,h=Math.max(...shape.map(p=>p[1]))+1,left=e.clientX-(w*step-3)/2,top=e.clientY-(h*step-3)-24;if(!d.ghost){d.ghost=document.createElement('div');d.ghost.className='touch-drag-block';shape.forEach(([x,y])=>{const cell=document.createElement('span');cell.style.cssText=`left:${x*step}px;top:${y*step}px;width:${first.width}px;height:${first.height}px`;d.ghost.append(cell);});document.body.append(d.ghost);}const x=Math.round((left-first.left)/step),y=Math.round((top-first.top)/step),inside=x>=0&&y>=0&&x<board.style.getPropertyValue('--cols')&&y<board.style.getPropertyValue('--rows');d.last=inside?{x,y}:null;d.ghost.style.left=(inside?first.left+x*step:left)+'px';d.ghost.style.top=(inside?first.top+y*step:top)+'px';clear();if(inside)preview(x,y);};piece.onpointerup=e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();const last=drag.last,moved=drag.moved;cleanup();if(piece.hasPointerCapture(e.pointerId))piece.releasePointerCapture(e.pointerId);if(moved&&last&&allowed())place(last.x,last.y);};piece.onpointercancel=piece.onlostpointercapture=cleanup;}
