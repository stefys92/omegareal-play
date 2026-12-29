import maps from './tv/maps.mjs?v=340';
import {installAppleMobileTextures} from './devlan-ios.mjs?v=254';

export function setup(T){
 document.documentElement.dataset.devlanProfile='tv';
 const style=document.createElement('style');
 style.textContent=`#quest-hint[data-tv-action]::before,#use:not([hidden])::before{content:"●";color:var(--tv-action,#ff4949);font-size:1.25em;margin-right:.45em;vertical-align:middle}
 #quest-hint[data-tv-action],#use:not([hidden]){font-size:clamp(16px,2.2vh,28px)}
 `+'#touchpad,#villa-menu .platforms,#hud{display:none!important} dialog button:focus,.tv-pause button:focus{outline:3px solid #ffd583!important;outline-offset:2px;background:#572420!important}';
 style.textContent+=`
 #villa-menu button.primary:not(:focus):not(:hover){filter:none;transform:none}
 #villa-menu button:enabled:focus{
   outline:none!important;border-color:transparent!important;box-shadow:none!important;
   background:transparent url("${new URL('./assets/menu/button-focus-tv.svg',import.meta.url).href}") center/100% 100% no-repeat!important;
   color:#fff6d8!important;text-shadow:0 2px 3px #210009!important;
   filter:drop-shadow(0 0 4px #ffae4266)!important;transform:scale(1.025)!important
 }`;
 document.head.append(style);
 const base=new URL('./',import.meta.url);
 T.DefaultLoadingManager.setURLModifier(url=>{
  if(!url||/^(data|blob):/.test(url))return url;
  const path=new URL(url,document.baseURI);
  if(path.origin!==base.origin||!path.pathname.startsWith(base.pathname))return url;
  const small=maps[path.pathname.slice(base.pathname.length)];
  return small?new URL(small,base).href:url;
 });
 installAppleMobileTextures(T,{maxSide:256});
}
export function display(renderer){
 const set=renderer.setPixelRatio.bind(renderer);
 renderer.setPixelRatio=r=>set(Math.min(r,854/innerWidth,480/innerHeight));
 const resize=()=>renderer.setPixelRatio(1);
 resize();addEventListener('resize',resize);
 renderer.domElement.addEventListener('webglcontextlost',()=>{
  const msg=document.createElement('div');
  msg.style='position:fixed;inset:0;background:#100e10;color:white;padding:25vh 10vw;font:4vh Georgia;z-index:2147483647';
  msg.textContent='La TV ha interrotto la grafica 3D. Chiudi il gioco e riapri il browser.';
  document.body.append(msg);
 });
}
export const cursor={x:0,y:0,active:false};
let marker,gameCanvas;
export function highlight(ready){
 if(!marker||marker.classList.contains('ready')===!!ready)return;
 marker.classList.toggle('ready',!!ready);
 marker.hidden=false;
 gameCanvas.classList.toggle('tv-action-ready',!!ready);
}
export function remote(look,point,interact,canvas){
 const menu=document.querySelector('#villa-menu');
 const visible=el=>el&&el.getClientRects().length;
 const controls=el=>Array.from(el.querySelectorAll('button:not(:disabled),input:not(:disabled),select')).filter(visible);
 function focus(){
  if(!visible(menu)||menu.contains(document.activeElement))return;
  const list=controls(menu);
  (list.find(b=>b.classList.contains('primary'))||list[0])?.focus();
 }
 if(menu){new MutationObserver(focus).observe(menu,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});focus()}
 let aiming=false,mouseAim=false;
 function followMouse(e){
  if(locked()||blocked()||aiming||e.buttons||e.pointerType==='touch')return;
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height)return;
  mouseAim=true;cursor.active=true;dot.hidden=false;
  moveTo(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
 }
 function centerMouse(){
  if(!mouseAim)return;
  mouseAim=false;cursor.active=false;moveTo(0,0);dot.hidden=false;
 }
 const dot=document.createElement('div'),badge=document.createElement('div');
 gameCanvas=canvas;marker=dot;dot.id='tv-aim';dot.hidden=true;
 dot.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:clamp(8px,1vh,14px);aspect-ratio:1;border:2px solid #211711;border-radius:50%;background:#fffcef;box-shadow:0 0 5px #000;pointer-events:none;z-index:15';
 dot.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="60" height="66" viewBox="0 0 40 44" aria-hidden="true"><path fill="#ff2028" stroke="white" stroke-width="2.4" stroke-linejoin="round" d="M11 24V6a3.5 3.5 0 0 1 7 0v12a3.5 3.5 0 0 1 7 0v2a3.5 3.5 0 0 1 7 0v2q6-2 6 5l-3 10-3 5H15L3 26q-2-6 4-5Z"/></svg>';
 badge.id='tv-control';
 badge.style.cssText='position:fixed;left:2vw;bottom:3vh;pointer-events:none;z-index:15;padding:.45em .7em;border-radius:5px;background:#100e0bea;color:#fff4d8;font:600 clamp(14px,1.8vh,26px) system-ui';
 const css=document.createElement('style');
 css.textContent='canvas.tv-action-ready{cursor:pointer!important}#tv-aim.ready{width:clamp(48px,6.5vh,92px)!important;background:transparent!important;box-shadow:none!important;border:none!important;transform:translate(-36%,-8%)!important;filter:drop-shadow(0 2px 3px black)}#tv-aim svg{display:none}#tv-aim.ready svg{display:block;width:100%;height:auto}body.menu-open :is(#tv-aim,#tv-control),body.v321-film :is(#tv-aim,#tv-control),body.spirit308 :is(#tv-aim,#tv-control),body:has(dialog[open]) :is(#tv-aim,#tv-control),body:has(.tv-pause[style*="display: flex"]) :is(#tv-aim,#tv-control){display:none!important}';
 document.head.append(css);document.body.append(dot,badge);
 function moveTo(x,y){
  cursor.x=Math.max(-.97,Math.min(.97,x));cursor.y=Math.max(-.95,Math.min(.95,y));
  dot.style.left=(50+50*cursor.x)+'%';dot.style.top=(50-50*cursor.y)+'%';
  point(cursor.x,cursor.y);
 }
 function setAim(next){
  mouseAim=false;cursor.active=next;moveTo(0,0);
  aiming=next;dot.hidden=false;
  const en=document.documentElement.lang==='en';
  badge.innerHTML='↑ ↓ '+(next?(en?'Aim':'Mira'):(en?'Walk':'Cammina'))+' · ← → '+(next?(en?'Aim':'Mira'):(en?'Turn':'Ruota'))+' &nbsp; <span style="color:#ff4949">●</span> '+(en?'Use / Click / ✕':'Usa / Clic / ✕')+' &nbsp; <span style="color:#65ee80">●</span> '+(next?(en?'Walk':'Cammina'):(en?'Aim':'Mira'));
 }
 setAim(false);
 const aliases={48:'0',49:'1',96:'0',97:'1',405:'ColorF2Yellow',23:'Enter',404:'ColorF1Green',403:'ColorF0Red',183:'ColorF0Red',13:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',461:'Back',10009:'Back'};
 const send=(code,type='keydown')=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
 // A short D-pad tap may send both events between two rendered frames.
 const held=new Map();
 function release(k){
  const state=held.get(k);
  if(!state)return;
  clearTimeout(state.timer);held.delete(k);
  if(state.walk)send(k,'keyup');
 }
 function halt(){for(const k of held.keys())release(k)}
 addEventListener('blur',halt);addEventListener('pagehide',halt);
 document.addEventListener('visibilitychange',halt);
 const pause=document.querySelector('.tv-pause');
 canvas.tabIndex=-1;
 function restoreFocus(){
  if(!visible(menu)&&!visible(pause)&&!visible(document.querySelector('#inventory-panel'))&&!document.querySelector('dialog[open]'))canvas.focus({preventScroll:true});
 }
 document.addEventListener('close',restoreFocus,true);
 function resetNavigation(){
  halt();
  centerMouse();if(aiming)setAim(false);
  if(visible(pause))controls(pause).find(el=>el.tagName==='BUTTON')?.focus();else restoreFocus();
 }
 if(menu)new MutationObserver(resetNavigation).observe(menu,{attributes:true,attributeFilter:['hidden']});
 if(pause)new MutationObserver(resetNavigation).observe(pause,{attributes:true,attributeFilter:['style']});
 function ring(k,down){
  if(down)centerMouse();
  const state=held.get(k);
  if(!down){
   if(!state)return;
   const wait=state.walk?110-(performance.now()-state.start):0;
   if(wait>0){clearTimeout(state.timer);state.timer=setTimeout(()=>release(k),wait)}
   else release(k);
   return
  }
  if(state){clearTimeout(state.timer);return}
  const walk=!aiming&&(k==='ArrowUp'||k==='ArrowDown');
  const start=performance.now(),press={walk,start};
  release(({ArrowLeft:'ArrowRight',ArrowRight:'ArrowLeft',ArrowUp:'ArrowDown',ArrowDown:'ArrowUp'})[k]);
  held.set(k,press);
  if(walk){send(k);return}
  const dx=Number(k==='ArrowRight')-Number(k==='ArrowLeft'),dy=Number(k==='ArrowUp')-Number(k==='ArrowDown');
  function step(distance){
   if(aiming)moveTo(cursor.x+dx*distance*innerHeight/innerWidth,cursor.y+dy*distance);
   else look(-dx*distance,0);
  }
  step(aiming?.034:.105);
  let prev=start+170;
  function repeat(now){
   if(held.get(k)!==press)return;
   if(now>prev){
    step(Math.min(.075,(now-prev)/1000)*(aiming?1.18:1.75));
    prev=now;
   }
   requestAnimationFrame(repeat);
  }
  requestAnimationFrame(repeat);
 }
 // TV mouse mode is opt-in. Browser chrome is outside the page.
 const mouse=document.createElement('button');
 const english=document.documentElement.lang==='en';
 const title=english?'Mouse · Full screen':'Mouse · Schermo intero';
 mouse.type='button';mouse.textContent=title;
 mouse.style.cssText='position:fixed;left:2vw;bottom:10vh;z-index:16;background:#160f0dea;color:white;border:1px solid #dcb779;border-radius:6px;padding:.45em .75em;font:600 clamp(14px,1.8vh,26px) system-ui';
 document.body.append(mouse);
 const locked=()=>document.pointerLockElement===canvas;
 const blocked=()=>visible(menu)||visible(pause)||visible(document.querySelector('#inventory-panel'))||document.querySelector('dialog[open]');
 function syncMouse(){
  const busy=!!blocked();
  if(busy&&locked())document.exitPointerLock();
  mouse.hidden=busy||locked();
  if(locked()&&!busy&&document.activeElement!==canvas)restoreFocus()
 }
 const watch=new MutationObserver(syncMouse);
 for(const el of [menu,pause,document.querySelector('#inventory-panel')])if(el)watch.observe(el,{attributes:true,attributeFilter:['hidden','style','class']});
 watch.observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true,childList:true});
 document.addEventListener('pointerlockchange',syncMouse);
 function unavailable(){
  mouse.textContent=english?'Mouse unlocked · Green to aim':'Mouse libero · Verde per mirare';
 }
 document.addEventListener('pointerlockerror',unavailable);
 mouse.onclick=e=>{
  e.stopPropagation();setAim(false);restoreFocus();
  try{
   if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(unavailable);
   else unavailable();
  }catch{unavailable()}
  const root=document.documentElement,full=root.requestFullscreen||root.webkitRequestFullscreen;
  if(full&&!document.fullscreenElement&&!document.webkitFullscreenElement){
   try{full.call(root)?.catch(()=>{})}catch{}
  }
 };
 document.addEventListener('mousemove',e=>{
  if(locked()&&!blocked()&&!aiming)look(-.003*(e.movementX||0),-.003*(e.movementY||0));
 });
 addEventListener('click',e=>{
  if(!locked()||blocked()||e.target!==canvas)return;
  e.preventDefault();e.stopImmediatePropagation();take();
 },true);
 syncMouse();
 canvas.addEventListener('mousemove',followMouse);
 canvas.addEventListener('mouseleave',centerMouse);
 // The existing click handler filters camera drags and invokes questInteract once.
 canvas.addEventListener('click',e=>{if(e.detail>0)followMouse(e)},true);
 let lastPress=-Infinity;
 function take(){
  const now=performance.now();
  if(now-lastPress<240)return;
  lastPress=now;interact();
 }
 addEventListener('click',e=>{
  if(!aiming||visible(menu)||document.querySelector('dialog[open]')||visible(document.querySelector('.tv-pause')))return;
  if(e.target!==canvas&&e.target!==document.body&&e.target!==document.documentElement&&e.target.id!=='use')return;
  e.preventDefault();e.stopImmediatePropagation();take();
 },true);
 function input(e){
  if(!e.isTrusted)return;
  const k=aliases[e.keyCode]||({Up:'ArrowUp',Down:'ArrowDown',Left:'ArrowLeft',Right:'ArrowRight'})[e.key]||(e.code?.startsWith('Arrow')?e.code:null)||(['Select','Accept','Return'].includes(e.key)||e.code==='NumpadEnter'?'Enter':e.key),down=e.type==='keydown';
  const keyboardX=e.code==='KeyX'||k==='x'||k==='X'||e.keyCode===88;
  if(keyboardX&&(e.ctrlKey||e.altKey||e.metaKey||e.target.isContentEditable||e.target.matches?.('input,textarea,select')))return;
  const red=keyboardX||k==='ColorF0Red'||k==='Red'||k==='ColorRed'||k==='KEY_RED'||k==='VK_RED'||e.code==='ColorF0Red'||e.keyCode===window.KeyEvent?.VK_RED&&e.keyCode>0;
  const green=k==='ColorF1Green'||k==='Green'||k==='VK_GREEN'||k==='5'||e.code==='ColorF1Green'||(e.keyCode>0&&e.keyCode===window.KeyEvent?.VK_GREEN);
  const yellow=k==='ColorF2Yellow'||k==='Yellow'||k==='VK_YELLOW'||e.code==='ColorF2Yellow'||(e.keyCode>0&&e.keyCode===window.KeyEvent?.VK_YELLOW);
  if(!yellow&&!red&&!green&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','OK','Back','0','1','2','8'].includes(k))return;
  const panel=Array.from(document.querySelectorAll('dialog[open],#villa-menu,.tv-pause')).find(visible);
  if(panel&&e.target.matches?.('input[type=text]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(visible(document.querySelector('#inventory-panel'))&&!panel){
   halt();
   if(down&&!e.repeat){
    if(k.startsWith('Arrow'))send('KeyP');
    else if(['1','0','Back','Enter','OK'].includes(k)){send('KeyI');restoreFocus()}
   }
   return;
  }
  if(green){
   if(down&&!e.repeat&&!panel){
    halt();
    setAim(!aiming);
   }
   return;
  }
  if(red||yellow){
   if(down&&!e.repeat&&!panel){take();if(aiming)setAim(false)}
   return;
  }
  if(!down){if(k.startsWith('Arrow'))ring(k,false);return}
  if(panel?.tagName==='DIALOG'&&(k==='Back'||k==='0'||k==='1')){
   if(!e.repeat&&panel.dispatchEvent(new Event('cancel',{cancelable:true})))panel.close();
   return;
  }
  if(k==='Back'||k==='0'){
   halt();
   if(!e.repeat){
    const wasOpen=visible(menu);
    send('Escape');
    if(k==='0'&&wasOpen&&visible(menu))menu.querySelector('[data-action="resume"]')?.click();
   }
   return
  }
  if(panel){
   halt();const list=controls(panel),i=list.indexOf(document.activeElement);
   if(!list.length)return;
   if(list[i]?.type==='range'&&(k==='ArrowLeft'||k==='ArrowRight')){
    if(k==='ArrowLeft')list[i].stepDown(5);else list[i].stepUp(5);
    list[i].dispatchEvent(new Event('input',{bubbles:true}));return
   }
   if(k==='Enter'||k==='OK'){if(!e.repeat)(list[i]||list[0]).click()}
   else if(k.startsWith('Arrow'))list[i<0?0:(i+list.length+(['ArrowLeft','ArrowUp'].includes(k)?-1:1))%list.length].focus();
   return
  }
  if(k.startsWith('Arrow'))ring(k,true);
  else if(k==='2'||k==='8')look(0,k==='2'?.12:-.12);

  else if(!e.repeat){if(k==='1'){resetNavigation();send('KeyI');restoreFocus()}else take()}
 }
 addEventListener('keydown',input,true);addEventListener('keyup',input,true);
}
